import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import mongoose from "mongoose";
import uploadDir from "./uploadDir.js";
import places from "./routes/places.js";
import packages from "./routes/packages.js";
import taxi from "./routes/taxi.js";
import categories from "./routes/categories.js";
import auth from "./routes/auth.js";
import packageBookings from "./routes/packageBookings.js";
import { guardWrites, taxiGuard } from "./middleware/auth.js";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in server/.env");
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use("/uploads", express.static(uploadDir));
app.use("/api/places", guardWrites, places);
app.use("/api/packages", packages); // admin check packages.js-ullil thanne
app.use("/api/taxi", taxiGuard, taxi);
app.use("/api/categories", guardWrites, categories);
app.use("/api/auth", auth);
app.use("/api/package-bookings", packageBookings);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });