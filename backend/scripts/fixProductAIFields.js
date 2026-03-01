import mongoose from 'mongoose';
import productModel from '../models/productModel.js';
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const colors = [
    'black', 'white', 'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink',
    'grey', 'gray', 'brown', 'navy', 'maroon', 'olive', 'beige', 'cream', 'teal',
    'cyan', 'magenta', 'gold', 'silver', 'ivory', 'khaki', 'charcoal', 'lavender'
];

const connectDB = async () => {
    console.log("Connecting to:", process.env.MONGODB_URI);
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`);
        console.log("DB Connected");
    } catch (err) {
        console.error("DB Connection Error:", err);
        process.exit(1);
    }
};

const fixProductAIFields = async () => {
    await connectDB();

    try {
        const products = await productModel.find({});
        console.log(`Found ${products.length} products. Starting cleanup...`);

        let updatedCount = 0;
        let skippedCount = 0;

        for (const product of products) {
            let isModified = false;

            // 1. Fix Color
            if (!product.color || product.color.trim() === "") {
                const lowerName = product.name.toLowerCase();
                const foundColor = colors.find(c => lowerName.includes(c));
                product.color = foundColor ? foundColor.charAt(0).toUpperCase() + foundColor.slice(1) : "Unknown";
                isModified = true;
            }

            // 2. Fix Gender
            if (!product.gender || product.gender.trim() === "") {
                if (product.category === 'Men') product.gender = 'Male';
                else if (product.category === 'Women') product.gender = 'Female';
                else if (product.category === 'Kids') product.gender = 'Unisex';
                else product.gender = 'Unisex';
                isModified = true;
            }

            // 3. Fix Style
            if (!product.style || product.style.trim() === "") {
                product.style = 'Casual';
                isModified = true;
            }

            // 4. Fix aiTags (String to Array)
            if (typeof product.aiTags === 'string') {
                product.aiTags = product.aiTags.split(/[ ,]+/).map(t => t.trim()).filter(t => t !== "");
                isModified = true;
            } else if (!Array.isArray(product.aiTags)) {
                product.aiTags = [];
                isModified = true;
            }

            // 5. Ensure other AI fields have defaults
            const defaults = {
                colorTone: 'medium',
                pattern: 'solid',
                fabric: 'cotton',
                fitType: 'regular',
                bodySupport: 'all',
                ageGroup: '18-25',
                occasion: 'daily',
                aiDescription: product.description ? product.description.substring(0, 150) : ""
            };

            for (const [key, value] of Object.entries(defaults)) {
                if (!product[key] || product[key].trim() === "") {
                    product[key] = value;
                    isModified = true;
                }
            }

            if (isModified) {
                await product.save();
                updatedCount++;
                console.log(`[FIXED] ${product.name}`);
            } else {
                skippedCount++;
            }
        }

        console.log("\n--- Migration Summary ---");
        console.log(`Total Products: ${products.length}`);
        console.log(`Updated:        ${updatedCount}`);
        console.log(`Skipped:        ${skippedCount}`);
        console.log("-------------------------\n");

        process.exit(0);

    } catch (error) {
        console.error("Migration Error:", error);
        process.exit(1);
    }
};

fixProductAIFields();
