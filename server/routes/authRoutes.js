const express = require("express");
const router = express.Router();
const { registerUser, loginUser, forgotPassword, resetPassword, sendOtp, verifyOtp, resetPasswordWithOtp } = require("../controllers/authController");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.put("/reset-password/:token", resetPassword);

// OTP-based forgot password
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/reset-password-otp", resetPasswordWithOtp);

module.exports = router;
