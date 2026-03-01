import express from 'express';
import { sendEmail } from '../utils/mailService.js';
import { generateTemplate } from '../utils/emailTemplates.js';
import adminAuth from '../middleware/adminauth.js';

const emailDemoRouter = express.Router();

const DEMO_EMAIL = "kavinrajzk198@gmail.com";

emailDemoRouter.get('/demo', async (req, res) => {
    try {
        console.log("Sending Demo Suite to:", DEMO_EMAIL);

        // 1. Welcome Mail
        const welcomeHtml = generateTemplate(
            "🎉 Welcome to Forever, Kavin!",
            "We're thrilled to have you here! Explore our store with our advanced AI tools: <br><br> ✔ <b>AI Shopping Assistant</b><br> ✔ <b>Personalized Recommendations</b>",
            "Start Shopping", "http://localhost:5173"
        );
        await sendEmail(DEMO_EMAIL, "🎉 Welcome to Forever!", welcomeHtml);

        // 2. Abandoned Cart
        const cartHtml = generateTemplate(
            "🛒 You left something behind...",
            "We noticed you left some items in your cart. Our AI predicts these styles will look <b>amazing</b> on you!",
            "Complete Your Order", "http://localhost:5173/cart"
        );
        await sendEmail(DEMO_EMAIL, "🛒 You left something behind...", cartHtml);

        // 3. Order Dispatch
        const dispatchHtml = generateTemplate(
            "Order Dispatched!",
            "Great news! Your order <b>#12345</b> has been dispatched and is currently on its way to you.",
            "Track Order", "http://localhost:5173/orders"
        );
        await sendEmail(DEMO_EMAIL, "🚚 Your Order is on the way!", dispatchHtml);

        // 4. Order Delivered
        const deliveredHtml = generateTemplate(
            "Order Delivered!",
            "Your order <b>#12345</b> has been successfully delivered. We hope you love your new Forever fashion!",
            "View Order", "http://localhost:5173/orders"
        );
        await sendEmail(DEMO_EMAIL, "📦 Delivered!", deliveredHtml);

        // 5. Feedback Mail
        const feedbackHtml = generateTemplate(
            "How was your experience?",
            "Please take a moment to share your feedback so we can keep improving. How did we do?",
            "Give Feedback", "http://localhost:5173/feedback/12345"
        );
        await sendEmail(DEMO_EMAIL, "📦 Delivered! Tell us how it was ❤️", feedbackHtml);

        // 6. Subscribe Welcome
        const subscribeHtml = generateTemplate(
            "🎁 Welcome to the Forever Fam!",
            "Thanks for subscribing! Use code <b>WELCOME20</b> for 20% OFF on your first order!",
            "Shop Now", "http://localhost:5173"
        );
        await sendEmail(DEMO_EMAIL, "🎁 Welcome! Get 20% OFF", subscribeHtml);

        // 7. Promo Mail
        const promoHtml = generateTemplate(
            "🔥 Trending Styles Just for You",
            "Our AI analyst has picked the hottest trends specifically for your style profile. Don't miss out on these winter essentials!",
            "View Trends", "http://localhost:5173/collection"
        );
        await sendEmail(DEMO_EMAIL, "🔥 Trending Styles Just for You", promoHtml);

        res.json({ success: true, message: "Demo Suite Sent to kavinrajzk198@gmail.com! Check your inbox 🚀" });

    } catch (error) {
        console.error("Demo Email Error:", error);
        res.json({ success: false, message: "Error sending demo suite" });
    }
});

export default emailDemoRouter;
