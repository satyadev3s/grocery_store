import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { API_URLS } from "../src/apis.js";
import { appStore, authConfig, useAppStore } from "../src/store/appStore.js";

const emptyProduct = {
  name: "",
  price: "",
  desc: "",
  category: "fruits",
  units: "1Kg",
};

function AdminPage() {
  const adminToken = useAppStore((state) => state.adminToken);
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [product, setProduct] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [image, setImage] = useState(null);
  const [products, setProducts] = useState([]);
  const [contactResponses, setContactResponses] = useState([]);
  const [showContactResponses, setShowContactResponses] = useState(false);
  const [isLoadingContacts, setIsLoadingContacts] = useState(false);
  const [contactError, setContactError] = useState("");
  const [deletingContactId, setDeletingContactId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [acceptingOrderId, setAcceptingOrderId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const imageInput = useRef(null);
  const editorRef = useRef(null);

  useEffect(() => {
    if (!adminToken) return undefined;
    let isCurrent = true;

    axios
      .get(API_URLS.adminVerify, authConfig(adminToken))
      .then(() => axios.get(API_URLS.products))
      .then((response) => {
        if (isCurrent) setProducts(response.data.products || []);
      })
      .catch((requestError) => {
        if (isCurrent) {
          appStore.getState().setAdminToken(null);
          setError(
            requestError.response?.status === 401 || requestError.response?.status === 403
              ? "Your admin session has expired. Please sign in again."
              : requestError.response?.data?.message || "Could not load products.",
          );
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [adminToken]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setIsLoggingIn(true);
    try {
      const response = await axios.post(API_URLS.adminLogin, {
        email: credentials.email.trim(),
        password: credentials.password,
      });
      appStore.getState().setAdminToken(response.data.token);
      setMessage("Signed in to the product manager.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Admin sign-in failed.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleProductSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);

    const formData = new FormData();
    Object.entries(product).forEach(([key, value]) => formData.append(key, value));
    if (image) formData.append("image", image);

    try {
      if (editingId) {
        await axios.put(API_URLS.updateProduct(editingId), formData, authConfig(adminToken));
      } else {
        await axios.post(API_URLS.products, formData, authConfig(adminToken));
      }
      const response = await axios.get(API_URLS.products);
      setProducts(response.data.products || []);
      setProduct(emptyProduct);
      setEditingId(null);
      setImage(null);
      if (imageInput.current) imageInput.current.value = "";
      setMessage(editingId ? "Product updated." : "Product added to the catalog.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.response?.data?.msg || "Could not save the product.");
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = (item) => {
    setProduct({
      name: item.name,
      price: String(item.price),
      desc: item.desc,
      category: item.category,
      units: item.units,
    });
    setEditingId(item._id);
    setImage(null);
    setError("");
    setMessage("");
    if (imageInput.current) imageInput.current.value = "";
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelEditing = () => {
    setProduct(emptyProduct);
    setEditingId(null);
    setImage(null);
    setError("");
    setMessage("");
    if (imageInput.current) imageInput.current.value = "";
  };

  const deleteProduct = async (item) => {
    if (!window.confirm(`Delete ${item.name} from the catalog?`)) return;
    setError("");
    setMessage("");
    try {
      await axios.delete(API_URLS.deleteProduct(item._id), authConfig(adminToken));
      setProducts((currentProducts) => currentProducts.filter((productItem) => productItem._id !== item._id));
      if (editingId === item._id) cancelEditing();
      setMessage(`${item.name} was deleted.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete the product.");
    }
  };

  const toggleContactResponses = async () => {
    if (showContactResponses) {
      setShowContactResponses(false);
      return;
    }

    setShowContactResponses(true);
    setContactError("");
    setIsLoadingContacts(true);
    try {
      const response = await axios.get(API_URLS.contactResponses, authConfig(adminToken));
      setContactResponses(response.data.contacts || []);
    } catch (requestError) {
      setContactError(requestError.response?.data?.message || "Could not load contact messages.");
    } finally {
      setIsLoadingContacts(false);
    }
  };

  const deleteContactResponse = async (contact) => {
    if (!window.confirm(`Delete the contact message from ${contact.name}?`)) return;
    setContactError("");
    setDeletingContactId(contact._id);
    try {
      await axios.delete(API_URLS.deleteContactResponse(contact._id), authConfig(adminToken));
      setContactResponses((current) => current.filter((item) => item._id !== contact._id));
    } catch (requestError) {
      setContactError(requestError.response?.data?.message || "Could not delete this contact message.");
    } finally {
      setDeletingContactId(null);
    }
  };

  const toggleOrders = async () => {
    if (showOrders) {
      setShowOrders(false);
      return;
    }
    setShowOrders(true);
    setOrderError("");
    setIsLoadingOrders(true);
    try {
      const response = await axios.get(API_URLS.adminOrders, authConfig(adminToken));
      setOrders(response.data.orders || []);
    } catch (requestError) {
      setOrderError(requestError.response?.data?.message || "Could not load customer orders.");
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const acceptOrder = async (order) => {
    setOrderError("");
    setAcceptingOrderId(order._id);
    try {
      const response = await axios.patch(API_URLS.acceptAdminOrder(order._id), {}, authConfig(adminToken));
      setOrders((current) => current.map((item) => item._id === order._id ? { ...item, ...response.data.order, user: item.user } : item));
    } catch (requestError) {
      setOrderError(requestError.response?.data?.message || "Could not accept this order.");
    } finally {
      setAcceptingOrderId(null);
    }
  };

  if (!adminToken) {
    return (
      <section className="adminLogin">
        <p className="eyebrow">GROCERY BASKET · ADMIN</p>
        <h2>Product manager</h2>
        <p>Sign in with your admin account to manage the catalog.</p>
        <form className="adminForm" onSubmit={handleLogin}>
          <label htmlFor="admin-email">Admin email</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={credentials.email}
            onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
            required
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={credentials.password}
            onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
            required
          />
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={isLoggingIn}>
            {isLoggingIn ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="adminPage">
      <div className="sectionHeading">
        <div>
          <p className="eyebrow">GROCERY BASKET · ADMIN</p>
          <h2>Product manager</h2>
        </div>
        <button
          className="adminLogout"
          type="button"
          onClick={() => {
            appStore.getState().setAdminToken(null);
            setMessage("");
            setError("");
          }}
        >
          Log out
        </button>
      </div>

      <div className="adminLayout">
        <form ref={editorRef} className="adminForm productEditor" onSubmit={handleProductSubmit}>
          <h3>{editingId ? "Edit product" : "Add a product"}</h3>
          <label htmlFor="product-name">Product name</label>
          <input id="product-name" value={product.name} onChange={(event) => setProduct({ ...product, name: event.target.value })} required />

          <label htmlFor="product-price">Price (₹)</label>
          <input id="product-price" type="number" min="0.01" step="0.01" value={product.price} onChange={(event) => setProduct({ ...product, price: event.target.value })} required />

          <label htmlFor="product-desc">Description</label>
          <textarea id="product-desc" rows="3" value={product.desc} onChange={(event) => setProduct({ ...product, desc: event.target.value })} required />

          <div className="adminFieldRow">
            <div>
              <label htmlFor="product-category">Category</label>
              <select id="product-category" value={product.category} onChange={(event) => setProduct({ ...product, category: event.target.value })}>
                <option value="fruits">Fruits</option>
                <option value="vegetables">Vegetables</option>
                <option value="food grains">Food grains</option>
              </select>
            </div>
            <div>
              <label htmlFor="product-units">Unit</label>
              <select id="product-units" value={product.units} onChange={(event) => setProduct({ ...product, units: event.target.value })}>
                <option value="500gms">500 g</option>
                <option value="1Kg">1 kg</option>
                <option value="3Kg">3 kg</option>
                <option value="5Kg">5 kg</option>
              </select>
            </div>
          </div>

          <label htmlFor="product-image">Product image</label>
          <input ref={imageInput} id="product-image" type="file" accept="image/*" onChange={(event) => setImage(event.target.files?.[0] || null)} />
          {error && <p role="alert">{error}</p>}
          {message && <p className="adminMessage" role="status">{message}</p>}
          <div className="editorActions">
            <button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : editingId ? "Save changes" : "Add product"}
            </button>
            {editingId && <button className="cancelEdit" type="button" onClick={cancelEditing}>Cancel</button>}
          </div>
        </form>

        <section className="adminInventory" aria-label="Product inventory">
          <div className="inventoryHeading">
            <h3>Catalog</h3>
            <span>{products.length} products</span>
          </div>
          {products.length ? (
            <div className="inventoryList">
              {products.map((item) => (
                <article className="inventoryItem" key={item._id}>
                  {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <div className="inventoryImageMissing" aria-hidden="true" />}
                  <div className="inventoryDetails">
                    <h4>{item.name}</h4>
                    <p>{item.category} · {item.units}</p>
                  </div>
                  <strong>₹{item.price}</strong>
                  <div className="inventoryActions">
                    <button type="button" onClick={() => startEditing(item)}>Edit</button>
                    <button type="button" className="deleteProduct" onClick={() => deleteProduct(item)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p>No products in the catalog yet.</p>
          )}
        </section>
      </div>

      <section className="adminOrders" aria-labelledby="admin-orders-title">
        <div className="adminContactsHeading">
          <div>
            <p className="eyebrow">CUSTOMER PURCHASES</p>
            <h3 id="admin-orders-title">Orders</h3>
          </div>
          <button type="button" className="contactToggleButton" onClick={toggleOrders}>
            {showOrders ? "Hide orders" : "View orders"}
          </button>
        </div>
        {showOrders && (
          <div className="adminOrderList">
            {orderError && <p className="adminContactError" role="alert">{orderError}</p>}
            {isLoadingOrders ? (
              <p className="adminContactEmpty">Loading orders...</p>
            ) : orders.length ? (
              orders.map((order) => (
                <article className="adminOrderItem" key={order._id}>
                  <div className="adminOrderHeader">
                    <div>
                      <h4>Order #{String(order._id).slice(-8).toUpperCase()}</h4>
                      <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString()}</time>
                    </div>
                    <span className={`orderStatus orderStatus${order.orderStatus}`}>{order.orderStatus}</span>
                  </div>
                  <div className="adminOrderColumns">
                    <div>
                      <h5>Customer</h5>
                      <p>{order.deliveryAddress?.name || order.user?.name || "Customer"}<br />
                        <a href={`tel:${order.deliveryAddress?.phone}`}>{order.deliveryAddress?.phone}</a><br />
                        {order.user?.email || ""}</p>
                      <p>{order.deliveryAddress?.addressLine}, {order.deliveryAddress?.city}, {order.deliveryAddress?.state} {order.deliveryAddress?.pincode}</p>
                    </div>
                    <div>
                      <h5>Items</h5>
                      <ul>{(order.items || []).map((item, index) => <li key={`${item.name}-${index}`}>{item.name} × {item.quantity} <span>₹{(item.price * item.quantity).toFixed(2)}</span></li>)}</ul>
                    </div>
                  </div>
                  <div className="adminOrderFooter">
                    <span>{order.paymentMethod === "COD" ? "Cash on Delivery" : "Razorpay"} · {order.paymentStatus === "PAID" ? "Paid" : "Payment pending"}</span>
                    <strong>Total ₹{Number(order.total || 0).toFixed(2)}</strong>
                    {(order.orderStatus === "PLACED" || order.orderStatus === "CONFIRMED") && (order.paymentMethod !== "RAZORPAY" || order.paymentStatus === "PAID") && (
                      <button type="button" className="acceptOrderButton" disabled={acceptingOrderId === order._id} onClick={() => acceptOrder(order)}>
                        {acceptingOrderId === order._id ? "Accepting..." : "Accept order"}
                      </button>
                    )}
                    {order.paymentMethod === "RAZORPAY" && order.paymentStatus !== "PAID" && <span className="adminOrderPending">Accept after payment</span>}
                  </div>
                </article>
              ))
            ) : (
              !orderError && <p className="adminContactEmpty">No orders have been placed yet.</p>
            )}
          </div>
        )}
      </section>

      <section className="adminContacts" aria-labelledby="contact-responses-title">
        <div className="adminContactsHeading">
          <div>
            <p className="eyebrow">CUSTOMER MESSAGES</p>
            <h3 id="contact-responses-title">Contact responses</h3>
          </div>
          <button type="button" className="contactToggleButton" onClick={toggleContactResponses}>
            {showContactResponses ? "Hide messages" : "View contact messages"}
          </button>
        </div>
        {showContactResponses && (
          <div className="adminContactList">
            {contactError && <p className="adminContactError" role="alert">{contactError}</p>}
            {isLoadingContacts ? (
              <p className="adminContactEmpty">Loading contact messages...</p>
            ) : contactResponses.length ? (
              contactResponses.map((contact) => (
                <article className="adminContactItem" key={contact._id}>
                  <div className="adminContactMeta">
                    <div><h4>{contact.name}</h4><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
                    <time dateTime={contact.createdAt}>{new Date(contact.createdAt).toLocaleString()}</time>
                  </div>
                  <p>{contact.description}</p>
                  <button
                    className="deleteContactButton"
                    type="button"
                    disabled={deletingContactId === contact._id}
                    onClick={() => deleteContactResponse(contact)}
                  >
                    {deletingContactId === contact._id ? "Deleting..." : "Delete message"}
                  </button>
                </article>
              ))
            ) : (
              !contactError && <p className="adminContactEmpty">No contact messages yet.</p>
            )}
          </div>
        )}
      </section>
    </section>
  );
}

export default AdminPage;
