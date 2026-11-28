import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import Category from "../models/Category.js";
import Place from "../models/Place.js";
import uploadDir from "../uploadDir.js";

const router = Router();

const types = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) =>
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${types[file.mimetype]}`),
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    types[file.mimetype] ? cb(null, true) : cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed")),
});

const uploadImage = (req, res, next) =>
  upload.single("image")(req, res, (err) => {
    if (!err) return next();
    res.status(400).json({
      message: err.code === "LIMIT_FILE_SIZE" ? "Image must be under 3 MB" : err.message,
    });
  });

const removeFile = (p) => {
  if (p && p.startsWith("/uploads/")) fs.unlink(path.join(uploadDir, path.basename(p)), () => {});
};
const discard = (req) => { if (req.file) removeFile(`/uploads/${req.file.filename}`); };

const fail = (res, e) => {
  if (e.code === 11000) return res.status(400).json({ message: "This category already exists" });
  res
    .status(e.name === "ValidationError" || e.name === "CastError" ? 400 : 500)
    .json({ message: e.message });
};

router.get("/", async (req, res) => {
  try {
    res.json(await Category.find().sort({ name: 1 }).collation({ locale: "en" }));
  } catch (e) { fail(res, e); }
});

router.post("/", uploadImage, async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    if (!name) { discard(req); return res.status(400).json({ message: "Category name is required" }); }
    const cat = await Category.create({
      name,
      image: req.file ? `/uploads/${req.file.filename}` : "",
    });
    res.status(201).json(cat);
  } catch (e) { discard(req); fail(res, e); }
});

router.put("/:id", uploadImage, async (req, res) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) { discard(req); return res.status(404).json({ message: "Category not found" }); }
    const name = (req.body.name || "").trim();
    if (!name) { discard(req); return res.status(400).json({ message: "Category name is required" }); }

    const oldName = cat.name;
    const oldImage = cat.image;
    cat.name = name;
    if (req.file) cat.image = `/uploads/${req.file.filename}`;
    await cat.save();

    if (req.file) removeFile(oldImage);
    // keep destinations linked when a category is renamed
    if (oldName !== name) await Place.updateMany({ category: oldName }, { category: name });
    res.json(cat);
  } catch (e) { discard(req); fail(res, e); }
});

router.delete("/:id", async (req, res) => {
  try {
    const cat = await Category.findById(req.params.id);
    if (!cat) return res.status(404).json({ message: "Category not found" });
    const used = await Place.countDocuments({ category: cat.name });
    if (used > 0) {
      return res.status(400).json({
        message: `${used} destination(s) use this category. Change or delete them first.`,
      });
    }
    await cat.deleteOne();
    removeFile(cat.image);
    res.json({ message: "Deleted" });
  } catch (e) { fail(res, e); }
});

export default router;