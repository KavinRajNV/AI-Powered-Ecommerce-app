import productModel from '../models/productModel.js';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load rules
const rulesPath = path.join(__dirname, '../data/styleRules.json');
const styleRules = JSON.parse(readFileSync(rulesPath, 'utf8'));

/**
 * Intelligent Recommendation Engine
 * @param {Object} filters - Extracted filters from AI
 * @param {Array} excludeIds - IDs to exclude (cart, current product)
 * @returns {Promise<Object>} - Structured recommendation response
 */
export const getIntelligentRecommendations = async (filters, excludeIds = []) => {
    try {
        const query = { isAIReady: true };

        // --- EXCLUSION LOGIC ---
        if (excludeIds.length > 0) {
            query._id = { $nin: excludeIds };
        }

        // --- COMPLEMENTARY LOGIC (Pivoting) ---
        // If the user is looking at a specific category, suggest companions
        let complementaryCategory = null;
        if (filters.category === 'Men' || filters.category === 'Women') {
            // General category, no pivot needed
        } else if (filters.subCategory) {
            const sub = filters.subCategory.toLowerCase();
            if (sub.includes('top') || sub.includes('shirt') || sub.includes('kurti')) {
                complementaryCategory = 'Bottomwear';
            } else if (sub.includes('bottom') || sub.includes('pant') || sub.includes('jeans')) {
                complementaryCategory = 'Topwear';
            }
        }

        // 1. GENDER & CATEGORY FILTER
        if (filters.gender === 'Male' || filters.category === 'Men') {
            query.gender = 'Male';
            query.category = complementaryCategory ? complementaryCategory : { $ne: 'Kids' };
        } else if (filters.gender === 'Female' || filters.category === 'Women') {
            query.gender = 'Female';
            query.category = complementaryCategory ? complementaryCategory : { $ne: 'Kids' };
        }

        // --- STRICT REMOVAL OF CROSS-GENDER (If explicit filter exists) ---
        if (filters.gender) {
            query.gender = filters.gender;
        }

        // 2. AGE GROUP FILTER
        if (filters.ageGroup === 'Child' || filters.category === 'Kids') {
            query.category = 'Kids';
        } else if (filters.ageGroup === 'Adult') {
            query.category = { $ne: 'Kids' };
        }

        // 3. SKIN TONE LOGIC
        let filterColors = filters.color ? [filters.color] : [];
        if (filters.skinTone && styleRules.skinToneRules[filters.skinTone]) {
            const toneRule = styleRules.skinToneRules[filters.skinTone];
            filterColors = [...filterColors, ...toneRule.suggestedColors];
        }

        // 4. BODY TYPE LOGIC
        let filterFits = filters.fitType ? [filters.fitType] : [];
        let filterStyles = filters.style ? [filters.style] : [];

        if (filters.bodyType && styleRules.bodyTypeRules[filters.bodyType]) {
            const bodyRule = styleRules.bodyTypeRules[filters.bodyType];
            if (bodyRule.suggestedFits) filterFits = [...filterFits, ...bodyRule.suggestedFits];
            if (bodyRule.suggestedStyles) filterStyles = [...filterStyles, ...bodyRule.suggestedStyles];
        }

        // --- CONSTRUCT QUERY ---
        if (filters.category && !query.category) query.category = filters.category;
        if (filters.subCategory && !complementaryCategory) query.subCategory = filters.subCategory;
        if (filters.maxPrice) query.price = { $lte: filters.maxPrice };

        let products = await productModel.find(query).limit(50);

        // --- RANKING & FILTERING ---
        let intelligentResults = products.filter(p => {
            let score = 0;
            // High priority: colors
            if (filterColors.length > 0 && filterColors.some(c => p.color?.toLowerCase().includes(c.toLowerCase()))) score += 3;
            // Medium priority: fit and style
            if (filterFits.length > 0 && filterFits.some(f => p.fitType?.toLowerCase() === f.toLowerCase())) score += 2;
            if (filterStyles.length > 0 && filterStyles.some(s => p.style?.toLowerCase() === s.toLowerCase())) score += 2;

            // Interaction bonus: If we pivoted, give a slight boost to variety
            if (complementaryCategory && p.category === complementaryCategory) score += 1;

            p.matchScore = score;
            return true;
        });

        // Sort by match score and shuffle top results
        intelligentResults.sort((a, b) => b.matchScore - a.matchScore);

        // Pick top 15 and shuffle
        let finalSelection = intelligentResults.slice(0, 15);
        finalSelection = finalSelection.sort(() => 0.5 - Math.random()).slice(0, 8);

        return {
            colors: filterColors.slice(0, 5),
            styles: filterStyles.slice(0, 3),
            fits: filterFits.slice(0, 3),
            isComplementary: !!complementaryCategory,
            products: finalSelection.map(p => ({
                id: p._id,
                name: p.name,
                price: p.price,
                image: (p.images && p.images[0]) || "",
                sizes: p.sizes,
                category: p.category,
                matchScore: p.matchScore
            }))
        };

    } catch (error) {
        console.error("Recommendation Engine Error:", error);
        throw error;
    }
};
