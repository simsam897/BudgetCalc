import mongoose from "mongoose";
import { Category } from "../models/category.model.js";
import { Budget } from "../models/budget.model.js";

export const createCategory = async (req, res) => {
  try {
    const { category } = req.body;

    if (!category || !category.trim()) {
      return res.status(400).json({
        message: "Category is required",
      });
    }

    // Get logged-in user's ID from authentication middleware
    const userId = req.user._id;

    const duplicate = await Category.findOne({
      category: category.trim(),
      user: userId,
    });

    if (duplicate) {
      return res.status(409).json({
        message: "This category already exists",
      });
    }

    const data = await Category.create({
      category: category.trim(),
      user: userId,
    });

    return res.status(201).json({
      message: "Category created successfully",
      data,
    });
  } catch (error) {
    console.log("Create category error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const getCategory = async (req, res, next) => {
  try {
    const data = await Category.find({
      user: req.user._id,
    });

    return res.status(200).json({
      data,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const existingBudget = await Budget.findOne({
      category: id,
      user: req.user._id,
    });

    if (existingBudget) {
      return res.status(400).json({
        success: false,
        message:
          "This category is already used in a budget and cannot be deleted",
      });
    }

    await Category.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
