import express from "express";
import { getInventoryInsights } from "../controller/inventoryController.js";
import adminAuth from "../middleware/adminauth.js";

const inventoryRouter = express.Router();

inventoryRouter.get("/insights", adminAuth, getInventoryInsights);

export default inventoryRouter;
