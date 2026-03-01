import OpenAI from "openai";
import orderModel from "../models/orderModel.js";
import productModel from "../models/productModel.js";
import { analyzeProductSales, classifyProducts, predictStockNeed } from "../ml/inventoryAI.js";
import { sendEmail } from "../utils/emailService.js";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * Calculates top selling products based on historical orders
 */
const getTopProducts = (orders) => {
    const map = {};
    orders.forEach(o => {
        o.items?.forEach(i => {
            const name = i.name || "Unknown Item";
            map[name] = (map[name] || 0) + (i.quantity || 0);
        });
    });

    return Object.entries(map)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, qty]) => ({ name, qty }));
};

/**
 * Main Agentic AI Chat Controller
 */
export const adminAIChat = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.json({ success: false, message: "Please ask a business question." });
        }

        const orders = await orderModel.find();
        const products = await productModel.find();

        // Inventory Analysis for Context
        const stats = analyzeProductSales(orders);
        const insights = predictStockNeed(classifyProducts(stats, products));

        // Aggregate Business Metrics
        const totalRevenue = orders.reduce((acc, o) => acc + (o.amount || 0), 0);
        const todayStr = new Date().toDateString();
        const yesterdayStr = new Date(Date.now() - 86400000).toDateString();

        const todayRevenue = orders
            .filter(o => new Date(o.date).toDateString() === todayStr)
            .reduce((acc, o) => acc + (o.amount || 0), 0);

        const yesterdayRevenue = orders
            .filter(o => new Date(o.date).toDateString() === yesterdayStr)
            .reduce((acc, o) => acc + (o.amount || 0), 0);

        const summary = {
            storeStats: {
                totalOrders: orders.length,
                totalRevenue: `₹${totalRevenue.toLocaleString()}`,
                revenueToday: `₹${todayRevenue.toLocaleString()}`,
                revenueYesterday: `₹${yesterdayRevenue.toLocaleString()}`,
                productsStocked: products.length
            },
            performance: {
                topSelling: getTopProducts(orders),
                lowStock: insights.filter(i => i.recommendation === "restock").slice(0, 5).map(i => i.name),
                deadProducts: insights.filter(i => i.status === "dead").slice(0, 5).map(i => i.name)
            }
        };

        // Proactive Revenue Drop Alert (Internal Check)
        if (todayRevenue < yesterdayRevenue * 0.5 && yesterdayRevenue > 1000) {
            // Trigger background alert if meaningful drop detected
            await sendEmail(
                "📉 Business Warning: Unusual Revenue Drop",
                `Admin, our systems detected a significant drop in revenue today compared to yesterday. \n\nYesterday: ₹${yesterdayRevenue}\nToday: ₹${todayRevenue}\n\nPlease check your storefront for issues or consider a flash promotion.`
            );
        }

        // GPT Logic
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `
                    You are a world-class AI Business Analyst and CEO Assistant for an ecommerce store.
                    
                    STRICT RULES:
                    - NEVER hallucinate values.
                    - Use ONLY the provided provided metrics and lists.
                    - If asked about "why sales dropped" or "performance," provide data-driven hypotheses based on the provided trends.
                    - Be concise, professional, yet proactive.
                    - Use bullet points for structural clarity.
                    - Use currency symbols (₹) correctly.

                    TONE: Smart, Strategic, and Encouraging.
                    `
                },
                {
                    role: "user",
                    content: `
                    REAL-TIME STORE DATA:
                    ${JSON.stringify(summary, null, 2)}

                    QUESTION FROM ADMIN:
                    "${question}"
                    `
                }
            ],
            max_tokens: 400
        });

        res.json({
            success: true,
            reply: response.choices[0].message.content,
            snapshot: {
                today: todayRevenue,
                top: summary.performance.topSelling[0]?.name || "N/A"
            }
        });

    } catch (error) {
        console.error("Admin AI Assistant Error:", error);
        res.status(500).json({ success: false, message: "Assistant is currently analyzing data. Please try again." });
    }
};
