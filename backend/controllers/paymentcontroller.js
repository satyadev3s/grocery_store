const crypto = require("crypto");
const Order = require("../models/order");
const User = require("../models/users");
const { getDeliveryAddress, getCartSnapshot, removeOrderedItemsFromCart, razorpayRequest } = require("../services/orderService");

exports.createRazorpayOrder = async (req, res) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (!keyId || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ message: "Online payment is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the backend environment." });
    }
    const { address, error } = getDeliveryAddress(req.body.deliveryAddress);
    if (error) return res.status(400).json({ message: error });
    const snapshot = await getCartSnapshot(req.userId);
    if (snapshot.error) return res.status(400).json({ message: snapshot.error });
    const customer = await User.findById(req.userId).select("name email");
    const amount = Math.round(snapshot.total * 100);
    if (amount < 100) return res.status(400).json({ message: "The minimum online order is Rs. 1.00." });
    const razorpayOrder = await razorpayRequest("orders", "POST", {
      amount,
      currency: "INR",
      receipt: "gb-" + crypto.randomBytes(16).toString("hex"),
    });
    const order = await Order.create({
      user: req.userId,
      items: snapshot.items,
      deliveryAddress: address,
      total: snapshot.total,
      paymentMethod: "RAZORPAY",
      paymentStatus: "PENDING",
      orderStatus: "PLACED",
      razorpayOrderId: razorpayOrder.id,
    });
    return res.status(201).json({
      success: true,
      keyId,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      razorpayOrderId: razorpayOrder.id,
      localOrderId: order._id,
      customer: customer ? { name: customer.name, email: customer.email } : null,
    });
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    return res.status(error.status || 502).json({ message: error.message || "Could not start online payment." });
  }
};

exports.verifyRazorpayPayment = async (req, res) => {
  try {
    const razorpayOrderId = String(req.body.razorpay_order_id || "");
    const razorpayPaymentId = String(req.body.razorpay_payment_id || "");
    const razorpaySignature = String(req.body.razorpay_signature || "");
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) return res.status(400).json({ message: "Payment verification details are incomplete." });
    const order = await Order.findOne({ user: req.userId, razorpayOrderId });
    if (!order) return res.status(404).json({ message: "The payment order could not be found." });
    if (order.paymentStatus === "PAID") {
      return res.status(200).json({ success: true, message: "Payment is already confirmed.", order: { id: order._id, total: order.total, paymentMethod: order.paymentMethod } });
    }
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) return res.status(503).json({ message: "Online payment is not configured on the server." });
    const expectedSignature = crypto.createHmac("sha256", keySecret).update(order.razorpayOrderId + "|" + razorpayPaymentId).digest("hex");
    const expected = Buffer.from(expectedSignature, "hex");
    const received = Buffer.from(razorpaySignature, "hex");
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) return res.status(400).json({ message: "Payment verification failed. No order was confirmed." });

    let payment = await razorpayRequest("payments/" + encodeURIComponent(razorpayPaymentId), "GET");
    const expectedAmount = Math.round(order.total * 100);
    if (payment.order_id !== order.razorpayOrderId || payment.amount !== expectedAmount || payment.currency !== "INR") {
      return res.status(400).json({ message: "The payment details do not match this order." });
    }
    if (payment.status === "authorized") {
      payment = await razorpayRequest("payments/" + encodeURIComponent(razorpayPaymentId) + "/capture", "POST", { amount: expectedAmount, currency: "INR" });
    }
    if (payment.status !== "captured") return res.status(409).json({ message: "Payment is not captured yet. Your order is still pending; contact support before trying to pay again." });
    order.paymentStatus = "PAID";
    order.orderStatus = "CONFIRMED";
    order.razorpayPaymentId = razorpayPaymentId;
    await order.save();
    await removeOrderedItemsFromCart(req.userId, order.items);
    return res.status(200).json({ success: true, message: "Payment confirmed. Your order is placed.", order: { id: order._id, total: order.total, paymentMethod: order.paymentMethod } });
  } catch (error) {
    console.error("Error verifying Razorpay payment:", error);
    return res.status(error.status || 502).json({ message: error.message || "We could not confirm payment yet. Check your order before retrying." });
  }
};
