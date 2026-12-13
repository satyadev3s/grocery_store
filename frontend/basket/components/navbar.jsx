import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { appStore, useAppStore } from "../src/store/appStore.js";

function NavBar() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const navigate = useNavigate();
  const token = useAppStore((state) => state.token);
  const cartCount = useAppStore((state) =>
    state.cartItems.reduce((total, item) => total + item.quantity, 0),
  );

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  };

  return (
    <header className="navSection">
      <div className="title">
        <Link to="/" className="navBrand" aria-label="Grocery Basket home">
          <span className="navBrandMark" aria-hidden="true">G</span>
          <span>Grocery Basket</span>
        </Link>
      </div>
      <form className="search" onSubmit={handleSearch} role="search">
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>
      <div className="cart">
        <Link to="/cart" className="cartLink">Cart {cartCount > 0 && <span>{cartCount}</span>}</Link>
        {token ? (
          <button
            className="auth"
            type="button"
            onClick={() => {
              appStore.getState().logout();
              navigate("/");
            }}
          >
            Logout
          </button>
        ) : (
          <Link to="/sendotp" className="auth">Login</Link>
        )}
      </div>
    </header>
  );
}

export default NavBar;
