import express from "express";
import { adminAIChat } from "../controller/adminAIController.js";
import adminAuth from "../middleware/adminauth.js";

const adminAIRouter = express.Router();

adminAIRouter.post("/chat", adminAuth, adminAIChat);

export default adminAIRouter;
