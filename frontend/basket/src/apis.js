const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api"
).replace(/\/+$/, "");

export const API_URLS = {
  products: `${API_BASE_URL}/products`,
  updateProduct: (productId) => `${API_BASE_URL}/products/${encodeURIComponent(productId)}`,
  deleteProduct: (productId) => `${API_BASE_URL}/products/${encodeURIComponent(productId)}`,
  productSearch: `${API_BASE_URL}/products/search`,
  adminRegister: `${API_BASE_URL}/admin/register`,
  adminLogin: `${API_BASE_URL}/admin/login`,
  adminVerify: `${API_BASE_URL}/admin/verify`,
  adminOrders: `${API_BASE_URL}/admin/orders`,
  acceptAdminOrder: (orderId) => `${API_BASE_URL}/admin/orders/${encodeURIComponent(orderId)}/accept`,
  sendOtp: `${API_BASE_URL}/email/sendotp`,
  verifyOtp: `${API_BASE_URL}/email/verifyotp`,
  customerLogin: `${API_BASE_URL}/email/login`,
  contactMessage: `${API_BASE_URL}/contacts`,
  contactResponses: `${API_BASE_URL}/contacts`,
  deleteContactResponse: (contactId) =>
    `${API_BASE_URL}/contacts/${encodeURIComponent(contactId)}`,
  addToCart: `${API_BASE_URL}/cart/add-to-cart`,
  cartDetails: `${API_BASE_URL}/cart/cart-details`,
  updateCart: `${API_BASE_URL}/cart/update-cart`,
  deleteCartItem: (productId) =>
    `${API_BASE_URL}/cart/delete/${encodeURIComponent(productId)}`,
  placeCodOrder: `${API_BASE_URL}/orders/cash-on-delivery`,
  createRazorpayOrder: `${API_BASE_URL}/payments/razorpay/create`,
  verifyRazorpayPayment: `${API_BASE_URL}/payments/razorpay/verify`,
};

export const resolveImageUrl = (product) => {
  if (!product) return null;
  if (product.imageUrl) return product.imageUrl;
  if (!product.image) return null;
  if (/^(https?:\/\/|data:image\/)/i.test(product.image)) return product.image;
  const cleanPath = String(product.image).replace(/\\/g, "/").replace(/^\/+/, "");
  return `${API_BASE_URL}/${cleanPath}`;
};

export default API_URLS;
