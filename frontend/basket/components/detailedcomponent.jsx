import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_URLS } from "../src/apis.js";
import { appStore, authConfig, useAppStore } from "../src/store/appStore.js";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price || 0);

function DetailedComponent() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const token = useAppStore((state) => state.token);
  const navigate = useNavigate();

  useEffect(() => {
    let isCurrent = true;
    setProduct(null);
    setError("");

    axios
      .get(API_URLS.products)
      .then((response) => {
        if (!isCurrent) return;
        const match = response.data.products.find((item) => item._id === id);
        if (match) setProduct(match);
        else setError("We could not find this item.");
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(requestError.response?.data?.message || "Unable to load this item.");
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [id]);

  const addToCart = async () => {
    if (!token) {
      navigate("/sendotp");
      return;
    }
    setCartMessage("");
    setIsAdding(true);
    try {
      await axios.post(API_URLS.addToCart, { productId: id, quantity: 1 }, authConfig(token));
      const response = await axios.get(API_URLS.cartDetails, authConfig(token));
      appStore.getState().setCart(response.data.cart);
      setCartMessage("Added to your basket.");
    } catch (requestError) {
      setCartMessage(requestError.response?.data?.message || requestError.response?.data?.msg || "Could not add this item.");
    } finally {
      setIsAdding(false);
    }
  };

  if (error) {
    return <div className="detailState"><h1>We could not find that item.</h1><p>{error}</p><Link to="/shop">Back to the shop</Link></div>;
  }
  if (!product) return <div className="detailState" role="status"><span className="marketLoading"><span /> Loading item...</span></div>;

  return (
    <section className="detailPage">
      <nav className="detailBreadcrumb" aria-label="Breadcrumb">
        <Link to="/shop">Shop</Link><span>/</span><span>{product.category}</span>
      </nav>
      <article className="detailLayout">
        <div className="detailImage">
          {product.imageUrl
            ? <img src={product.imageUrl} alt={product.name} />
            : <span>Image coming soon</span>}
          {product.category && <span className="detailImageLabel">{product.category}</span>}
        </div>
        <div className="detailInfo">
          <p className="marketKicker"><span /> SELECTED FOR YOUR EVERYDAY</p>
          <h1>{product.name}</h1>
          <p className="detailDescription">{product.desc}</p>
          <div className="detailDivider" />
          <div className="detailPriceRow">
            <strong>{formatPrice(product.price)}</strong>
            <span>per {product.units}</span>
          </div>
          <p className="detailCategory">Category <strong>{product.category}</strong></p>
          <button className="detailAddButton" type="button" onClick={addToCart} disabled={isAdding}>
            {isAdding ? "Adding to basket..." : <><span aria-hidden="true">+</span> Add to basket</>}
          </button>
          {cartMessage && <p className="detailCartMessage" role="status">{cartMessage}</p>}
          <p className="detailFootnote">Find it, add it, and keep your basket together.</p>
        </div>
      </article>
      <Link className="detailBackLink" to="/shop"><span aria-hidden="true">&lt;-</span> Back to all groceries</Link>
    </section>
  );
}

export default DetailedComponent;
