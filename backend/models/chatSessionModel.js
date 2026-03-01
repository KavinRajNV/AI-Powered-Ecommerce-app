import mongoose from "mongoose";

const chatSessionSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    mode: { type: String, enum: ["ai", "human"], default: "ai" },
    messages: [
        {
            sender: { type: String, enum: ["user", "ai", "admin"], required: true },
            // For plain text messages (user/admin/simple AI)
            text: { type: String },
            // For rich AI responses
            type: { type: String, enum: ["text", "products", "order", "action"], default: "text" },
            message: { type: String },
            products: { type: mongoose.Schema.Types.Mixed },
            order: { type: mongoose.Schema.Types.Mixed },
            timestamp: { type: Number, default: Date.now },
            seen: { type: Boolean, default: false }
        }
    ],
    status: { type: String, enum: ["active", "closed"], default: "active" },
    lastMessage: { type: String },
    updatedAt: { type: Number, default: Date.now }
});

const chatSessionModel = mongoose.models.chatSession || mongoose.model("chatSession", chatSessionSchema);

export default chatSessionModel;
