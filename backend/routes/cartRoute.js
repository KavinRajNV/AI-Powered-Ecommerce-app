import express from 'express';
import { addToCart, updateCart, getUserCart, mergeCart } from '../controller/cartController.js';
import authUser from '../middleware/auth.js';

const cartRouter = express.Router();

cartRouter.post('/get', authUser, getUserCart);
cartRouter.post('/add', authUser, addToCart);
cartRouter.post('/update', authUser, updateCart);
cartRouter.post('/merge', authUser, mergeCart);

export default cartRouter;