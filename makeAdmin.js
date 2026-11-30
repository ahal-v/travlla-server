import mongoose from "mongoose";
import User from "./models/User.js";

const email = (process.argv[2] || "").trim().toLowerCase();
if (!email) {
  console.log("Usage: node --env-file=.env makeAdmin.js ahalv30@gmail.com");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOneAndUpdate({ email }, { role: "admin" }, { new: true });
console.log(user ? `${user.email} ippo ADMIN aanu` : "Ee email-il user illa. Aadyam register cheyyuka.");
await mongoose.disconnect();