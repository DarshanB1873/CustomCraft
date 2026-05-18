require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/customcraft");
    
    // Check if admin already exists
    let admin = await User.findOne({ email: "admin@customcraft.com" });
    if (admin) {
      console.log("Admin user already exists. Email: admin@customcraft.com, Password: adminpassword123");
      process.exit();
    }

    // Create new admin
    admin = new User({
      name: "Super Admin",
      email: "admin@customcraft.com",
      password: "adminpassword123",
      role: "admin"
    });

    await admin.save();
    console.log("Successfully created default admin account!");
    console.log("Email: admin@customcraft.com");
    console.log("Password: adminpassword123");
    process.exit();
  } catch (err) {
    console.error("Error creating admin:", err);
    process.exit(1);
  }
};

createAdmin();
