import newsletterModel from "../models/newsletterModel.js";
import { sendEmail } from "../utils/mailService.js";
import { generateTemplate } from "../utils/emailTemplates.js";

/**
 * Handles newsletter subscription
 */
export const subscribeNewsletter = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.json({ success: false, message: "Email is required" });
        }

        const exists = await newsletterModel.findOne({ email });
        if (exists) {
            return res.json({ success: false, message: "You are already subscribed!" });
        }

        const newSubscriber = new newsletterModel({ email });
        await newSubscriber.save();

        // --- STEP 8: WELCOME DISCOUNT EMAIL ---
        try {
            const promoTitle = "🎁 Welcome to the Forever Fam!";
            const promoMessage = `
                Thanks for subscribing! As a token of our appreciation, here is a special welcome gift just for you:
                <br><br>
                <div style="background: #0f172a; border: 2px dashed #ec4899; padding: 20px; text-align: center; border-radius: 12px;">
                    <span style="color: #ffffff; font-size: 14px;">YOUR EXCLUSIVE CODE:</span><br>
                    <span style="color: #ec4899; font-size: 32px; font-weight: 900; letter-spacing: 2px;">WELCOME20</span><br>
                    <span style="color: #cbd5e1; font-size: 12px;">20% OFF ON YOUR FIRST ORDER</span>
                </div>
                <br>
                Stay tuned for trending styles and AI-powered fashion alerts!
            `;
            const promoHtml = generateTemplate(promoTitle, promoMessage, "Shop Now with 20% OFF", `${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
            await sendEmail(email, "🎁 Welcome! Get 20% OFF", promoHtml);
        } catch (emailError) {
            console.error("Newsletter Email Error:", emailError);
        }

        res.json({ success: true, message: "Subscribed successfully! Check your inbox for a surprise 🎁" });

    } catch (error) {
        console.error("Newsletter Error:", error);
        res.json({ success: false, message: "Error subscribing to newsletter" });
    }
};
