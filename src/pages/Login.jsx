import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

const API_BASE_URL = "http://127.0.0.1:4000/api/v1";

async function apiRequest(endpoint, body) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data.error ||
        data.message ||
        `Request failed with status ${response.status}`,
    );
  }
  return data;
}

function ErrorBox({ message }) {
  return message ? (
    <div className="error-box" role="alert">
      {message}
    </div>
  ) : null;
}

function LoginForm({ onForgot }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (true) {
      // TEMP demo mode: remove when the backend is connected
      window.location.href = "/dashboard";
      return;
    }
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest("/auth/login", {
        login: email.trim(),
        password,
      });
      if (!data.user) {
        throw new Error(
          "Login succeeded, but the user profile was not returned.",
        );
      }
      localStorage.setItem(
        "selectedAccount",
        JSON.stringify({
          name: data.user.fullName || "",
          email: data.user.email || email.trim(),
          phone: data.user.phone || "",
          businessName: data.business?.name || "",
        }),
      );
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to log in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Welcome back</h1>
      <p className="sub">Login to your dashboard.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="loginEmail">Email</label>
        <input
          type="email"
          id="loginEmail"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <div className="input-box">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            placeholder="Enter password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="eye-btn"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
          >
            <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`} />
          </button>
        </div>

        <div className="forgot-row">
          <button type="button" className="link-btn" onClick={onForgot}>
            Forgot password?
          </button>
        </div>

        <ErrorBox message={error} />

        <button className="btn" type="submit" disabled={loading}>
          <i
            className={`fas ${loading ? "fa-spinner fa-spin" : "fa-right-to-bracket"}`}
          />
          {loading ? "Logging in…" : "Login"}
        </button>
      </form>

      <p className="small">
        New here? <Link to="/signup">Create Account</Link>
      </p>
    </div>
  );
}

function ForgotForm({ onBack }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSent(false);
    if (!email.trim()) {
      setError("Please enter your registered email.");
      return;
    }
    setLoading(true);
    try {
      await apiRequest("/auth/forgot-password", { email: email.trim() });
      setSent(true);
      setEmail("");
    } catch (err) {
      setError(
        err.message || "Unable to process your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Reset Password</h1>
      <p className="sub">
        Enter your registered email and we’ll send you a reset link.
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="resetEmail">Email</label>
        <input
          type="email"
          id="resetEmail"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <ErrorBox message={error} />

        <button className="btn" type="submit" disabled={loading}>
          <i
            className={`fas ${loading ? "fa-spinner fa-spin" : "fa-paper-plane"}`}
          />
          {loading ? "Sending…" : "Send Reset Link"}
        </button>
      </form>

      {sent && (
        <div className="success-box">
          <i className="fas fa-circle-check" /> If an account exists for that
          email, a reset link has been sent. Check your inbox.
        </div>
      )}

      <p className="small">
        Remembered it?{" "}
        <button type="button" className="link-btn" onClick={onBack}>
          Back to Login
        </button>
      </p>
    </div>
  );
}

export default function Login() {
  const [view, setView] = useState("login");

  return (
    <div className="login-page">
      <div className="page">
        <div className="visual">
          <div className="visual-inner">
            <h2>Welcome back to Ventrix AI</h2>
            <p>Login to manage your WhatsApp customers and campaigns.</p>

            <div className="phone">
              <div className="phone-header">
                <div className="phone-avatar">V</div>
                <div>
                  <strong>Ventrix AI Assistant</strong>
                  <span>Online</span>
                </div>
              </div>
              <div className="chat">
                <div className="msg in" style={{ animationDelay: ".2s" }}>
                  Hi! What is the price?
                </div>
                <div className="msg out" style={{ animationDelay: ".9s" }}>
                  Our plan is ₹499 per month.
                </div>
                <div className="typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </div>

          <div className="float-badge fb1">
            <i className="fas fa-paper-plane" /> Campaign Sent
          </div>
          <div className="float-badge fb2">
            <i className="fas fa-bullseye" /> New Lead
          </div>
        </div>

        <div className="form-side">
          <div className="login-card">
            <div className="card-top">
              <Link className="brand" to="/">
                <img src="/logo.jpeg" alt="Ventrix AI" />
              </Link>
              <Link to="/" className="back-btn">
                <i className="fas fa-arrow-left" /> Back
              </Link>
            </div>

            {view === "login" ? (
              <LoginForm onForgot={() => setView("forgot")} />
            ) : (
              <ForgotForm onBack={() => setView("login")} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
