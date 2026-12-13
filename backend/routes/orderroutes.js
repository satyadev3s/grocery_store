const express = require("express");
const { emailMiddleware } = require("../middlewares/emailMiddleware");
const orderController = require("../controllers/ordercontroller");

const router = express.Router();

router.post("/cash-on-delivery", emailMiddleware, orderController.placeCashOnDeliveryOrder);

module.exports = router;
