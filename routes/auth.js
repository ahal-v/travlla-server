import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

const sign = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (u) => ({
  id: u._id,
  fullName: u.fullName,
  mobile: u.mobile,
  email: u.email,
});

const requireAuth = (req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ message: "Please login again" });
  }
};

router.post("/register", async (req, res) => {
  try {
    const fullName = (req.body.fullName || "").trim();
    const mobile = (req.body.mobile || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!fullName || !mobile || !email || !password)
      return res.status(400).json({ message: "All fields are required" });
    if (!/^[0-9]{10}$/.test(mobile))
      return res.status(400).json({ message: "Enter a valid 10 digit mobile number" });
    if (!/^\S+@\S+\.\S+$/.test(email))
      return res.status(400).json({ message: "Enter a valid email address" });
    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters" });

    if (await User.findOne({ email }))
      return res.status(400).json({ message: "This email is already registered" });

    const hash = await bcrypt.hash(password, 10);
    await User.create({ fullName, mobile, email, password: hash });
    res.status(201).json({ message: "Registered successfully" });
  } catch (e) {
    if (e.code === 11000)
      return res.status(400).json({ message: "This email is already registered" });
    res.status(500).json({ message: e.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Invalid email or password" });
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ message: "Please login again" });
  res.json(publicUser(user));
});

export default router;