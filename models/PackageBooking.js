import mongoose from "mongoose";

const packageBookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true },
    // snapshot, so history stays correct even if the package is edited/deleted later
    packageTitle: { type: String, required: true },
    destination: { type: String },
    days: { type: Number },
    nights: { type: Number },
    pricePerPerson: { type: Number, required: true },
    travelDate: { type: String, required: true },
    travelers: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true },
    phone: { type: String, required: true, trim: true },
    notes: { type: String, trim: true },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("PackageBooking", packageBookingSchema);