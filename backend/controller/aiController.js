import productModel from "../models/productModel.js";
import client from "../utils/openaiClient.js";

// Cosine Similarity Function
const cosineSimilarity = (vecA, vecB) => {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

const semanticSearch = async (req, res) => {
    try {
        const { query } = req.body;

        if (!query) {
            return res.json({ success: false, message: "Search query is required" });
        }

        // 1. Generate Embedding for Query
        const response = await client.embeddings.create({
            model: "text-embedding-3-small",
            input: query,
        });

        const queryEmbedding = response.data[0].embedding;

        // 2. Fetch All Products with Embeddings
        const products = await productModel.find({ embedding: { $exists: true } }).select("+embedding");

        if (products.length === 0) {
            return res.json({ success: true, products: [] });
        }

        // 3. Calculate Similarity & Sort
        const scoredProducts = products.map(product => {
            return {
                ...product._doc,
                score: cosineSimilarity(queryEmbedding, product.embedding),
            };
        });

        // Sort descending by score
        scoredProducts.sort((a, b) => b.score - a.score);

        // 4. Return Top 10 (remove embedding field from response)
        const topProducts = scoredProducts.slice(0, 10).map(p => {
            const { embedding, score, ...rest } = p; // Exclude embedding, keep score if debug needed (optional)
            return rest;
        });

        res.json({ success: true, products: topProducts });

    } catch (error) {
        console.error("Semantic Search Error:", error);
        res.json({ success: false, message: error.message });
    }
};

export { semanticSearch };
