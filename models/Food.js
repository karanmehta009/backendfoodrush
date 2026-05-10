import mongoose from "mongoose";

// food model with image support
const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    image: {
      type: String,
      required: true, // you can make it false if optional
    },
  },
  { timestamps: true }
);

export default mongoose.model("Food", foodSchema);