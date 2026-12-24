import { page, container } from "./shared";

const linkClass =
  "block py-[5px] text-left text-[13px] text-[#9fb0c2] transition hover:text-white";
const title = "mb-3.5 text-sm font-bold leading-tight text-white";
const product = ["Solutions", "Process", "Plans", "Company"];
const support = [
  ["help", "Help Centre"],
  ["contact", "Contact Us"],
  ["privacy", "Privacy Policy"],
  ["terms", "Terms"],
];

// onOpenInfo: receives "help", "contact", "privacy" or "terms"
function Footer({ onOpenInfo }) {
  return (
    <footer
      className={`${page} bg-[#1b2a3a] pb-[25px] pt-[50px] !text-[#9fb0c2]`}
    >
      <div className={container}>
        <div className="grid gap-[30px] min-[760px]:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <a className="flex items-center gap-2.5" href="/">
              <img
                src="/ventrix_logo_white_text.png"
                alt="Ventrix AI"
                className="block h-9 w-auto min-[601px]:h-[52px]"
              />
            </a>
            <p className="mt-3 max-w-[320px] text-[13px]">
              A smart WhatsApp business growth platform for automatic replies,
              customer follow-ups, campaigns, and lead management.
            </p>
          </div>
          <div>
            <h4 className={title}>Product</h4>
            {product.map((l) => (
              <a key={l} className={linkClass} href={`#${l.toLowerCase()}`}>
                {l}
              </a>
            ))}
          </div>
          <div>
            <h4 className={title}>Account</h4>
            <a className={linkClass} href="login.html">
              Login
            </a>
            <a className={linkClass} href="signup.html">
              Get Started
            </a>
          </div>
          <div>
            <h4 className={title}>Support</h4>
            {support.map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={linkClass}
                onClick={() => onOpenInfo?.(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-[35px] border-t border-white/10 pt-5 text-center text-xs">
          © 2026 Ventrix Technologies. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
