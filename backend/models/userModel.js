import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    cartData: { type: Object, default: {} },

    // USER INTELLIGENCE FIELDS (Primary Profile)
    skinTone: { type: String, default: "" },
    bodyType: { type: String, default: "" },
    ageGroup: { type: String, default: "" },
    gender: { type: String, default: "" },
    lastSuggestion: { type: String, default: "" },

    // MULTI-PROFILE SUPPORT
    profiles: [
        {
            name: { type: String },
            skinTone: { type: String },
            bodyType: { type: String },
            ageGroup: { type: String },
            gender: { type: String },
            createdAt: { type: Number, default: Date.now }
        }
    ]
}, { minimizeChoices: true, timestamps: true })

const userModel = mongoose.models.user || mongoose.model('user', userSchema);

export default userModel;