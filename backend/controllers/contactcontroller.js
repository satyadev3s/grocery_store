const Contact = require("../models/contactres");

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

exports.createContact = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim();
    const description = String(req.body.description || req.body.message || "").trim();

    if (!name || !email || !description) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required.",
      });
    }

    if (
      name.length > 100 ||
      email.length > 254 ||
      description.length > 5000 ||
      !isValidEmail(email)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please check your details and try again.",
      });
    }

    const contact = await Contact.create({ name, email, description });
    return res.status(201).json({
      success: true,
      message: "Your message was sent to the store.",
      contactId: contact._id,
    });
  } catch (error) {
    console.error("Error saving contact message:", error);
    return res.status(500).json({
      success: false,
      message: "We could not save your message. Please try again later.",
    });
  }
};

exports.getContactResponses = async (_req, res) => {
  try {
    const contacts = await Contact.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .select("name email description createdAt");

    return res.status(200).json({ success: true, contacts });
  } catch (error) {
    console.error("Error loading contact messages:", error);
    return res.status(500).json({
      success: false,
      message: "We could not load contact messages.",
    });
  }
};

exports.deleteContactResponse = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message was not found.",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Contact message deleted.",
    });
  } catch (error) {
    console.error("Error deleting contact message:", error);
    return res.status(500).json({
      success: false,
      message: "We could not delete this contact message.",
    });
  }
};
