const express = require("express");
const contactController = require("../controllers/contactcontroller");
const { adminmiddleware } = require("../middlewares/adminmiddleware");

const router = express.Router();

// Public endpoint used by the storefront contact form.
router.post("/", contactController.createContact);

// Only an authenticated admin can read submitted messages.
router.get("/", adminmiddleware, contactController.getContactResponses);
router.delete("/:id", adminmiddleware, contactController.deleteContactResponse);

module.exports = router;
