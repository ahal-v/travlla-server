import jwt from "jsonwebtoken";
import User from "../models/User.js";

const getId = (req) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    return jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    return null;
  }
};

// login mandatory
export const requireAuth = (req, res, next) => {
  const id = getId(req);
  if (!id) return res.status(401).json({ message: "Please login again" });
  req.userId = id;
  next();
};

// login optional (guest allowed, but user id is attached if logged in)
export const optionalAuth = (req, res, next) => {
  req.userId = getId(req);
  next();
};

// admin only
export const requireAdmin = async (req, res, next) => {
  const id = getId(req);
  if (!id) return res.status(401).json({ message: "Please login again" });
  try {
    const user = await User.findById(id).select("role");
    if (!user || user.role !== "admin")
      return res.status(403).json({ message: "Admin access only" });
    req.userId = id;
    next();
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// GET open for everyone, POST/PUT/PATCH/DELETE admin only
export const guardWrites = (req, res, next) =>
  req.method === "GET" ? next() : requireAdmin(req, res, next);

// taxi: booking (POST /) and own history (GET /my) for users, everything else admin only
export const taxiGuard = (req, res, next) => {
  if (req.method === "POST" && req.path === "/") return next();
  if (req.method === "GET" && req.path === "/my") return next();
  return requireAdmin(req, res, next);
};