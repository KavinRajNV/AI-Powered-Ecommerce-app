import { v2 as cloudinary } from 'cloudinary';
import productModel from '../models/productModel.js';
//function for add product 
const addProduct = async (req, res) => {
    try {
        const { name, description, price, category, subCategory, sizes, bestseller } = req.body;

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
            date: Date.now()
        }
        console.log(productData);

        const product = new productModel(productData);
        await product.save();
        res.json({ success: true, message: "Product added successfully" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}



//function for list product
const listProduct = async (req, res) => {

    try {

        const products = await productModel.find({});
        res.json({ success: true, products })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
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
        res.json({ success: true, product })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

//function for editing product
const editProduct = async (req, res) => {
    try {
        const { productId, name, description, price, category, subCategory, sizes, bestseller } = req.body;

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
        };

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
                    const products = results.map(row => ({
                        name: row.name,
                        description: row.description,
                        category: row.category,
                        subCategory: row.subCategory,
                        price: Number(row.price),
                        sizes: row.sizes ? row.sizes.split(',') : [],
                        bestseller: row.bestseller === 'true',
                        images: [],
                        date: Date.now()
                    }));

                    const inserted = await productModel.insertMany(products);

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

export { addProduct, listProduct, removeProduct, singleProduct, editProduct, bulkUploadProducts };