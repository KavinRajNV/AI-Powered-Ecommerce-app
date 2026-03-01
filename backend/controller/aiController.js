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

const performSemanticSearch = async (query) => {
    // 1. Generate Embedding for Query
    const response = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: query,
    });

    const queryEmbedding = response.data[0].embedding;

    // 2. Fetch All Products with Embeddings
    const products = await productModel.find({ embedding: { $exists: true } }).select("+embedding");

    if (products.length === 0) {
        return [];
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
    return scoredProducts.slice(0, 10).map(p => {
        const { embedding, score, ...rest } = p;
        return rest;
    });
};

const semanticSearch = async (req, res) => {
    try {
        const { query } = req.body;

        if (!query) {
            return res.json({ success: false, message: "Search query is required" });
        }

        const topProducts = await performSemanticSearch(query);

        res.json({ success: true, products: topProducts });

    } catch (error) {
        console.error("Semantic Search Error:", error);
        res.json({ success: false, message: error.message });
    }
};

const explainProduct = async (req, res) => {
    try {
        const { product, language } = req.body;

        if (!product || !language) {
            return res.json({ success: false, message: "Product and language are required" });
        }

        // Token optimization: Only extract necessary fields
        const sanitizedProduct = {
            name: product.name,
            price: product.price,
            sizes: product.sizes,
            description: product.description
        };

        const response = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `Explain this product in ${language} in a friendly ecommerce tone.
                    - Briefly mention the product name and price.
                    - List the available sizes.
                    - Provide a catchy, short description in ${language}.
                    - Give 1-2 reasons why the customer should buy it.
                    - Keep the entire response under 120 words.
                    - Respond ONLY with the requested content in ${language}.`
                },
                {
                    role: "user",
                    content: JSON.stringify(sanitizedProduct)
                }
            ],
            max_tokens: 200,
            temperature: 0.7
        });

        res.json({ success: true, message: response.choices[0].message.content });

    } catch (error) {
        console.error("Product Explain Error:", error);
        res.json({ success: false, message: error.message });
    }
};

const getOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.body;

        if (!orderId) {
            return res.json({ success: false, message: "Order ID is required" });
        }

        const order = await orderModel.findById(orderId);

        if (!order) {
            return res.json({ success: false, message: "Order not found" });
        }

        // Calculate expected delivery date (Order Date + 5 days)
        const expectedDate = new Date(order.date + (5 * 24 * 60 * 60 * 1000)).toDateString();

        res.json({
            success: true,
            order: {
                status: order.status,
                expectedDate: expectedDate,
                items: order.items.map(item => `${item.name} (${item.quantity})`).join(', '),
                amount: order.amount
            }
        });

    } catch (error) {
        console.error("Order Status Error:", error);
        res.json({ success: false, message: "Invalid Order ID or error fetching status" });
    }
};

export { semanticSearch, performSemanticSearch, explainProduct, getOrderStatus };
