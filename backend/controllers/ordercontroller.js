const Order = require("../models/order");
const { getDeliveryAddress, getCartSnapshot, removeOrderedItemsFromCart } = require("../services/orderService");

exports.placeCashOnDeliveryOrder = async (req, res) => {
  try {
    const { address, error } = getDeliveryAddress(req.body.deliveryAddress);
    if (error) return res.status(400).json({ message: error });
    const snapshot = await getCartSnapshot(req.userId);
    if (snapshot.error) return res.status(400).json({ message: snapshot.error });
    const order = await Order.create({
      user: req.userId,
      items: snapshot.items,
      deliveryAddress: address,
      total: snapshot.total,
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      orderStatus: "PLACED",
    });
    await removeOrderedItemsFromCart(req.userId, snapshot.items);
    return res.status(201).json({
      success: true,
      message: "Your order is placed. Pay cash when it arrives.",
      order: { id: order._id, total: order.total, paymentMethod: order.paymentMethod },
    });
  } catch (error) {
    console.error("Error placing COD order:", error);
    return res.status(500).json({ message: "We could not place your order. Please try again." });
  }
};
