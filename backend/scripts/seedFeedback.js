// backend/scripts/seedFeedback.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import feedbackModel from '../models/feedbackModel.js';
import returnModel from '../models/returnModel.js';
import orderModel from '../models/orderModel.js';
import userModel from '../models/userModel.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedFeedbackAndReturns = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("DB Connected for seeding feedback");

        // Cleanup existing demo data
        await feedbackModel.deleteMany({});
        await returnModel.deleteMany({});

        // Use any users if demo users are missing to ensure seeding works
        let users = await userModel.find({ email: { $regex: "demo_user_" } }).limit(20);
        if (users.length === 0) {
            users = await userModel.find({}).limit(10);
        }

        const orders = await orderModel.find({}).limit(100);

        if (users.length === 0 || orders.length === 0) {
            console.error("No demo users or orders found. Run seedData.js first.");
            process.exit(1);
        }

        const reasons = ["Size issue", "Changed my mind", "Quality not as expected", "Wrong item delivered", "Fit not good"];
        const reviews = [
            "Great quality, fits perfectly!",
            "The color is slightly different from the photo but I love it.",
            "Bit tight on the waist, suggest ordering a size up.",
            "Delivery was super fast. Highly recommend!",
            "Elegent look and feel. Premium quality fabric."
        ];

        // Seed 50 Feedbacks
        for (let i = 0; i < 50; i++) {
            const randomOrder = orders[Math.floor(Math.random() * orders.length)];
            const randomUser = users[Math.floor(Math.random() * users.length)];

            await feedbackModel.create({
                userId: randomUser._id,
                orderId: randomOrder._id,
                ratings: {
                    quality: Math.floor(Math.random() * 2) + 4, // 4-5
                    fit: Math.floor(Math.random() * 3) + 3, // 3-5
                    comfort: Math.floor(Math.random() * 2) + 4,
                    delivery: Math.floor(Math.random() * 2) + 4,
                    overall: Math.floor(Math.random() * 2) + 4
                },
                review: reviews[Math.floor(Math.random() * reviews.length)],
                date: Date.now() - (Math.random() * 10 * 24 * 60 * 60 * 1000) // Last 10 days
            });
        }

        // Seed 20 Returns
        for (let i = 0; i < 20; i++) {
            const randomOrder = orders[Math.floor(Math.random() * orders.length)];
            await returnModel.create({
                orderId: randomOrder._id,
                reason: reasons[Math.floor(Math.random() * reasons.length)],
                status: "pending",
                date: Date.now() - (Math.random() * 5 * 24 * 60 * 60 * 1000)
            });
        }

        console.log("Seeded 50 feedback entries and 20 return requests.");
        process.exit(0);
    } catch (error) {
        console.error("Seeding Error:", error);
        process.exit(1);
    }
};

seedFeedbackAndReturns();
