import express from "express";
import {
  createCategory,
  deleteCategory,
  getCategory,
} from "../controllers/category.controller.js";
import { verifyToken } from "../Middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create",verifyToken ,  createCategory);
router.get("/get",verifyToken , getCategory);
router.delete("/delete/:id", verifyToken, deleteCategory);

export default router;
