const express = require("express");
const paymentController = require("../controllers/paymentcontroller");
const { emailMiddleware } = require("../middlewares/emailMiddleware");

const router = express.Router();
router.post("/razorpay/create", emailMiddleware, paymentController.createRazorpayOrder);
router.post("/razorpay/verify", emailMiddleware, paymentController.verifyRazorpayPayment);
module.exports = router;
