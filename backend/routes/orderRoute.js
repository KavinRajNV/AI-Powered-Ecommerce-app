import express from 'express';
import { placeOrder, placeOrderStripe, placeOrderRazorpay, createRazorpayOrder, allOrders, userOrders, updateStatus, trackOrder } from '../controller/orderController.js';
import { requestReturn, requestExchange, getAllRequests, updateRequestStatus } from '../controller/returnExchangeController.js';
import adminAuth from '../middleware/adminauth.js';
import authUser from '../middleware/auth.js';
const orderRouter = express.Router();

//Admin features
orderRouter.post('/list', adminAuth, allOrders);
orderRouter.post('/status', adminAuth, updateStatus);

// Payment features
orderRouter.post('/place', authUser, placeOrder);
orderRouter.post('/razorpay/create', authUser, createRazorpayOrder);
orderRouter.post('/razorpay', authUser, placeOrderRazorpay);

// User features
orderRouter.post('/userorders', authUser, userOrders);
orderRouter.get('/track/:orderId', authUser, trackOrder);
orderRouter.post('/return', authUser, requestReturn);
orderRouter.post('/exchange', authUser, requestExchange);

// Admin - Return/Exchange
orderRouter.get('/requests', adminAuth, getAllRequests);
orderRouter.post('/request-status', adminAuth, updateRequestStatus);

export default orderRouter;