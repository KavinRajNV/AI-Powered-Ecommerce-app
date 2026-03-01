import OpenAI from "openai";
import orderModel from "../models/orderModel.js";
import productModel from "../models/productModel.js";
import userModel from "../models/userModel.js";

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * Handles conversational queries from the admin about business data
 */
export const adminChat = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.json({ success: false, message: "Please provide a query." });
        }

        // 1. Basic Intent Detection (Zero-API Cost Optimization)
        const lowMessage = message.toLowerCase();

        // Fetch data early for logic
        const orders = await orderModel.find();
        const users = await userModel.find();

        const totalRevenue = orders.reduce((sum, o) => sum + (o.amount || 0), 0);
        const totalOrders = orders.length;
        const totalUsers = users.length;

        const today = new Date().toDateString();
        const todayOrders = orders.filter(o => new Date(o.date).toDateString() === today);
        const todayRevenue = todayOrders.reduce((sum, o) => sum + (o.amount || 0), 0);

        if (lowMessage.includes("today revenue") || lowMessage.includes("revenue today")) {
            return res.json({ success: true, reply: `The total revenue for today (${today}) is ₹${todayRevenue.toLocaleString()}.` });
        }

        if (lowMessage.includes("total revenue") || lowMessage.includes("all time revenue")) {
            return res.json({ success: true, reply: `Your total store revenue to date is ₹${totalRevenue.toLocaleString()}.` });
        }

        // 2. Complex Query Handling with OpenAI
        // Aggregate category sales for the AI
        const categorySales = {};
        orders.forEach(order => {
            order.items?.forEach(item => {
                const cat = item.category || "General";
                if (!categorySales[cat]) categorySales[cat] = 0;
                categorySales[cat] += (item.price * item.quantity);
            });
        });

        const worstCategory = Object.keys(categorySales).length > 0
            ? Object.keys(categorySales).reduce((a, b) => categorySales[a] < categorySales[b] ? a : b)
            : "N/A";

        const prompt = `
        You are a smart, professional ecommerce business assistant. 
        Admin asked: "${message}"

        LIVE BUSINESS DATA:
        - Total Revenue: ₹${totalRevenue}
        - Total Orders: ${totalOrders}
        - Total Registered Users: ${totalUsers}
        - Today's Revenue: ₹${todayRevenue}
        - Today's Orders: ${todayOrders.length}
        - Category Performance (Revenue): ${JSON.stringify(categorySales)}
        - Worst Performing Category: ${worstCategory}

        INSTRUCTIONS:
        - Answer the admin's question ONLY using the data provided above.
        - If the data isn't enough to answer, politely say you don't have that specific data yet.
        - Be concise, friendly, and data-driven.
        - Use modern business terminology.
        - Format numbers appropriately (e.g., ₹1,234).
        `;

        const response = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 300
        });

        res.json({
            success: true,
            reply: response.choices[0].message.content
        });

    } catch (error) {
        console.error("Admin AI Chat Error:", error);
        res.status(500).json({ success: false, message: "AI Assistant is temporarily busy. Try again later." });
    }
};
