import { Router } from "express";
import Package from "../models/Package.js";

const router = Router();

const fail = (res, e) =>
  res
    .status(e.name === "ValidationError" || e.name === "CastError" ? 400 : 500)
    .json({ message: e.message });

// GET /api/packages  (optional ?status=Active)
router.get("/", async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    res.json(await Package.find(filter).sort({ createdAt: -1 }));
  } catch (e) { fail(res, e); }
});

router.get("/:id", async (req, res) => {
  try {
    const item = await Package.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Package not found" });
    res.json(item);
  } catch (e) { fail(res, e); }
});

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await Package.create(req.body));
  } catch (e) { fail(res, e); }
});

router.put("/:id", async (req, res) => {
  try {
    const item = await Package.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Package not found" });
    res.json(item);
  } catch (e) { fail(res, e); }
});

router.delete("/:id", async (req, res) => {
  try {
    const item = await Package.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Package not found" });
    res.json({ message: "Deleted" });
  } catch (e) { fail(res, e); }
});

export default router;