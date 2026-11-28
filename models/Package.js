import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Family", "Honeymoon", "Adventure", "Luxury", "Group", "Budget"],
      default: "Family",
    },
    days: { type: Number, required: true, min: 1 },
    nights: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    maxPeople: { type: Number, default: 10, min: 1 },
    startDate: { type: String, trim: true },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    description: { type: String, trim: true },
    includes: { type: [String], default: [] },
    imageUrl: { type: String, trim: true },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Package", packageSchema);