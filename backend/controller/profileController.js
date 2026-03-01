import profileModel from "../models/profileModel.js";

const addProfile = async (req, res) => {
    try {
        const {
            userId, name, gender, ageGroup, height, weight,
            bodyType, skinTone, image,
            preferredSize, stylePreference, occasion, budgetRange, profileType
        } = req.body;

        if (!userId || !name || !gender || !ageGroup || !height || !weight || !bodyType || !skinTone || !image) {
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
        res.json({ success: true, message: "Profile added successfully!" });

    } catch (error) {
        console.error("Add Profile Error:", error);
        res.json({ success: false, message: error.message });
    }
};

const listProfiles = async (req, res) => {
    try {
        const { userId } = req.body; // In a real app, this would come from the token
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
        const { profileId } = req.body;
        await profileModel.findByIdAndDelete(profileId);
        res.json({ success: true, message: "Profile deleted" });
    } catch (error) {
        console.error("Delete Profile Error:", error);
        res.json({ success: false, message: error.message });
    }
};

export { addProfile, listProfiles, deleteProfile };
