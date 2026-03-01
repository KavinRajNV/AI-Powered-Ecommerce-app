import mongoose from "mongoose";

const profileSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    name: { type: String, required: true },
    gender: { type: String, required: true },
    ageGroup: { type: String, required: true },
    height: { type: Number, required: true },
    weight: { type: Number, required: true },
    bodyType: { type: String, required: true },
    skinTone: { type: String, required: true },
    // Expanded Intelligent Fields
    preferredSize: { type: String, default: "" },
    stylePreference: { type: String, default: "" },
    occasion: { type: String, default: "" },
    budgetRange: { type: String, default: "" },
    profileType: { type: String, default: "Me" }, // Me, Friend, Family
    image: { type: String, required: true }, // Base64 or Cloudinary URL
    createdAt: { type: Number, required: true, default: Date.now }
});

const profileModel = mongoose.models.profile || mongoose.model("profile", profileSchema);

export default profileModel;
