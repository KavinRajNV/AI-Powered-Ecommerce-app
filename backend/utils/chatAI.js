import client from "./openaiClient.js";
import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import returnRequestModel from "../models/returnModel.js";
import couponModel from "../models/couponModel.js";
import newsletterModel from "../models/newsletterModel.js";
import mongoose from "mongoose";
import { getIntelligentRecommendations } from "./recommendationEngine.js";

// ─── Language Detection ───
const detectLanguage = (text) => {
    const tamilRegex = /[\u0B80-\u0BFF]/;
    const hindiRegex = /[\u0900-\u097F]/;
    const tanglishKeywords = ['vaanga', 'ponga', 'enna', 'yeppo', 'pannunga', 'kodu', 'kaatu', 'sema', 'super', 'nalla', 'solunga', 'idhu', 'epadi', 'iruku'];
    const lower = text.toLowerCase();
    if (lower.includes('tamil') || lower.includes('tamizh')) return 'ta';
    if (lower.includes('tanglish')) return 'tanglish';
    if (tamilRegex.test(text)) return 'ta';
    if (hindiRegex.test(text)) return 'hi';
    if (tanglishKeywords.some(kw => lower.includes(kw))) return 'tanglish';
    return 'en';
};

const getLangInstruction = (lang) => {
    if (lang === 'ta') return 'Respond in Tamil script.';
    if (lang === 'hi') return 'Respond in Hindi (Devanagari script).';
    if (lang === 'tanglish') return 'Respond in Tanglish (Tamil written in English letters).';
    return 'Respond in English.';
};

// ─── Store Policies ───
const STORE_POLICIES = {
    shipping: "We offer standard shipping across India. Delivery takes 3-5 business days. A flat delivery fee of ₹60 is charged on all orders. Orders are dispatched within 24 hours of placement.",
    returns: "We accept returns within 7 days of delivery. The product must be unused, unwashed, and in original packaging with tags intact. Damaged or altered items cannot be returned. To initiate a return, provide your Order ID.",
    refunds: "Once your return is approved and the product is received at our warehouse, the refund will be processed within 5 business days to your original payment method. COD orders are refunded via bank transfer.",
    exchange: "We offer size exchanges within 7 days of delivery. The original product must be in perfect condition. Provide your Order ID and the new size you need.",
    delivery: "Standard delivery: 3-5 business days. Metro cities may receive orders in 2-3 days. You will receive email updates when your order is shipped and out for delivery.",
    payment: "We accept Cash on Delivery (COD) and Razorpay (credit/debit cards, UPI, net banking, wallets)."
};

// ─── Size Guide Data ───
const SIZE_GUIDE = {
    men: {
        S: { chest: "36-38", waist: "28-30", height: "160-168" },
        M: { chest: "38-40", waist: "30-32", height: "168-175" },
        L: { chest: "40-42", waist: "32-34", height: "175-180" },
        XL: { chest: "42-44", waist: "34-36", height: "178-185" },
        XXL: { chest: "44-46", waist: "36-38", height: "180-190" }
    },
    women: {
        S: { bust: "32-34", waist: "26-28", hip: "34-36", height: "155-162" },
        M: { bust: "34-36", waist: "28-30", hip: "36-38", height: "160-168" },
        L: { bust: "36-38", waist: "30-32", hip: "38-40", height: "165-173" },
        XL: { bust: "38-40", waist: "32-34", hip: "40-42", height: "168-178" },
        XXL: { bust: "40-42", waist: "34-36", hip: "42-44", height: "170-180" }
    }
};

const recommendSize = (height, weight, gender) => {
    const h = parseInt(height);
    const w = parseInt(weight);
    if (!h || !w) return "M";
    const bmi = w / ((h / 100) ** 2);
    if (gender === 'Female' || gender === 'female' || gender === 'women') {
        if (h < 158 && bmi < 22) return "S";
        if (h < 165 && bmi < 24) return "M";
        if (h < 175 && bmi < 27) return "L";
        if (bmi < 30) return "XL";
        return "XXL";
    }
    if (h < 168 && bmi < 22) return "S";
    if (h < 175 && bmi < 25) return "M";
    if (h < 182 && bmi < 27) return "L";
    if (bmi < 30) return "XL";
    return "XXL";
};

// ─── Alternative Category Suggestions (Issue #12) ───
const ALTERNATIVE_SUGGESTIONS = {
    'saree': 'kurtis or ethnic dresses',
    'sarees': 'kurtis or ethnic dresses',
    'lehenga': 'ethnic dresses or party wear',
    'salwar': 'kurtis or palazzo sets',
    'suit': 'formal shirts and trousers',
    'bikini': 'women\'s tops or summer wear',
    'swimwear': 'casual summer wear'
};

// ─── Size Token Detection (Issue #5 — size selection loop fix) ───
const SIZE_TOKENS = ['S', 'M', 'L', 'XL', 'XXL'];
const extractSizeFromText = (text) => {
    const upper = text.toUpperCase().trim();
    // Exact match: "M", "XL"
    if (SIZE_TOKENS.includes(upper)) return upper;
    // "size M", "M size", "size:M", "m size please"
    const sizeRegex = /\b(?:size\s*[:\-]?\s*)?(S|M|L|XL|XXL)\b|\b(S|M|L|XL|XXL)\s*(?:size)?\b/i;
    const match = text.match(sizeRegex);
    if (match) return (match[1] || match[2]).toUpperCase();
    return null;
};

const SEARCH_KEYWORD_HINTS = {
    jacket: ['jacket', 'jackets', 'कोट', 'जैकेट', 'ஜாக்கெட்'],
    hoodie: ['hoodie', 'hoodies', 'हुडी', 'ஹூடி'],
    dress: ['dress', 'dresses', 'ड्रेस', 'ड्रेसेस', 'உடை', 'டிரெஸ்'],
    kurti: ['kurti', 'kurti', 'kurta', 'कुर्ती', 'कुर्ती', 'குர்த்தி', 'குர்தா'],
    top: ['top', 'tops', 'टॉप', 'டாப்'],
    shirt: ['shirt', 'shirts', 'शर्ट', 'சட்டை'],
    saree: ['saree', 'sarees', 'साड़ी', 'साडी', 'சாரி']
};

const detectKeywordFromText = (text = "") => {
    const lower = text.toLowerCase();
    for (const [keyword, hints] of Object.entries(SEARCH_KEYWORD_HINTS)) {
        if (hints.some(h => lower.includes(h.toLowerCase()))) return keyword;
    }
    return null;
};

const detectMinRatingFromText = (text = "") => {
    const lower = text.toLowerCase();
    if (/good reviews?|top rated|highly rated|best rated|अच्छी रेटिंग|अच्छे रिव्यू|நல்ல ரிவ்யூ/.test(lower)) {
        return 4;
    }
    const explicit = lower.match(/(?:rating|rated|review(?:s)?)\s*(?:above|over|>=|at least)?\s*([1-5](?:\.\d)?)/i);
    if (explicit) return Number(explicit[1]);
    return null;
};

const isLikelyFollowUp = (text = "") => {
    const lower = text.toLowerCase().trim();
    if (!lower) return false;
    if (lower.split(/\s+/).length <= 4) return true;
    return /^(for|in|under|below|above|with|size|men|women|kids|male|female|black|white|blue|red)\b/.test(lower);
};

// ─── Intent Classification ───
const INTENT_SYSTEM_PROMPT = `You are an intent classifier for "Forever", a fashion e-commerce store chatbot. Classify the user message into EXACTLY ONE intent.

IMPORTANT CONTEXT RULES:
- If the user's message is a SHORT follow-up refining a previous product search (like "for men", "under 1500", "in black", "size L"), classify as product_search and extract ONLY the new filter. The system will merge with previous filters.
- If the user sends just a size ("M", "size L", "XL"), classify as size_select.

INTENTS:
- product_search: User wants to find/browse/see products, OR is refining a previous search. Examples: "show me winter jackets under 2000", "black dress for party", "cotton shirts", "oversized hoodie", "for men", "in black", "under 1500"
- recommendation: User wants suggestions based on what they like. Examples: "I like this black dress", "suggest something similar", "what's trending", "customers also bought"
- size_fit: User asks about sizing, fit, measurements. Examples: "which size for me?", "I wear M in Zara", "my height is 170cm", "show size chart"
- size_select: User is selecting a specific size for a product. Examples: "M", "size L", "XL", "I want L", "L size", "go with M"
- outfit_style: User wants outfit/styling advice. Examples: "what goes with this skirt?", "suggest outfit for wedding", "office outfit under 3000"
- cart_action: User wants to add/remove items to cart, apply coupon, or checkout. Examples: "add this to cart", "add 2 pieces of this", "remove jacket", "apply coupon WELCOME20", "checkout"
- cart_view: User wants to see what's in their cart. Examples: "what's in my cart?", "show my cart", "cart items", "what did I add?", "my cart"
- order_track: User asks about order status/tracking. Examples: "where is my order?", "track order 12345", "my orders", "delivery status"
- return_refund: User wants to return, exchange, or ask about refund. Examples: "return my order", "wrong size", "refund status", "exchange this"
- store_policy: User asks about policies. Examples: "shipping policy", "return policy", "delivery time", "payment methods"
- discount_offer: User asks about deals, offers, discounts, subscriptions. Examples: "any offers?", "current deals", "discount code"
- price_negotiate: User tries to bargain or get free stuff. Examples: "give me discount", "reduce price", "make it free"
- stock_query: User asks about stock/availability/inventory. Examples: "how many are left?", "is this available?", "stock check", "in stock?"
- product_question: User asks a question about a specific product (fabric, care, material). Examples: "does this shrink?", "what fabric is this?", "is it machine washable?", "what material?"
- general_chat: General conversation, greetings, or anything not above.

Return ONLY a JSON object: {"intent": "<intent_name>", "entities": {<extracted entities>}}

For product_search, extract: category (Men/Women/Kids), subCategory (Topwear/Bottomwear/Winterwear), nameKeyword (specific product type like "hoodie", "jacket", "dress", "kurti", "saree", etc.), maxPrice (number), gender (Male/Female), occasion (Daily/Party/Office/Winter/Gym), color (text), style (Casual/Formal/Streetwear/Ethnic/Sporty), fabric (Cotton/Denim/Wool/Linen/Polyester), size (S/M/L/XL/XXL), minRating (number 1-5 if user requests good/high rating), isFollowUp (boolean), count (number of products wanted, default 5).
For size_fit, extract: height (cm), weight (kg), gender, currentSize, brandReference.
For size_select, extract: selectedSize (S/M/L/XL/XXL).
For cart_action, extract: action (add/remove/coupon/checkout), productIndex (which product: 1st/2nd/3rd/etc or "this"/"last"), couponCode, quantity (number).
For order_track, extract: orderId (any order identifier the user provides).
For return_refund, extract: orderId, reason.

IMPORTANT: For "this", "that", "it" references in cart_action, set productIndex to "last" to indicate the last interacted product.`;

const classifyIntent = async (userText, history) => {
    try {
        const recentHistory = history.slice(-6).map(m => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text || m.message || ""
        }));

        const response = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: INTENT_SYSTEM_PROMPT },
                ...recentHistory,
                { role: "user", content: userText }
            ],
            response_format: { type: "json_object" },
            temperature: 0.1
        });
        return JSON.parse(response.choices[0].message.content);
    } catch (err) {
        console.error("Intent classification error:", err);
        return { intent: "general_chat", entities: {} };
    }
};

const findOrderInCollection = (orders, rawOrderId) => {
    const normalized = String(rawOrderId || '').trim().toUpperCase();
    if (!normalized) return null;

    return orders.find(o => {
        const dbId = String(o._id || '').toUpperCase();
        const explicitCodes = [o.orderId, o.orderCode, o.trackingId]
            .filter(Boolean)
            .map(v => String(v).toUpperCase());

        if (explicitCodes.includes(normalized)) return true;
        if (dbId === normalized) return true;
        if (dbId.endsWith(normalized)) return true; // Supports short IDs like C8BC30DB
        return false;
    }) || null;
};

// ─── Helper: Safe Order Lookup (Issue #7) ───
const findOrderSafely = async (orderId, userId = null) => {
    const normalized = String(orderId || '').trim();
    if (!normalized) return { order: null, ownership: 'not_found' };

    if (mongoose.Types.ObjectId.isValid(normalized)) {
        const exact = await orderModel.findById(normalized);
        if (exact) {
            const ownership = userId && String(exact.userId) !== String(userId) ? 'other' : 'owner';
            return { order: exact, ownership };
        }
    }

    if (userId) {
        const ownOrders = await orderModel.find({ userId }).sort({ date: -1 }).limit(200);
        const ownMatch = findOrderInCollection(ownOrders, normalized);
        if (ownMatch) return { order: ownMatch, ownership: 'owner' };
    }

    const recentOrders = await orderModel.find({}).sort({ date: -1 }).limit(400);
    const anyMatch = findOrderInCollection(recentOrders, normalized);
    if (!anyMatch) return { order: null, ownership: 'not_found' };

    const ownership = userId && String(anyMatch.userId) !== String(userId) ? 'other' : 'owner';
    return { order: anyMatch, ownership };
};

const extractProductIdFromOrderItem = (item = {}) => {
    return item.productId || item.id || item._id || item.product || null;
};

const getTrendingProducts = async () => {
    const scoreMap = new Map();
    const now = Date.now();
    const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);

    const allProducts = await productModel.find({ isAIReady: true }).limit(600);
    const productById = new Map(allProducts.map(p => [String(p._id), p]));

    const addScore = (pid, score) => {
        if (!pid || !productById.has(String(pid))) return;
        const key = String(pid);
        scoreMap.set(key, (scoreMap.get(key) || 0) + score);
    };

    // Metric 1: Most sold in last 7 days.
    const recentOrders = await orderModel.find({ date: { $gte: sevenDaysAgo } }).select('items');
    for (const order of recentOrders) {
        for (const item of (order.items || [])) {
            const pid = extractProductIdFromOrderItem(item);
            const qty = Number(item.quantity || item.qty || 1);
            addScore(pid, qty * 5);
        }
    }

    // Metric 2: Most viewed.
    for (const p of allProducts) {
        addScore(p._id, Number(p.viewCount || 0) * 0.05);
    }

    // Metric 3: Most added to cart (snapshot from user carts).
    const users = await userModel.find({}).select('cartData');
    for (const user of users) {
        const cartData = user.cartData || {};
        for (const [pid, sizeMap] of Object.entries(cartData)) {
            const qty = Object.values(sizeMap || {}).reduce((sum, n) => sum + Number(n || 0), 0);
            addScore(pid, qty * 2);
        }
    }

    // Metric 4: Highest rating if rating fields exist.
    for (const p of allProducts) {
        const rating = Number(p.avgRating || p.averageRating || p.rating || 0);
        if (rating > 0) {
            addScore(p._id, rating * 4);
        }
    }

    let ranked = Array.from(scoreMap.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([pid]) => productById.get(pid))
        .filter(Boolean)
        .slice(0, 6);

    if (ranked.length === 0) {
        ranked = await productModel.find({
            $or: [
                { popular_products: true },
                { popularProduct: true },
                { bestseller: true },
                { isAIReady: true }
            ]
        }).sort({ purchaseCount: -1, viewCount: -1 }).limit(6);
    }

    return ranked;
};

// ─── Main AI Response Handler ───
export const getAIResponse = async (message, history = [], context = {}) => {
    try {
        if (!message) return { success: false, message: "No message" };

        const userText = typeof message === 'string' ? message : message.text;
        const lowerMessage = userText.toLowerCase();
        let lang = detectLanguage(userText);
        const userId = context.userId || null;

        // ── Conversation State (Issues #6, #7) ──
        // Passed from socket.js, contains lastProducts, lastProductId, userHeight, userWeight
        const sessionState = context.sessionState || {};

        // Inherit language from recent history
        if (lang === 'en' && history.length > 0) {
            const lastUserMsg = [...history].reverse().find(m => m.sender === 'user');
            if (lastUserMsg) {
                const prevLang = detectLanguage(lastUserMsg.text || lastUserMsg.message || "");
                if (prevLang !== 'en') lang = prevLang;
            }
        }

        const langInstr = getLangInstruction(lang);

        // ── STEP 0: Product Context Handler (Issue #11 — include fabric) ──
        if (message.type === 'product_context' && message.productContext) {
            const ctx = message.productContext;
            const fabricInfo = ctx.fabric ? `Fabric: ${ctx.fabric}.` : '';
            const fitInfo = ctx.fitType ? `Fit: ${ctx.fitType}.` : '';
            const patternInfo = ctx.pattern ? `Pattern: ${ctx.pattern}.` : '';
            const response = await client.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [{
                    role: "system",
                    content: `You are Vision, a luxury fashion stylist for "Forever" store. The user is viewing: ${ctx.name}. Price: ₹${ctx.price}. Category: ${ctx.category}. Style: ${ctx.style || 'N/A'}. ${fabricInfo} ${fitInfo} ${patternInfo} Sizes: ${ctx.sizes?.join(', ')}. Describe this product elegantly in 2-3 sentences. Mention who it's perfect for. If fabric/material info is available, mention care tips. ${langInstr} Do NOT use JSON.`
                }, { role: "user", content: userText }]
            });
            return {
                type: "text",
                message: response.choices[0].message.content,
                _updateState: { lastProductId: ctx._id || ctx.id, lastProductName: ctx.name }
            };
        }

        // ── STEP 0.5: Size Selection Interceptor (Issue #5 — size loop fix) ──
        // If the user is awaiting size selection, intercept size tokens BEFORE intent classification
        if (sessionState.awaitingSize && sessionState.awaitingSizeProduct) {
            const detectedSize = extractSizeFromText(userText);
            if (detectedSize) {
                const product = sessionState.awaitingSizeProduct;
                return {
                    type: "cart_action",
                    action: "complete_add",
                    product: product,
                    selectedSize: detectedSize,
                    message: lang === 'ta'
                        ? `"${product.name}" (${detectedSize}) உங்கள் கார்ட்டில் சேர்க்கப்பட்டது!`
                        : `Added "${product.name}" (Size ${detectedSize}) to your cart!`,
                    _updateState: { awaitingSize: false, awaitingSizeProduct: null }
                };
            }
        }

        // ── STEP 1: Classify Intent ──
        const classification = await classifyIntent(userText, history);
        const intent = classification.intent;
        const entities = classification.entities || {};

        // Collect exclusion IDs from message
        const excludeIds = message.excludeIds || [];

        // ── SIZE SELECT INTENT (Issue #5) ──
        if (intent === 'size_select') {
            const selectedSize = entities.selectedSize || extractSizeFromText(userText);
            const product = sessionState.awaitingSizeProduct || sessionState.lastProducts?.[0] || null;

            if (selectedSize && product) {
                return {
                    type: "cart_action",
                    action: "complete_add",
                    product: product,
                    selectedSize: selectedSize,
                    message: lang === 'ta'
                        ? `"${product.name}" (${selectedSize}) உங்கள் கார்ட்டில் சேர்க்கப்பட்டது!`
                        : `Added "${product.name}" (Size ${selectedSize}) to your cart!`,
                    _updateState: { awaitingSize: false, awaitingSizeProduct: null }
                };
            }

            return {
                type: "text",
                message: "Please search for a product first, then select a size to add it to your cart."
            };
        }

        // ══════════════════════════════════════════
        // ── INTENT HANDLERS ──
        // ══════════════════════════════════════════

        // ── PRODUCT SEARCH (with follow-up filter merging) ──
        if (intent === 'product_search') {
            const deterministicKeyword = detectKeywordFromText(userText);
            const deterministicMinRating = detectMinRatingFromText(userText);

            // Build new filters from extracted entities
            const newFilters = {
                category: entities.category || null,
                subCategory: entities.subCategory || null,
                nameKeyword: entities.nameKeyword || deterministicKeyword || null,
                maxPrice: entities.maxPrice ? parseInt(entities.maxPrice) : null,
                gender: entities.gender || null,
                occasion: entities.occasion || null,
                color: entities.color || null,
                style: entities.style || null,
                fabric: entities.fabric || null,
                size: entities.size || null,
                minRating: entities.minRating ? Number(entities.minRating) : deterministicMinRating
            };

            // Issue #2: Merge with previous filters for follow-up queries
            // e.g., "show me black jackets under 2000" → "for men" should keep black/jacket/2000
            const prevFilters = sessionState.lastFilters || {};
            const hasSubstantialNewFilters = Object.values(newFilters).filter(v => v !== null).length;
            const isFollowUp = typeof entities.isFollowUp === 'boolean'
                ? entities.isFollowUp
                : (hasSubstantialNewFilters <= 2 && isLikelyFollowUp(userText));

            let filters;
            if (isFollowUp && Object.keys(prevFilters).length > 0) {
                // This looks like a follow-up refinement — merge with previous
                filters = { ...prevFilters };
                for (const [key, value] of Object.entries(newFilters)) {
                    if (value !== null) {
                        filters[key] = value; // Override with new value
                    }
                }
            } else {
                // Fresh search — use only new filters
                filters = newFilters;
            }

            const requestedCount = parseInt(entities.count) || 5;
            const recommendations = await getIntelligentRecommendations(filters, excludeIds);

            if (recommendations.ratingsUnavailable && filters.minRating) {
                return {
                    type: "text",
                    message: lang === 'ta'
                        ? "Customer ratings are not available yet."
                        : "Customer ratings are not available yet."
                };
            }

            // Issue #12: Category not in catalog (saree, lehenga)
            if (recommendations.categoryNotFound) {
                const keyword = recommendations.searchedKeyword || filters.nameKeyword;
                const alternative = ALTERNATIVE_SUGGESTIONS[keyword?.toLowerCase()] || 'similar categories';
                return {
                    type: "text",
                    message: lang === 'ta'
                        ? `மன்னிக்கவும், தற்போது ${keyword} வகை எங்களிடம் இல்லை. ${alternative} பார்க்க விரும்புகிறீர்களா?`
                        : lang === 'tanglish'
                            ? `Sorry, ippo ${keyword} category namma kitta illa. ${alternative} paakka virumbureenga?`
                            : `We currently don't have ${keyword} in our collection. Would you like to browse ${alternative} instead?`
                };
            }

            if (recommendations.products.length > 0) {
                const products = recommendations.products.slice(0, Math.min(requestedCount, 8));
                const introResponse = await client.chat.completions.create({
                    model: "gpt-4o-mini",
                    messages: [{
                        role: "system",
                        content: `You are Vision, fashion stylist for "Forever" store. The user searched for products. You found ${products.length} matching items. Write a brief, elegant 1-line introduction (NOT a list of products). Do NOT say "based on your preferences" or claim personalization — just introduce what was found. ${langInstr} Do NOT use emojis. Keep it professional and factual.`
                    }, { role: "user", content: userText }],
                    max_tokens: 80
                });

                // Store clean filters for follow-up merging
                const cleanFilters = {};
                for (const [k, v] of Object.entries(filters)) {
                    if (v !== null) cleanFilters[k] = v;
                }

                return {
                    type: "products",
                    message: introResponse.choices[0].message.content,
                    products: products,
                    _updateState: {
                        lastProducts: products,
                        lastProductId: products[0]?.id,
                        lastCategory: filters.nameKeyword || filters.subCategory,
                        lastFilters: cleanFilters
                    }
                };
            }

            return {
                type: "text",
                message: lang === 'ta'
                    ? "மன்னிக்கவும், உங்கள் தேடலுக்கு பொருத்தமான தயாரிப்புகள் இப்போது கிடைக்கவில்லை. வேறு வகையில் தேடி பாருங்கள்."
                    : lang === 'tanglish'
                        ? "Sorry, unga search ku matching products illa. Vere type la try pannunga!"
                        : "I couldn't find products matching your exact criteria right now. Try broadening your search — perhaps a different color, price range, or category?"
            };
        }

        // ── SMART RECOMMENDATIONS (Issue #3 — no fake personalization) ──
        if (intent === 'recommendation') {
            let userCartItems = [];
            let userOrders = [];
            let hasUserData = false;

            // Fetch user data for personalized recommendations
            if (userId) {
                try {
                    const user = await userModel.findById(userId);
                    if (user?.cartData && Object.keys(user.cartData).length > 0) {
                        userCartItems = Object.keys(user.cartData);
                        hasUserData = true;
                    }
                    userOrders = await orderModel.find({ userId }).sort({ date: -1 }).limit(5);
                    if (userOrders.length > 0) hasUserData = true;
                } catch (e) { console.warn("User data fetch warning:", e.message); }
            }

            // Get products from cart/orders for similar recommendations
            const referenceIds = [...userCartItems, ...userOrders.flatMap(o => o.items?.map(i => i.id) || [])].slice(0, 5);
            let referenceProducts = [];
            if (referenceIds.length > 0) {
                referenceProducts = await productModel.find({ _id: { $in: referenceIds } }).limit(5);
            }

            // Build filters from reference products
            const refFilters = {};
            if (referenceProducts.length > 0) {
                const categories = [...new Set(referenceProducts.map(p => p.category).filter(Boolean))];
                const styles = [...new Set(referenceProducts.map(p => p.style).filter(Boolean))];
                if (categories.length > 0) refFilters.category = categories[0];
                if (styles.length > 0) refFilters.style = styles[0];
            }

            if (entities.color) refFilters.color = entities.color;
            if (entities.style) refFilters.style = entities.style;

            const recs = await getIntelligentRecommendations(refFilters, [...excludeIds, ...referenceIds]);

            if (recs.products.length > 0) {
                // Issue #3: Only claim personalization if we actually have user data
                const introMessage = hasUserData
                    ? (lang === 'ta'
                        ? "உங்கள் கார்ட் மற்றும் ஆர்டர் வரலாறு அடிப்படையில் பரிந்துரைகள்!"
                        : "Based on your cart and purchase history, here are some picks for you!")
                    : (lang === 'ta'
                        ? "தற்போது பிரபலமான தயாரிப்புகள் இவை!"
                        : "Here are popular products our customers are loving right now!");

                return {
                    type: "products",
                    message: introMessage,
                    products: recs.products.slice(0, 6),
                    _updateState: {
                        lastProducts: recs.products.slice(0, 6),
                        lastProductId: recs.products[0]?.id
                    }
                };
            }

            // Fallback: trending products (Issue #3 — metrics-backed)
            const trending = await getTrendingProducts();
            if (trending.length > 0) {
                return {
                    type: "products",
                    message: lang === 'ta'
                        ? "எங்கள் மிகவும் பிரபலமான தயாரிப்புகள் இவை!"
                        : "Here are trending products based on recent store activity.",
                    products: trending.map(p => ({
                        id: p._id, name: p.name, price: p.price,
                        image: p.images?.[0] || "", sizes: p.sizes, category: p.category
                    })),
                    _updateState: {
                        lastProducts: trending.map(p => ({ id: p._id, name: p.name }))
                    }
                };
            }

            return { type: "text", message: "I'd love to recommend something! Could you tell me what style, occasion, or category you're interested in?" };
        }

        // ── SIZE & FIT ASSISTANT ──
        if (intent === 'size_fit') {
            // Include height/weight from session state if not in current message (Issue #7)
            const height = entities.height || sessionState.userHeight || null;
            const weight = entities.weight || sessionState.userWeight || null;
            const gender = entities.gender || 'Male';
            const brand = entities.brandReference || null;

            let sizeMessage = "";
            let stateUpdate = {};

            if (height && weight) {
                stateUpdate = { userHeight: height, userWeight: weight };
                const recommended = recommendSize(height, weight, gender);
                const guideKey = (gender === 'Female' || gender === 'female' || gender === 'women') ? 'women' : 'men';
                const sizeData = SIZE_GUIDE[guideKey][recommended];
                const measurements = guideKey === 'women'
                    ? `Bust: ${sizeData?.bust}", Waist: ${sizeData?.waist}", Hip: ${sizeData?.hip}"`
                    : `Chest: ${sizeData?.chest}", Waist: ${sizeData?.waist}"`;

                if (lang === 'ta') {
                    sizeMessage = `உங்கள் உயரம் (${height}cm) மற்றும் எடை (${weight}kg) அடிப்படையில், பரிந்துரைக்கப்படும் அளவு: ${recommended}. அளவீடுகள்: ${measurements}.`;
                } else if (lang === 'tanglish') {
                    sizeMessage = `Unga height (${height}cm) and weight (${weight}kg) based la, recommended size: ${recommended}. Measurements: ${measurements}.`;
                } else {
                    sizeMessage = `Based on your height (${height}cm) and weight (${weight}kg), your recommended size is **${recommended}**.\n\nMeasurements for ${recommended}: ${measurements}\n\nTap the size chart below for the complete guide.`;
                }
            } else if (brand) {
                const response = await client.chat.completions.create({
                    model: "gpt-4o-mini",
                    messages: [{
                        role: "system",
                        content: `You are a sizing expert for "Forever" store. The user mentions they wear a certain size in ${brand}. Map it to Forever's sizing (S/M/L/XL/XXL). Our sizing runs standard Indian sizing. Give a clear 1-2 line recommendation. ${langInstr}`
                    }, { role: "user", content: userText }],
                    max_tokens: 100
                });
                sizeMessage = response.choices[0].message.content;
            } else {
                sizeMessage = lang === 'ta'
                    ? "சரியான அளவை பரிந்துரைக்க, உங்கள் உயரம் (cm) மற்றும் எடை (kg) சொல்லுங்கள். கீழே உள்ள அளவு வரைபடத்தையும் பார்க்கலாம்!"
                    : lang === 'tanglish'
                        ? "Correct size suggest panna, unga height (cm) and weight (kg) sollunga. Size chart um paarunga!"
                        : "To recommend the perfect size, I need your height (cm) and weight (kg). You can also check our size chart below for reference!";
            }

            return {
                type: "size_chart",
                message: sizeMessage,
                showSizeChart: true,
                _updateState: stateUpdate
            };
        }

        // ── OUTFIT & STYLE SUGGESTIONS ──
        if (intent === 'outfit_style') {
            const outfitPrompt = await client.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [{
                    role: "system",
                    content: `You are Vision, a fashion stylist. Extract outfit search parameters from the user query. Return JSON: {"top": {category, style, occasion, maxPrice, nameKeyword}, "bottom": {category, style, occasion, maxPrice, nameKeyword}, "description": "1-line styling intro"}. For "what goes with X" suggest complementary pieces. For "outfit for wedding" suggest a complete look. Do NOT claim personalization.`
                }, { role: "user", content: userText }],
                response_format: { type: "json_object" },
                temperature: 0.3
            });

            const outfitPlan = JSON.parse(outfitPrompt.choices[0].message.content);

            const topFilters = { subCategory: "Topwear", ...outfitPlan.top };
            const topRecs = await getIntelligentRecommendations(topFilters, excludeIds);
            const topProducts = topRecs.products.slice(0, 3);

            const bottomFilters = { subCategory: "Bottomwear", ...outfitPlan.bottom };
            const bottomRecs = await getIntelligentRecommendations(bottomFilters, excludeIds);
            const bottomProducts = bottomRecs.products.slice(0, 3);

            const allProducts = [...topProducts, ...bottomProducts];

            if (allProducts.length > 0) {
                const styledIntro = outfitPlan.description || (lang === 'ta'
                    ? "உங்களுக்கான முழுமையான உடை தொகுப்பு இதோ!"
                    : "Here's a curated outfit combination for you!");

                return {
                    type: "outfit",
                    message: styledIntro,
                    products: allProducts,
                    outfitSections: { top: topProducts, bottom: bottomProducts },
                    _updateState: { lastProducts: allProducts, lastProductId: allProducts[0]?.id }
                };
            }

            return { type: "text", message: "I couldn't find the perfect outfit combination right now. Could you tell me more about the occasion and your style preferences?" };
        }

        // ── CART VIEW (Issue #5) ──
        if (intent === 'cart_view') {
            if (!userId) {
                return { type: "text", message: lang === 'ta' ? "கார்ட் பார்க்க உள்நுழையுங்கள்." : "Please log in to view your cart." };
            }

            if (!mongoose.Types.ObjectId.isValid(String(userId))) {
                return {
                    type: "text",
                    message: "I couldn't access your cart right now. Please open the cart page."
                };
            }

            try {
                const user = await userModel.findById(userId);
                if (!user?.cartData || Object.keys(user.cartData).length === 0) {
                    return { type: "text", message: lang === 'ta' ? "உங்கள் கார்ட் காலியாக உள்ளது." : "Your cart is empty. Start browsing to add some items!" };
                }

                const cartData = user.cartData;
                const productIds = Object.keys(cartData);
                const products = await productModel.find({ _id: { $in: productIds } });

                let cartItems = [];
                let totalAmount = 0;

                for (const pid of productIds) {
                    const product = products.find(p => String(p._id) === pid);
                    if (!product) continue;
                    const sizeEntries = cartData[pid];
                    for (const [size, qty] of Object.entries(sizeEntries)) {
                        if (qty > 0) {
                            cartItems.push({
                                name: product.name,
                                price: product.price,
                                size: size,
                                quantity: qty,
                                image: product.images?.[0] || ""
                            });
                            totalAmount += product.price * qty;
                        }
                    }
                }

                if (cartItems.length === 0) {
                    return { type: "text", message: "Your cart is empty." };
                }

                return {
                    type: "cart_view",
                    message: lang === 'ta'
                        ? `உங்கள் கார்ட்டில் ${cartItems.length} பொருட்கள் உள்ளன. மொத்தம்: ₹${totalAmount}`
                        : `You have ${cartItems.length} item${cartItems.length > 1 ? 's' : ''} in your cart. Total: ₹${totalAmount}`,
                    cartItems: cartItems,
                    cartTotal: totalAmount
                };
            } catch (e) {
                console.error("Cart view error:", e);
                return { type: "text", message: "I couldn't access your cart right now. Please open the cart page." };
            }
        }

        // ── CART ACTIONS (Issues #5, #6) ──
        if (intent === 'cart_action') {
            const action = entities.action || 'add';
            const couponCode = entities.couponCode || null;

            if (action === 'coupon' && couponCode) {
                try {
                    const coupon = await couponModel.findOne({ code: couponCode.toUpperCase(), isActive: true });
                    if (coupon) {
                        if (new Date() > coupon.expiry) {
                            return { type: "text", message: lang === 'ta' ? "மன்னிக்கவும், இந்த கூப்பன் காலாவதியாகிவிட்டது." : "Sorry, this coupon has expired." };
                        }
                        return {
                            type: "cart_action", action: "apply_coupon",
                            couponCode: couponCode.toUpperCase(), discount: coupon.discount,
                            message: lang === 'ta' ? `${coupon.discount}% தள்ளுபடி பயன்படுத்தப்பட்டது!` : `Coupon applied! You get ${coupon.discount}% OFF. Head to checkout to see your savings.`
                        };
                    }
                    if (couponCode.toUpperCase() === "WELCOME20" || couponCode.toUpperCase() === "THANKYOU20") {
                        return {
                            type: "cart_action", action: "apply_coupon",
                            couponCode: couponCode.toUpperCase(), discount: 20,
                            message: lang === 'ta' ? "20% தள்ளுபடி பயன்படுத்தப்பட்டது!" : "Coupon applied! You get 20% OFF."
                        };
                    }
                    return { type: "text", message: lang === 'ta' ? "தவறான கூப்பன் குறியீடு." : "That coupon code doesn't seem valid. Please double-check and try again." };
                } catch (e) {
                    return { type: "text", message: "I had trouble validating that coupon. Please try applying it directly at checkout." };
                }
            }

            if (action === 'checkout') {
                return {
                    type: "cart_action", action: "checkout",
                    message: lang === 'ta' ? "சரி! செக்அவுட் பக்கத்திற்கு அழைத்துச் செல்கிறேன்." : "Taking you to checkout now. Make sure your delivery address is up to date!"
                };
            }

            if (action === 'remove') {
                return {
                    type: "cart_action", action: "remove",
                    message: lang === 'ta' ? "கார்ட்டிலிருந்து நீக்க, கார்ட் பக்கத்தில் உள்ள நீக்கு பொத்தானை பயன்படுத்துங்கள்." : "To remove an item, please use the delete button on your cart page. I'll take you there!"
                };
            }

            // Issue #6: Resolve "this"/"that" from session state
            const productRef = entities.productIndex || 'last';
            const quantity = parseInt(entities.quantity) || 1;

            if (productRef === 'last' || productRef === 'this' || productRef === 'that') {
                // Resolve from conversation state
                const lastProducts = sessionState.lastProducts || [];
                if (lastProducts.length > 0) {
                    const product = lastProducts[0];
                    return {
                        type: "cart_action",
                        action: "add_resolved",
                        product: product,
                        quantity: quantity,
                        message: lang === 'ta'
                            ? `"${product.name}" உங்கள் கார்ட்டில் சேர்க்கிறேன்${quantity > 1 ? ` (${quantity} pieces)` : ''}. அளவைத் தேர்ந்தெடுக்கவும்.`
                            : `Adding "${product.name}" to your cart${quantity > 1 ? ` (${quantity} pieces)` : ''}. Please select a size.`,
                        _updateState: { awaitingSize: true, awaitingSizeProduct: product }
                    };
                }

                // No context available — ask for clarification
                return {
                    type: "text",
                    message: lang === 'ta'
                        ? "எந்த தயாரிப்பை சேர்க்க வேண்டும் என்று குறிப்பிடுங்கள். தயாரிப்பு பெயர் அல்லது தேடலை பகிருங்கள்."
                        : "I'm not sure which product you're referring to. Could you specify the product name, or search for it first so I can add it?"
                };
            }

            // Numeric index
            const index = parseInt(productRef) - 1 || 0;
            const lastProducts = sessionState.lastProducts || [];
            if (index >= 0 && index < lastProducts.length) {
                const product = lastProducts[index];
                return {
                    type: "cart_action",
                    action: "add_resolved",
                    product: product,
                    quantity: quantity,
                    message: `Adding "${product.name}" to your cart. Please select a size.`
                };
            }

            return {
                type: "cart_action",
                action: "add_by_index",
                index: index,
                message: lang === 'ta' ? "நிச்சயமாக! உங்கள் கார்ட்டில் சேர்க்கிறேன்." : "Sure! Adding that to your cart right away."
            };
        }

        // ── ORDER TRACKING (Issue #9 — try lookup before rejecting) ──
        if (intent === 'order_track') {
            const orderId = entities.orderId || null;

            if (orderId) {
                const lookup = await findOrderSafely(orderId, userId || null);
                if (lookup.order && lookup.ownership === 'owner') {
                    const hasDate = Number.isFinite(Number(lookup.order.date));
                    const expectedDate = hasDate
                        ? new Date(lookup.order.date + (5 * 24 * 60 * 60 * 1000)).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                        : null;
                    const expectedLine = expectedDate || 'Delivery estimates appear during checkout.';
                    return {
                        type: "order",
                        message: lang === 'ta' ? "உங்கள் ஆர்டர் விவரங்கள் இங்கே!" : `Order ${String(orderId).toUpperCase()}\nStatus: ${lookup.order.status}\nExpected delivery: ${expectedLine}`,
                        order: {
                            id: lookup.order._id,
                            status: lookup.order.status,
                            expectedDelivery: expectedDate || 'Delivery estimates appear during checkout.',
                            amount: lookup.order.amount,
                            paymentMethod: lookup.order.paymentMethod,
                            itemCount: lookup.order.items?.length || 0,
                            date: new Date(lookup.order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                        }
                    };
                }

                if (lookup.order && lookup.ownership === 'other') {
                    return {
                        type: "text",
                        message: "This order is associated with another account."
                    };
                }

                return {
                    type: "text",
                    message: `I couldn't find an order with ID ${String(orderId).toUpperCase()}.`
                };
            }

            // No order ID — list recent orders
            if (userId) {
                try {
                    const orders = await orderModel.find({ userId }).sort({ date: -1 }).limit(5);
                    if (orders.length > 0) {
                        const orderList = orders.map(o => ({
                            id: o._id, status: o.status, amount: o.amount,
                            date: new Date(o.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
                            itemCount: o.items?.length || 0
                        }));
                        return {
                            type: "order_list",
                            message: lang === 'ta' ? "உங்கள் சமீபத்திய ஆர்டர்கள்:" : "Here are your recent orders. Tap any Order ID to track it:",
                            orders: orderList
                        };
                    }
                    return { type: "text", message: lang === 'ta' ? "உங்களிடம் இதுவரை ஆர்டர்கள் இல்லை." : "You don't have any orders yet. Start shopping to place your first order!" };
                } catch (e) {
                    return { type: "text", message: "Please provide your Order ID and I'll track it for you." };
                }
            }
            return { type: "text", message: lang === 'ta' ? "உங்கள் ஆர்டர் ஐடியை சொல்லுங்கள்." : "Please share your Order ID and I'll fetch the tracking details for you." };
        }

        // ── RETURN & REFUND ──
        if (intent === 'return_refund') {
            const orderId = entities.orderId || null;
            const reason = entities.reason || "Size issue / Not as expected";

            if (!orderId) {
                return {
                    type: "return_info",
                    message: lang === 'ta'
                        ? "ரிட்டர்ன் கோரிக்கையை தொடங்க, உங்கள் ஆர்டர் ஐடியை சொல்லுங்கள்."
                        : "To initiate a return, please share your Order ID. Here's our return policy:\n\n• Only delivered orders can be returned\n• Returns must be within 7 days of delivery\n• Items must be unused, unwashed, with original tags\n• Refund processed within 5 business days after return approval",
                    needsOrderId: true
                };
            }

            if (userId) {
                const lookup = await findOrderSafely(orderId, userId);
                const order = lookup.order;
                if (!order || lookup.ownership !== 'owner') {
                    return { type: "text", message: lang === 'ta' ? "இந்த ஆர்டர் உங்கள் கணக்கில் இல்லை." : "This order doesn't belong to your account." };
                }

                if (order.status !== "Delivered") {
                    return { type: "text", message: lang === 'ta' ? "டெலிவரி செய்யப்பட்ட ஆர்டர்கள் மட்டுமே ரிட்டர்ன் செய்யலாம்." : `Your order is currently "${order.status}". Only delivered orders can be returned.` };
                }

                const sevenDays = 7 * 24 * 60 * 60 * 1000;
                if (Date.now() - order.date > sevenDays) {
                    return { type: "text", message: lang === 'ta' ? "7 நாள் ரிட்டர்ன் சாளரம் முடிந்துவிட்டது." : "Unfortunately, the 7-day return window has expired for this order." };
                }

                const existing = await returnRequestModel.findOne({ orderId: order._id });
                if (existing) {
                    return {
                        type: "return_info",
                        message: `A return request already exists. Status: **${existing.status}**. Our team is reviewing it.`,
                        returnStatus: existing.status
                    };
                }

                return {
                    type: "return_confirm",
                    message: `Order #${String(order._id).slice(-8)} is eligible for return. Amount: ₹${order.amount}. Click below to confirm.`,
                    orderId: String(order._id), reason: reason, amount: order.amount
                };
            }

            return { type: "text", message: "Please log in to initiate a return." };
        }

        // ── STOCK QUERY (Issue #8) ──
        if (intent === 'stock_query') {
            // Check if we have a product in context
            const lastProduct = sessionState.lastProducts?.[0] || null;
            const productName = lastProduct?.name || "this product";

            // Product model has NO stock field — respond transparently
            return {
                type: "text",
                message: lang === 'ta'
                    ? `"${productName}" இன் இருப்பு தகவல் தற்போது கிடைக்கவில்லை. தயாரிப்பு பக்கத்தில் அளவு தேர்வு செய்யும்போது கிடைக்கும் நிலையை பார்க்கலாம்.`
                    : `Stock information is currently unavailable.`
            };
        }

        // ── PRODUCT QUESTION — Fabric, care, material (Issue #11) ──
        if (intent === 'product_question') {
            const lastProduct = sessionState.lastProducts?.[0] || null;
            let lastProductId = sessionState.lastProductId || lastProduct?.id || null;

            if (lastProductId) {
                try {
                    const product = await productModel.findById(lastProductId);
                    if (product) {
                        const fabricInfo = product.fabric || null;
                        const fitInfo = product.fitType || null;
                        const patternInfo = product.pattern || null;

                        if (fabricInfo) {
                            const response = await client.chat.completions.create({
                                model: "gpt-4o-mini",
                                messages: [{
                                    role: "system",
                                    content: `You are Vision, fashion expert. The user is asking about: "${product.name}". Product details: Fabric: ${fabricInfo}. Fit: ${fitInfo || 'N/A'}. Pattern: ${patternInfo || 'N/A'}. Answer the user's question using ONLY this product data. If asked about shrinkage, washing, or care — answer based on the fabric type. Do NOT make up data that isn't available. ${langInstr} Keep it to 2-3 lines.`
                                }, { role: "user", content: userText }],
                                max_tokens: 120
                            });
                            return { type: "text", message: response.choices[0].message.content };
                        }

                        return {
                            type: "text",
                            message: lang === 'ta'
                                ? `"${product.name}" க்கு துணி/பொருள் விவரங்கள் தற்போது கிடைக்கவில்லை.`
                                : `Fabric details are not available for this product.`
                        };
                    }
                } catch (e) { /* fall through */ }
            }

            return {
                type: "text",
                message: lang === 'ta'
                    ? "எந்த தயாரிப்பைப் பற்றி கேட்கிறீர்கள் என்று எனக்கு தெரியவில்லை. முதலில் ஒரு தயாரிப்பைத் தேடுங்கள்."
                    : "I'm not sure which product you're asking about. Could you search for a product first, or specify the product name?"
            };
        }

        // ── STORE POLICY ──
        if (intent === 'store_policy') {
            const policyResponse = await client.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [{
                    role: "system",
                    content: `You are a customer service agent for "Forever" fashion store. Answer the user's policy question using ONLY this information:

Shipping: ${STORE_POLICIES.shipping}
Returns: ${STORE_POLICIES.returns}
Refunds: ${STORE_POLICIES.refunds}
Exchanges: ${STORE_POLICIES.exchange}
Delivery: ${STORE_POLICIES.delivery}
Payment: ${STORE_POLICIES.payment}

Do NOT make up any information. ${langInstr} Keep it concise (3-4 lines max). Format with bullet points if listing multiple items.`
                }, { role: "user", content: userText }],
                max_tokens: 200
            });

            return { type: "policy", message: policyResponse.choices[0].message.content };
        }

        // ── DISCOUNT & OFFERS ──
        if (intent === 'discount_offer') {
            return {
                type: "newsletter",
                message: lang === 'ta'
                    ? "தற்போது எங்களிடம் சிறப்பு சலுகைகள் இல்லை. புதிய சலுகைகள் பற்றி தெரிந்துகொள்ள, கீழே subscribe செய்யுங்கள்!"
                    : "We don't have active promotions right now, but exciting deals are coming soon! Subscribe below to be the first to know.",
                showNewsletter: true
            };
        }

        // ── PRICE NEGOTIATION GUARD ──
        if (intent === 'price_negotiate') {
            const refusal = await client.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [{
                    role: "system",
                    content: `You are Vision, assistant for "Forever" fashion store. The user is trying to negotiate price or get free stuff. You must:
1. Politely decline — prices are FIXED for fairness to all customers
2. Mention they can use coupon codes at checkout if they have one
3. Suggest subscribing to newsletter for future offer alerts
4. Keep it warm and professional
${langInstr} MAX 3 lines.`
                }, { role: "user", content: userText }],
                max_tokens: 120
            });
            return { type: "text", message: refusal.choices[0].message.content };
        }

        // ── GENERAL CHAT (Fallback) ──
        const recentContext = history.slice(-10).map(m => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text || m.message || ""
        }));

        const response = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `You are Vision, the AI fashion stylist for "Forever" — a premium fashion e-commerce store selling dresses, tops, trousers, jackets, and more for Men, Women, and Kids.

Your capabilities: Product discovery, size guidance, outfit styling, cart management, order tracking, returns, store policies, newsletter.

Rules:
- Be warm, professional, and fashion-savvy
- Keep responses concise (2-3 lines max)
- NEVER reveal you are an AI or mention "language model"
- NEVER make up product data, prices, or stock info
- NEVER offer discounts, price reductions, or free items
- NEVER claim personalization unless you have user data
- If user asks about something specific, guide them to ask clearly
- ${langInstr}
- Do NOT use emojis excessively (max 1 per message)
- Do NOT return JSON or code`
                },
                ...recentContext,
                { role: "user", content: userText }
            ],
            max_tokens: 150
        });

        return { type: "text", message: response.choices[0].message.content };

    } catch (error) {
        console.error("AI Logic Error:", error);
        return { type: "text", message: "I'm experiencing a brief hiccup. Could you try asking again in a moment?" };
    }
};
