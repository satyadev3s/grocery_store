import { useEffect } from "react";
import axios from "axios";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import AdminPage from "../components/admin.jsx";
import AllProducts from "../components/allproducts.jsx";
import Cart from "../components/cart.jsx";
import DetailedComponent from "../components/detailedcomponent.jsx";
import LandingPage from "../components/landingpage.jsx";
import NavBar from "../components/navbar.jsx";
import SendOtp from "../components/sendotp.jsx";
import VerifyOtp from "../components/verifyotp.jsx";
import { API_URLS } from "./apis.js";
import { appStore, authConfig, useAppStore } from "./store/appStore.js";
import "./App.css";

function ShopPage() {
  return (
    <>
      <main className="appMain shopMain">
        <AllProducts />
      </main>
      <footer className="shopFooter">
        <div className="shopFooterInner">
          <Link to="/" className="shopFooterBrand"><span className="navBrandMark" aria-hidden="true">G</span><span>Grocery Basket</span></Link>
          <p>Everyday groceries, in one basket.</p>
          <nav aria-label="Footer navigation">
            <Link to="/shop">Shop</Link>
            <Link to="/cart">Your basket</Link>
          </nav>
        </div>
        <div className="shopFooterBottom">Good food for every day.</div>
      </footer>
    </>
  );
}

function App() {
  const token = useAppStore((state) => state.token);
  const location = useLocation();

  useEffect(() => {
    if (!token) return undefined;
    let isCurrent = true;

    axios
      .get(API_URLS.cartDetails, authConfig(token))
      .then((response) => {
        if (isCurrent) appStore.getState().setCart(response.data.cart);
      })
      .catch(() => {
        if (isCurrent) appStore.getState().setCart(null);
      });

    return () => {
      isCurrent = false;
    };
  }, [token]);

  return (
    <>
      {location.pathname === "/" || location.pathname === "/admin" ? null : <NavBar />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/sendotp" element={<main className="appMain"><SendOtp /></main>} />
        <Route path="/verifyotp" element={<main className="appMain"><VerifyOtp /></main>} />
        <Route path="/single/:id" element={<main className="appMain"><DetailedComponent /></main>} />
        <Route path="/cart" element={<main className="appMain"><Cart /></main>} />
        <Route path="/admin" element={<main className="appMain"><AdminPage /></main>} />
      </Routes>
    </>
  );
}

export default App;
