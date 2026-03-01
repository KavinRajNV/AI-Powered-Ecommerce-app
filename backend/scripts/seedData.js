import mongoose from "mongoose";
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve('backend', '.env') });
import userModel from "../models/userModel.js";
import orderModel from "../models/orderModel.js";
import productModel from "../models/productModel.js";
import connectDB from "../config/mongodb.js";

const seedData = async () => {
    try {
        await connectDB();

        console.log("Cleaning existing demo data...");
        await userModel.deleteMany({ email: { $regex: "demo_user_" } });
        await orderModel.deleteMany({ "address.email": { $regex: "demo_user_" } });
        console.log("Cleanup complete.");

        const products = await productModel.find();
        if (products.length === 0) {
            console.log("No products found. Please add products first.");
            process.exit();
        }

        console.log("Generating 100 users...");
        const users = [];
        for (let i = 0; i < 100; i++) {
            users.push({
                name: `Demo User ${i}`,
                email: `demo_user_${i}@example.com`,
                password: "password123",
                cartData: {}
            });
        }
        const createdUsers = await userModel.insertMany(users);
        console.log(`✅ ${createdUsers.length} Users Created`);

        console.log("Generating 200 orders...");
        const orders = [];
        const statuses = ["Order Placed", "Packing", "Shipped", "Out for delivery", "Delivered"];

        for (let i = 0; i < 200; i++) {
            const randomUser = createdUsers[Math.floor(Math.random() * createdUsers.length)];
            const randomProductCount = Math.floor(Math.random() * 3) + 1;
            const items = [];
            let totalAmount = 0;

            for (let j = 0; j < randomProductCount; j++) {
                const product = products[Math.floor(Math.random() * products.length)];
                const quantity = Math.floor(Math.random() * 2) + 1;
                items.push({
                    _id: product._id,
                    name: product.name,
                    price: product.price,
                    quantity,
                    image: product.image || (product.images && product.images[0]) || "/placeholder.png",
                    category: product.category,
                    size: product.sizes?.[0] || "M"
                });
                totalAmount += product.price * quantity;
            }

            // Varied dates over the last 30 days
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 30));

            orders.push({
                userId: randomUser._id,
                items,
                amount: totalAmount,
                address: {
                    firstName: "Demo",
                    lastName: "User",
                    email: randomUser.email,
                    street: "123 Demo St",
                    city: "Tech City",
                    state: "Digital",
                    zipcode: "12345",
                    country: "Simland",
                    phone: "9876543210"
                },
                status: statuses[Math.floor(Math.random() * statuses.length)],
                paymentMethod: i % 2 === 0 ? "COD" : "Razorpay",
                payment: i % 2 !== 0,
                date: date.getTime(),
                orderDate: date.getTime()
            });
        }

        await orderModel.insertMany(orders);
        console.log("✅ 200 Orders Seeded Successfully");

        console.log("Data Seeding Complete! 🚀");
        process.exit();

    } catch (error) {
        console.error("Seeding Error:", error);
        process.exit(1);
    }
};

seedData();
