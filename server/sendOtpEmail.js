require('dotenv').config();
const sendEmail = require('./utils/sendEmail');

const otp = Math.floor(100000 + Math.random() * 900000).toString();

sendEmail({
  email: 'darshanbahakar18@gmail.com',
  subject: 'CustomCraft Password Reset OTP',
  message: `Your OTP is: ${otp} (valid for 5 minutes)`,
  html: `<div style="font-family:Arial;text-align:center;padding:20px;background:#1a1a1a;border-radius:12px">
    <h2 style="color:#FFD700">Password Reset OTP</h2>
    <div style="background:#fff;padding:16px;border-radius:8px;display:inline-block">
      <span style="font-size:36px;letter-spacing:8px;font-weight:bold">${otp}</span>
    </div>
    <p style="color:#888">Valid for 5 minutes</p>
  </div>`
}).then(url => {
  console.log('OTP', otp, 'sent to email!');
}).catch(e => console.log('Error:', e.message));