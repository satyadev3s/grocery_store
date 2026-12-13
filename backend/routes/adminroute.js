
const express = require("express");
const router = express.Router();

const adminController = require("../controllers/admincontroller");
const { adminmiddleware } = require("../middlewares/adminmiddleware");

router.post("/register", adminController.adminregister);
router.post("/login", adminController.adminlogin);
router.get("/verify", adminmiddleware, adminController.verifyAdmin);

module.exports = router;
