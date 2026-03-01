import express from 'express';
import { loginUser, registerUser, adminLogin } from '../controller/userController.js';
import { getPersonalizedRecommendations } from '../controller/personalizationController.js';
import authUser from '../middleware/auth.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post('/admin', adminLogin);

// Intelligent Personalization
userRouter.post('/personalize', authUser, getPersonalizedRecommendations);

export default userRouter;