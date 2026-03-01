import mongoose from "mongoose";

const exchangeRequestSchema = new mongoose.Schema({
    orderId: { type: String, required: true },
    userId: { type: String, required: true },
    newSize: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    date: { type: Number, default: Date.now }
});

const exchangeRequestModel = mongoose.models.exchangeRequest || mongoose.model("exchangeRequest", exchangeRequestSchema);
export default exchangeRequestModel;
