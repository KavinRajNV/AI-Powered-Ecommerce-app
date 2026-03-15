import profileModel from "../models/profileModel.js";
import jwt from 'jsonwebtoken';

const addProfile = async (req, res) => {
    try {
        const token = req.headers.token;
        let userId = null;
        
        // Extract userId from token if authenticated
        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                userId = decoded.id;
            } catch (err) {
                return res.json({ success: false, message: "Invalid authentication token" });
            }
        } else {
            // Use guestSessionId from headers for guest users
            userId = req.headers.guestSessionId;
        }

        if (!userId) {
            return res.json({ success: false, message: "User identification failed" });
        }

        const {
            name, gender, ageGroup, height, weight,
            bodyType, skinTone, image,
            preferredSize, stylePreference, occasion, budgetRange, profileType
        } = req.body;

        if (!name || !gender || !ageGroup || !height || !weight || !bodyType || !skinTone || !image) {
            return res.json({ success: false, message: "Missing required profile data" });
        }

        const newProfile = new profileModel({
            userId,
            name,
            gender,
            ageGroup,
            height,
            weight,
            bodyType,
            skinTone,
            image,
            preferredSize: preferredSize || "",
            stylePreference: stylePreference || "",
            occasion: occasion || "",
            budgetRange: budgetRange || "",
            profileType: profileType || "Me",
            createdAt: Date.now()
        });

        await newProfile.save();
        res.json({ success: true, message: "Profile added successfully!", profile: newProfile });

    } catch (error) {
        console.error("Add Profile Error:", error);
        res.json({ success: false, message: error.message });
    }
};

const getProfiles = async (req, res) => {
    try {
        const token = req.headers.token;
        let userId = null;
        
        // Extract userId from token if authenticated
        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                userId = decoded.id;
            } catch (err) {
                return res.json({ success: false, message: "Invalid authentication token", profiles: [] });
            }
        } else {
            // Use guestSessionId from headers for guest users
            userId = req.headers.guestSessionId;
        }
        
        if (!userId) {
            return res.json({ success: false, message: "User ID is required", profiles: [] });
        }

        const profiles = await profileModel.find({ userId }).sort({ createdAt: -1 });
        res.json({ success: true, profiles });

    } catch (error) {
        console.error("Get Profiles Error:", error);
        res.json({ success: false, message: error.message, profiles: [] });
    }
};

const listProfiles = async (req, res) => {
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.json({ success: false, message: "User ID is required" });
        }

        const profiles = await profileModel.find({ userId }).sort({ createdAt: -1 });
        res.json({ success: true, profiles });

    } catch (error) {
        console.error("List Profiles Error:", error);
        res.json({ success: false, message: error.message });
    }
};

const deleteProfile = async (req, res) => {
    try {
        const token = req.headers.token;
        const { profileId } = req.body;
        
        const profile = await profileModel.findById(profileId);
        if (!profile) {
            return res.json({ success: false, message: "Profile not found" });
        }
        
        // Verify user is deleting their own profile
        let userId = 'guest';
        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                userId = decoded.id;
            } catch (err) {
                // Fall back to comparison with guestSessionId
            }
        }
        
        // For now, allow deletion if userId matches or if guest
        if (profile.userId !== userId && token) {
            return res.json({ success: false, message: "Unauthorized to delete this profile" });
        }
        
        await profileModel.findByIdAndDelete(profileId);
        res.json({ success: true, message: "Profile deleted" });
    } catch (error) {
        console.error("Delete Profile Error:", error);
        res.json({ success: false, message: error.message });
    }
};

export { addProfile, listProfiles, deleteProfile, getProfiles };
