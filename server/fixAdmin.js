require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const fixAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/customcraft");
    
    const admin = await User.findOne({ email: "admin@customcraft.com" });
    if (!admin) {
      console.log("Admin not found, creating new...");
      const newAdmin = new User({
        name: "Super Admin",
        email: "admin@customcraft.com",
        password: "adminpassword123",
        role: "admin"
      });
      await newAdmin.save();
      console.log("Admin created with hashed password!");
    } else {
      console.log("Admin found, updating password...");
      admin.password = "adminpassword123";
      await admin.save();
      console.log("Admin password updated with proper hash!");
    }
    
    mongoose.disconnect();
    process.exit();
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
};

fixAdmin();