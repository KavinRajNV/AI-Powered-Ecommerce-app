import OpenAI from "openai";
import orderModel from "../models/orderModel.js";
import productModel from "../models/productModel.js";
import userModel from "../models/userModel.js";

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * Aggregates business data and calls OpenAI for strategic insights
 */
export const getAIInsights = async (req, res) => {
    try {
        const orders = await orderModel.find();
        const users = await userModel.find();

        if (orders.length === 0) {
            return res.json({ success: true, insights: "Not enough data yet. Complete some orders to see AI insights! 🚀" });
        }

        const totalRevenue = orders.reduce((sum, o) => sum + (o.amount || 0), 0);
        const totalOrders = orders.length;
        const totalUsers = users.length;

        // Aggregate category sales
        const categorySales = {};
        orders.forEach(order => {
            order.items?.forEach(item => {
                const cat = item.category || "General";
                if (!categorySales[cat]) categorySales[cat] = 0;
                categorySales[cat] += (item.price * item.quantity);
            });
        });

        // Top category logic
        const topCategory = Object.keys(categorySales).length > 0
            ? Object.keys(categorySales).reduce((a, b) => categorySales[a] > categorySales[b] ? a : b)
            : "N/A";

        // Logic for Low Stock and Trends
        const products = await productModel.find();
        const lowStock = products.filter(p => p.stock < 10).map(p => `${p.name} (${p.stock})`);

        const prompt = `
        You are an expert ecommerce business analyst and strategist.
        
        Analyze the following aggregated store data:
        - Total Revenue: ₹${totalRevenue.toLocaleString()}
        - Total Orders: ${totalOrders}
        - Total Users: ${totalUsers}
        - Top Performing Category: ${topCategory}
        - Low Stock Items: ${lowStock.join(", ") || "None"}
        
        Provide your response in raw markdown format with the following sections:
        
        ### 📊 Business Summary
        (A smart 2-3 sentence overview of the current performance)
        
        ### 🔍 Intelligence Highlights
        - **Low Stock Alerts**: Identify critical restocking needs.
        - **Customer Pattern**: Analyze user-to-order ratio and conversion health.
        - **Category Trends**: Highlight growth opportunities in ${topCategory}.
        
        ### 🚀 Actionable Suggestions
        (Specific, high-impact steps to increase revenue or engagement based on the data)

        Important: Do not hallucinate. Use ONLY the given numbers. Be professional, direct, and strategic.
        `;

        const response = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 400
        });

        res.json({
            success: true,
            insights: response.choices[0].message.content
        });

    } catch (error) {
        console.error("AI Insights Error:", error);
        res.status(500).json({ success: false, message: "AI Analysis failed. Check your API key or try again later." });
    }
};
