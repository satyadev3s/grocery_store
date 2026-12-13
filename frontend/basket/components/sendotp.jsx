import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { API_URLS } from "../src/apis.js";
import { appStore } from "../src/store/appStore.js";

function SendOtp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const location = useLocation();
  const isRegistering = new URLSearchParams(location.search).get("mode") === "register";
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSending(true);

    try {
      if (isRegistering) {
        await axios.post(API_URLS.sendOtp, {
          name: name.trim(),
          email: email.trim(),
          password,
        });
        navigate("/verifyotp", { state: { email: email.trim() } });
      } else {
        const response = await axios.post(API_URLS.customerLogin, {
          email: email.trim(),
          password,
        });
        appStore.getState().setToken(response.data.token);
        navigate("/");
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || (isRegistering ? "Unable to send the verification code. Please try again." : "Unable to log in. Please try again."),
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="authPage">
      <aside className="authStory">
        <p className="authStoryKicker">GROCERY BASKET / ACCOUNT</p>
        <span className="authStoryMark" aria-hidden="true">G</span>
        <h1>{isRegistering ? "Start with a basket of your own." : "Good to have you back."}</h1>
        <p>{isRegistering ? "Create your account once, then keep your everyday shop close." : "Sign in to pick up where your grocery list left off."}</p>
        <Link to="/shop">Browse the store <span aria-hidden="true">-&gt;</span></Link>
      </aside>
      <form className="emailForm authForm" onSubmit={handleSubmit}>
        <p className="authFormKicker">{isRegistering ? "A FEW DETAILS" : "WELCOME BACK"}</p>
        <h2>{isRegistering ? "Create your account" : "Log in to your account"}</h2>
        {isRegistering && <>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Enter your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            required
          />
        </>}
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete={isRegistering ? "new-password" : "current-password"}
          placeholder={isRegistering ? "Create a password (8+ characters)" : "Enter your password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={isRegistering ? 8 : undefined}
          maxLength={128}
          required
        />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={isSending}>
          {isSending ? (isRegistering ? "Sending code..." : "Logging in...") : (isRegistering ? "Continue with email verification" : "Log in")}
        </button>
        <p className="authModeSwitch">
          {isRegistering ? "Already have an account? " : "New to Grocery Basket? "}
          <Link to={isRegistering ? "/sendotp" : "/sendotp?mode=register"}>{isRegistering ? "Log in" : "Create an account"}</Link>
        </p>
      </form>
    </section>
  );
}

export default SendOtp;
