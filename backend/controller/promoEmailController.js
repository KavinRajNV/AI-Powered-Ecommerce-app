import userModel from "../models/userModel.js";
import { sendEmail } from "../utils/mailService.js";
import { generateTemplate } from "../utils/emailTemplates.js";

/**
 * Send promotional AI-driven email to all users
 */
export const sendPromotionalEmail = async (req, res) => {
    try {
        const { subject, title, message, buttonText, buttonLink } = req.body;

        if (!subject || !message) {
            return res.json({ success: false, message: "Subject and Message are required" });
        }

        const users = await userModel.find({}, 'email name');
        console.log(`Sending promotional email to ${users.length} users.`);

        for (const user of users) {
            const personalHtml = generateTemplate(
                title || "Special Offer for You!",
                `Hi ${user.name || 'Fashionista'},<br><br>${message}`,
                buttonText || "Shop Now",
                buttonLink || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/collection`
            );

            await sendEmail(user.email, subject, personalHtml);
        }

        res.json({ success: true, message: `Promotional email sent to ${users.length} users successfully!` });

    } catch (error) {
        console.error("Promo Email Error:", error);
        res.json({ success: false, message: "Error sending promotional emails" });
    }
};
