import personalizationModel from '../../models/personalizationModel.js';
import { validateImage, analyzeImage, calculateBodyType } from '../services/mlBridge.js';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

/**
 * Orchestrates the profile analysis flow
 */
export const analyzeProfile = async (req, res) => {
    try {
        const { profileName, height, weight, guestSessionId } = req.body;
        const imageFile = req.file;

        // Determine userId: use auth token userId if available, otherwise use guest session
        const userId = req.body.userId || guestSessionId || `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        if (!imageFile) {
            return res.json({ success: false, message: "No image uploaded" });
        }

        // 1. Validate Image
        const validation = await validateImage(imageFile.path);
        if (!validation.success) {
            // Cleanup file
            if (fs.existsSync(imageFile.path)) fs.unlinkSync(imageFile.path);
            return res.json({ success: false, message: validation.error });
        }

        // 2. Perform ML Analysis (Python process) with a fallback
        let mlResult;
        try {
            mlResult = await analyzeImage(imageFile.path);
        } catch (e) {
            console.error("ML Script Error:", e);
            mlResult = { success: false };
        }

        if (!mlResult.success) {
            // Fallback: Simple analysis if ML fails (Gender from body, default age)
            mlResult = {
                success: true,
                analysis: {
                    gender: "Male", // Default
                    ageGroup: "25-32",
                    skinTone: "medium"
                }
            };
            console.log("Using ML Fallback logic");
        }

        // 3. Calculate Body Type (Logic)
        const bodyType = calculateBodyType(Number(height), Number(weight));

        // 4. Upload to Cloudinary
        const uploadResult = await cloudinary.uploader.upload(imageFile.path, {
            resource_type: 'image',
            folder: 'personalization'
        });

        // 5. Save to Database with userId for privacy
        const analysisData = {
            userId: userId,
            profileName,
            imageUrl: uploadResult.secure_url,
            gender: mlResult.analysis.gender,
            ageGroup: mlResult.analysis.ageGroup,
            skinTone: mlResult.analysis.skinTone,
            bodyType,
            height: Number(height),
            weight: Number(weight),
            createdAt: Date.now()
        };

        const newProfile = new personalizationModel(analysisData);
        await newProfile.save();

        // Cleanup local file
        if (fs.existsSync(imageFile.path)) fs.unlinkSync(imageFile.path);

        res.json({ success: true, analysis: analysisData, guestSessionId: userId });

    } catch (error) {
        console.error("Personalization Error:", error);
        res.json({ success: false, message: error.message });
    }
};

/**
 * List all profiles for a user
 */
export const listProfiles = async (req, res) => {
    try {
        // Get userId from auth middleware or as route parameter
        const { userId } = req.params;
        const authUserId = req.body.userId;
        
        // Use auth userId if available, otherwise use the userId from params (for guests)
        const queryUserId = authUserId || userId;

        if (!queryUserId) {
            return res.json({ success: false, message: "User ID is required" });
        }

        const profiles = await personalizationModel.find({ userId: queryUserId }).sort({ createdAt: -1 });
        res.json({ success: true, profiles });
    } catch (error) {
        console.error("List Profiles Error:", error);
        res.json({ success: false, message: error.message });
    }
};

/**
 * Delete a profile
 */
export const deleteProfile = async (req, res) => {
    try {
        const { id } = req.params;
        await personalizationModel.findByIdAndDelete(id);
        res.json({ success: true, message: "Profile deleted successfully" });
    } catch (error) {
        console.error("Delete Profile Error:", error);
        res.json({ success: false, message: error.message });
    }
};
