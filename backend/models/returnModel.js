import mongoose from "mongoose";

const returnRequestSchema = new mongoose.Schema({
    orderId: { type: String, required: true },
    userId: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    date: { type: Number, default: Date.now }
});

const returnRequestModel = mongoose.models.returnRequest || mongoose.model("returnRequest", returnRequestSchema);
export default returnRequestModel;
