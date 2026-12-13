
const admin = require("../models/admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

exports.adminregister = async (req, res) => {
    try {
        const { email, password } = req.body;

        const adminmail = await admin.findOne({ email });

        if (adminmail) {
            return res.status(400).json({
                message: "Admin with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const adminuser = await admin.create({
            email,
            password: hashedPassword
        });

        res.status(201).json({
            message: "Admin created successfully"
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.adminlogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const adminuser = await admin.findOne({ email });

        if (!adminuser) {
            return res.status(400).json({
                message: "Admin with this email does not exist"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            adminuser.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign(
            { adminid: adminuser._id },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            message: "Admin logged in successfully",
            token
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.verifyAdmin = (req, res) => {
    return res.status(200).json({ authenticated: true });
};
