import userModel from "../models/userModel.js";

/**
 * Aggregates user profile data into distribution counts for Admin Analytics
 */
export const getUserAnalytics = async (req, res) => {
    try {
        const users = await userModel.find();

        let skinToneCount = { light: 0, medium: 0, dark: 0 };
        let bodyTypeCount = { slim: 0, average: 0, heavy: 0 };
        let genderCount = { male: 0, female: 0 };
        let ageGroupCount = {
            "child": 0,
            "18-25": 0,
            "25-40": 0,
            "40+": 0
        };

        users.forEach(user => {
            // Count primary profile if it exists
            if (user.skinTone) skinToneCount[user.skinTone.toLowerCase()] !== undefined && skinToneCount[user.skinTone.toLowerCase()]++;
            if (user.bodyType) bodyTypeCount[user.bodyType.toLowerCase()] !== undefined && bodyTypeCount[user.bodyType.toLowerCase()]++;
            if (user.gender) genderCount[user.gender.toLowerCase()] !== undefined && genderCount[user.gender.toLowerCase()]++;
            if (user.ageGroup) ageGroupCount[user.ageGroup] !== undefined && ageGroupCount[user.ageGroup]++;

            // Count additional profiles
            user.profiles?.forEach(profile => {
                if (profile.skinTone && skinToneCount[profile.skinTone.toLowerCase()] !== undefined)
                    skinToneCount[profile.skinTone.toLowerCase()]++;

                if (profile.bodyType && bodyTypeCount[profile.bodyType.toLowerCase()] !== undefined)
                    bodyTypeCount[profile.bodyType.toLowerCase()]++;

                if (profile.gender && genderCount[profile.gender.toLowerCase()] !== undefined)
                    genderCount[profile.gender.toLowerCase()]++;

                if (profile.ageGroup && ageGroupCount[profile.ageGroup] !== undefined)
                    ageGroupCount[profile.ageGroup]++;
            });
        });

        res.json({
            success: true,
            skinToneCount,
            bodyTypeCount,
            genderCount,
            ageGroupCount
        });
    } catch (err) {
        console.error("Analytics error:", err);
        res.status(500).json({ success: false, message: "Analytics error" });
    }
};
