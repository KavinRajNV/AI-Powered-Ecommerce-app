import mongoose from 'mongoose';
import dotenv from 'dotenv';
import productModel from '../models/productModel.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const normalizeProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB for normalization...");

        const products = await productModel.find({});
        console.log(`Found ${products.length} products. Proceeding to normalize...`);

        let updatedCount = 0;

        for (const product of products) {
            let changed = false;

            // 1. Normalize Images
            if (!product.images || product.images.length === 0) {
                // If it was stored in 'image' field (legacy check)
                if (product.image && product.image.length > 0) {
                    product.images = Array.isArray(product.image) ? product.image : [product.image];
                } else {
                    product.images = ["/placeholder.png"];
                }
                changed = true;
            }

            // 2. Normalize Sizes
            if (!product.sizes || product.sizes.length === 0) {
                product.sizes = ["M"];
                changed = true;
            }

            // 3. AI Fields
            if (!product.color) { product.color = "Unknown"; changed = true; }
            if (!product.gender) { product.gender = "Unisex"; changed = true; }
            if (!product.style) { product.style = "Casual"; changed = true; }

            // 4. Set isAIReady flag
            // Heuristic: If it has an aiDescription or specific AI tags, it's AI-ready
            const wasAIReady = product.isAIReady;
            product.isAIReady = !!(product.aiDescription || (product.aiTags && product.aiTags.length > 0));

            if (wasAIReady !== product.isAIReady) changed = true;

            if (changed) {
                await product.save();
                updatedCount++;
            }
        }

        console.log(`Normalization complete. ${updatedCount} products updated.`);
        process.exit(0);
    } catch (error) {
        console.error("Normalization Error:", error);
        process.exit(1);
    }
};

normalizeProducts();
