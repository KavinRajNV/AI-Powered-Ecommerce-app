// backend/scripts/fixSizes.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import productModel from '../models/productModel.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const fixSizes = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("DB Connected for size fix");

        const products = await productModel.find({});
        let updatedCount = 0;

        for (const product of products) {
            let changed = false;

            // 1. Convert string "S|M|L" to Array ["S", "M", "L"]
            if (typeof product.sizes[0] === 'string' && product.sizes[0].includes('|')) {
                product.sizes = product.sizes[0].split('|');
                changed = true;
            }

            // 2. Ensure no duplicates
            const originalLength = product.sizes.length;
            product.sizes = [...new Set(product.sizes)];
            if (product.sizes.length !== originalLength) changed = true;

            if (changed) {
                await product.save();
                updatedCount++;
            }
        }

        console.log(`Normalization complete. Updated ${updatedCount} products.`);
        process.exit(0);
    } catch (error) {
        console.error("Size Fix Error:", error);
        process.exit(1);
    }
};

fixSizes();
