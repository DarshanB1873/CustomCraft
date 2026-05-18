const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ✅ Routes IMPORT
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const settingRoutes = require("./routes/settingRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const path = require("path");

// ✅ Routes USE (ALL BEFORE app.listen)
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes); // 🔥 MAIN FIX
app.use("/api/orders", orderRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/upload", uploadRoutes);

// ✅ Make uploads folder static
app.use("/uploads", express.static(path.join(__dirname, "/uploads")));

// ✅ Test Route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// ✅ MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// ✅ Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});