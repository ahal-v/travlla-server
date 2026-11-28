import mongoose from "mongoose";

const taxiSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    tripType: { type: String, default: "One way" },
    pickupLocation: { type: String, required: true, trim: true },
    dropLocation: { type: String, required: true, trim: true },
    pickupDate: { type: String, required: true },
    pickupTime: { type: String, required: true },
    passengers: { type: Number, default: 1, min: 1, max: 50 },
    vehicleType: { type: String, default: "Sedan (4 seats)" },
    notes: { type: String, trim: true },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("TaxiBooking", taxiSchema);