import { v2 as cloudinary } from 'cloudinary';
import productModel from '../models/productModel.js';
import { autoTagProduct } from '../utils/autoTagProduct.js';

// Normalize product to ensure old/legacy products have required fields
const normalizeProduct = (p) => {
    const doc = p._doc || p;
    return {
        ...doc,
        images: doc.images?.length ? doc.images : ["/placeholder.png"],
        sizes: doc.sizes?.length ? doc.sizes : ["Free Size"]
    };
};
//function for add product 
const addProduct = async (req, res) => {
    try {
        const {
            name, description, price, category, subCategory, sizes, bestseller,
            color, colorTone, pattern, fabric, fitType, bodySupport,
            gender, ageGroup, style, occasion, aiDescription, aiTags
        } = req.body;

        const image1 = req.files.image1 && req.files.image1[0]
        const image2 = req.files.image2 && req.files.image2[0]
        const image3 = req.files.image3 && req.files.image3[0]
        const image4 = req.files.image4 && req.files.image4[0]

        const images = [image1, image2, image3, image4].filter((item) => item !== undefined);

        const imagesUrl = await Promise.all(
            images.map(async (item) => {
                let result = await cloudinary.uploader.upload(item.path, {
                    resource_type: 'image',
                });
                return result.secure_url;
            })
        )

        const productData = {
            name,
            description,
            category,
            price: Number(price),
            subCategory,
            bestseller: bestseller === 'true' ? true : false,
            sizes: JSON.parse(sizes),
            images: imagesUrl,
            date: Date.now(),

            // AI Intelligence Fields
            color: color || "",
            colorTone: colorTone || "",
            pattern: pattern || "",
            fabric: fabric || "",
            fitType: fitType || "",
            bodySupport: bodySupport || "",
            gender: gender || "",
            ageGroup: ageGroup || "",
            style: style || "",
            occasion: occasion || "",
            aiDescription: aiDescription || ""
        }

        // Auto-tagging + Manual tags
        const generatedTags = autoTagProduct(productData);
        const manualTags = aiTags ? aiTags.split(',').map(tag => tag.trim()) : [];
        productData.aiTags = Array.from(new Set([...generatedTags, ...manualTags]));

        console.log(productData);

        const product = new productModel(productData);
        await product.save();
        res.json({ success: true, message: "Product added successfully" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}



// function for list product with advanced filtering
const listProduct = async (req, res) => {
    try {
        const {
            category, subCategory, baseColor, colorTone, fabric,
            fitType, style, occasion, priceMin, priceMax,
            sort, limit = 20, cursor, bestseller
        } = req.query;

        let query = {};

        // Category & SubCategory (Support multiple comma-separated)
        if (category) query.category = { $in: category.split(',') };
        if (subCategory) query.subCategory = { $in: subCategory.split(',') };

        // AI Intelligence Fields
        if (baseColor) query.color = { $in: baseColor.split(',') };
        if (colorTone) query.colorTone = { $in: colorTone.split(',') };
        if (fabric) query.fabric = { $in: fabric.split(',') };
        if (fitType) query.fitType = { $in: fitType.split(',') };
        if (style) query.style = { $in: style.split(',') };
        if (occasion) query.occasion = { $in: occasion.split(',') };

        // Price Range
        if (priceMin || priceMax) {
            query.price = {};
            if (priceMin) query.price.$gte = Number(priceMin);
            if (priceMax) query.price.$lte = Number(priceMax);
        }

        // Bestseller filter
        if (bestseller) {
            query.bestseller = bestseller === 'true';
        }

        // Sorting
        let sortQuery = { date: -1 }; // Default
        if (sort === 'low-high') sortQuery = { price: 1 };
        if (sort === 'high-low') sortQuery = { price: -1 };
        if (sort === 'trending') sortQuery = { purchaseCount: -1, date: -1 };
        if (sort === 'popular') sortQuery = { viewCount: -1, date: -1 };

        const products = await productModel.find(query)
            .sort(sortQuery)
            .limit(Number(limit) > 50 ? 50 : Number(limit));

        const total = await productModel.countDocuments(query);

        res.json({ success: true, products: products.map(normalizeProduct), total });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}


//function for removing product
const removeProduct = async (req, res) => {
    try {
        await productModel.findByIdAndDelete(req.body.id)
        res.json({ success: true, message: "Product removed successfully" })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//function for single product info
const singleProduct = async (req, res) => {
    try {
        const { productId } = req.body;
        const product = await productModel.findById(productId);
        res.json({ success: true, product: product ? normalizeProduct(product) : null })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//function for editing product
const editProduct = async (req, res) => {
    try {
        const {
            productId, name, description, price, category, subCategory, sizes, bestseller,
            color, colorTone, pattern, fabric, fitType, bodySupport,
            gender, ageGroup, style, occasion, aiDescription, aiTags
        } = req.body;

        if (!productId) {
            return res.json({ success: false, message: "Product ID is required" });
        }

        const product = await productModel.findById(productId);
        if (!product) {
            return res.json({ success: false, message: "Product not found" });
        }

        const image1 = req.files?.image1 && req.files.image1[0]
        const image2 = req.files?.image2 && req.files.image2[0]
        const image3 = req.files?.image3 && req.files.image3[0]
        const image4 = req.files?.image4 && req.files.image4[0]

        let imagesUrl = product.images || [];

        // Upload new images if provided
        if (image1 || image2 || image3 || image4) {
            // Ensure imagesUrl array has enough slots
            while (imagesUrl.length < 4) {
                imagesUrl.push(null);
            }

            // Upload and replace images at specific positions
            if (image1) {
                const result = await cloudinary.uploader.upload(image1.path, {
                    resource_type: 'image',
                });
                imagesUrl[0] = result.secure_url;
            }
            if (image2) {
                const result = await cloudinary.uploader.upload(image2.path, {
                    resource_type: 'image',
                });
                imagesUrl[1] = result.secure_url;
            }
            if (image3) {
                const result = await cloudinary.uploader.upload(image3.path, {
                    resource_type: 'image',
                });
                imagesUrl[2] = result.secure_url;
            }
            if (image4) {
                const result = await cloudinary.uploader.upload(image4.path, {
                    resource_type: 'image',
                });
                imagesUrl[3] = result.secure_url;
            }

            // Remove null values from end
            imagesUrl = imagesUrl.filter((img, idx) => {
                // Keep all images up to the last non-null image
                const hasNonNullAfter = imagesUrl.slice(idx + 1).some(img => img !== null);
                return img !== null || hasNonNullAfter;
            });
        }

        // Update product data
        const updateData = {
            name: name || product.name,
            description: description || product.description,
            price: price ? Number(price) : product.price,
            category: category || product.category,
            subCategory: subCategory || product.subCategory,
            bestseller: bestseller !== undefined ? (bestseller === 'true' ? true : false) : product.bestseller,
            sizes: sizes ? JSON.parse(sizes) : product.sizes,
            images: imagesUrl,

            // AI Intelligence Fields
            color: color !== undefined ? color : product.color,
            colorTone: colorTone !== undefined ? colorTone : product.colorTone,
            pattern: pattern !== undefined ? pattern : product.pattern,
            fabric: fabric !== undefined ? fabric : product.fabric,
            fitType: fitType !== undefined ? fitType : product.fitType,
            bodySupport: bodySupport !== undefined ? bodySupport : product.bodySupport,
            gender: gender !== undefined ? gender : product.gender,
            ageGroup: ageGroup !== undefined ? ageGroup : product.ageGroup,
            style: style !== undefined ? style : product.style,
            occasion: occasion !== undefined ? occasion : product.occasion,
            aiDescription: aiDescription !== undefined ? aiDescription : product.aiDescription,
        };

        // Update AI Tags if provided
        if (aiTags !== undefined) {
            updateData.aiTags = aiTags.split(',').map(tag => tag.trim());
        } else if (name || category || subCategory) {
            // Re-run auto-tagging if core details changed but manual tags didn't
            const currentTags = product.aiTags || [];
            const generatedTags = autoTagProduct({ ...product.toObject(), ...updateData });
            updateData.aiTags = Array.from(new Set([...currentTags, ...generatedTags]));
        }

        const updatedProduct = await productModel.findByIdAndUpdate(
            productId,
            updateData,
            { new: true }
        );

        res.json({ success: true, message: "Product updated successfully", product: updatedProduct });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

//function for bulk upload
const bulkUploadProducts = async (req, res) => {
    try {
        if (!req.file) {
            return res.json({ success: false, message: "No file uploaded" });
        }

        const results = [];
        const fs = await import('fs');
        const csv = await import('csv-parser');

        fs.default.createReadStream(req.file.path)
            .pipe(csv.default())
            .on('data', (data) => results.push(data))
            .on('end', async () => {
                try {
                    const products = results.map(row => {
                        const trim = (val) => (val || "").toString().trim();
                        const getVal = (val, defaultValue = "Universal") => {
                            const trimmed = trim(val);
                            return trimmed === "" ? defaultValue : trimmed;
                        };

                        return {
                            name: trim(row.name),
                            description: trim(row.description),
                            category: trim(row.category),
                            subCategory: trim(row.subCategory),
                            price: Number(row.price) || 0,
                            sizes: row.sizes ? row.sizes.split(',').map(s => s.trim()) : [],
                            bestseller: row.bestseller === 'true',
                            images: [],
                            date: Date.now(),

                            // AI Fields (Mapping from CSV columns: current & legacy support)
                            color: getVal(row.baseColor || row.color),
                            colorTone: getVal(row.colorTone, "medium"),
                            pattern: getVal(row.pattern, "solid"),
                            fabric: getVal(row.fabric, "cotton"),
                            fitType: getVal(row.fitType, "regular"),
                            bodySupport: getVal(row.bodySupport, "all"),
                            gender: getVal(row.targetGender || row.gender, "unisex"),
                            ageGroup: getVal(row.ageGroup, "18-25"),
                            style: getVal(row.styleVibe || row.style, "casual"),
                            occasion: getVal(row.occasion, "daily"),
                            aiDescription: trim(row.aiDescription),
                            aiTags: (row.semanticTags || row.aiTags)
                                ? (row.semanticTags || row.aiTags).split(/[ ,]+/).map(t => t.trim()).filter(t => t !== "")
                                : []
                        };
                    });

                    // Apply auto-tagging to each product in bulk
                    const processedProducts = products.map(p => {
                        const generated = autoTagProduct(p);
                        p.aiTags = Array.from(new Set([...p.aiTags, ...generated]));
                        return p;
                    });

                    const inserted = await productModel.insertMany(processedProducts);

                    // Clean up uploaded file
                    fs.default.unlink(req.file.path, (err) => {
                        if (err) console.error("Error deleting temp file:", err);
                    });

                    res.json({
                        success: true,
                        message: "Products uploaded successfully",
                        count: inserted.length
                    });
                } catch (err) {
                    console.log(err);
                    res.json({ success: false, message: "Error processing CSV data: " + err.message });
                }
            });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// function for getting trending products (top purchase count)
const getTrendingProducts = async (req, res) => {
    try {
        const trendingProducts = await productModel.find({})
            .sort({ purchaseCount: -1, date: -1 })
            .limit(10);
        res.json({ success: true, products: trendingProducts });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// function for getting recommended products
const getRecommendedProducts = async (req, res) => {
    try {
        const { category, subCategory, style, occasion, limit = 10 } = req.query;
        let query = {};

        if (category) query.category = category;
        if (subCategory) query.subCategory = subCategory;
        if (style) query.style = style;
        if (occasion) query.occasion = occasion;

        // Fallback search if no specific tags provided: find best sellers
        if (Object.keys(query).length === 0) {
            query.bestseller = true;
        }

        const products = await productModel.find(query).limit(Number(limit));
        res.json({ success: true, products });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// function for getting products based on AI style profile attributes
const getStyleBasedProducts = async (req, res) => {
    try {
        const { style, occasion, colorTone, limit = 10 } = req.query;

        if (!style && !occasion && !colorTone) {
            return res.json({ success: false, message: "Style attributes are required" });
        }

        let query = { $or: [] };
        if (style) query.$or.push({ style });
        if (occasion) query.$or.push({ occasion });
        if (colorTone) query.$or.push({ colorTone });

        const products = await productModel.find(query).limit(Number(limit));
        res.json({ success: true, products });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

export { addProduct, listProduct, removeProduct, singleProduct, editProduct, bulkUploadProducts, getTrendingProducts, getRecommendedProducts, getStyleBasedProducts };