import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import axios from "axios";
import { appStore, useAppStore } from "../src/store/appStore.js";
import { API_URLS } from "../src/apis.js";
import "./landingpage.css";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price || 0);

const STORE_AISLES = [
  {
    name: "Fresh Fruits",
    category: "fruits",
    tag: "Orchard & Seasonal",
    description: "Apples, bananas, berries, citrus, and tropical picks packed fresh.",
  },
  {
    name: "Crisp Vegetables",
    category: "vegetables",
    tag: "Daily Kitchen",
    description: "Onions, tomatoes, carrots, greens, and everyday cooking staples.",
  },
  {
    name: "Pantry & Grains",
    category: "food grains",
    tag: "Dry Staples",
    description: "Wholesome staples measured in convenient 500g to 5kg packs.",
  },
];

function LandingPage() {
  const token = useAppStore((state) => state.token);
  const cartItems = useAppStore((state) => state.cartItems);
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const [contactState, setContactState] = useState({ sending: false, message: "", error: false });
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    let isCurrent = true;
    axios
      .get(API_URLS.products)
      .then((response) => {
        if (isCurrent && Array.isArray(response.data?.products)) {
          setFeaturedProducts(response.data.products.filter((item) => item.imageUrl).slice(0, 4));
        }
      })
      .catch(() => {
        if (isCurrent) setFeaturedProducts([]);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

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
        <div className="landingHeaderInner">
          <Link className="landingBrand" to="/" aria-label="Grocery home">
            <span className="brandMark" aria-hidden="true">G</span>
            <span>Grocery</span>
          </Link>
          <nav className="landingNav" aria-label="Main navigation">
            <Link to="/shop">Shop</Link>
            <a href="#aisles">Aisles</a>
            <a href="#about-shop">How it works</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="landingActions">
            <Link className="landingCartLink" to="/cart">
              Cart {cartCount > 0 && <span>{cartCount}</span>}
            </Link>
            {token ? (
              <button className="landingLogin" type="button" onClick={() => appStore.getState().logout()}>
                Log out
              </button>
            ) : (
              <>
                <Link className="landingLogin landingLoginText" to="/sendotp">Login</Link>
                <Link className="landingLogin landingRegister" to="/sendotp?mode=register">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="landingMain">
        <section className="landingHero" aria-labelledby="landing-title">
          <div className="heroCopy">
            <span className="heroPill">Fresh Market · Direct to Your Kitchen</span>
            <h1 id="landing-title">Everyday groceries, packed with care.</h1>
            <p className="heroDescription">
              Browse farm-fresh fruits, crisp vegetables, and kitchen staples in one calm, organized storefront. Clear pack sizes, honest pricing, and effortless checkout.
            </p>
            <div className="heroCtaRow">
              <Link className="heroShopButton" to="/shop">
                Explore the store <span aria-hidden="true">-&gt;</span>
              </Link>
              <a className="heroSecondaryButton" href="#aisles">Browse aisles</a>
            </div>
            <div className="heroHighlights">
              <div className="heroHighlightBox">
                <strong>Clear Packs</strong>
                <span>500g, 1Kg, 3Kg &amp; 5Kg</span>
              </div>
              <div className="heroHighlightBox">
                <strong>Flexible Pay</strong>
                <span>Cash on Delivery &amp; UPI</span>
              </div>
              <div className="heroHighlightBox">
                <strong>Saved Basket</strong>
                <span>Synced to your account</span>
              </div>
            </div>
          </div>

          <div className="heroShowcaseBox">
            <div className="heroShowcaseHeader">
              <span>Today&apos;s Fresh Picks</span>
              <Link to="/shop">View all</Link>
            </div>
            {featuredProducts.length > 0 ? (
              <div className="heroBentoGrid">
                {featuredProducts.map((item) => (
                  <Link className="heroBentoCard" key={item._id} to={"/single/" + item._id}>
                    <div className="heroBentoImg">
                      <img src={item.imageUrl} alt={item.name} loading="lazy" />
                      {item.category && <span className="heroBentoTag">{item.category}</span>}
                    </div>
                    <div className="heroBentoMeta">
                      <strong>{item.name}</strong>
                      <span>{formatPrice(item.price)} / {item.units}</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="heroArtwork" aria-hidden="true">
                <span className="artworkSun" />
                <span className="artworkLine artworkLineOne" />
                <span className="artworkLine artworkLineTwo" />
                <span className="artworkCaption">Fresh produce &amp; pantry staples ready to browse.</span>
              </div>
            )}
          </div>
        </section>

        <section id="aisles" className="aislesSection" aria-labelledby="aisles-title">
          <div className="sectionTopRow">
            <div>
              <p className="landingEyebrow">SHOP BY AISLE</p>
              <h2 id="aisles-title">Organized shelves for every meal.</h2>
            </div>
            <Link className="sectionActionLink" to="/shop">Open full catalog <span aria-hidden="true">-&gt;</span></Link>
          </div>
          <div className="aisleBentoGrid">
            {STORE_AISLES.map((aisle, index) => (
              <Link
                key={aisle.category}
                to={"/shop?category=" + encodeURIComponent(aisle.category)}
                className="aisleCard"
              >
                <div className="aisleCardTop">
                  <span className="aisleIndex">0{index + 1}</span>
                  <span className="aisleTag">{aisle.tag}</span>
                </div>
                <h3>{aisle.name}</h3>
                <p>{aisle.description}</p>
                <span className="aisleExplore">Browse aisle <span aria-hidden="true">-&gt;</span></span>
              </Link>
            ))}
          </div>
        </section>

        <section id="about-shop" className="aboutShop" aria-labelledby="about-title">
          <div className="aboutCopyBox">
            <p className="landingEyebrow">GROCERY SHOPPING, MADE SIMPLE</p>
            <h2 id="about-title">Make room for the good part: cooking and sharing.</h2>
            <p>
              Explore a thoughtfully arranged grocery store with clear product details and prices, so choosing what works for your home feels straightforward.
            </p>
            <Link className="aboutShopCta" to="/shop">Start your basket</Link>
          </div>
          <div className="featureBentoStack">
            <article className="featureBoxCard">
              <span className="featureBadge">01</span>
              <div>
                <h3>Find things fast</h3>
                <p>Search the store by item name or filter aisles in a single tap.</p>
              </div>
            </article>
            <article className="featureBoxCard">
              <span className="featureBadge">02</span>
              <div>
                <h3>Know what to expect</h3>
                <p>Check product details, unit prices, and pack weights before adding to your basket.</p>
              </div>
            </article>
            <article className="featureBoxCard">
              <span className="featureBadge">03</span>
              <div>
                <h3>Keep your basket close</h3>
                <p>Sign in with email OTP verification and check out with COD or Razorpay.</p>
              </div>
            </article>
          </div>
        </section>

        <section className="reviewsSection" aria-labelledby="reviews-title">
          <div className="reviewsLeft">
            <p className="landingEyebrow">YOUR EXPERIENCE MATTERS</p>
            <h2 id="reviews-title">We are listening to every shopper.</h2>
          </div>
          <p className="reviewsText">
            Have feedback about our produce, pack sizes, or checkout flow? Reach out directly and help shape Grocery.
          </p>
          <a className="reviewLink" href="#contact">
            Share feedback <span aria-hidden="true">-&gt;</span>
          </a>
        </section>

        <section id="contact" className="contactSection" aria-labelledby="contact-title">
          <div className="contactCopyBox">
            <p className="landingEyebrow">WE ARE HERE TO HELP</p>
            <h2 id="contact-title">Let&apos;s make your next shop easier.</h2>
            <p>Questions, suggestions, or feedback? Send us a message and our team will be in touch.</p>
            <div className="contactInfoCards">
              <div className="contactMiniCard">
                <strong>Direct Inbox</strong>
                <span>Every message is read by our store team.</span>
              </div>
              <div className="contactMiniCard">
                <strong>Order Support</strong>
                <span>Include your name and email for a quick reply.</span>
              </div>
            </div>
          </div>
          <form className="contactForm" onSubmit={handleContactSubmit}>
            <div className="contactFormHeader">
              <h3>Send a message</h3>
              <span>We usually reply within one business day.</span>
            </div>
            <div className="contactFieldRow">
              <label>
                Your name
                <input name="name" autoComplete="name" maxLength="100" placeholder="e.g. Aarav Sharma" required />
              </label>
              <label>
                Email address
                <input name="email" type="email" autoComplete="email" maxLength="254" placeholder="you@example.com" required />
              </label>
            </div>
            <label>
              Your message
              <textarea name="message" rows="5" maxLength="5000" placeholder="Tell us how we can help..." required />
            </label>
            {contactState.message && (
              <p className={contactState.error ? "contactFeedback error" : "contactFeedback"} role={contactState.error ? "alert" : "status"}>
                {contactState.message}
              </p>
            )}
            <button type="submit" disabled={contactState.sending}>
              {contactState.sending ? "Sending..." : "Send message"}
              <span aria-hidden="true">-&gt;</span>
            </button>
          </form>
        </section>
      </main>

      <footer className="landingFooter" id="footer">
        <div className="footerInner">
          <div className="footerTop">
            <div className="footerBrandCol">
              <Link className="landingBrand" to="/">
                <span className="brandMark" aria-hidden="true">G</span>
                <span>Grocery</span>
              </Link>
              <p>Everyday groceries, in one organized basket.</p>
            </div>
            <div className="footerColumn">
              <h2>Explore</h2>
              <div className="footerLinks">
                <Link to="/shop">Shop</Link>
                <a href="#aisles">Aisles</a>
                <a href="#about-shop">How it works</a>
                <a href="#contact">Contact</a>
              </div>
            </div>
            <div className="footerColumn">
              <h2>Your account</h2>
              <div className="footerLinks">
                <Link to="/cart">Your basket</Link>
                {token ? (
                  <button type="button" onClick={() => appStore.getState().logout()}>Log out</button>
                ) : (
                  <>
                    <Link to="/sendotp">Login</Link>
                    <Link to="/sendotp?mode=register">Create an account</Link>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="footerBottom">
            <span>Copyright {new Date().getFullYear()} Grocery</span>
            <span>Good food for every day.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
