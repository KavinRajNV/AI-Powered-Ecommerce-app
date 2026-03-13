import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import bcrypt from "bcrypt";
dotenv.config({ path: path.resolve("backend", ".env") });

import connectDB from "../config/mongodb.js";
import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import feedbackModel from "../models/feedbackModel.js";
import returnRequestModel from "../models/returnModel.js";

// ============================================================
//  UTILITY HELPERS
// ============================================================

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randSubset = (arr, minLen = 1) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, randInt(minLen, arr.length));
};

// ============================================================
//  DATA DICTIONARIES
// ============================================================

const SIZES = ["S", "M", "L", "XL"];

const COLORS = ["Black", "White", "Blue", "Red", "Green", "Beige", "Grey", "Maroon", "Olive", "Navy"];
const COLOR_TONES = ["Light", "Medium", "Dark"];
const PATTERNS = ["Solid", "Striped", "Printed", "Checkered"];
const FABRICS = ["Cotton", "Denim", "Wool", "Linen", "Polyester"];
const FIT_TYPES = ["Slim", "Regular", "Loose"];
const BODY_SUPPORTS = ["Slim", "Heavy", "Universal"];
const STYLES = ["Casual", "Formal", "Streetwear", "Ethnic", "Sporty"];
const OCCASIONS = ["Daily", "Party", "Office", "Winter", "Gym"];

// ----- Product name templates per category/subCategory -----

const PRODUCT_NAMES = {
    Men: {
        Topwear: [
            "Men's Classic Cotton Shirt", "Men's Slim Fit Polo T-Shirt", "Men's Casual Round Neck Tee",
            "Men's Oxford Button-Down Shirt", "Men's Striped Henley T-Shirt", "Men's Crew Neck Jersey",
            "Men's Linen Summer Shirt", "Men's Graphic Print Tee", "Men's Formal Dress Shirt",
            "Men's Mandarin Collar Kurta", "Men's V-Neck Cotton T-Shirt", "Men's Checkered Flannel Shirt",
            "Men's Performance Active Tee", "Men's Half-Sleeve Casual Shirt", "Men's Printed Resort Shirt",
            "Men's Solid Pique Polo", "Men's Athletic Fit T-Shirt", "Men's Denim Casual Shirt",
            "Men's Textured Knit Polo", "Men's Regular Fit Camp Shirt"
        ],
        Bottomwear: [
            "Men's Slim Fit Chinos", "Men's Classic Straight Jeans", "Men's Jogger Pants",
            "Men's Formal Trouser", "Men's Cargo Pants", "Men's Regular Fit Denim",
            "Men's Cotton Track Pants", "Men's Tapered Fit Pants", "Men's Linen Casual Trousers",
            "Men's Tech Stretch Joggers", "Men's Pleated Dress Pants", "Men's Relaxed Fit Jeans",
            "Men's Athletic Shorts", "Men's Woven Bermuda Shorts", "Men's Comfort Stretch Chinos"
        ],
        Winterwear: [
            "Men's Wool Blend Sweater", "Men's Quilted Puffer Jacket", "Men's Hooded Zip Sweatshirt",
            "Men's Fleece Pullover", "Men's Classic Bomber Jacket", "Men's Cable Knit Cardigan",
            "Men's Down Filled Parka", "Men's Corduroy Trucker Jacket", "Men's Sherpa Lined Hoodie",
            "Men's Windbreaker Jacket", "Men's Thermal Henley", "Men's Full Zip Track Jacket"
        ]
    },
    Women: {
        Topwear: [
            "Women's Floral Print Blouse", "Women's Cotton Kurti", "Women's Round Neck T-Shirt",
            "Women's Wrap Top", "Women's Peplum Blouse", "Women's Embroidered Tunic",
            "Women's Off-Shoulder Crop Top", "Women's Casual Denim Shirt", "Women's Printed Kurti",
            "Women's Keyhole Neck Top", "Women's Ruffle Sleeve Blouse", "Women's V-Neck Tee",
            "Women's Satin Cami Top", "Women's Relaxed Fit Shirt", "Women's Tie-Front Blouse",
            "Women's A-Line Kurti", "Women's Flared Sleeve Top", "Women's Striped Crop T-Shirt",
            "Women's Embellished Tunic", "Women's Asymmetric Hem Top"
        ],
        Bottomwear: [
            "Women's High-Waist Skinny Jeans", "Women's Palazzo Pants", "Women's A-Line Skirt",
            "Women's Culottes", "Women's Ankle-Length Leggings", "Women's Wide Leg Trousers",
            "Women's Pleated Midi Skirt", "Women's Pencil Skirt", "Women's Flared Jeans",
            "Women's Cotton Lounge Pants", "Women's Formal Straight Trousers", "Women's Denim Shorts",
            "Women's Jogger Track Pants", "Women's Printed Palazzo", "Women's Stretch Jeggings"
        ],
        Winterwear: [
            "Women's Oversized Knit Sweater", "Women's Puffer Vest", "Women's Wool Coat",
            "Women's Zip-Up Fleece Jacket", "Women's Turtleneck Pullover", "Women's Sherpa Hoodie",
            "Women's Long Cardigan", "Women's Quilted Jacket", "Women's Faux Fur Jacket",
            "Women's Ribbed Knit Sweater", "Women's Cropped Puffer Jacket", "Women's Belted Trench Coat"
        ]
    },
    Kids: {
        Topwear: [
            "Kids' Fun Graphic T-Shirt", "Kids' Cotton Polo Shirt", "Kids' Striped Henley Tee",
            "Kids' Cartoon Print Shirt", "Kids' Round Neck Everyday Tee", "Kids' Colourblock T-Shirt",
            "Kids' Dino Print Tee", "Kids' Floral Print Top", "Kids' Solid Crew Neck Tee",
            "Kids' Button-Down Casual Shirt", "Kids' Half-Sleeve Jersey", "Kids' Tie-Dye T-Shirt",
            "Kids' Space Theme Top", "Kids' Ruffle Sleeve Top", "Kids' Sporty Active Tee"
        ],
        Bottomwear: [
            "Kids' Elastic Waist Jeans", "Kids' Cotton Shorts", "Kids' Jogger Pants",
            "Kids' Cargo Shorts", "Kids' Leggings", "Kids' Track Pants",
            "Kids' Denim Dungarees", "Kids' Chino Pants", "Kids' Jersey Shorts",
            "Kids' Printed Culottes", "Kids' Stretch Jeans", "Kids' Active Sports Shorts"
        ],
        Winterwear: [
            "Kids' Hooded Puffer Jacket", "Kids' Fleece Sweatshirt", "Kids' Knit Pullover Sweater",
            "Kids' Zip-Up Hoodie", "Kids' Sherpa Lined Jacket", "Kids' Quilted Vest",
            "Kids' Warm Track Jacket", "Kids' Cable Knit Cardigan", "Kids' Down Padded Coat",
            "Kids' Fuzzy Fleece Hoodie", "Kids' Windproof Jacket", "Kids' Cozy Bear Sweater"
        ]
    }
};

const DESCRIPTIONS = {
    Topwear: [
        "Premium quality fabric with a comfortable fit for all-day wear. Perfect for both casual outings and relaxed evenings.",
        "Crafted from soft, breathable material that keeps you cool and comfortable throughout the day.",
        "Stylish design with attention to detail. A versatile addition to any wardrobe.",
        "Made with high-quality stitching and durable fabric for long-lasting wear. Ideal for everyday use.",
        "Trendy and comfortable, this piece blends modern style with classic comfort effortlessly.",
        "Lightweight and easy to maintain. Features a flattering silhouette suitable for various occasions."
    ],
    Bottomwear: [
        "Designed for comfort and movement, these bottoms pair effortlessly with any top in your wardrobe.",
        "Durable construction with a modern fit that flatters every body type. Perfect for daily wear.",
        "Made from premium stretch fabric for a comfortable and flexible fit all day long.",
        "Versatile and stylish bottomwear suitable for both casual and semi-formal settings.",
        "Features reinforced stitching and a relaxed fit for maximum comfort and durability.",
        "Contemporary design with functional pockets and an easy-care fabric blend."
    ],
    Winterwear: [
        "Stay warm and stylish with this cozy winterwear essential. Perfect for cold weather outings.",
        "Insulated design traps body heat while remaining lightweight and comfortable to wear.",
        "Premium winter fabric provides excellent warmth without adding bulk. A must-have for the season.",
        "Water-resistant outer shell with soft inner lining for ultimate protection against cold weather.",
        "Combines fashion with function — keeps you warm while looking great in any winter setting.",
        "Thermal regulation technology ensures optimal comfort in varying cold conditions."
    ]
};

const AI_TAG_POOL = [
    "trendy", "essential", "breathable", "premium", "comfortable", "versatile",
    "classic", "modern", "minimalist", "bold", "elegant", "durable", "lightweight",
    "warm", "cozy", "sporty", "relaxed", "refined", "everyday", "statement",
    "seasonal", "layering", "athleisure", "workwear", "weekend", "date-night"
];

const REVIEW_COMMENTS = [
    "Good quality product, very happy with the purchase!",
    "Size slightly off but fabric is excellent.",
    "Very comfortable, would definitely buy again.",
    "Worth the price. Great stitching and material.",
    "Loved the color, matches exactly like the pictures.",
    "Delivery was fast and packaging was neat.",
    "Slightly loose fit but still wearable.",
    "Perfect for everyday wear, super soft material.",
    "Exceeded my expectations! Premium feel.",
    "Decent product for the price range.",
    "Great fit and comfortable. Highly recommend!",
    "Material is breathable, ideal for summer.",
    "Nice winter essential, keeps me very warm.",
    "Color is slightly different from picture but still nice.",
    "Stitching quality could be better, otherwise good."
];

const RETURN_REASONS = [
    "Size issue — product does not fit properly",
    "Quality issue — fabric quality lower than expected",
    "Changed mind — no longer needed",
    "Size too small, need a bigger one",
    "Size too large, need a smaller one",
    "Color different from what was shown",
    "Received damaged product",
    "Ordered by mistake"
];

const FIRST_NAMES = [
    "Aarav", "Diya", "Karan", "Priya", "Arjun", "Meera", "Vikram", "Sneha",
    "Rahul", "Ananya", "Rohan", "Kavya", "Aditya", "Ishita", "Nikhil", "Pooja",
    "Siddharth", "Nisha", "Manish", "Riya"
];

const LAST_NAMES = [
    "Sharma", "Patel", "Kumar", "Singh", "Reddy", "Jain", "Gupta", "Verma",
    "Iyer", "Nair", "Chopra", "Das", "Menon", "Bhat", "Roy", "Banerjee",
    "Agarwal", "Shah", "Pillai", "Rao"
];

const CITIES = [
    "Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Kolkata",
    "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Coimbatore", "Kochi",
    "Chandigarh", "Indore", "Bhopal"
];

const STREETS = [
    "MG Road", "Park Street", "Brigade Road", "Anna Nagar", "Rajaji Street",
    "Lake Road", "Hill View Colony", "Gandhi Nagar", "Sunset Boulevard", "Green Park"
];

// ============================================================
//  PRODUCT GENERATOR
// ============================================================

function generateProducts() {
    const products = [];
    const categories = ["Men", "Women", "Kids"];
    const subCategories = ["Topwear", "Bottomwear", "Winterwear"];
    // 100 per category: ~40 Topwear, ~35 Bottomwear, ~25 Winterwear
    const subCatDistribution = { Topwear: 40, Bottomwear: 35, Winterwear: 25 };

    for (const category of categories) {
        let gender;
        let ageGroup;

        if (category === "Men") { gender = "Male"; ageGroup = rand(["18-25", "25-40"]); }
        else if (category === "Women") { gender = "Female"; ageGroup = rand(["18-25", "25-40"]); }
        else { gender = "Unisex"; ageGroup = "Child"; }

        for (const subCat of subCategories) {
            const count = subCatDistribution[subCat];
            const namePool = PRODUCT_NAMES[category][subCat];
            const descPool = DESCRIPTIONS[subCat];

            for (let i = 0; i < count; i++) {
                // Vary ageGroup per product for realism (except Kids)
                const productAgeGroup = category === "Kids" ? "Child" : rand(["18-25", "25-40"]);
                const productGender = category === "Men" ? "Male" : (category === "Women" ? "Female" : "Unisex");

                const baseColor = rand(COLORS);
                const colorTone = rand(COLOR_TONES);
                const pattern = rand(PATTERNS);
                const style = rand(STYLES);
                const occasion = rand(OCCASIONS);
                const fitType = rand(FIT_TYPES);

                // Winter fabric logic
                let fabric;
                if (subCat === "Winterwear") {
                    fabric = rand(["Wool", "Polyester", "Cotton"]);
                } else {
                    fabric = rand(FABRICS);
                }

                // Price ranges per subcategory
                let price;
                if (category === "Kids") {
                    price = randInt(299, 1299);
                } else if (subCat === "Winterwear") {
                    price = randInt(899, 3499);
                } else if (subCat === "Topwear") {
                    price = randInt(399, 1999);
                } else {
                    price = randInt(499, 2499);
                }

                // Round price to nearest 9 for realism
                price = Math.floor(price / 10) * 10 + 9;

                const aiTagCount = randInt(3, 6);
                const aiTags = randSubset(AI_TAG_POOL, 3).slice(0, aiTagCount);

                // Add contextual tags
                if (subCat === "Winterwear") aiTags.push("winter", "warm");
                if (style === "Casual") aiTags.push("everyday");
                if (style === "Formal") aiTags.push("office");
                if (occasion === "Gym") aiTags.push("active");

                const uniqueTags = [...new Set(aiTags)];

                const productName = namePool[i % namePool.length];
                // Slight name variation to avoid exact duplicates
                const colorPrefix = baseColor;
                const finalName = `${colorPrefix} ${productName}`;

                const product = {
                    name: finalName,
                    description: rand(descPool),
                    price,
                    images: ["https://via.placeholder.com/300"],
                    category,
                    subCategory: subCat,
                    sizes: randSubset(SIZES, 2),
                    bestseller: Math.random() < 0.15,
                    date: Date.now() - randInt(0, 90 * 24 * 60 * 60 * 1000),

                    // AI Intelligence
                    color: baseColor,
                    colorTone,
                    pattern,
                    fabric,
                    fitType,
                    bodySupport: rand(BODY_SUPPORTS),
                    gender: productGender,
                    ageGroup: productAgeGroup,
                    style,
                    occasion,
                    aiTags: uniqueTags,
                    aiDescription: `${finalName} — ${style.toLowerCase()} ${subCat.toLowerCase()} in ${baseColor.toLowerCase()} ${pattern.toLowerCase()} ${fabric.toLowerCase()}. Perfect for ${occasion.toLowerCase()} wear.`,

                    // Tracking
                    purchaseCount: randInt(0, 50),
                    viewCount: randInt(10, 200),

                    // Master flag
                    isAIReady: true
                };

                products.push(product);
            }
        }
    }

    return products;
}

// ============================================================
//  USER GENERATOR
// ============================================================

async function generateUsers() {
    const users = [];
    const hashedPassword = await bcrypt.hash("Test@1234", 10);

    for (let i = 1; i <= 20; i++) {
        const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
        const lastName = LAST_NAMES[i % LAST_NAMES.length];
        const genders = ["Male", "Female"];

        users.push({
            name: `${firstName} ${lastName}`,
            email: `test${i}@mail.com`,
            password: hashedPassword,
            cartData: {},
            skinTone: rand(["Light", "Medium", "Dark"]),
            bodyType: rand(["Slim", "Average", "Athletic", "Heavy"]),
            ageGroup: rand(["18-25", "25-40"]),
            gender: rand(genders)
        });
    }

    return users;
}

// ============================================================
//  ORDER GENERATOR
// ============================================================

function generateOrders(products, userIds) {
    const orders = [];
    const statuses = [
        ...Array(30).fill("Delivered"),
        ...Array(10).fill("Shipped"),
        ...Array(5).fill("Out for delivery"),
        ...Array(5).fill("Order placed")
    ];
    const paymentMethods = ["COD", "Razorpay"];

    for (let i = 0; i < 50; i++) {
        const itemCount = randInt(1, 3);
        const items = [];
        let totalAmount = 0;

        for (let j = 0; j < itemCount; j++) {
            const product = rand(products);
            const quantity = randInt(1, 2);
            items.push({
                _id: product._id.toString(),
                name: product.name,
                price: product.price,
                image: product.images[0],
                category: product.category,
                size: rand(product.sizes),
                quantity
            });
            totalAmount += product.price * quantity;
        }

        // Realistic date spread
        let daysAgo;
        const bucket = Math.random();
        if (bucket < 0.3) daysAgo = randInt(0, 7);       // 30% last week
        else if (bucket < 0.7) daysAgo = randInt(7, 30);  // 40% last month
        else daysAgo = randInt(30, 90);                     // 30% last 3 months

        const orderDate = Date.now() - daysAgo * 24 * 60 * 60 * 1000;
        const userId = rand(userIds);
        const city = rand(CITIES);
        const status = rand(statuses);
        const paymentMethod = rand(paymentMethods);

        orders.push({
            userId: userId.toString(),
            items,
            amount: totalAmount + 49, // delivery fee
            address: {
                firstName: rand(FIRST_NAMES),
                lastName: rand(LAST_NAMES),
                email: `test${randInt(1, 20)}@mail.com`,
                street: `${randInt(1, 200)}, ${rand(STREETS)}`,
                city,
                state: "Tamil Nadu",
                zipcode: `${randInt(600001, 699999)}`,
                country: "India",
                phone: `${randInt(7000000000, 9999999999)}`
            },
            status,
            paymentMethod,
            payment: status === "Delivered" || paymentMethod === "Razorpay",
            orderDate,
            date: orderDate
        });
    }

    return orders;
}

// ============================================================
//  FEEDBACK GENERATOR
// ============================================================

function generateFeedback(orderIds, userIds) {
    const feedbacks = [];

    for (let i = 0; i < 50; i++) {
        const orderId = rand(orderIds);
        const userId = rand(userIds);

        // Mostly positive ratings (3-5)
        const base = randInt(3, 5);
        feedbacks.push({
            orderId: orderId.toString(),
            userId: userId.toString(),
            ratings: {
                quality: Math.min(5, base + randInt(-1, 1)),
                fit: Math.min(5, base + randInt(-1, 0)),
                comfort: Math.min(5, base + randInt(0, 1)),
                delivery: Math.min(5, randInt(3, 5)),
                overall: base
            },
            review: rand(REVIEW_COMMENTS),
            date: new Date(Date.now() - randInt(0, 60) * 24 * 60 * 60 * 1000)
        });
    }

    return feedbacks;
}

// ============================================================
//  RETURN REQUEST GENERATOR
// ============================================================

function generateReturns(orderIds, userIds) {
    const returns = [];
    const returnStatuses = ["pending", "approved", "rejected"];

    for (let i = 0; i < 30; i++) {
        returns.push({
            orderId: rand(orderIds).toString(),
            userId: rand(userIds).toString(),
            reason: rand(RETURN_REASONS),
            status: rand(returnStatuses),
            date: Date.now() - randInt(0, 45) * 24 * 60 * 60 * 1000
        });
    }

    return returns;
}

// ============================================================
//  MAIN SEED EXECUTION
// ============================================================

const seedDatabase = async () => {
    try {
        await connectDB();
        console.log("\n========== INTELLIGENT DATA SEEDING ==========\n");

        // --- STEP 1: Generate & Insert Products ---
        console.log("📦 Generating 300 products...");
        const productData = generateProducts();
        const insertedProducts = await productModel.insertMany(productData);
        console.log(`   ✅ ${insertedProducts.length} products inserted`);

        // Validate no bad data
        const freeSize = insertedProducts.filter(p => p.sizes.includes("Free Size"));
        const notAIReady = insertedProducts.filter(p => !p.isAIReady);
        const emptySizes = insertedProducts.filter(p => !p.sizes || p.sizes.length === 0);
        console.log(`   🔍 Free Size products: ${freeSize.length} (should be 0)`);
        console.log(`   🔍 Not AI-ready: ${notAIReady.length} (should be 0)`);
        console.log(`   🔍 Empty sizes: ${emptySizes.length} (should be 0)`);

        // --- STEP 2: Generate & Insert Users ---
        console.log("\n👥 Generating 20 test users...");
        const userData = await generateUsers();

        // Upsert users (don't fail on existing emails)
        const userIds = [];
        for (const u of userData) {
            try {
                const existing = await userModel.findOne({ email: u.email });
                if (existing) {
                    userIds.push(existing._id);
                } else {
                    const created = await userModel.create(u);
                    userIds.push(created._id);
                }
            } catch (err) {
                // Skip duplicates silently
            }
        }
        console.log(`   ✅ ${userIds.length} users ready`);

        // --- STEP 3: Generate & Insert Orders ---
        console.log("\n🛒 Generating 50 orders...");
        const orderData = generateOrders(insertedProducts, userIds);
        const insertedOrders = await orderModel.insertMany(orderData);
        console.log(`   ✅ ${insertedOrders.length} orders inserted`);

        const orderIds = insertedOrders.map(o => o._id);

        // --- STEP 4: Generate & Insert Feedback ---
        console.log("\n💬 Generating 50 feedback entries...");
        const feedbackData = generateFeedback(orderIds, userIds);
        const insertedFeedback = await feedbackModel.insertMany(feedbackData);
        console.log(`   ✅ ${insertedFeedback.length} feedback entries inserted`);

        // --- STEP 5: Generate & Insert Return Requests ---
        console.log("\n🔁 Generating 30 return requests...");
        const returnData = generateReturns(orderIds, userIds);
        const insertedReturns = await returnRequestModel.insertMany(returnData);
        console.log(`   ✅ ${insertedReturns.length} return requests inserted`);

        // --- FINAL SUMMARY ---
        console.log("\n========== SEED COMPLETE ==========");
        console.log(`   Products:  ${insertedProducts.length}`);
        console.log(`   Users:     ${userIds.length}`);
        console.log(`   Orders:    ${insertedOrders.length}`);
        console.log(`   Feedback:  ${insertedFeedback.length}`);
        console.log(`   Returns:   ${insertedReturns.length}`);

        // Category breakdown
        const menCount = insertedProducts.filter(p => p.category === "Men").length;
        const womenCount = insertedProducts.filter(p => p.category === "Women").length;
        const kidsCount = insertedProducts.filter(p => p.category === "Kids").length;
        console.log(`\n   Men: ${menCount} | Women: ${womenCount} | Kids: ${kidsCount}`);
        console.log("====================================\n");

        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding failed:", error.message);
        console.error(error);
        process.exit(1);
    }
};

seedDatabase();
