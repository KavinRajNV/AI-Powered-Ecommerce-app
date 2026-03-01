import express from "express";
import { adminChat } from "../controller/adminChatController.js";
import adminAuth from "../middleware/adminauth.js";

const adminChatRouter = express.Router();

adminChatRouter.post("/chat", adminAuth, adminChat);

export default adminChatRouter;
