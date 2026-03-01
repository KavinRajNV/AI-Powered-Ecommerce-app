import mongoose from "mongoose";

const personalizationSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    profileName: { type: String, required: true },
    imageUrl: { type: String, required: true },
    gender: { type: String, required: true },
    ageGroup: { type: String, required: true },
    skinTone: { type: String, required: true },
    bodyType: { type: String, required: true },
    height: { type: Number, required: true },
    weight: { type: Number, required: true },
    createdAt: { type: Number, required: true, default: Date.now }
});

const personalizationModel = mongoose.models.personalization || mongoose.model("personalization", personalizationSchema);

export default personalizationModel;
