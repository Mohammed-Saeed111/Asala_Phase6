import jwt from "jsonwebtoken";
import User from "../models/User.js";
export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
      req.user = await User.findById(decoded.id);
      if (!req.user) return res.status(401).json({ message: "المستخدم غير موجود" });
      return next();
    } catch { return res.status(401).json({ message: "التوكن غير صالح" }); }
  }
  return res.status(401).json({ message: "غير مصرح" });
};
