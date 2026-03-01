import express from "express";
import { getPredictions } from "../controller/predictionController.js";
import adminAuth from "../middleware/adminauth.js";

const predictionRouter = express.Router();

predictionRouter.get("/sales", adminAuth, getPredictions);

export default predictionRouter;
