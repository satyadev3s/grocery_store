import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { API_URLS } from "../src/apis.js";
import { appStore, authConfig, useAppStore } from "../src/store/appStore.js";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price || 0);

function AllProducts() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cartMessage, setCartMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addingId, setAddingId] = useState(null);
  const token = useAppStore((state) => state.token);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search")?.trim() || "";

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    setError("");
    setSelectedCategory("All");
    const url = search ? API_URLS.productSearch : API_URLS.products;
    const request = axios.get(url, search ? { params: { search } } : undefined);

    request
      .then((response) => {
        if (isCurrent) {
          setProducts(search ? response.data.search || [] : response.data.products || []);
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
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
  }, [search]);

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
          <p className="marketKicker"><span /> THE GROCERY BASKET MARKET</p>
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
          {!loading && !error && <span className="marketResultCount">{visibleProducts.length} items</span>}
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
          <div className="marketEmptyState" role="alert"><h3>The shelves are taking a moment.</h3><p>{error}</p></div>
        ) : loading ? (
          <div className="marketLoading" role="status"><span /> Finding good things...</div>
        ) : visibleProducts.length ? (
          <div className="marketProductGrid">
            {visibleProducts.map((product, index) => (
              <article className="marketProductCard" key={product._id}>
                <Link
                  className="marketProductImage"
                  to={"/single/" + product._id}
                  aria-label={"View " + product.name}
                >
                  {product.imageUrl
                    ? <img src={product.imageUrl} alt={product.name} loading="lazy" />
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
