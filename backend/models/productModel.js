import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    images: { type: Array, default: [] },
    category: { type: String, required: true },
    subCategory: { type: String, required: true },
    sizes: { type: Array, required: true },
    bestseller: { type: Boolean },
    date: { type: Number, required: true },
    embedding: { type: [Number], select: false },

    // AI INTELLIGENCE FIELDS
    color: { type: String, default: "" }, // e.g., black, white
    colorTone: { type: String, default: "" }, // light / medium / dark
    pattern: { type: String, default: "" }, // solid / striped / printed
    fabric: { type: String, default: "" }, // cotton / wool / denim

    fitType: { type: String, default: "" }, // slim / regular / loose
    bodySupport: { type: String, default: "" }, // slim / heavy / all

    gender: { type: String, default: "" }, // male / female / unisex
    ageGroup: { type: String, default: "" }, // child / 18-25 / 25-40 / 40+

    style: { type: String, default: "" }, // casual / formal / streetwear
    occasion: { type: String, default: "" }, // daily / party / office / winter

    aiTags: { type: [String], default: [] }, // ["winter", "date", "cool"]
    aiDescription: { type: String, default: "" }, // short optimized text

    // Popularity Tracking
    purchaseCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },

    // Master Flag
    isAIReady: { type: Boolean, default: false }
}, { timestamps: true })

productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ colorTone: 1 });
productSchema.index({ style: 1 });
productSchema.index({ occasion: 1 });
productSchema.index({ purchaseCount: -1 });

const productModel = mongoose.models.product || mongoose.model('product', productSchema);

export default productModel;