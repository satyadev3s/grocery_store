const User = require("../models/users");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { generateotp } = require("../email/generate_otp");
const { sendotpemail, sendcontactemail } = require("../email/sendotp");

exports.sendotp = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }
    if (name.length > 100 || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid name and email." });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: "Password must be between 8 and 128 characters." });
    }

    let user = await User.findOne({ email }).select("+password");
    if (user?.password && user.emailVerified) {
      return res.status(409).json({ message: "An account already exists for this email. Please log in." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    if (!user) user = new User({ name, email });
    user.name = name;
    user.password = passwordHash;
    user.emailVerified = false;
    const otp = generateotp();
    user.otp = otp;
    user.otpExpiry = Date.now() + 5 * 60 * 1000;
    await user.save();
    await sendotpemail(email, otp);
    return res.status(200).json({
      success: true,
      message: "Registration code sent successfully.",
      name: user.name,
    });
  } catch (err) {
    console.error("Error in sendotp:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user?.password || !user.emailVerified || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { _id: user._id, email: user.email },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" },
    );
    return res.status(200).json({ message: "Login successful.", token });
  } catch (err) {
    console.error("Error in login:", err);
    return res.status(500).json({ message: "Unable to log in right now." });
  }
};

exports.verifyotp = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { otp } = req.body;
    if (!email || otp === undefined || otp === null || otp === "") {
      return res.status(400).json({ message: "Email and OTP are required" });
    }
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.otp !== String(otp)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    if (!user.otpExpiry || Date.now() > user.otpExpiry.getTime()) {
      return res.status(400).json({ message: "OTP has expired" });
    }
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.emailVerified = true;
    await user.save();
    const token = jwt.sign(
      { _id: user._id, email: user.email },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" },
    );
    return res.status(200).json({ message: "OTP verified successfully", token });
  } catch (err) {
    console.error("Error in verifyotp:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.contact = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim();
    const message = String(req.body.message || "").trim();
    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required." });
    }
    if (
      name.length > 100 ||
      email.length > 254 ||
      message.length > 5000 ||
      !/^\S+@\S+\.\S+$/.test(email)
    ) {
      return res.status(400).json({ message: "Please check your details and try again." });
    }
    await sendcontactemail({ name, email, message });
    return res.status(200).json({ success: true, message: "Your message has been sent." });
  } catch (err) {
    console.error("Error in contact form:", err);
    return res.status(500).json({
      message: "We could not send your message right now. Please try again later.",
    });
  }
};
