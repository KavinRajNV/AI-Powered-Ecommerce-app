import cron from 'node-cron';
import userModel from '../models/userModel.js';
import { sendEmail } from './mailService.js';
import { generateTemplate } from './emailTemplates.js';

/**
 * Automates Abandoned Cart detection
 * Runs every day at midnight
 */
export const initCronJobs = () => {
    // 0 0 * * * -> Every day at midnight
    // For demo purposes, we can run it every hour: 0 * * * *
    cron.schedule('0 0 * * *', async () => {
        try {
            console.log("Running Abandoned Cart Pulse...");

            // Find users who have items in cart and haven't updated in 24 hours
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

            const users = await userModel.find({
                cartData: { $ne: {} },
                updatedAt: { $lt: oneDayAgo }
            });

            console.log(`Found ${users.length} potential abandoned carts.`);

            for (const user of users) {
                const cartItemsCount = Object.values(user.cartData).reduce((acc, sizes) => {
                    return acc + Object.values(sizes).reduce((a, b) => a + b, 0);
                }, 0);

                if (cartItemsCount > 0) {
                    const title = "🛒 You left something behind...";
                    const message = `
                        Hi ${user.name || 'there'},
                        <br><br>
                        We noticed you left some items in your cart. They're lonely and waiting for a good home! 💖
                        <br><br>
                        Our AI predicts these styles will look <b>amazing</b> on you. Don't let someone else grab them first!
                    `;
                    const html = generateTemplate(title, message, "Complete Your Order", `${process.env.FRONTEND_URL || 'http://localhost:5173'}/cart`);

                    await sendEmail(user.email, "🛒 You left something behind...", html);
                    console.log(`Abandoned cart email sent to ${user.email}`);
                }
            }

        } catch (error) {
            console.error("Cron Job Error (Abandoned Cart):", error);
        }
    });

    console.log("AI Cron Jobs Initialized 🚀");
};
