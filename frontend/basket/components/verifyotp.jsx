import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { API_URLS } from "../src/apis.js";
import { appStore } from "../src/store/appStore.js";

function VerifyOtp() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsVerifying(true);

    try {
      const response = await axios.post(API_URLS.verifyOtp, {
        email: email.trim(),
        otp: otp.trim(),
      });
      if (response.data.token) appStore.getState().setToken(response.data.token);
      navigate("/");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "OTP verification failed. Please try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <section className="authPage">
      <aside className="authStory">
        <p className="authStoryKicker">GROCERY BASKET / ACCOUNT</p>
        <span className="authStoryMark" aria-hidden="true">G</span>
        <h1>Almost ready for your next shop.</h1>
        <p>Confirm your email address to finish setting up your Grocery Basket account.</p>
        <Link to="/shop">Browse the store <span aria-hidden="true">-&gt;</span></Link>
      </aside>
      <form className="emailForm authForm" onSubmit={handleSubmit}>
        <p className="authFormKicker">EMAIL CONFIRMATION</p>
        <h2>Verify your email</h2>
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
        <label htmlFor="otp">One-time password</label>
        <input
          id="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="Enter the 6-digit OTP"
          value={otp}
          onChange={(event) => setOtp(event.target.value)}
          required
        />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={isVerifying}>
          {isVerifying ? "Verifying..." : "Verify OTP"}
        </button>
        <p><Link to="/sendotp?mode=register">Back to registration</Link></p>
      </form>
    </section>
  );
}

export default VerifyOtp;
