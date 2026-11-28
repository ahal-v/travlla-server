import jwt from "jsonwebtoken";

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