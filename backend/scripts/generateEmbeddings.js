import mongoose from 'mongoose';
import productModel from '../models/productModel.js';
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const connectDB = async () => {
    // Dynamic import to ensure env vars are loaded first
    const clientModule = await import('../utils/openaiClient.js');
    const client = clientModule.default;

    console.log("Connecting to:", process.env.MONGODB_URI);

    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`);
        console.log("DB Connected");
        console.log("Connected to DB Name:", mongoose.connection.name);
        return client;
    } catch (err) {
        console.error("DB Connection Error:", err);
        process.exit(1);
    }
};

const generateEmbeddings = async () => {
    const client = await connectDB();

    try {
        // STEP 1: CLEAR EXISTING EMBEDDINGS
        console.log("Clearing existing embeddings...");
        await productModel.updateMany({}, { $unset: { embedding: "" } });
        console.log("Existing embeddings cleared.");

        // STEP 2: VERIFY PRODUCTS
        const count = await productModel.countDocuments();
        console.log("Total products in DB:", count);

        if (count === 0) {
            console.log("No products found. Exiting.");
            process.exit(0);
        }

        // STEP 3: FETCH ALL PRODUCTS
        const products = await productModel.find({});
        console.log(`Found ${products.length} products to process.`);

        // STEP 3: GENERATE EMBEDDINGS LOOP
        for (let i = 0; i < products.length; i++) {
            const product = products[i];

            // Optimize text for embedding
            const textToEmbed = `
${product.name}.
${product.description}
Category: ${product.category}.
Subcategory: ${product.subCategory}.
Sizes: ${product.sizes.join(", ")}.
`.trim().replace(/\s+/g, " ");

            try {
                const response = await client.embeddings.create({
                    model: "text-embedding-3-small",
                    input: textToEmbed,
                });

                const embedding = response.data[0].embedding;

                // STEP 4: SAVE EMBEDDING
                await productModel.findByIdAndUpdate(product._id, {
                    embedding: embedding
                });

                console.log(`[${i + 1}/${products.length}] Processed: ${product.name}`);

                // Rate limiting delay (200ms)
                await new Promise(resolve => setTimeout(resolve, 200));

            } catch (error) {
                console.error(`Error processing ${product.name}:`, error.message);
            }
        }

        console.log("Embedding generation completed successfully.");
        process.exit(0);

    } catch (error) {
        console.error("Script Error:", error);
        process.exit(1);
    }
};

generateEmbeddings();
