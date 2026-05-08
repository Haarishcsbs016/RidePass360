import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import passRoutes from "./routes/passRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();


// Middleware
app.use(cors());
app.use(express.json());


// ======================
// MongoDB Connection
// ======================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.log("❌ MongoDB Connection Failed");
    console.log(error);
  });


// ======================
// API Routes
// ======================

app.use("/api/auth", authRoutes);
app.use("/api/passes", passRoutes);
app.use("/api/admin", adminRoutes);


// ======================
// Home Route
// ======================

app.get("/", (req, res) => {
  res.send("🚀 Public Transport Pass Management Backend Running");
});


// ======================
// Test Schema
// ======================

const testSchema = new mongoose.Schema({
  name: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Test = mongoose.model("Test", testSchema);


// ======================
// Test Route
// ======================

app.get("/test", async (req, res) => {
  try {
    const newData = await Test.create({
      name: "Hari",
    });

    res.status(200).json({
      message: "✅ Data Stored Successfully",
      data: newData,
    });
  } catch (error) {
    res.status(500).json({
      message: "❌ Error Storing Data",
      error: error.message,
    });
  }
});


// ======================
// Start Server
// ======================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});