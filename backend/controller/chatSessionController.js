import chatSessionModel from "../models/chatSessionModel.js";

const getChatHistory = async (req, res) => {
    try {
        const { userId } = req.params;
        const session = await chatSessionModel.findOne({ userId, status: "active" });

        if (!session) {
            return res.json({ success: true, messages: [], mode: "ai" });
        }

        res.json({
            success: true,
            messages: session.messages.slice(-50), // Return last 50
            mode: session.mode
        });
    } catch (error) {
        console.error("Get Chat History Error:", error);
        res.json({ success: false, message: error.message });
    }
};

const switchChatMode = async (req, res) => {
    try {
        const { userId, mode } = req.body;
        const session = await chatSessionModel.findOneAndUpdate(
            { userId, status: "active" },
            { mode },
            { new: true, upsert: true }
        );
        res.json({ success: true, mode: session.mode });
    } catch (error) {
        console.error("Switch Mode Error:", error);
        res.json({ success: false, message: error.message });
    }
};

const getActiveSessions = async (req, res) => {
    try {
        // Admin view: list all active sessions
        const sessions = await chatSessionModel.find({ status: "active" }).sort({ updatedAt: -1 });
        res.json({ success: true, sessions });
    } catch (error) {
        console.error("Get Active Sessions Error:", error);
        res.json({ success: false, message: error.message });
    }
};

export { getChatHistory, switchChatMode, getActiveSessions };
