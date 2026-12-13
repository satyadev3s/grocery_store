import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { API_URLS, resolveImageUrl } from "../src/apis.js";
import { appStore, authConfig, useAppStore } from "../src/store/appStore.js";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price || 0);

function Cart() {
  const token = useAppStore((state) => state.token);
  const cartItems = useAppStore((state) => state.cartItems);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [deliveryAddress, setDeliveryAddress] = useState({
    name: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const navigate = useNavigate();

  const finishOrder = (order) => {
    appStore.getState().setCart(null);
    setOrderConfirmation(order);
  };

  const loadRazorpayCheckout = () => new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handleCheckout = async (event) => {
    event.preventDefault();
    setCheckoutError("");
    setIsCheckingOut(true);

    try {
      if (paymentMethod === "COD") {
        const response = await axios.post(
          API_URLS.placeCodOrder,
          { deliveryAddress },
          authConfig(token),
        );
        finishOrder(response.data.order);
        setIsCheckingOut(false);
        return;
      }

      const response = await axios.post(
        API_URLS.createRazorpayOrder,
        { deliveryAddress },
        authConfig(token),
      );
      const orderReference = response.data.razorpayOrderId;
      const checkoutLoaded = await loadRazorpayCheckout();
      if (!checkoutLoaded) throw new Error("Payment checkout could not be loaded. Please try again.");

      const checkout = new window.Razorpay({
        key: response.data.keyId,
        amount: response.data.amount,
        currency: response.data.currency,
        order_id: response.data.razorpayOrderId,
        name: "Grocery",
        description: "Your grocery basket",
        prefill: {
          name: response.data.customer?.name || deliveryAddress.name,
          email: response.data.customer?.email || "",
          contact: deliveryAddress.phone,
        },
        theme: { color: "#376c4b" },
        handler: async (payment) => {
          try {
            const verification = await axios.post(
              API_URLS.verifyRazorpayPayment,
              payment,
              authConfig(token),
            );
            finishOrder(verification.data.order);
          } catch (requestError) {
            setCheckoutError(
              requestError.response?.data?.message ||
                "We could not confirm payment for " + orderReference + ". If your bank shows a charge, contact the store before paying again.",
            );
          } finally {
            setIsCheckingOut(false);
          }
        },
        modal: { ondismiss: () => setIsCheckingOut(false) },
      });
      checkout.on("payment.failed", (paymentError) => {
        setCheckoutError(paymentError.error?.description || "Payment did not complete. You can try again.");
        setIsCheckingOut(false);
      });
      checkout.open();
    } catch (requestError) {
      setCheckoutError(requestError.response?.data?.message || requestError.message || "We could not start checkout.");
      setIsCheckingOut(false);
    }
  };

  const updateDeliveryField = (event) => {
    setDeliveryAddress((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const refreshCart = async () => {
    try {
      const response = await axios.get(API_URLS.cartDetails, authConfig(token));
      appStore.getState().setCart(response.data.cart);
    } catch (requestError) {
      if (requestError.response?.status === 404) {
        appStore.getState().setCart(null);
        return;
      }
      throw requestError;
    }
  };

  const changeQuantity = async (productId, quantity) => {
    setError("");
    setIsUpdating(true);
    try {
      await axios.put(API_URLS.updateCart, { productId, quantity }, authConfig(token));
      await refreshCart();
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.response?.data?.msg || "Could not update the basket.");
    } finally {
      setIsUpdating(false);
    }
  };

  const removeItem = async (productId) => {
    setError("");
    setIsUpdating(true);
    try {
      await axios.delete(API_URLS.deleteCartItem(productId), authConfig(token));
      await refreshCart();
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.response?.data?.msg || "Could not remove this item.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!token) {
    return (
      <section className="basketPage">
        <p className="marketKicker"><span /> YOUR GROCERY BASKET</p>
        <div className="basketEmpty">
          <span className="basketEmptyIcon" aria-hidden="true">G</span>
          <h1>Your basket is waiting.</h1>
          <p>Log in to see your saved items and keep your shop together.</p>
          <button type="button" onClick={() => navigate("/sendotp")}>Log in to continue</button>
        </div>
      </section>
    );
  }

  if (orderConfirmation) {
    return (
      <section className="basketPage">
        <div className="orderConfirmation">
          <span className="orderConfirmationMark" aria-hidden="true">&#10003;</span>
          <p className="marketKicker">ORDER CONFIRMED</p>
          <h1>Your order is confirmed.</h1>
          <p>
            Order <strong>#{String(orderConfirmation.id).slice(-8).toUpperCase()}</strong> is placed.
            {orderConfirmation.paymentMethod === "COD" ? " Pay cash when it arrives." : " Your payment is confirmed."}
          </p>
          <Link to="/shop">Back to the store</Link>
        </div>
      </section>
    );
  }

  const total = cartItems.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0,
  );
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <section className="basketPage">
      <div className="basketHeader">
        <div>
          <p className="marketKicker"><span /> YOUR GROCERY BASKET</p>
          <h1>Your basket<span className="basketHeaderDot">.</span></h1>
          <p className="basketHeaderSub">{itemCount} {itemCount === 1 ? "item" : "items"} gathered for your next shop.</p>
        </div>
        <Link className="basketContinueLink" to="/shop">Continue browsing <span aria-hidden="true">-&gt;</span></Link>
      </div>

      {error && <p className="basketError" role="alert">{error}</p>}

      {!cartItems.length ? (
        <div className="basketEmpty">
          <span className="basketEmptyIcon" aria-hidden="true">G</span>
          <h2>There is room for something good.</h2>
          <p>Your basket is empty. Browse the store and add a few favourites.</p>
          <Link to="/shop">Explore the store</Link>
        </div>
      ) : (
        <div className="basketLayout">
          <div className="basketItems">
            {cartItems.map((item) => {
              const imgSrc = resolveImageUrl(item.product);
              return (
              <article className="basketItem" key={item.product?._id}>
                <Link className="basketItemImage" to={item.product?._id ? "/single/" + item.product._id : "/shop"}>
                  {imgSrc
                    ? <img src={imgSrc} alt={item.product?.name || ""} />
                    : <span aria-hidden="true">G</span>}
                </Link>
                <div className="basketItemInfo">
                  <p className="basketItemCategory">{item.product?.category || "Grocery"}</p>
                  <h2>{item.product?.name || "Product unavailable"}</h2>
                  <p className="basketItemUnit">{formatPrice(item.product?.price)} / {item.product?.units || "unit"}</p>
                  <button
                    type="button"
                    className="basketRemove"
                    disabled={isUpdating}
                    onClick={() => removeItem(item.product?._id)}
                  >
                    Remove
                  </button>
                </div>
                <div className="basketItemControls">
                  <div className="basketQuantity" aria-label={"Quantity for " + (item.product?.name || "product")}>
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={isUpdating}
                      onClick={() => changeQuantity(item.product?._id, item.quantity - 1)}
                    >-</button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={isUpdating}
                      onClick={() => changeQuantity(item.product?._id, item.quantity + 1)}
                    >+</button>
                  </div>
                  <strong>{formatPrice((item.product?.price || 0) * item.quantity)}</strong>
                </div>
              </article>
              );
            })}
          </div>
          <aside className="basketSummary">
            <p className="marketKicker">CHECKOUT</p>
            <h2>Delivery details</h2>
            <form className="checkoutForm" onSubmit={handleCheckout}>
              <label>
                Full name
                <input name="name" autoComplete="name" maxLength={100} value={deliveryAddress.name} onChange={updateDeliveryField} required />
              </label>
              <label>
                Phone number
                <input name="phone" type="tel" inputMode="tel" autoComplete="tel" pattern="[+0-9 ()-]{7,20}" maxLength={20} value={deliveryAddress.phone} onChange={updateDeliveryField} required />
              </label>
              <label>
                Street address
                <textarea name="addressLine" rows={2} autoComplete="street-address" maxLength={300} value={deliveryAddress.addressLine} onChange={updateDeliveryField} required />
              </label>
              <div className="checkoutAddressRow">
                <label>City<input name="city" autoComplete="address-level2" maxLength={100} value={deliveryAddress.city} onChange={updateDeliveryField} required /></label>
                <label>State<input name="state" autoComplete="address-level1" maxLength={100} value={deliveryAddress.state} onChange={updateDeliveryField} required /></label>
              </div>
              <label className="checkoutPincode">
                PIN code
                <input name="pincode" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{6}" maxLength={6} value={deliveryAddress.pincode} onChange={updateDeliveryField} required />
              </label>

              <fieldset className="paymentOptions">
                <legend>Payment method</legend>
                <label className={paymentMethod === "COD" ? "paymentOption selected" : "paymentOption"}>
                  <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} />
                  <span><strong>Cash on Delivery</strong><small>Pay when your order arrives</small></span>
                </label>
                <label className={paymentMethod === "RAZORPAY" ? "paymentOption selected" : "paymentOption"}>
                  <input type="radio" name="paymentMethod" value="RAZORPAY" checked={paymentMethod === "RAZORPAY"} onChange={() => setPaymentMethod("RAZORPAY")} />
                  <span><strong>Pay online</strong><small>UPI, cards, and more with Razorpay</small></span>
                </label>
              </fieldset>

              <div className="checkoutTotals">
                <div><span>Items</span><span>{itemCount}</span></div>
                <div className="checkoutGrandTotal"><span>Total</span><strong>{formatPrice(total)}</strong></div>
              </div>
              <p className="checkoutPaymentNote">
                {paymentMethod === "RAZORPAY"
                  ? "Online payment opens Razorpay Checkout. Your payment details are handled by Razorpay."
                  : "Pay the order total in cash when your groceries arrive."}
              </p>
              {checkoutError && <p className="checkoutError" role="alert">{checkoutError}</p>}
              <button className="checkoutSubmit" type="submit" disabled={isCheckingOut}>
                {isCheckingOut
                  ? (paymentMethod === "COD" ? "Placing order..." : "Opening secure checkout...")
                  : (paymentMethod === "COD" ? "Place order" : "Continue to payment")}
                <span aria-hidden="true">-&gt;</span>
              </button>
            </form>
          </aside>
        </div>
      )}
    </section>
  );
}

export default Cart;
