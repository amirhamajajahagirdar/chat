import jwt from "jsonwebtoken";
import User from "../db/model/userModels.js";
import { getTokenFromCookie, verifyToken } from "../utils/jwtToken.js";

export const isLogin = async (req, res, next) => {
  try {
    const token = getTokenFromCookie(req);
    
    if (!token) {
      return res.status(401).json({ success: false, msg: "User is not logged in" });
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ success: false, msg: "Invalid token" });
    }

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, msg: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Error in isLogin middleware:", error);
    return res.status(401).json({ success: false, msg: "Unauthorized" });
  }
};