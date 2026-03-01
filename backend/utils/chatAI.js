import client from "./openaiClient.js";
import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";

import { getIntelligentRecommendations } from "./recommendationEngine.js";

// Helper for language detection
const detectLanguage = (text) => {
    const tamilRegex = /[\u0B80-\u0BFF]/;
    const tanglishKeywords = ['vaanga', 'ponga', 'enna', 'yeppo', 'pannunga', 'kodu', 'kaatu', 'sema', 'super', 'nalla', 'solunga', 'idhu', 'epadi'];
    const lower = text.toLowerCase();

    // Explicit request checks
    if (lower.includes('tamil') || lower.includes('tamizh')) return 'ta';
    if (lower.includes('tanglish')) return 'tanglish';

    if (tamilRegex.test(text)) return 'ta';
    if (tanglishKeywords.some(kw => lower.includes(kw))) return 'tanglish';
    return 'en';
};

export const getAIResponse = async (message, history = []) => {
    try {
        if (!message) return { success: false, message: "No message" };

        const userText = typeof message === 'string' ? message : message.text;
        const lowerMessage = userText.toLowerCase();
        let lang = detectLanguage(userText);

        // Inherit language from history if current is 'en' but user previously spoke Tamil/Tanglish
        if (lang === 'en' && history.length > 0) {
            const lastUserMsg = [...history].reverse().find(m => m.sender === 'user');
            if (lastUserMsg) {
                const prevLang = detectLanguage(lastUserMsg.text || lastUserMsg.message);
                if (prevLang !== 'en') lang = prevLang;
            }
        }

        // --- STEP 0: PRODUCT CONTEXT HANDLER ---
        if (message.type === 'product_context' || (history.length > 0 && history[history.length - 1].type === 'product_context')) {
            const ctx = message.productContext || history.find(h => h.type === 'product_context')?.productContext;

            if (ctx) {
                const response = await client.chat.completions.create({
                    model: "gpt-4o-mini",
                    messages: [
                        {
                            role: "system",
                            content: `You are Vision, a luxury fashion stylist. 
                            The user is asking about: ${ctx.name}.
                            Price: ${ctx.price}. Category: ${ctx.category}. Gender: ${ctx.gender}. Style: ${ctx.style}.
                            Sizes: ${ctx.sizes.join(', ')}.
                            
                            Instructions:
                            - Describe this product elegantly in 2-3 sentences.
                            - Mention who it's best for based on its style and gender.
                            - Respond in ${lang === 'ta' ? 'Tamil' : (lang === 'tanglish' ? 'Tanglish' : 'English')}.
                            - DO NOT use emojis or JSON.
                            - Keep it professional and high-end.`
                        },
                        { role: "user", content: userText }
                    ]
                });

                return {
                    type: "text",
                    message: response.choices[0].message.content
                };
            }
        }

        // --- STEP 1: ORDER TRACKING ---
        const orderIdMatch = userText.match(/[A-Z0-9]{6,}/);
        if (orderIdMatch && (lowerMessage.includes('order') || lowerMessage.includes('track'))) {
            const order = await orderModel.findById(orderIdMatch[0]);
            if (order) {
                const expectedDate = new Date(order.date + (5 * 24 * 60 * 60 * 1000)).toDateString();
                return {
                    type: "order",
                    message: lang === 'ta' ? "உங்கள் ஆர்டர் விவரங்கள் இங்கே உள்ளன!" : (lang === 'tanglish' ? "Ungal order details idho! ✨" : "Here are your order details! ✨"),
                    order: { status: order.status, expectedDelivery: expectedDate }
                };
            }
        }

        // --- STEP 2: ADD TO CART ACTION ---
        if (lowerMessage.includes('add') && (lowerMessage.includes('first') || lowerMessage.includes('1st') || lowerMessage.includes('second') || lowerMessage.includes('2nd'))) {
            let index = lowerMessage.includes('first') || lowerMessage.includes('1st') ? 0 : 1;
            return {
                type: "action",
                action: "add_by_index",
                index: index,
                message: lang === 'ta' ? "நிச்சயமாக! உங்கள் கார்ட்டில் சேர்க்கிறேன்." : (lang === 'tanglish' ? "Sure! Cart la sethuduren. 🛒" : "Sure! Adding that to your cart. 🛒")
            };
        }

        // --- STEP 3: PRODUCT SEARCH / RECOMMENDATION ---
        const searchKeywords = ['show', 'find', 'kurti', 'shirt', 'dress', 'men', 'women', 'kid', 'under', 'below', 'less than', 'suggest', 'recommend', 'winter', 'summer', 'look', 'style', 'clothes', 'solunga', 'kaatu'];
        const isSearch = searchKeywords.some(kw => lowerMessage.includes(kw));

        if (isSearch) {
            const extractionResponse = await client.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [{
                    role: "system",
                    content: `Extract fashion entities: {category, subCategory, maxPrice, gender, occasion, color, style, skinTone (Dark|Medium|Light), bodyType (Heavy|Slim|Athletic), ageGroup (Child|Adult)}. Return ONLY JSON.`
                }, { role: "user", content: userText }],
                response_format: { type: "json_object" }
            });

            const filters = JSON.parse(extractionResponse.choices[0].message.content);

            // Collect exclusion IDs (current product and cart items)
            const excludeIds = message.excludeIds || [];
            if (message.type === 'product_context' && message.productContext?.id) {
                excludeIds.push(message.productContext.id);
            }

            const recommendations = await getIntelligentRecommendations(filters, excludeIds);

            if (recommendations.products.length > 0) {
                let introMessage = recommendations.isComplementary
                    ? (lang === 'ta' ? "இதை இன்னும் அழகாக்க சில பரிந்துரைகள்!" : (lang === 'tanglish' ? "Idhu kooda idhelaam nalla irukum! ✨" : "To complete your look, I've curated these perfect companions! ✨"))
                    : (lang === 'ta' ? "உங்களுக்காக சில சிறந்த தேர்வுகள்!" : (lang === 'tanglish' ? "Ungaluku pudicha options idho! 💖" : "Based on your profile, I've curated these perfect picks! 💖"));

                return {
                    type: "products",
                    message: introMessage,
                    products: recommendations.products,
                    personalization: {
                        colors: recommendations.colors,
                        styles: recommendations.styles,
                        fits: recommendations.fits
                    }
                };
            }
        }

        // --- STEP 4: GENERAL CHAT ---
        const response = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `You are a professional fashion store assistant named Vision. 
                    - Respond strictly in ${lang === 'ta' ? 'Tamil' : (lang === 'tanglish' ? 'Tanglish' : 'English')}.
                    - NEVER say you can only assist in English. You ARE multi-lingual.
                    - If user asks in Tamil, reply in Tamil. If user asks in Tanglish, reply in Tanglish.
                    - DO NOT return JSON or code in your message content. 
                    - DO NOT use emojis.
                    - Keep your tone professional and helpful.
                    - MAX 2 lines.`
                },
                ...history.slice(-3).map(m => ({
                    role: m.sender === "user" ? "user" : "assistant",
                    content: m.text || m.message
                })),
                { role: "user", content: userText }
            ]
        });

        return {
            type: "text",
            message: response.choices[0].message.content
        };

    } catch (error) {
        console.error("AI Logic Error:", error);
        return {
            type: "text",
            message: "I'm having a bit of trouble thinking right now. Could you ask me again in a second?"
        };
    }
};
