import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
    orderId: { type: String, required: true },
    userId: { type: String, required: true },
    ratings: {
        quality: { type: Number, required: true, min: 1, max: 5 },
        fit: { type: Number, required: true, min: 1, max: 5 },
        comfort: { type: Number, required: true, min: 1, max: 5 },
        delivery: { type: Number, required: true, min: 1, max: 5 },
        overall: { type: Number, required: true, min: 1, max: 5 }
    },
    review: { type: String, default: "" },
    date: { type: Date, default: Date.now }
});

const feedbackModel = mongoose.models.feedback || mongoose.model('feedback', feedbackSchema);

export default feedbackModel;
