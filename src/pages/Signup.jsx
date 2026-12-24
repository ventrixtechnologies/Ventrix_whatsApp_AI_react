import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import "../styles/Signup.css";

export default function Signup() {
  const navigate = useNavigate();
  const otpRef = useRef(null);

  const [step, setStep] = useState("details");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otp, setOtp] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    businessName: "",
    phone: "",
  });

  useEffect(() => {
    if (step === "otp") {
      otpRef.current?.focus();
    }
  }, [step]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // STEP 1: Validate details and send OTP
  const sendCode = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (formData.businessName.trim().length < 2) {
      setError("Please enter your business name.");
      return;
    }

    let cleanPhone = formData.phone.replace(/\D/g, "");

    if (cleanPhone.length === 12 && cleanPhone.startsWith("91")) {
      cleanPhone = cleanPhone.slice(2);
    }

    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit WhatsApp number.");
      return;
    }

    setLoading(true);
    try {
      await api("/auth/signup", { method: "POST", body: formData });
      setOtp("");
      setStep("otp");
    } catch (err) {
      setError(err.message || "Could not send the code.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const verifyCode = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api("/auth/login/verify", {
        method: "POST",
        body: { phone: formData.phone, otp },
      });

      const account = {
        name: formData.fullName.trim(),
        business: formData.businessName.trim(),
        phone: formData.phone.trim(),
      };
      localStorage.setItem("selectedAccount", JSON.stringify(account));
      // Temporary: payment page / auth.jsx still mock-a irukkalaam
      localStorage.setItem("ventrixcarrosToken", "mock-signup-token");
      localStorage.setItem("ventrixcarrosUser", JSON.stringify(account));

      navigate("/payment", { replace: true });
    } catch (err) {
      setError(err.message || "Verification failed.");
      setLoading(false);
    }
  };

  const changeNumber = () => {
    setStep("details");
    setOtp("");
    setError("");
  };

  return (
    <main className="signup-page">
      {/* LEFT SIDE */}
      <section className="signup-visual">
        <div className="visual-content">
          <div className="visual-heading">
            <h2>
              Manage WhatsApp
              <br />
              customers automatically
              <br />
              with Ventrix AI
            </h2>

            <p>
              Reply instantly, follow up automatically, and turn more enquiries
              into paying customers.
            </p>
          </div>

          {/* WHATSAPP CHAT PREVIEW */}
          <div className="whatsapp-preview">
            <div className="whatsapp-header">
              <div className="whatsapp-avatar">V</div>

              <div className="whatsapp-contact">
                <strong>Ventrix AI Assistant</strong>
                <span>Online · replying instantly</span>
              </div>
            </div>

            <div className="whatsapp-chat">
              <div className="chat-message incoming">
                Hi! Do you provide home delivery?
              </div>

              <div className="chat-message outgoing">
                Yes! We deliver across the city. What would you like to order?
              </div>

              <div className="chat-message incoming">What is the price?</div>

              <div className="chat-message outgoing">
                Our complete plan is ₹499 per month.
              </div>

              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>

          {/* FLOATING BADGES */}
          <div className="floating-badge campaign-badge">
            <span className="badge-symbol campaign-symbol">
              <i className="fa-solid fa-paper-plane"></i>
            </span>
            Campaign Sent
          </div>

          <div className="floating-badge lead-badge">
            <span className="badge-symbol lead-symbol">
              <i className="fa-solid fa-bullseye"></i>
            </span>
            New Lead Captured
          </div>

          <div className="floating-badge replies-badge">
            <span className="badge-symbol replies-symbol">
              <i className="fa-solid fa-chart-line"></i>
            </span>
            +32% Replies
          </div>
        </div>
      </section>

      {/* RIGHT SIDE */}
      <section className="signup-form-side">
        <div className="signup-card">
          <a href="/" className="signup-logo">
            <span className="logo-mark">V</span>
            <span>Ventrix AI</span>
          </a>

          <a href="/" className="back-button">
            <i className="fa-solid fa-arrow-left"></i>
            Back
          </a>

          <div className="signup-heading">
            <h1>
              {step === "details"
                ? "Create your account"
                : "Verify your number"}
            </h1>

            <p>
              {step === "details"
                ? "Start managing your WhatsApp customers, campaigns, and leads with AI."
                : "Verify your WhatsApp number to continue to your account."}
            </p>
          </div>

          {/* STEP 1: ACCOUNT DETAILS */}
          {step === "details" && (
            <form onSubmit={sendCode}>
              <div className="form-group">
                <label htmlFor="fullName">Full name</label>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="businessName">Business name</label>

                <input
                  id="businessName"
                  name="businessName"
                  type="text"
                  placeholder="Enter your business name"
                  autoComplete="organization"
                  value={formData.businessName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">WhatsApp number</label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              {error && <div className="signup-error">{error}</div>}

              <button
                type="submit"
                className="signup-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    Sending code...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-arrow-right"></i>
                    Continue
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: OTP VERIFICATION */}
          {step === "otp" && (
            <form onSubmit={verifyCode}>
              <div className="form-group">
                <label htmlFor="otp">Code sent to {formData.phone}</label>

                <input
                  ref={otpRef}
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="6-digit code"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                />
              </div>

              {error && <div className="signup-error">{error}</div>}

              <button
                type="submit"
                className="signup-submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    Verifying...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-arrow-right"></i>
                    Verify and continue
                  </>
                )}
              </button>

              <div className="otp-actions">
                <button type="button" onClick={changeNumber}>
                  Change number
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtp("");
                    setError("");
                    otpRef.current?.focus();
                  }}
                >
                  Clear OTP
                </button>
              </div>
            </form>
          )}

          <div className="plan-banner">
            <i className="fa-solid fa-lock"></i>
            <span>Growth Plan: ₹499/month · Full access · Cancel anytime</span>
          </div>

          <p className="login-text">
            Already have an account? <a href="/login">Login</a>
          </p>
        </div>
      </section>
    </main>
  );
}
