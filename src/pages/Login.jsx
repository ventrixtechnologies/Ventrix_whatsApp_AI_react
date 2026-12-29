import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { api } from "../api";

const ALLOWED_ROUTES = [
  "/dashboard",
  "/inbox",
  "/templates",
  "/contacts",
  "/campaigns",
  "/bulk-messages",
  "/scheduler",
  "/support",
  "/analytics",
  "/settings",
];

export default function Login() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("phone");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const otpRef = useRef(null);
  const { me, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect once logged in
  useEffect(() => {
    if (!me) return;
    const next = new URLSearchParams(location.search).get("next");
    navigate(ALLOWED_ROUTES.includes(next) ? next : "/dashboard", {
      replace: true,
    });
  }, [me, location.search, navigate]);

  // Focus the OTP field
  useEffect(() => {
    if (step === "otp") otpRef.current?.focus();
  }, [step]);

  const requestCode = async () => {
    setError("");

    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit WhatsApp number.");
      return;
    }

    setBusy(true);
    try {
      await api("/auth/login/send-code", { method: "POST", body: { phone } });
      setOtp("");
      setStep("otp");
    } catch (err) {
      setError(err.message || "Could not send the code.");
    } finally {
      setBusy(false);
    }
  };

  const sendCode = (event) => {
    event.preventDefault();
    requestCode();
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api("/auth/login/verify", { method: "POST", body: { phone, otp } });
      login(phone);
    } catch (err) {
      setError(err.message || "Verification failed.");
    } finally {
      setBusy(false);
    }
  };

  const changeNumber = () => {
    setStep("phone");
    setOtp("");
    setError("");
  };

  const handlePhoneChange = (event) => {
    let digits = event.target.value.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) {
      digits = digits.slice(2);
    }
    setPhone(digits.slice(0, 10));
  };

  const buttonClass =
    "w-full rounded-xl bg-emerald-700 px-5 py-3.5 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 lg:grid lg:grid-cols-2">
      {/* LEFT GREEN SECTION */}
      <aside className="hidden min-h-screen items-center justify-center bg-gradient-to-br from-emerald-950 via-emerald-800 to-teal-600 p-12 text-white lg:flex">
        <div className="w-full max-w-lg">
          <div className="mb-8 flex h-[70px] w-[230px] items-center justify-center overflow-hidden rounded-xl bg-white">
            <img
              src="/logo.jpeg"
              alt="Ventrix AI"
              className="h-[230px] w-[230px] max-w-none shrink-0 object-cover"
            />
          </div>

          <h2 className="text-4xl font-bold leading-tight">
            Welcome back to Ventrix AI
          </h2>

          <div className="mt-10 max-w-sm space-y-4 rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur">
            <p className="w-fit rounded-2xl rounded-bl-sm bg-white px-5 py-3 text-slate-700">
              Hi! What is the price?
            </p>
            <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-emerald-300 px-5 py-3 text-emerald-950">
              Our plan is ₹499 per month.
            </p>
          </div>
        </div>
      </aside>

      {/* RIGHT LOGIN SECTION */}
      <main className="flex min-h-screen items-center justify-center px-5 py-10">
        <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-10">
          <div className="mb-10 flex items-center justify-between">
            <Link
              to="/"
              className="flex h-[55px] w-[180px] items-center justify-center overflow-hidden"
            >
              <img
                src="/logo.jpeg"
                alt="Ventrix AI"
                className="h-[180px] w-[180px] max-w-none shrink-0 object-cover"
              />
            </Link>
            <Link
              to="/"
              className="text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
            >
              Back
            </Link>
          </div>

          <h1 className="text-3xl font-bold text-slate-900">Log in</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            We send a one-time code to your WhatsApp number.
          </p>

          {step === "phone" ? (
            <form className="mt-8 space-y-5" onSubmit={sendCode}>
              <div>
                <label
                  className="mb-3 block text-sm font-semibold text-slate-700"
                  htmlFor="phone"
                >
                  WhatsApp number
                </label>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={handlePhoneChange}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                />
              </div>

              <button type="submit" disabled={busy} className={buttonClass}>
                {busy ? "Sending..." : "Send code"}
              </button>
            </form>
          ) : (
            <form className="mt-8 space-y-5" onSubmit={verifyCode}>
              <div>
                <label
                  className="mb-3 block text-sm font-semibold text-slate-700"
                  htmlFor="otp"
                >
                  Code sent to{" "}
                  <span className="font-normal text-slate-500">{phone}</span>
                </label>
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
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-2xl tracking-[0.5em] outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
                />
              </div>

              <button
                type="submit"
                disabled={busy || otp.length !== 6}
                className={buttonClass}
              >
                {busy ? "Verifying..." : "Verify and continue"}
              </button>

              <div className="flex justify-between gap-3 text-sm font-semibold">
                <button
                  type="button"
                  onClick={changeNumber}
                  className="text-slate-500 transition hover:text-emerald-700"
                >
                  Change number
                </button>
                <button
                  type="button"
                  onClick={requestCode}
                  disabled={busy}
                  className="text-emerald-700 transition hover:text-emerald-900"
                >
                  Resend code
                </button>
              </div>
            </form>
          )}

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <p className="mt-8 text-center text-sm text-slate-500">
            New here?{" "}
            <Link
              to="/signup"
              className="font-bold text-emerald-700 hover:underline"
            >
              Create account
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
