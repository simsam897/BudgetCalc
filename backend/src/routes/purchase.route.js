import express from "express";
import {
  createPurchase,
  getPurchasesByBudget,
  deletePurchase,
} from "../controllers/purchase.controller.js";

import { verifyToken } from "../Middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", verifyToken, createPurchase);
router.get("/get/:budgetId", verifyToken, getPurchasesByBudget);
router.delete("/delete/:id", verifyToken, deletePurchase);

export default router;
