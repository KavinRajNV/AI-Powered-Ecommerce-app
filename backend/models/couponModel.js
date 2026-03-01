import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true },
    discount: { type: Number, required: true }, // Percentage (e.g. 20 for 20%)
    expiry: { type: Date, required: true },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

const couponModel = mongoose.models.coupon || mongoose.model('coupon', couponSchema);
export default couponModel;
