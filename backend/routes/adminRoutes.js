import express from 'express';
import { getAdminStats, getSalesTrend, getCategoryDistribution } from '../controllers/adminController.js';
import adminAuth from '../middleware/adminauth.js';

const adminRouter = express.Router();

adminRouter.get('/stats', getAdminStats);
adminRouter.get('/sales-trend', getSalesTrend);
adminRouter.get('/category-distribution', getCategoryDistribution);

export default adminRouter;
