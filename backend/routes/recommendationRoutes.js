import express from "express";
import { getPersonalizedRecommendation } from "../controllers/recommendationController.js";

const router = express.Router();

router.post("/personalized", getPersonalizedRecommendation);

export default router;
