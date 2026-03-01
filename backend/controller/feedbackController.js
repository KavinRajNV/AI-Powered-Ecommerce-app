import feedbackModel from "../models/feedbackModel.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import { sendEmail } from "../utils/mailService.js";
import { generateTemplate } from "../utils/emailTemplates.js";

/**
 * Handles user feedback submission
 */
export const submitFeedback = async (req, res) => {
    try {
        const { orderId, ratings, review } = req.body;
        const userId = req.body.userId; // From authUser middleware

        if (!orderId || !ratings) {
            return res.json({ success: false, message: "Order ID and ratings are required" });
        }

        // Verify order exists and belongs to user
        const order = await orderModel.findById(orderId);
        if (!order || order.userId !== userId) {
            return res.json({ success: false, message: "Order not found or unauthorized" });
        }

        const newFeedback = new feedbackModel({
            orderId,
            userId,
            ratings,
            review
        });

        await newFeedback.save();

        // --- SEND REWARD EMAIL ---
        try {
            const user = await userModel.findById(userId);
            if (user && user.email) {
                const subject = "🎁 A Gift for Your Feedback! 20% OFF";
                const title = "Thank You for Your Feedback!";
                const message = `We truly appreciate you taking the time to share your experience with us. 
                                <br><br>As a token of our gratitude, here's a special coupon for your next purchase:
                                <br><br><div style="font-size: 24px; font-weight: bold; color: #e11d48; border: 2px dashed #e11d48; padding: 10px; display: inline-block;">THANKYOU20</div>
                                <br><br>Use this code at checkout to get <b>20% OFF</b> your entire order!`;
                const buttonText = "Shop Now";
                const buttonLink = process.env.FRONTEND_URL || 'http://localhost:5173';

                const html = generateTemplate(title, message, buttonText, buttonLink);
                await sendEmail(user.email, subject, html);
            }
        } catch (emailError) {
            console.error("Feedback Reward Email Error:", emailError);
        }

        res.json({ success: true, message: "Thank you! Check your email for a special reward. 🎁" });

    } catch (error) {
        console.error("Feedback Error:", error);
        res.json({ success: false, message: "Error submitting feedback" });
    }
};

/**
 * Get all feedback for admin analytics
 */
export const getAllFeedback = async (req, res) => {
    try {
        const feedback = await feedbackModel.find({});
        res.json({ success: true, feedback });
    } catch (error) {
        console.error("Fetch Feedback Error:", error);
        res.json({ success: false, message: "Error fetching feedback" });
    }
};
