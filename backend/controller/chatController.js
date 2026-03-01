import { getAIResponse } from "../utils/chatAI.js";

// Helper for language detection
const detectLanguage = (text) => {
    const tamilRegex = /[\u0B80-\u0BFF]/;
    const tanglishKeywords = ['vaanga', 'ponga', 'enna', 'yeppo', 'pannunga', 'kodu', 'kaatu', 'sema', 'super', 'nalla'];
    const lower = text.toLowerCase();
    if (tamilRegex.test(text)) return 'ta';
    if (tanglishKeywords.some(kw => lower.includes(kw))) return 'tanglish';
    return 'en';
};

const chatWithAI = async (req, res) => {
    try {
        const { message, messages: history } = req.body;
        if (!message) return res.json({ success: false, message: "No message" });

        const aiResponse = await getAIResponse(message, history);
        res.json(aiResponse);

    } catch (error) {
        console.error("Chat Error:", error);
        res.json({ success: false, message: "Store servers are busy! Please try again in a bit." });
    }
};

export { chatWithAI };
