import express from 'express';
import { chatWithAI } from '../controller/chatController.js';

const chatRouter = express.Router();

chatRouter.post('/message', chatWithAI);

export default chatRouter;
