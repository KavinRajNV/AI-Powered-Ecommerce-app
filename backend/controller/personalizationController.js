import userModel from "../models/userModel.js";
import { predictSkinTone } from "../utils/skinToneService.js";
import { colorMap, getBodyFit, getStyle, getRandomItems } from "../utils/fashionRules.js";

const getPersonalizedRecommendations = async (req, res) => {
    try {
        const { userId, bodyType, age, gender, imagePath } = req.body;

        if (!userId) {
            return res.json({ success: false, message: "User ID is required" });
        }

        // 1. Get Skin Tone using ML Model (Step 1 & 2 handled in service)
        let skinTone = "Medium";
        if (imagePath) {
            const mlResult = await predictSkinTone(imagePath);
            skinTone = mlResult.skinTone;
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // Helper to generate a unique string for a recommendation set
        const getSuggestionKey = (colors, fits, styles) => {
            return [...colors, ...fits, ...styles].sort().join("|");
        };

        let colors, fits, styles, suggestionKey;
        let attempts = 0;
        const MAX_ATTEMPTS = 5;

        // STEP 7 & 8: Add Randomness and Prevent Repetition
        do {
            colors = getRandomItems(colorMap[skinTone] || colorMap.Medium, 3);
            fits = getRandomItems(getBodyFit(bodyType || user.bodyType || "Average"), 3);
            styles = getRandomItems(getStyle(age || user.ageGroup || 25, gender || user.gender || "Male"), 3);

            suggestionKey = getSuggestionKey(colors, fits, styles);
            attempts++;
        } while (suggestionKey === user.lastSuggestion && attempts < MAX_ATTEMPTS);

        // STEP 9: Save User Profile
        const updateData = {
            skinTone,
            lastSuggestion: suggestionKey
        };
        if (bodyType) updateData.bodyType = bodyType;
        if (age) updateData.ageGroup = age.toString();
        if (gender) updateData.gender = gender;

        await userModel.findByIdAndUpdate(userId, updateData);

        // STEP 10: Return Clean Response
        res.json({
            success: true,
            name: user.name,
            skinTone,
            colors,
            fits,
            styles
        });

    } catch (error) {
        console.error("Personalization Error:", error);
        res.json({ success: false, message: error.message });
    }
};

export { getPersonalizedRecommendations };
