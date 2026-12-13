const Order = require("../models/order");

exports.listOrders = async (_req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(300);
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("Error loading orders for admin:", error);
    return res.status(500).json({ message: "Could not load customer orders." });
  }
};

exports.acceptOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.orderStatus !== "PLACED" && order.orderStatus !== "CONFIRMED") {
      return res.status(409).json({ message: "This order has already been accepted or processed." });
    }
    if (order.paymentMethod === "RAZORPAY" && order.paymentStatus !== "PAID") {
      return res.status(409).json({ message: "This online order is waiting for payment confirmation." });
    }
    order.orderStatus = "ACCEPTED";
    await order.save();
    return res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Error accepting order:", error);
    return res.status(500).json({ message: "Could not accept this order." });
  }
};
