import mongoose from "mongoose";

const chatSessionSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    mode: { type: String, enum: ["ai", "human"], default: "ai" },
    messages: [
        {
            sender: { type: String, enum: ["user", "ai", "admin", "system"], required: true },
            text: { type: String },
            type: {
                type: String,
                enum: ["text", "products", "order", "order_list", "action", "size_chart", "newsletter", "return_info", "return_confirm", "policy", "outfit", "cart_action", "cart_view", "mode_switch", "product_context"],
                default: "text"
            },
            message: { type: String },
            products: { type: mongoose.Schema.Types.Mixed },
            order: { type: mongoose.Schema.Types.Mixed },
            orders: { type: mongoose.Schema.Types.Mixed },
            outfitSections: { type: mongoose.Schema.Types.Mixed },
            showSizeChart: { type: Boolean },
            showNewsletter: { type: Boolean },
            needsOrderId: { type: Boolean },
            returnStatus: { type: String },
            orderId: { type: String },
            reason: { type: String },
            amount: { type: Number },
            action: { type: String },
            couponCode: { type: String },
            discount: { type: Number },
            mode: { type: String },
            // New fields for cart_view and add_resolved
            cartItems: { type: mongoose.Schema.Types.Mixed },
            cartTotal: { type: Number },
            product: { type: mongoose.Schema.Types.Mixed },
            quantity: { type: Number },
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
