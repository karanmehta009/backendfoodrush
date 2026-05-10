import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/user.js";

dotenv.config();

const checkAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const admin = await User.findOne({ email: "admin@foodrush.com" });
  if (admin) {
    console.log(`Admin found: ${admin.email}, Role: ${admin.role}`);
  } else {
    console.log("Admin NOT found!");
  }
  process.exit();
};

checkAdmin();
