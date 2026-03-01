import express from 'express';
import { addProduct, listProduct, removeProduct, singleProduct, editProduct, bulkUploadProducts, getTrendingProducts, getRecommendedProducts, getStyleBasedProducts } from '../controller/productController.js';
import upload from '../middleware/multer.js';
import adminAuth from '../middleware/adminauth.js';

const productRouter = express.Router();

productRouter.post('/add', adminAuth, upload.fields([{ name: 'image1', maxCount: 1 }, { name: 'image2', maxCount: 1 }, { name: 'image3', maxCount: 1 }, { name: 'image4', maxCount: 1 }]), addProduct);
productRouter.post('/remove', adminAuth, removeProduct);
productRouter.post('/edit', adminAuth, upload.fields([{ name: 'image1', maxCount: 1 }, { name: 'image2', maxCount: 1 }, { name: 'image3', maxCount: 1 }, { name: 'image4', maxCount: 1 }]), editProduct);
productRouter.post('/single', singleProduct);
productRouter.get('/list', listProduct);
productRouter.get('/trending', getTrendingProducts);
productRouter.get('/recommended', getRecommendedProducts);
productRouter.get('/style-based', getStyleBasedProducts);
productRouter.post('/bulk-upload', adminAuth, upload.single('file'), bulkUploadProducts);

export default productRouter;