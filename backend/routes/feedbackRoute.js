import express from 'express';
import { submitFeedback, getAllFeedback } from '../controller/feedbackController.js';
import authUser from '../middleware/auth.js';
import adminAuth from '../middleware/adminauth.js';

const feedbackRouter = express.Router();

feedbackRouter.post('/submit', authUser, submitFeedback);
feedbackRouter.get('/all', adminAuth, getAllFeedback);

export default feedbackRouter;
