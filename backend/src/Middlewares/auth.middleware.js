import { Auth } from "../models/auth.model.js";
import jwt from "jsonwebtoken";

export const verifyToken = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized. Token is missing.",
      });
    }

    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    const user = await Auth.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(403).json({
      message: error.message,
    });
  }
};
