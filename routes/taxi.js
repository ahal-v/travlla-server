import { Router } from "express";
import TaxiBooking from "../models/TaxiBooking.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const router = Router();

const fail = (res, e) =>
  res
    .status(e.name === "ValidationError" || e.name === "CastError" ? 400 : 500)
    .json({ message: e.message });

router.get("/", async (req, res) => {
  try {
    res.json(await TaxiBooking.find().sort({ createdAt: -1 }));
  } catch (e) { fail(res, e); }
});

// Logged-in user's own taxi bookings (must stay above "/:id")
router.get("/my", requireAuth, async (req, res) => {
  try {
    res.json(await TaxiBooking.find({ user: req.userId }).sort({ createdAt: -1 }));
  } catch (e) { fail(res, e); }
});

router.get("/:id", async (req, res) => {
  try {
    const item = await TaxiBooking.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Booking not found" });
    res.json(item);
  } catch (e) { fail(res, e); }
});

// Public form submit: only allowed fields are saved (status can't be set from the website)
router.post("/", optionalAuth, async (req, res) => {
  try {
    const {
      name, phone, email, tripType, pickupLocation, dropLocation,
      pickupDate, pickupTime, passengers, vehicleType, notes,
    } = req.body;
    const item = await TaxiBooking.create({
      user: req.userId || null,
      name, phone, email, tripType, pickupLocation, dropLocation,
      pickupDate, pickupTime, passengers, vehicleType, notes,
    });
    res.status(201).json(item);
  } catch (e) { fail(res, e); }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const item = await TaxiBooking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: "Booking not found" });
    res.json(item);
  } catch (e) { fail(res, e); }
});

router.delete("/:id", async (req, res) => {
  try {
    const item = await TaxiBooking.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Booking not found" });
    res.json({ message: "Deleted" });
  } catch (e) { fail(res, e); }
});

export default router;