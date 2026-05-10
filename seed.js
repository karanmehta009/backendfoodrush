import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/user.js";
import Food from "./models/Food.js";
import Category from "./models/Category.js";
import bcrypt from "bcryptjs";

dotenv.config();

const dummyCategories = [
  { name: "Burger", image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&q=80" },
  { name: "Pizza", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80" },
  { name: "Healthy", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&q=80" },
  { name: "Indian", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&q=80" }
];

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected for Seeding");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    console.log("Clearing existing data...");
    await Food.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    console.log("Generating superadmin...");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("Admin*123", salt);
    await User.create({
      name: "System Admin",
      email: "admin@foodrush.com",
      password: hashedPassword,
      role: "admin"
    });

    console.log("Inserting categories...");
    const createdCategories = await Category.insertMany(dummyCategories);

    const burgerId = createdCategories.find(c => c.name === "Burger")._id;
    const pizzaId = createdCategories.find(c => c.name === "Pizza")._id;
    const healthyId = createdCategories.find(c => c.name === "Healthy")._id;
    const indianId = createdCategories.find(c => c.name === "Indian")._id;

    const dummyFoods = [
      {
        name: "Classic Cheeseburger",
        description: "Juicy beef patty with sharp cheddar and fresh lettuce.",
        price: 350,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80",
        category: burgerId,
        isAvailable: true
      },
      {
        name: "Spicy Chicken Burger",
        description: "Crispy chicken breast with fiery habanero mayo.",
        price: 380,
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80",
        category: burgerId,
        isAvailable: true
      },
      {
        name: "Margherita Pizza",
        description: "Classic Italian pizza with fresh mozzarella and basil.",
        price: 450,
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80",
        category: pizzaId,
        isAvailable: true
      },
      {
        name: "Farmhouse Pizza",
        description: "Loaded with fresh vegetables and extra cheese.",
        price: 520,
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80",
        category: pizzaId,
        isAvailable: true
      },
      {
        name: "Chicken Tikka Masala",
        description: "Rich and creamy classic north Indian chicken curry.",
        price: 480,
        image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&q=80",
        category: indianId,
        isAvailable: true
      },
      {
        name: "Paneer Butter Masala",
        description: "Cottage cheese cubes in a rich tomato gravy.",
        price: 420,
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc0?w=500&q=80",
        category: indianId,
        isAvailable: true
      },
      {
        name: "Quinoa Salad Bowl",
        description: "Healthy mix of quinoa, avocado, and organic greens.",
        price: 390,
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&q=80",
        category: healthyId,
        isAvailable: true
      },
      {
        name: "Green Smoothie Detox",
        description: "Fresh blend of spinach, apple, kale, and ginger.",
        price: 250,
        image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&q=80",
        category: healthyId,
        isAvailable: true
      }
    ];

    console.log("Inserting foods...");
    await Food.insertMany(dummyFoods);

    console.log("Data Seeded Successfully! 🌱");
    process.exit();
  } catch (error) {
    console.error("Seeding failed: ", error);
    process.exit(1);
  }
};

seedData();
