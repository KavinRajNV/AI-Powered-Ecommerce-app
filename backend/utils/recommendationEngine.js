import productModel from '../models/productModel.js';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load rules
const rulesPath = path.join(__dirname, '../data/styleRules.json');
const styleRules = JSON.parse(readFileSync(rulesPath, 'utf8'));

// ─── Category Taxonomy for name-based search ───
const CATEGORY_KEYWORDS = {
    // Keyword → expected subCategory/type for strict matching
    'hoodie': ['Winterwear'],
    'hoodies': ['Winterwear'],
    'jacket': ['Winterwear'],
    'jackets': ['Winterwear'],
    'sweatshirt': ['Winterwear'],
    'sweater': ['Winterwear'],
    'coat': ['Winterwear'],
    'blazer': ['Winterwear'],
    'dress': ['Topwear'],
    'dresses': ['Topwear'],
    'gown': ['Topwear'],
    'top': ['Topwear'],
    'tops': ['Topwear'],
    'shirt': ['Topwear'],
    'shirts': ['Topwear'],
    't-shirt': ['Topwear'],
    'tshirt': ['Topwear'],
    'blouse': ['Topwear'],
    'tunic': ['Topwear'],
    'kurti': ['Topwear'],
    'kurtis': ['Topwear'],
    'kurta': ['Topwear'],
    'trouser': ['Bottomwear'],
    'trousers': ['Bottomwear'],
    'pants': ['Bottomwear'],
    'pant': ['Bottomwear'],
    'jeans': ['Bottomwear'],
    'palazzo': ['Bottomwear'],
    'skirt': ['Bottomwear'],
    'shorts': ['Bottomwear'],
    'jogger': ['Bottomwear'],
    'joggers': ['Bottomwear'],
    'chinos': ['Bottomwear'],
    'saree': [],       // Not in catalog
    'sarees': [],      // Not in catalog
    'lehenga': [],     // Not in catalog
    'ethnic': ['Topwear', 'Bottomwear']
};

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getProductRating = (product) => {
    if (typeof product.avgRating === 'number') return product.avgRating;
    if (typeof product.averageRating === 'number') return product.averageRating;
    if (typeof product.rating === 'number') return product.rating;
    if (typeof product.ratings === 'number') return product.ratings;
    return null;
};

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

        // --- NAME/KEYWORD TEXT SEARCH (Issues #2, #10, #12) ---
        let nameKeyword = filters.nameKeyword || null;
        let nameRegex = null;
        let categoryNotFound = false;
        let strictKeywordMatch = false;

        if (nameKeyword) {
            const lowerKey = nameKeyword.toLowerCase().trim();

            // Check if this is a known category keyword
            if (CATEGORY_KEYWORDS[lowerKey] !== undefined) {
                const allowedSubs = CATEGORY_KEYWORDS[lowerKey];
                if (allowedSubs.length === 0) {
                    // Category doesn't exist in catalog (saree, lehenga)
                    categoryNotFound = true;
                    return {
                        colors: [], styles: [], fits: [],
                        isComplementary: false,
                        categoryNotFound: true,
                        searchedKeyword: lowerKey,
                        products: []
                    };
                }
                // Use the allowed subCategories for strict matching
                if (allowedSubs.length === 1) {
                    query.subCategory = allowedSubs[0];
                } else {
                    query.subCategory = { $in: allowedSubs };
                }
                strictKeywordMatch = true;
            }

            // Also add name regex search for the keyword
            nameRegex = new RegExp(escapeRegex(nameKeyword), 'i');
        }

        // --- COMPLEMENTARY LOGIC (Pivoting) ---
        let complementaryCategory = null;
        if (!nameKeyword) {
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
        }

        // 1. GENDER & CATEGORY FILTER
        if (filters.gender === 'Male' || filters.category === 'Men') {
            query.gender = 'Male';
            if (!query.subCategory) {
                query.category = complementaryCategory ? complementaryCategory : { $ne: 'Kids' };
            }
        } else if (filters.gender === 'Female' || filters.category === 'Women') {
            query.gender = 'Female';
            if (!query.subCategory) {
                query.category = complementaryCategory ? complementaryCategory : { $ne: 'Kids' };
            }
        }

        // --- STRICT REMOVAL OF CROSS-GENDER ---
        if (filters.gender) {
            query.gender = filters.gender;
        }

        // 2. AGE GROUP FILTER
        if (filters.ageGroup === 'Child' || filters.category === 'Kids') {
            query.category = 'Kids';
        } else if (filters.ageGroup === 'Adult') {
            query.category = { $ne: 'Kids' };
        }

        // 3. STRICT COLOR FILTER (Issue #1 — color must be enforced, not just ranked)
        if (filters.color) {
            query.color = new RegExp(escapeRegex(filters.color), 'i');
        }

        // 4. SKIN TONE LOGIC (adds suggested colors only if no explicit color)
        let filterColors = filters.color ? [filters.color] : [];
        if (!filters.color && filters.skinTone && styleRules.skinToneRules[filters.skinTone]) {
            const toneRule = styleRules.skinToneRules[filters.skinTone];
            filterColors = [...toneRule.suggestedColors];
            // Use skin tone colors as a soft preference, not strict filter
        }

        // 5. BODY TYPE LOGIC
        let filterFits = filters.fitType ? [filters.fitType] : [];
        let filterStyles = filters.style ? [filters.style] : [];

        if (filters.bodyType && styleRules.bodyTypeRules[filters.bodyType]) {
            const bodyRule = styleRules.bodyTypeRules[filters.bodyType];
            if (bodyRule.suggestedFits) filterFits = [...filterFits, ...bodyRule.suggestedFits];
            if (bodyRule.suggestedStyles) filterStyles = [...filterStyles, ...bodyRule.suggestedStyles];
        }

        // --- SIZE FILTER (Issue #1) ---
        if (filters.size) {
            query.sizes = { $in: [filters.size.toUpperCase()] };
        }

        // --- FABRIC FILTER ---
        if (filters.fabric) {
            query.fabric = new RegExp(escapeRegex(filters.fabric), 'i');
        }

        // --- CONSTRUCT REMAINING QUERY ---
        if (filters.category && !query.category) query.category = filters.category;
        if (filters.subCategory && !query.subCategory && !complementaryCategory) query.subCategory = filters.subCategory;
        if (filters.maxPrice) query.price = { $lte: filters.maxPrice };
        if (filters.occasion) query.occasion = new RegExp(escapeRegex(filters.occasion), 'i');
        if (filters.style && !filters.bodyType) query.style = new RegExp(escapeRegex(filters.style), 'i');

        let products = await productModel.find(query).limit(50);

        // Never silently relax explicit user filters in search flow.
        // If strict query yields no items, let caller handle graceful fallback messaging.
        if (products.length === 0) {
            return {
                colors: filterColors.slice(0, 5),
                styles: filterStyles.slice(0, 3),
                fits: filterFits.slice(0, 3),
                isComplementary: !!complementaryCategory,
                categoryNotFound: false,
                ratingsUnavailable: false,
                products: []
            };
        }

        // --- NAME REGEX FILTER (prioritize products whose name matches the keyword) ---
        if (nameRegex) {
            const nameMatched = products.filter(p =>
                nameRegex.test(p.name) || (p.aiTags && p.aiTags.some(tag => nameRegex.test(tag)))
            );
            // For explicit product-type keywords (dress, hoodie, jacket...), enforce strict matching.
            if (strictKeywordMatch) {
                products = nameMatched;
            } else if (nameMatched.length > 0) {
                products = nameMatched;
            }
        }

        // Rating filter: apply only when ratings exist; surface unavailability to caller.
        let ratingsUnavailable = false;
        if (filters.minRating) {
            const withRatings = products.filter(p => getProductRating(p) !== null);
            if (withRatings.length === 0) {
                ratingsUnavailable = true;
            } else {
                products = withRatings.filter(p => getProductRating(p) >= Number(filters.minRating));
            }
        }

        if (products.length === 0) {
            return {
                colors: filterColors.slice(0, 5),
                styles: filterStyles.slice(0, 3),
                fits: filterFits.slice(0, 3),
                isComplementary: !!complementaryCategory,
                categoryNotFound: false,
                ratingsUnavailable,
                products: []
            };
        }

        // --- RANKING (deterministic, no random shuffle) ---
        let intelligentResults = products.map(p => {
            let score = 0;

            // High priority: name match
            if (nameRegex && nameRegex.test(p.name)) score += 5;
            if (nameRegex && p.aiTags?.some(tag => nameRegex.test(tag))) score += 3;

            // High priority: color match
            if (filterColors.length > 0 && filterColors.some(c => p.color?.toLowerCase().includes(c.toLowerCase()))) score += 3;

            // Medium priority: fit and style
            if (filterFits.length > 0 && filterFits.some(f => p.fitType?.toLowerCase() === f.toLowerCase())) score += 2;
            if (filterStyles.length > 0 && filterStyles.some(s => p.style?.toLowerCase() === s.toLowerCase())) score += 2;

            // Interaction bonus
            if (complementaryCategory && p.category === complementaryCategory) score += 1;

            return { ...p.toObject ? p.toObject() : p, matchScore: score };
        });

        // Sort deterministically: matchScore DESC → purchaseCount DESC → name ASC (Issue #4)
        intelligentResults.sort((a, b) => {
            if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
            if ((b.purchaseCount || 0) !== (a.purchaseCount || 0)) return (b.purchaseCount || 0) - (a.purchaseCount || 0);
            return (a.name || '').localeCompare(b.name || '');
        });

        // --- DEDUPLICATION by _id (Issue #13) ---
        const seen = new Set();
        let deduplicated = [];
        for (const p of intelligentResults) {
            const id = String(p._id);
            if (!seen.has(id)) {
                seen.add(id);
                deduplicated.push(p);
            }
        }

        let finalSelection = deduplicated.slice(0, 8);

        return {
            colors: filterColors.slice(0, 5),
            styles: filterStyles.slice(0, 3),
            fits: filterFits.slice(0, 3),
            isComplementary: !!complementaryCategory,
            categoryNotFound: false,
            ratingsUnavailable,
            products: finalSelection.map(p => ({
                id: p._id,
                name: p.name,
                price: p.price,
                image: (p.images && p.images[0]) || "",
                sizes: p.sizes,
                category: p.category,
                fabric: p.fabric || "",
                color: p.color || "",
                matchScore: p.matchScore
            }))
        };

    } catch (error) {
        console.error("Recommendation Engine Error:", error);
        throw error;
    }
};
