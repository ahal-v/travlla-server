import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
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

// only files we uploaded ("/uploads/...") are ever deleted, external links are left alone
const removeFile = (p) => {
  if (p && p.startsWith("/uploads/")) fs.unlink(path.join(uploadDir, path.basename(p)), () => {});
};
const discard = (req) => { if (req.file) removeFile(`/uploads/${req.file.filename}`); };

const fail = (res, e) =>
  res
    .status(e.name === "ValidationError" || e.name === "CastError" ? 400 : 500)
    .json({ message: e.message });

// GET /api/places            -> all
// GET /api/places?category=X -> only that category
router.get("/", async (req, res) => {
  try {
    const filter = req.query.category ? { category: String(req.query.category) } : {};
    res.json(await Place.find(filter).sort({ createdAt: -1 }));
  } catch (e) { fail(res, e); }
});

router.post("/", uploadImage, async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.file) data.imageUrl = `/uploads/${req.file.filename}`;
    res.status(201).json(await Place.create(data));
  } catch (e) { discard(req); fail(res, e); }
});

router.put("/:id", uploadImage, async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) { discard(req); return res.status(404).json({ message: "Place not found" }); }

    const oldImage = place.imageUrl;
    const data = { ...req.body };
    if (req.file) data.imageUrl = `/uploads/${req.file.filename}`;
    place.set(data);
    await place.save();

    if (oldImage && oldImage !== place.imageUrl) removeFile(oldImage);
    res.json(place);
  } catch (e) { discard(req); fail(res, e); }
});

router.delete("/:id", async (req, res) => {
  try {
    const place = await Place.findByIdAndDelete(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });
    removeFile(place.imageUrl);
    res.json({ message: "Deleted" });
  } catch (e) { fail(res, e); }
});

export default router;