const Cart = require("../models/cart");

exports.getDeliveryAddress = (input = {}) => {
  const address = {
    name: String(input.name || "").trim(),
    phone: String(input.phone || "").trim(),
    addressLine: String(input.addressLine || "").trim(),
    city: String(input.city || "").trim(),
    state: String(input.state || "").trim(),
    pincode: String(input.pincode || "").trim(),
  };
  if (Object.values(address).some((value) => !value)) return { error: "Complete all delivery details before placing the order." };
  if (address.name.length > 100 || address.phone.length > 20 || !/^[+0-9 ()-]{7,20}$/.test(address.phone) || address.addressLine.length > 300 || address.city.length > 100 || address.state.length > 100 || !/^[0-9]{6}$/.test(address.pincode)) {
    return { error: "Check your delivery details and six-digit PIN code." };
  }
  return { address };
};

exports.getCartSnapshot = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart || !cart.items.length) return { error: "Your basket is empty." };
  if (cart.items.some((item) => !item.product)) return { error: "One or more items are no longer available. Refresh your basket and try again." };
  const items = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    imageUrl: item.product.imageUrl || "",
    units: item.product.units || "",
    price: Number(item.product.price),
    quantity: item.quantity,
  }));
  const total = Number(items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
  return { items, total };
};

exports.removeOrderedItemsFromCart = async (userId, orderedItems) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return;
  for (const orderedItem of orderedItems) {
    const item = cart.items.find((entry) => entry.product.toString() === orderedItem.product.toString());
    if (!item) continue;
    item.quantity -= orderedItem.quantity;
    if (item.quantity <= 0) cart.items = cart.items.filter((entry) => entry.product.toString() !== orderedItem.product.toString());
  }
  await cart.save();
};

exports.razorpayRequest = async (endpoint, method, body) => {
  const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: keySecret } = process.env;
  if (!keyId || !keySecret) {
    const error = new Error("Online payment is not configured on the server.");
    error.status = 503;
    throw error;
  }
  const authorization = Buffer.from(keyId + ":" + keySecret).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/" + endpoint, {
    method,
    headers: { Authorization: "Basic " + authorization, "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error?.description || "The payment provider could not process this request.");
    error.status = response.status;
    throw error;
  }
  return data;
};
