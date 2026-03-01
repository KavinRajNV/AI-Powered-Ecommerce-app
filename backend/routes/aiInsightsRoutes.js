import express from "express";
import { getAIInsights } from "../controller/aiInsightsController.js";
import adminAuth from "../middleware/adminauth.js";

const aiInsightsRouter = express.Router();

aiInsightsRouter.get("/insights", adminAuth, getAIInsights);

export default aiInsightsRouter;
