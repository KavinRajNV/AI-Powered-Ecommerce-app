import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.resolve("backend", ".env") });

import connectDB from "../config/mongodb.js";
import productModel from "../models/productModel.js";

// ============================================================
//  UTILITIES
// ============================================================
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randSubset = (arr, min = 2, max) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, randInt(min, max || arr.length));
};
const encodeForUrl = (str) => encodeURIComponent(str.replace(/\s+/g, "+"));

// ============================================================
//  COLOR MASTER LIST — every color must appear multiple times
// ============================================================
const COLOR_GROUPS = {
    basic:   ["Black", "White", "Grey", "Beige", "Cream"],
    warm:    ["Red", "Maroon", "Burgundy", "Coral", "Peach", "Orange"],
    cool:    ["Blue", "Navy Blue", "Sky Blue", "Teal", "Turquoise"],
    earth:   ["Olive", "Brown", "Khaki", "Mustard", "Rust"],
    pastel:  ["Lavender", "Mint Green", "Baby Pink", "Light Yellow"],
    vibrant: ["Neon Green", "Electric Blue", "Hot Pink"]
};
const ALL_COLORS = Object.values(COLOR_GROUPS).flat();

// Map each color to a sensible colorTone
const COLOR_TONE_MAP = {
    "Black": "Dark", "White": "Light", "Grey": "Medium", "Beige": "Light", "Cream": "Light",
    "Red": "Medium", "Maroon": "Dark", "Burgundy": "Dark", "Coral": "Medium", "Peach": "Light", "Orange": "Medium",
    "Blue": "Medium", "Navy Blue": "Dark", "Sky Blue": "Light", "Teal": "Dark", "Turquoise": "Medium",
    "Olive": "Dark", "Brown": "Dark", "Khaki": "Medium", "Mustard": "Medium", "Rust": "Dark",
    "Lavender": "Light", "Mint Green": "Light", "Baby Pink": "Light", "Light Yellow": "Light",
    "Neon Green": "Light", "Electric Blue": "Medium", "Hot Pink": "Medium"
};

// ============================================================
//  ENUMS
// ============================================================
const PATTERNS    = ["Solid", "Printed", "Striped", "Checkered", "Floral", "Graphic", "Minimal"];
const FABRICS     = ["Cotton", "Linen", "Denim", "Wool", "Polyester", "Silk"];
const FIT_TYPES   = ["Slim", "Regular", "Loose"];
const BODY_SUPPORTS = ["Slim", "Heavy", "Universal"];
const STYLES      = ["Casual", "Formal", "Streetwear", "Ethnic", "Sporty", "Minimal"];
const OCCASIONS   = ["Daily", "Office", "Party", "Gym", "Winter", "Festive"];

const ADULT_SIZES = ["S", "M", "L", "XL", "XXL"];
const KIDS_SIZES  = ["S", "M", "L"];

// ============================================================
//  PRODUCT NAME POOLS (rich & unique)
// ============================================================
const NAMES = {
    Men: {
        Topwear: [
            "Men's Premium Cotton Crew Neck Tee", "Men's Tailored Oxford Shirt",
            "Men's Relaxed Fit Henley", "Men's Classic Pique Polo",
            "Men's Spread Collar Dress Shirt", "Men's Mandarin Collar Kurta",
            "Men's Half-Sleeve Camp Shirt", "Men's Athletic Dry-Fit Tee",
            "Men's Band Collar Linen Shirt", "Men's Textured Knit Polo",
            "Men's Printed Resort Shirt", "Men's Slim Fit V-Neck Tee",
            "Men's Full-Sleeve Casual Shirt", "Men's Button-Down Flannel",
            "Men's Performance Sports Jersey", "Men's Oversized Drop-Shoulder Tee",
            "Men's Micro-Check Formal Shirt", "Men's Stand-Collar Kurta",
            "Men's Raglan Sleeve Baseball Tee", "Men's Tech-Stretch Polo"
        ],
        Bottomwear: [
            "Men's Tapered Fit Chinos", "Men's Classic Straight-Leg Jeans",
            "Men's Slim Jogger Pants", "Men's Pleated Formal Trousers",
            "Men's Cargo Utility Pants", "Men's Linen Drawstring Trousers",
            "Men's Athletic Track Pants", "Men's Stretch Slim Denim",
            "Men's Woven Bermuda Shorts", "Men's Comfort-Fit Lounge Pants",
            "Men's Tech Performance Joggers", "Men's Relaxed Wide-Leg Pants",
            "Men's Flat-Front Dress Pants", "Men's Chambray Shorts",
            "Men's Corduroy Five-Pocket Pants"
        ],
        Winterwear: [
            "Men's Wool-Blend Crewneck Sweater", "Men's Puffer Down Jacket",
            "Men's Zip-Through Fleece Hoodie", "Men's Cable-Knit Cardigan",
            "Men's Water-Resistant Windbreaker", "Men's Sherpa-Lined Trucker Jacket",
            "Men's Quilted Bomber Jacket", "Men's Merino Wool Turtleneck",
            "Men's Insulated Parka Coat", "Men's Fleece Quarter-Zip Pullover",
            "Men's Corduroy Overshirt Jacket", "Men's Heritage Harrington Jacket"
        ]
    },
    Women: {
        Topwear: [
            "Women's Flowy Chiffon Blouse", "Women's Embroidered A-Line Kurti",
            "Women's Boxy Crop Top", "Women's Ruffle Front Peplum Top",
            "Women's Tie-Dye Relaxed Tee", "Women's Pintuck Cotton Tunic",
            "Women's Off-Shoulder Peasant Top", "Women's Satin Wrap Blouse",
            "Women's Collared Button-Up Shirt", "Women's Lace-Trim Cami Top",
            "Women's Smocked Bodice Blouse", "Women's Printed Kaftan Top",
            "Women's Bell-Sleeve Kurti", "Women's Ribbed Knit Bodycon Top",
            "Women's Asymmetric Hem Tunic", "Women's Peter-Pan Collar Top",
            "Women's Schiffli Embroidered Top", "Women's Keyhole Neck Blouse",
            "Women's Tiered Ruffle Sleeve Tee", "Women's Floral Printed Shirt"
        ],
        Bottomwear: [
            "Women's High-Rise Skinny Jeans", "Women's Palazzo Wide-Leg Pants",
            "Women's Pleated Midi Skirt", "Women's Culottes Trousers",
            "Women's Ankle-Length Ponte Leggings", "Women's Paper-Bag Waist Pants",
            "Women's Pencil Formal Skirt", "Women's Flared Bootcut Jeans",
            "Women's Printed Wrap Skirt", "Women's Stretch Jogger Track Pants",
            "Women's Denim A-Line Skirt", "Women's Tiered Maxi Skirt",
            "Women's Straight-Leg Linen Trousers", "Women's Cargo Pocket Pants",
            "Women's Ribbed Knit Flare Pants"
        ],
        Winterwear: [
            "Women's Oversized Chunky Sweater", "Women's Belted Trench Coat",
            "Women's Cropped Puffer Jacket", "Women's Faux-Fur Collared Coat",
            "Women's Ribbed Turtleneck Pullover", "Women's Sherpa-Lined Hoodie",
            "Women's Long Open-Front Cardigan", "Women's Quilted Vest Gilet",
            "Women's Wool Blend Peacoat", "Women's Zip-Up Fleece Jacket",
            "Women's Cape-Style Poncho Sweater", "Women's Boucle Knit Jacket"
        ]
    },
    Kids: {
        Topwear: [
            "Kids' Rainbow Graphic Tee", "Kids' Striped Cotton Polo",
            "Kids' Dinosaur Print Shirt", "Kids' Floral Ruffle Top",
            "Kids' Colour-Block Raglan Tee", "Kids' Cartoon Character Tee",
            "Kids' Sporty Mesh Jersey", "Kids' Tie-Dye Fun Tee",
            "Kids' Collared School Shirt", "Kids' Heart Print Top",
            "Kids' Space Explorer Tee", "Kids' Animal Safari Shirt",
            "Kids' Butterfly Print Top", "Kids' Sailor Stripe Tee"
        ],
        Bottomwear: [
            "Kids' Elastic Waist Denim Jeans", "Kids' Cotton Pull-On Shorts",
            "Kids' Active Jogger Pants", "Kids' Cargo Shorts",
            "Kids' Jersey Knit Leggings", "Kids' Track Pants with Pockets",
            "Kids' Printed Culottes", "Kids' Chino Stretch Pants",
            "Kids' Athletic Running Shorts", "Kids' Dungaree Overalls",
            "Kids' Twill Bermuda Shorts", "Kids' Fleece-Lined Pants"
        ],
        Winterwear: [
            "Kids' Teddy Bear Fleece Hoodie", "Kids' Puffer Insulated Jacket",
            "Kids' Cable-Knit Sweater", "Kids' Zip-Front Track Jacket",
            "Kids' Sherpa-Lined Vest", "Kids' Pom-Pom Beanie Pullover",
            "Kids' Cozy Fleece Sweatshirt", "Kids' Down Padded Coat",
            "Kids' Quilted Gilet Vest", "Kids' Warm Hoodie Jacket",
            "Kids' Polar Fleece Pullover", "Kids' Colorful Windbreaker"
        ]
    }
};

// ============================================================
//  DESCRIPTION TEMPLATES
// ============================================================
const DESC_TEMPLATES = {
    Topwear: [
        "Crafted from premium {fabric} with a {fit} fit. This {pattern} {color} top brings effortless {style} style for {occasion} occasions.",
        "A {fit}-fit {color} {fabric} top featuring a {pattern} design. Ideal for {occasion} wear with a {style} vibe.",
        "Soft, breathable {fabric} in a beautiful {color} shade. The {pattern} pattern adds character to this {style} essential.",
        "Designed for comfort and style, this {color} {fabric} piece offers a {fit} silhouette perfect for {occasion} settings.",
        "Elevate your wardrobe with this {pattern} {color} top. Made from quality {fabric} with {style} appeal."
    ],
    Bottomwear: [
        "Versatile {color} {fabric} bottoms with a {fit} fit. The {pattern} finish makes them perfect for {occasion} outfits.",
        "Comfortable {fit}-fit {color} {fabric} bottoms designed for {occasion} days. A {style} wardrobe staple.",
        "Durable {fabric} construction in {color} with a flattering {fit} cut. Great for {occasion} and {style} looks.",
        "Modern {pattern} {color} bottoms crafted from soft {fabric}. Effortless {style} for every {occasion}.",
        "Step out in style with these {fit}-fit {color} bottoms. {pattern} design on premium {fabric}."
    ],
    Winterwear: [
        "Stay warm in this {color} {fabric} winterwear with a {fit} silhouette. The {pattern} design adds a {style} touch for {occasion} days.",
        "Insulated {color} {fabric} outerwear with {fit} proportions. Perfect {style} layer for {occasion} and cold-weather outings.",
        "Cozy {pattern} {color} {fabric} piece engineered for warmth. A {style} essential for {occasion} in winter.",
        "Premium {fabric} winter layer in rich {color}. The {fit} cut ensures comfort while the {pattern} design keeps you stylish.",
        "Beat the cold with this {fit}-fit {color} {fabric} jacket. {pattern} detailing for a {style} winter look."
    ]
};

// ============================================================
//  TAG GENERATION
// ============================================================
const TAG_POOLS = {
    useCase:   ["everyday", "weekend", "travel", "work", "date-night", "festival", "lounge", "active", "outdoor", "layering"],
    quality:   ["premium", "handcrafted", "durable", "soft-touch", "breathable", "lightweight", "insulated", "stretch", "wrinkle-free"],
    vibe:      ["trendy", "classic", "bold", "minimal", "elegant", "edgy", "relaxed", "refined", "statement", "timeless", "chic", "sleek"]
};

function generateTags(color, style, occasion, fabric, pattern, subCat) {
    const tags = new Set();
    tags.add(color.toLowerCase());
    tags.add(style.toLowerCase());
    tags.add(occasion.toLowerCase());
    tags.add(fabric.toLowerCase());
    if (pattern !== "Solid") tags.add(pattern.toLowerCase());
    if (subCat === "Winterwear") { tags.add("winter"); tags.add("warm"); }
    tags.add(rand(TAG_POOLS.useCase));
    tags.add(rand(TAG_POOLS.quality));
    tags.add(rand(TAG_POOLS.vibe));
    return [...tags];
}

// ============================================================
//  AI DESCRIPTION GENERATOR
// ============================================================
function generateAiDescription(template, vars) {
    return template
        .replace(/{color}/g, vars.color)
        .replace(/{fabric}/g, vars.fabric.toLowerCase())
        .replace(/{fit}/g, vars.fit.toLowerCase())
        .replace(/{pattern}/g, vars.pattern.toLowerCase())
        .replace(/{style}/g, vars.style.toLowerCase())
        .replace(/{occasion}/g, vars.occasion.toLowerCase());
}

// ============================================================
//  COMBINATION TRACKER — prevent duplicates
// ============================================================
class CombinationTracker {
    constructor() { this.seen = new Set(); }
    key(obj) { return `${obj.color}|${obj.pattern}|${obj.fabric}|${obj.style}|${obj.occasion}|${obj.fitType}`; }
    has(obj) { return this.seen.has(this.key(obj)); }
    add(obj) { this.seen.add(this.key(obj)); }
}

// ============================================================
//  COLOR DISTRIBUTION — ensure every color is used 5+ times
// ============================================================
function buildColorQueue(totalProducts) {
    // Ensure each of 27 colors appears at least 5 times → 135 slots
    // Remaining slots filled randomly for balance
    const queue = [];
    const minPerColor = 5;
    for (const color of ALL_COLORS) {
        for (let i = 0; i < minPerColor; i++) queue.push(color);
    }
    const remaining = totalProducts - queue.length;
    for (let i = 0; i < remaining; i++) {
        queue.push(rand(ALL_COLORS));
    }
    // Shuffle
    for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    return queue;
}

// ============================================================
//  BODY SUPPORT INTELLIGENCE
// ============================================================
function intelligentBodySupport(fitType, colorTone) {
    if (fitType === "Slim" && colorTone === "Dark") return rand(["Slim", "Universal"]);
    if (fitType === "Slim") return "Slim";
    if (fitType === "Loose" && colorTone === "Dark") return "Heavy";
    if (fitType === "Loose") return rand(["Heavy", "Universal"]);
    return "Universal";
}

// ============================================================
//  VALIDATION
// ============================================================
const VALID = {
    categories:   ["Men", "Women", "Kids"],
    subCategories: ["Topwear", "Bottomwear", "Winterwear"],
    colorTones:   ["Light", "Medium", "Dark"],
    patterns:     ["Solid", "Printed", "Striped", "Checkered", "Floral", "Graphic", "Minimal"],
    fabrics:      ["Cotton", "Linen", "Denim", "Wool", "Polyester", "Silk"],
    fitTypes:     ["Slim", "Regular", "Loose"],
    bodySupports: ["Slim", "Heavy", "Universal"],
    styles:       ["Casual", "Formal", "Streetwear", "Ethnic", "Sporty", "Minimal"],
    occasions:    ["Daily", "Office", "Party", "Gym", "Winter", "Festive"],
    genders:      ["Male", "Female", "Unisex"],
    ageGroups:    ["Child", "18-25", "25-40"],
    adultSizes:   ["S", "M", "L", "XL", "XXL"],
    kidSizes:     ["S", "M", "L"]
};

function validateProduct(p) {
    const errors = [];
    if (!p.name || p.name.trim() === "") errors.push("empty name");
    if (!p.description || p.description.trim() === "") errors.push("empty description");
    if (!p.price || p.price <= 0) errors.push("invalid price");
    if (!p.images || p.images.length === 0) errors.push("no images");
    if (!VALID.categories.includes(p.category)) errors.push(`invalid category: ${p.category}`);
    if (!VALID.subCategories.includes(p.subCategory)) errors.push(`invalid subCategory: ${p.subCategory}`);
    if (!Array.isArray(p.sizes) || p.sizes.length === 0) errors.push("empty sizes");
    if (p.sizes.includes("Free Size")) errors.push("contains Free Size");
    if (p.sizes.some(s => s !== s.toUpperCase())) errors.push("lowercase size");
    if (!p.color || p.color.trim() === "") errors.push("empty color");
    if (!VALID.colorTones.includes(p.colorTone)) errors.push(`invalid colorTone: ${p.colorTone}`);
    if (!VALID.patterns.includes(p.pattern)) errors.push(`invalid pattern: ${p.pattern}`);
    if (!VALID.fabrics.includes(p.fabric)) errors.push(`invalid fabric: ${p.fabric}`);
    if (!VALID.fitTypes.includes(p.fitType)) errors.push(`invalid fitType: ${p.fitType}`);
    if (!VALID.bodySupports.includes(p.bodySupport)) errors.push(`invalid bodySupport: ${p.bodySupport}`);
    if (!VALID.genders.includes(p.gender)) errors.push(`invalid gender: ${p.gender}`);
    if (!VALID.ageGroups.includes(p.ageGroup)) errors.push(`invalid ageGroup: ${p.ageGroup}`);
    if (!VALID.styles.includes(p.style)) errors.push(`invalid style: ${p.style}`);
    if (!VALID.occasions.includes(p.occasion)) errors.push(`invalid occasion: ${p.occasion}`);
    if (!p.aiTags || p.aiTags.length === 0) errors.push("empty aiTags");
    if (!p.aiDescription || p.aiDescription.trim() === "") errors.push("empty aiDescription");
    if (p.isAIReady !== true) errors.push("isAIReady not true");
    return errors;
}

// ============================================================
//  MAIN GENERATION
// ============================================================
function generateAllProducts() {
    const products = [];
    const tracker = new CombinationTracker();

    const plan = [
        { category: "Men",   count: 60, gender: "Male",   ageGroups: ["18-25", "25-40"], sizesPool: ADULT_SIZES },
        { category: "Women", count: 60, gender: "Female", ageGroups: ["18-25", "25-40"], sizesPool: ADULT_SIZES },
        { category: "Kids",  count: 40, gender: "Unisex", ageGroups: ["Child"],          sizesPool: KIDS_SIZES  }
    ];

    // Sub-category distribution within each category
    const subCatDist = { Topwear: 0.42, Bottomwear: 0.33, Winterwear: 0.25 };

    // Build color queue for even distribution across all 160
    const colorQueue = buildColorQueue(160);
    let colorIdx = 0;

    for (const { category, count, gender, ageGroups, sizesPool } of plan) {
        const subCatCounts = {
            Topwear:    Math.round(count * subCatDist.Topwear),
            Bottomwear: Math.round(count * subCatDist.Bottomwear),
            Winterwear: count - Math.round(count * subCatDist.Topwear) - Math.round(count * subCatDist.Bottomwear)
        };

        for (const [subCat, subCount] of Object.entries(subCatCounts)) {
            const namePool = NAMES[category][subCat];
            const descTemplates = DESC_TEMPLATES[subCat];

            for (let i = 0; i < subCount; i++) {
                // Pick color from queue
                const color = colorQueue[colorIdx % colorQueue.length];
                colorIdx++;

                const colorTone = COLOR_TONE_MAP[color] || "Medium";

                // Ensure unique combo — retry up to 20 times if collision
                let pattern, fabric, fitType, style, occasion;
                let attempts = 0;
                do {
                    pattern  = rand(PATTERNS);
                    fabric   = subCat === "Winterwear" ? rand(["Wool", "Polyester", "Cotton", "Linen"]) : rand(FABRICS);
                    fitType  = rand(FIT_TYPES);
                    style    = rand(STYLES);
                    occasion = rand(OCCASIONS);
                    attempts++;
                } while (tracker.has({ color, pattern, fabric, style, occasion, fitType }) && attempts < 20);

                tracker.add({ color, pattern, fabric, style, occasion, fitType });

                const bodySupport = intelligentBodySupport(fitType, colorTone);
                const ageGroup = rand(ageGroups);

                // Price ranges
                let price;
                if (category === "Kids") price = randInt(249, 1199);
                else if (subCat === "Winterwear") price = randInt(999, 3999);
                else if (subCat === "Topwear") price = randInt(399, 2299);
                else price = randInt(499, 2699);
                price = Math.floor(price / 10) * 10 + 9; // end in 9

                // Build name
                const baseName = namePool[i % namePool.length];
                const finalName = `${color} ${baseName}`;

                // Sizes — random subset but at least 2
                const sizes = randSubset(sizesPool, 2, sizesPool.length);

                // AI Tags
                const aiTags = generateTags(color, style, occasion, fabric, pattern, subCat);

                // AI Description
                const descVars = { color, fabric, fit: fitType, pattern, style, occasion };
                const aiDescription = generateAiDescription(rand(descTemplates), descVars);

                // Product description
                const description = generateAiDescription(rand(descTemplates), descVars);

                // Image URL
                const imageUrl = `https://via.placeholder.com/400x500?text=${encodeForUrl(finalName)}`;

                const product = {
                    name: finalName,
                    description,
                    price,
                    images: [imageUrl],
                    category,
                    subCategory: subCat,
                    sizes,
                    bestseller: Math.random() < 0.12,
                    date: Date.now() - randInt(0, 60 * 24 * 60 * 60 * 1000),

                    // AI Intelligence Fields (using existing schema field name `color`)
                    color,
                    colorTone,
                    pattern,
                    fabric,
                    fitType,
                    bodySupport,
                    gender,
                    ageGroup,
                    style,
                    occasion,
                    aiTags,
                    aiDescription,

                    // Tracking
                    purchaseCount: randInt(0, 40),
                    viewCount: randInt(15, 250),

                    // Master flag
                    isAIReady: true
                };

                // Validate before adding
                const errors = validateProduct(product);
                if (errors.length > 0) {
                    console.error(`⚠️  Validation failed for "${finalName}":`, errors);
                    continue;
                }

                products.push(product);
            }
        }
    }

    return products;
}

// ============================================================
//  MAIN EXECUTION
// ============================================================
const run = async () => {
    try {
        await connectDB();
        console.log("\n========== AI-READY PRODUCT EXPANSION ==========\n");

        // Count existing
        const existingCount = await productModel.countDocuments();
        console.log(`📊 Existing products in database: ${existingCount}`);

        // Generate
        console.log("📦 Generating 160 new AI-ready products...\n");
        const products = generateAllProducts();

        // Insert (APPEND — no deletion)
        const inserted = await productModel.insertMany(products);
        console.log(`✅ Inserted ${inserted.length} new products successfully\n`);

        // ---- VALIDATION REPORT ----
        const all = await productModel.find();
        console.log("========== VALIDATION REPORT ==========\n");
        console.log(`Total products now: ${all.length} (was ${existingCount})`);

        const freeSize    = all.filter(p => p.sizes.includes("Free Size")).length;
        const emptySizes  = all.filter(p => !p.sizes || p.sizes.length === 0).length;
        const notAIReady  = all.filter(p => !p.isAIReady).length;
        const emptyGender = all.filter(p => !p.gender || p.gender === "").length;
        const emptyColor  = all.filter(p => !p.color || p.color === "").length;
        const emptyStyle  = all.filter(p => !p.style || p.style === "").length;

        console.log(`Free Size:    ${freeSize} (expect 0)`);
        console.log(`Empty sizes:  ${emptySizes} (expect 0)`);
        console.log(`Not AI-ready: ${notAIReady} (expect 0)`);
        console.log(`Empty gender: ${emptyGender} (expect 0)`);
        console.log(`Empty color:  ${emptyColor} (expect 0)`);
        console.log(`Empty style:  ${emptyStyle} (expect 0)`);

        // Category breakdown (new products only)
        const newMen   = inserted.filter(p => p.category === "Men").length;
        const newWomen = inserted.filter(p => p.category === "Women").length;
        const newKids  = inserted.filter(p => p.category === "Kids").length;
        console.log(`\nNew breakdown → Men: ${newMen} | Women: ${newWomen} | Kids: ${newKids}`);

        // Color coverage check
        const newColorSet = new Set(inserted.map(p => p.color));
        const missingColors = ALL_COLORS.filter(c => !newColorSet.has(c));
        console.log(`\nColors used: ${newColorSet.size} / ${ALL_COLORS.length}`);
        if (missingColors.length > 0) {
            console.log(`⚠️  Missing colors: ${missingColors.join(", ")}`);
        } else {
            console.log(`✅ All ${ALL_COLORS.length} colors covered!`);
        }

        // Color distribution
        const colorCounts = {};
        inserted.forEach(p => { colorCounts[p.color] = (colorCounts[p.color] || 0) + 1; });
        console.log("\nColor distribution:");
        Object.entries(colorCounts).sort((a, b) => b[1] - a[1]).forEach(([color, count]) => {
            console.log(`   ${color.padEnd(16)} → ${count}`);
        });

        console.log("\n==========================================\n");
        process.exit(0);
    } catch (error) {
        console.error("❌ Failed:", error.message);
        console.error(error);
        process.exit(1);
    }
};

run();
