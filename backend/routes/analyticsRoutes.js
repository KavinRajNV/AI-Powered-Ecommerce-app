import express from "express";
import { getUserAnalytics } from "../controller/analyticsController.js";
import adminAuth from "../middleware/adminauth.js";

const analyticsRouter = express.Router();

analyticsRouter.get("/users", adminAuth, getUserAnalytics);

export default analyticsRouter;
