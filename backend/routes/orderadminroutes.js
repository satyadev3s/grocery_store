const express = require("express");
const orderAdminController = require("../controllers/orderadmincontroller");
const { adminmiddleware } = require("../middlewares/adminmiddleware");

const router = express.Router();
router.get("/", adminmiddleware, orderAdminController.listOrders);
router.patch("/:id/accept", adminmiddleware, orderAdminController.acceptOrder);
module.exports = router;
