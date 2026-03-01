import express from 'express';
import { applyCoupon } from '../controller/couponController.js';
import authUser from '../middleware/auth.js';

const couponRouter = express.Router();

couponRouter.post('/apply', authUser, applyCoupon);

export default couponRouter;
