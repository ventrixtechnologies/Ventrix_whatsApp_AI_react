
import { useState } from "react";
import "../styles/Signup.css";

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    businessName: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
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

    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (formData.phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid WhatsApp number.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      localStorage.setItem(
        "selectedAccount",
        JSON.stringify({
          name: formData.fullName.trim(),
          business: formData.businessName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
        })
      );

      // Temporary frontend-only navigation.
      window.setTimeout(() => {
        window.location.href = "/payment";
      }, 700);
    } catch {
      setError("Unable to save your details. Please try again.");
      setLoading(false);
    }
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
              Reply instantly, follow up automatically, and turn more
              enquiries into paying customers.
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

              <div className="chat-message incoming">
                What is the price?
              </div>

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
            <h1>Create your account</h1>
            <p>
              Start managing your WhatsApp customers, campaigns,
              and leads with AI.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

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
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={formData.email}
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

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                </button>
              </div>
            </div>

            {error && (
              <div className="signup-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="signup-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  Creating your account...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-arrow-right"></i>
                  Continue to Payment
                </>
              )}
            </button>

          </form>

          <div className="plan-banner">
            <i className="fa-solid fa-lock"></i>
            <span>
              Growth Plan: ₹499/month · Full access · Cancel anytime
            </span>
          </div>

          <p className="login-text">
            Already have an account? <a href="/login">Login</a>
          </p>

        </div>
      </section>

    </main>
  );
}
