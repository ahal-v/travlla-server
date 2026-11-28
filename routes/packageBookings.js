import { Router } from "express";
import Package from "../models/Package.js";
import PackageBooking from "../models/PackageBooking.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const fail = (res, e) =>
  res
    .status(e.name === "ValidationError" || e.name === "CastError" ? 400 : 500)
    .json({ message: e.message });

router.post("/", requireAuth, async (req, res) => {
  try {
    const { packageId, travelDate, travelers, phone, notes } = req.body;

    const pkg = await Package.findById(packageId);
    if (!pkg || pkg.status !== "Active")
      return res.status(404).json({ message: "This package is not available" });

    const count = Number(travelers);
    if (!Number.isInteger(count) || count < 1 || count > pkg.maxPeople)
      return res.status(400).json({ message: `Travellers must be between 1 and ${pkg.maxPeople}` });
    if (!travelDate)
      return res.status(400).json({ message: "Travel date is required" });
    if (!/^[0-9+\-\s]{8,15}$/.test(phone || ""))
      return res.status(400).json({ message: "Enter a valid phone number" });

    const item = await PackageBooking.create({
      user: req.userId,
      package: pkg._id,
      packageTitle: pkg.title,
      destination: pkg.destination,
      days: pkg.days,
      nights: pkg.nights,
      pricePerPerson: pkg.price,
      travelDate,
      travelers: count,
      totalPrice: pkg.price * count,
      phone,
      notes,
    });
    res.status(201).json(item);
  } catch (e) { fail(res, e); }
});

// Logged-in user's own package bookings
router.get("/my", requireAuth, async (req, res) => {
  try {
    res.json(await PackageBooking.find({ user: req.userId }).sort({ createdAt: -1 }));
  } catch (e) { fail(res, e); }
});

export default router;