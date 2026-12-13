import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import axios from "axios";
import { appStore, useAppStore } from "../src/store/appStore.js";
import { API_URLS } from "../src/apis.js";
import "./landingpage.css";

function LandingPage() {
  const token = useAppStore((state) => state.token);
  const cartItems = useAppStore((state) => state.cartItems);
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const [contactState, setContactState] = useState({ sending: false, message: "", error: false });

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    setContactState({ sending: true, message: "", error: false });
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await axios.post(API_URLS.contactMessage, Object.fromEntries(formData.entries()));
      setContactState({ sending: false, message: response.data.message, error: false });
      form.reset();
    } catch (requestError) {
      setContactState({
        sending: false,
        message: requestError.response?.data?.message || "We could not send your message. Please try again.",
        error: true,
      });
    }
  };

  if (token) return <Navigate to="/shop" replace />;

  return (
    <div className="landingPage">
      <header className="landingHeader">
        <Link className="landingBrand" to="/" aria-label="Grocery Basket home">
          <span className="brandMark" aria-hidden="true">G</span>
          <span>Grocery Basket</span>
        </Link>
        <nav className="landingNav" aria-label="Main navigation">
          <Link to="/shop">Shop</Link>
          <a href="#about-shop">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="landingActions">
          <Link className="landingCartLink" to="/cart">Cart {cartCount > 0 && <span>{cartCount}</span>}</Link>
          {token
            ? <button className="landingLogin" type="button" onClick={() => appStore.getState().logout()}>Log out</button>
            : <>
                <Link className="landingLogin landingLoginText" to="/sendotp">Login</Link>
                <Link className="landingLogin landingRegister" to="/sendotp?mode=register">Register</Link>
              </>}
        </div>
      </header>

      <main className="landingMain">
        <section className="landingHero" aria-labelledby="landing-title">
          <div className="heroCopy">
            <p className="landingEyebrow">A BETTER WAY TO STOCK YOUR KITCHEN</p>
            <h1 id="landing-title">Everyday shopping, made a little simpler.</h1>
            <p className="heroDescription">
              Grocery Basket brings your weekly shop into one easy place. Browse when you are ready and keep your basket organized as you go.
            </p>
            <Link className="heroShopButton" to="/shop">Explore the store</Link>
          </div>
          <div className="heroArtwork" aria-hidden="true">
            <span className="artworkSun" />
            <span className="artworkLine artworkLineOne" />
            <span className="artworkLine artworkLineTwo" />
            <span className="artworkCaption">A little more ease<br />in your everyday</span>
          </div>
        </section>

        <section id="about-shop" className="aboutShop" aria-labelledby="about-title">
          <div className="aboutCopy">
            <p className="landingEyebrow">GROCERY SHOPPING, MADE SIMPLE</p>
            <h2 id="about-title">Make room for the good part: cooking and sharing.</h2>
            <p>Explore a thoughtfully arranged grocery store with clear product details and prices, so choosing what works for your home feels straightforward.</p>
          </div>
          <div className="featureList">
            <article><span>01</span><div><h3>Find things fast</h3><p>Search the store or browse by category.</p></div></article>
            <article><span>02</span><div><h3>Know what to expect</h3><p>Check product details, prices, and pack sizes before you shop.</p></div></article>
            <article><span>03</span><div><h3>Keep your basket close</h3><p>Sign in with email to keep your shopping basket together.</p></div></article>
          </div>
        </section>

        <section className="reviewsSection" aria-labelledby="reviews-title">
          <div>
            <p className="landingEyebrow">YOUR EXPERIENCE MATTERS</p>
            <h2 id="reviews-title">We are listening to every shopper.</h2>
          </div>
          <p>We are just getting started collecting customer reviews. Have feedback about the store? Get in touch and help make Grocery Basket better.</p>
          <a className="reviewLink" href="#contact">Share your feedback <span aria-hidden="true">-&gt;</span></a>
        </section>

        <section id="contact" className="contactSection" aria-labelledby="contact-title">
          <div className="contactCopy">
            <p className="landingEyebrow">WE ARE HERE TO HELP</p>
            <h2 id="contact-title">Let's make your next shop easier.</h2>
            <p>Questions, suggestions, or feedback? Send us a message and our team will be in touch.</p>
            <div className="contactNote"><span aria-hidden="true">*</span><span>We read every message from our shoppers.</span></div>
          </div>
          <form className="contactForm" onSubmit={handleContactSubmit}>
            <div className="contactFieldRow">
              <label>Your name<input name="name" autoComplete="name" maxLength="100" required /></label>
              <label>Email address<input name="email" type="email" autoComplete="email" maxLength="254" required /></label>
            </div>
            <label>Your message<textarea name="message" rows="5" maxLength="5000" required /></label>
            {contactState.message && <p className={contactState.error ? "contactFeedback error" : "contactFeedback"} role={contactState.error ? "alert" : "status"}>{contactState.message}</p>}
            <button type="submit" disabled={contactState.sending}>{contactState.sending ? "Sending..." : "Send message"}<span aria-hidden="true">-&gt;</span></button>
          </form>
        </section>
      </main>

      <footer className="landingFooter" id="footer">
        <div className="footerTop">
          <div>
            <Link className="landingBrand" to="/">
              <span className="brandMark" aria-hidden="true">G</span>
              <span>Grocery Basket</span>
            </Link>
            <p>Everyday groceries, in one basket.</p>
          </div>
          <div className="footerColumn">
            <h2>Explore</h2>
            <div className="footerLinks"><Link to="/shop">Shop</Link><a href="#about-shop">About us</a><a href="#contact">Contact</a></div>
          </div>
          <div className="footerColumn">
            <h2>Your account</h2>
            <div className="footerLinks">
              <Link to="/cart">Your basket</Link>
              {token
                ? <button type="button" onClick={() => appStore.getState().logout()}>Log out</button>
                : <><Link to="/sendotp">Login</Link><Link to="/sendotp?mode=register">Create an account</Link></>}
            </div>
          </div>
        </div>
        <div className="footerBottom"><span>Copyright {new Date().getFullYear()} Grocery Basket</span><span>Good food for every day.</span></div>
      </footer>
    </div>
  );
}

export default LandingPage;
