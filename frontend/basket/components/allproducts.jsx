import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { API_URLS, resolveImageUrl } from "../src/apis.js";
import { appStore, authConfig, useAppStore } from "../src/store/appStore.js";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price || 0);

const PRODUCTS_CACHE_KEY = "gb_products_cache_v1";

function AllProducts() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cartMessage, setCartMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addingId, setAddingId] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const token = useAppStore((state) => state.token);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search")?.trim() || "";
  const initialCategory = searchParams.get("category")?.trim() || "All";

  useEffect(() => {
    let isCurrent = true;
    setError("");
    setSelectedCategory(initialCategory || "All");

    let hasCached = false;
    if (!search) {
      try {
        const cached = JSON.parse(sessionStorage.getItem(PRODUCTS_CACHE_KEY) || "null");
        if (Array.isArray(cached) && cached.length > 0) {
          setProducts(cached);
          setLoading(false);
          hasCached = true;
        }
      } catch {
        // Ignore storage errors
      }
    }
    if (!hasCached) setLoading(true);

    const url = search ? API_URLS.productSearch : API_URLS.products;
    const request = axios.get(url, {
      ...(search ? { params: { search } } : {}),
      timeout: 15000,
    });

    request
      .then((response) => {
        if (!isCurrent) return;
        const list = search ? response.data.search || [] : response.data.products || [];
        setProducts(list);
        if (!search) {
          try {
            sessionStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(list));
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch((requestError) => {
        if (isCurrent && !hasCached) {
          setError(requestError.response?.data?.message || "We could not load the store. Please try again.");
          setProducts([]);
        }
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [search, initialCategory, reloadTick]);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products],
  );
  const visibleProducts = selectedCategory === "All"
    ? products
    : products.filter((product) => product.category === selectedCategory);

  const addProductToCart = async (productId) => {
    setCartMessage("");
    if (!token) {
      navigate("/sendotp");
      return;
    }
    setAddingId(productId);
    try {
      await axios.post(API_URLS.addToCart, { productId, quantity: 1 }, authConfig(token));
      const response = await axios.get(API_URLS.cartDetails, authConfig(token));
      appStore.getState().setCart(response.data.cart);
      setCartMessage("Added to your basket.");
    } catch (requestError) {
      setCartMessage(requestError.response?.data?.message || requestError.response?.data?.msg || "Could not add this item.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="marketPage">
      <section className="marketMasthead">
        <div className="marketMastheadCopy">
          <p className="marketKicker"><span /> THE GROCERY MARKET</p>
          <h1>{search ? "A good find starts here." : "Gather the good stuff."}</h1>
          <p>Everyday essentials for the meals, snacks, and little moments in between.</p>
        </div>
        <div className="marketMastheadNote" aria-hidden="true">
          <span className="marketNoteNumber">01</span>
          <span className="marketNoteRule" />
          <span>Make space<br />for good food.</span>
        </div>
      </section>

      <section className="marketBrowse" aria-labelledby="market-browse-title">
        <div className="marketSectionHeading">
          <div>
            <p className="marketKicker">BROWSE THE SHELVES</p>
            <h2 id="market-browse-title">{search ? "Results for " + search : "Find your everyday favourites."}</h2>
          </div>
        </div>

        {categories.length > 1 && !search && (
          <div className="marketCategories" aria-label="Filter products by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={selectedCategory === category ? "marketCategory active" : "marketCategory"}
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {cartMessage && <p className="marketNotice" role="status">{cartMessage}</p>}
        {error ? (
          <div className="marketEmptyState" role="alert">
            <h3>The shelves are taking a moment.</h3>
            <p>{error}</p>
            <button type="button" className="marketRetryBtn" onClick={() => setReloadTick((n) => n + 1)}>
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="marketProductGrid" role="status" aria-label="Loading products">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div className="marketSkeletonCard" key={idx} aria-hidden="true">
                <div className="marketSkeletonImg" />
                <div className="marketSkeletonBody">
                  <div className="marketSkeletonLine wide" />
                  <div className="marketSkeletonLine" />
                  <div className="marketSkeletonLine short" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleProducts.length ? (
          <div className="marketProductGrid">
            {visibleProducts.map((product, index) => (
              <article className="marketProductCard" key={product._id}>
                <Link
                  className="marketProductImage"
                  to={"/single/" + product._id}
                  aria-label={"View " + product.name}
                >
                  {resolveImageUrl(product)
                    ? <img src={resolveImageUrl(product)} alt={product.name} loading="lazy" />
                    : <span className="marketImageFallback">Image coming soon</span>}
                  {product.category && <span className="marketImageCategory">{product.category}</span>}
                  <span className="marketImageIndex">{String(index + 1).padStart(2, "0")}</span>
                </Link>
                <div className="marketProductInfo">
                  <Link className="marketProductName" to={"/single/" + product._id}>{product.name}</Link>
                  <p className="marketProductDescription">{product.desc || "A useful addition to your everyday shop."}</p>
                  <div className="marketProductBuy">
                    <div className="marketPrice">
                      <strong>{formatPrice(product.price)}</strong>
                      <span>per {product.units}</span>
                    </div>
                    <button
                      type="button"
                      aria-label={"Add " + product.name + " to basket"}
                      disabled={addingId === product._id}
                      onClick={() => addProductToCart(product._id)}
                    >
                      {addingId === product._id ? "Adding..." : <><span aria-hidden="true">+</span> Add</>}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="marketEmptyState">
            <span className="marketEmptyMark" aria-hidden="true">G</span>
            <h3>{search ? "Nothing on this shelf yet." : "The shelves are waiting."}</h3>
            <p>{search ? "Try another search or browse all items." : "There are no items in this category yet."}</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default AllProducts;
