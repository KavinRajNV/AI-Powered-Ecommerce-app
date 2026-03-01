import express from 'express';
import { getChatHistory, switchChatMode, getActiveSessions } from '../controller/chatSessionController.js';
import adminAuth from '../middleware/adminauth.js';

const chatSessionRouter = express.Router();

chatSessionRouter.get('/history/:userId', getChatHistory);
chatSessionRouter.post('/switch-mode', switchChatMode);
chatSessionRouter.get('/active', adminAuth, getActiveSessions);

export default chatSessionRouter;
