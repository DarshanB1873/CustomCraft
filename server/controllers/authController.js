const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register User
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: "User already exists" });
    }

    // Create user
    user = new User({
      name,
      email,
      password,
    });

    await user.save();

    res.json({ msg: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Login User
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const Otp = require("../models/Otp");

// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(400).json({ msg: "User with this email does not exist" });
    }

    // Get reset token
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    // Create reset url
    const resetUrl = `http://localhost:5174/reset-password/${resetToken}`;

    const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;
    const html = `
      <h3>Password Reset Request</h3>
      <p>You are receiving this email because you (or someone else) has requested the reset of a password.</p>
      <p>Click the link below to reset your password:</p>
      <a href="${resetUrl}" target="_blank">${resetUrl}</a>
    `;

    try {
      const previewUrl = await sendEmail({
        email: user.email,
        subject: "Password Reset Token",
        message,
        html
      });

      res.status(200).json({ 
        msg: "Email sent", 
        previewUrl 
      });
    } catch (err) {
      console.error(err);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return res.status(500).json({ msg: "Email could not be sent" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ msg: "Invalid or expired token" });
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    
    await user.save();

    res.status(200).json({ msg: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Send OTP for password reset
exports.sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "User with this email does not exist" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.create({ email, otp, expiresAt });

    console.log(`OTP for ${email}: ${otp}`);

    try {
      await sendEmail({
        email: user.email,
        subject: "CustomCraft Password Reset OTP",
        message: `Your CustomCraft password reset OTP is: ${otp}\n\nValid for 5 minutes.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:20px;background:#1a1a1a;border-radius:12px;text-align:center">
          <h2 style="color:#FFD700;margin-bottom:20px">Password Reset OTP</h2>
          <p style="color:#ccc">Your OTP for password reset</p>
          <div style="background:#fff;padding:16px 32px;border-radius:8px;margin:16px 0;display:inline-block">
            <span style="font-size:36px;letter-spacing:8px;font-weight:bold;color:#000">${otp}</span>
          </div>
          <p style="color:#888;font-size:13px">Valid for 5 minutes. Ignore if not requested.</p>
        </div>`,
      });
    } catch (err) {
      console.warn("Email send failed, OTP in console:", err.message);
    }

    res.json({ msg: "OTP sent to your email" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Verify OTP
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const otpDoc = await Otp.findOne({ email, otp, used: false, expiresAt: { $gt: new Date() } });
    if (!otpDoc) {
      return res.status(400).json({ msg: "Invalid or expired OTP" });
    }

    // Mark OTP as used
    otpDoc.used = true;
    await otpDoc.save();

    // Generate a temp reset token (valid for 10 minutes)
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    const user = await User.findOne({ email });
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    res.status(200).json({ msg: "OTP verified successfully", resetToken });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Reset password using OTP-verified token
exports.resetPasswordWithOtp = async (req, res) => {
  try {
    const { resetToken, password } = req.body;

    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ msg: "Invalid or expired reset token" });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({ msg: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};