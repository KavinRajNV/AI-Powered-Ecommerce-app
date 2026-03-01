import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import productModel from '../models/productModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load JSON rules (AI Brain)
const rulesPath = path.join(__dirname, '../data/fashionRules.json');
let rules;
try {
    rules = JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
} catch (err) {
    console.error("Failed to load fashion rules:", err);
}

/**
 * Shuffle helper
 */
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/**
 * Randomly picks unique items from an array
 */
function randomPick(arr, count = 3) {
    if (!arr || arr.length === 0) return [];
    return shuffle([...arr]).slice(0, Math.min(count, arr.length));
}

/**
 * Intelligent Matching Logic
 */
function generateRecommendations(profile) {
    const { skinTone, bodyType, gender, ageGroup, stylePreference, occasion } = profile;

    // Normalize inputs
    const st = (skinTone || 'medium').toLowerCase();
    const bt = (bodyType || 'average').toLowerCase();
    const g = (gender || 'male').toLowerCase();

    const skinData = rules.skinTone[st] || rules.skinTone["medium"];
    const bodyData = rules.bodyType[bt] || rules.bodyType["average"];

    // Style matching with fallbacks
    let baseStyles = [];
    if (stylePreference) {
        baseStyles = [stylePreference];
    } else if (rules.genderStyle[g] && rules.genderStyle[g][ageGroup]) {
        baseStyles = rules.genderStyle[g][ageGroup];
    } else {
        baseStyles = rules.genderStyle[g]?.["default"] || ["casual"];
    }

    return {
        colors: randomPick(skinData.bestColors, 3),
        fits: randomPick(bodyData.fits, 2),
        patterns: randomPick(bodyData.patterns || ["solid"], 1),
        styles: randomPick(baseStyles, 2),
        avoid: skinData.avoid || []
    };
}

/**
 * Language-based Response Generator
 */
function generateMessage(data, lang = 'en') {
    const isTamil = lang === 'ta';

    if (isTamil) {
        return `இவை உங்கள் ஸ்டைலுக்கு மிகச் சிறந்த தேர்வாக இருக்கும் 💖
        
🎨 வண்ணங்கள்: ${data.colors.join(", ")}
👕 பொருத்தம் (Fit): ${data.fits.join(", ")}
✨ பேட்டர்ன்: ${data.patterns.join(", ")}
🏷️ ஸ்டைல்: ${data.styles.join(", ")}
${data.avoid.length > 0 ? `\n⚠️ தவிர்க்க வேண்டியவை: ${data.avoid.join(", ")}` : ''}`;
    }

    return `These styles will look great on you 💖

🎨 Colors: ${data.colors.join(", ")}
👕 Suggested Fit: ${data.fits.join(", ")}
✨ Pattern: ${data.patterns.join(", ")}
🏷️ Style: ${data.styles.join(", ")}
${data.avoid.length > 0 ? `\n⚠️ Avoid: ${data.avoid.join(", ")}` : ''}`;
}

/**
 * API Controller
 */
export const getPersonalizedRecommendation = async (req, res) => {
    try {
        const profile = req.body;
        const lang = req.headers['accept-language'] || 'en';

        if (!rules) {
            return res.status(500).json({ success: false, message: "Intelligence database not loaded" });
        }

        // Generate the suggestions
        const result = generateRecommendations(profile);

        // Fetch products that might match gender first (wide net)
        const baseQuery = {};
        if (profile.gender) {
            baseQuery.gender = { $in: [profile.gender.toLowerCase(), 'unisex'] };
        }
        const allMatchingProducts = await productModel.find(baseQuery);

        // Multi-stage Filtering Strategy
        let suggestedProducts = [];
        let fallbackType = "none";

        // Stage 1: Detailed Match (Color, Style, Fit)
        suggestedProducts = allMatchingProducts.filter(p => {
            const matchesColor = result.colors.some(c => p.baseColor?.toLowerCase().includes(c.toLowerCase()) || p.color?.toLowerCase().includes(c.toLowerCase()));
            const matchesStyle = result.styles.some(s => p.style?.toLowerCase().includes(s.toLowerCase()));
            const matchesFit = result.fits.some(f => p.fitType?.toLowerCase().includes(f.toLowerCase()));
            const matchesPattern = result.patterns.some(pat => p.pattern?.toLowerCase().includes(pat.toLowerCase()));

            let score = 0;
            if (matchesColor) score += 2;
            if (matchesStyle) score += 2;
            if (matchesPattern) score += 1;
            if (matchesFit) score += 1;

            return score >= 3;
        });

        // Stage 2: Relaxed Match (Category + Price Range)
        if (suggestedProducts.length < 4) {
            fallbackType = "relaxed";
            const relaxed = allMatchingProducts.filter(p => {
                const matchesStyle = result.styles.some(s => p.style?.toLowerCase().includes(s.toLowerCase()));
                const matchesCategory = profile.category ? p.category === profile.category : true;
                return matchesStyle || matchesCategory;
            });
            suggestedProducts = Array.from(new Set([...suggestedProducts, ...relaxed]));
        }

        // Stage 3: Trending/Bestsellers Fallback
        if (suggestedProducts.length < 2) {
            fallbackType = "trending";
            const trending = await productModel.find({ bestseller: true }).limit(10);
            suggestedProducts = Array.from(new Set([...suggestedProducts, ...trending]));
        }

        // Budget Filtering (Apply after gathering candidates unless too strict)
        if (profile.budgetRange) {
            const range = profile.budgetRange.toLowerCase();
            let min = 0, max = Infinity;
            if (range.includes('-')) [min, max] = range.split('-').map(Number);
            else if (range.includes('under')) max = Number(range.replace(/\D/g, ''));
            else if (range.includes('premium')) min = 3000;

            const budgetFiltered = suggestedProducts.filter(p => p.price >= min && (isNaN(max) ? true : p.price <= max));
            if (budgetFiltered.length > 0) suggestedProducts = budgetFiltered;
            // Else, keep the pre-budget products so as not to return zero
        }

        const productsToShow = shuffle(suggestedProducts).slice(0, 8);
        const finalMessage = fallbackType === "none"
            ? generateMessage(result, lang)
            : (lang === 'ta'
                ? "நாங்கள் துல்லியமான பொருத்தங்களைக் கண்டறிய முடியவில்லை, ஆனால் உங்களுக்காக சில சிறந்த தேர்வுகள் இதோ 👇"
                : "We couldn’t find exact matches, but here are some great picks for you 👇");

        res.json({
            success: true,
            data: {
                ...result,
                message: finalMessage,
                suggestedProducts: productsToShow,
                fallback: fallbackType !== "none"
            }
        });

    } catch (error) {
        console.error("Recommendation Engine Error:", error);
        res.status(500).json({ success: false, message: "AI Styling Engine failed" });
    }
};
