import express from 'express';
import { sendPromotionalEmail } from '../controller/promoEmailController.js';
import adminAuth from '../middleware/adminauth.js';

const promoEmailRouter = express.Router();

promoEmailRouter.post('/send-promo', adminAuth, sendPromotionalEmail);

export default promoEmailRouter;
