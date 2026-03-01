import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";
import { analyzeProductSales, classifyProducts, predictStockNeed } from "../ml/inventoryAI.js";
import { sendEmail } from "../utils/emailService.js";

/**
 * Generates AI-driven inventory insights and restock suggestions.
 */
export const getInventoryInsights = async (req, res) => {
    try {
        const orders = await orderModel.find();
        const products = await productModel.find();

        const stats = analyzeProductSales(orders);
        const classified = classifyProducts(stats, products);
        const insights = predictStockNeed(classified);

        // Optional: Trigger alerts for critical items
        const hotItems = insights.filter(i => i.status === "hot" && i.recommendation === "restock");

        // Only send email if specifically requested or via cron (conceptually)
        // For now, we'll return insights to the frontend.

        res.json({
            success: true,
            insights: insights.sort((a, b) => b.stats.last7Days - a.stats.last7Days)
        });

    } catch (error) {
        console.error("Inventory Insight Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Helper for background automated inventory alerts
 */
export const processAutomatedInventoryAlerts = async () => {
    try {
        const orders = await orderModel.find();
        const products = await productModel.find();

        const stats = analyzeProductSales(orders);
        const classified = classifyProducts(stats, products);
        const insights = predictStockNeed(classified);

        const hotItems = insights.filter(i => i.status === "hot");
        const deadItems = insights.filter(i => i.status === "dead");

        if (hotItems.length > 0) {
            const itemNames = hotItems.map(i => `${i.name} (Sell velocity: ${i.stats.last7Days}/wk)`).join("\n- ");
            await sendEmail(
                "🔥 Inventory Alert: Hot Products Detected",
                `The following products are selling fast and require restocking: \n\n- ${itemNames}\n\nCheck your AI Inventory Dashboard for precise restock quantities.`
            );
        }

        return true;
    } catch (error) {
        console.error("Automated Inventory Alert Error:", error);
        return false;
    }
};
