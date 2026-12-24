import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { page, container, btn } from "./shared";

const links = ["Home", "Solutions", "Process", "Company", "Plans"];
const action = `${btn} min-h-[42px] px-[18px] text-[13px]`;
const mobileLink =
  "rounded-lg bg-[#f5f7fa] p-[13px] text-center text-sm font-semibold text-[#1b2a3a]";

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav
        className={`${page} sticky top-0 z-[100] bg-[#1b2a3a] shadow-[0_2px_12px_rgba(27,42,58,.15)]`}
      >
        <div
          className={`${container} flex h-[76px] items-center justify-between`}
        >
          <a className="flex items-center gap-2.5" href="/">
            <img
              src="/ventrix_logo_white_text.png"
              alt="Ventrix AI"
              className="block h-9 w-auto min-[601px]:h-[52px]"
            />
          </a>

          <div className="hidden items-center gap-[26px] min-[1000px]:flex">
            {links.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                className="text-sm font-semibold text-white/90 transition hover:text-white"
              >
                {l}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {/* Hidden on mobile, shown from 760px */}
            <div className="hidden items-center gap-2.5 min-[760px]:flex">
              <Link
                to="/login"
                className={`${action} bg-white text-[#226db4] hover:bg-[#eaf3fb]`}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={`${action} bg-[#15803d] text-white shadow-[0_4px_14px_rgba(21,128,61,.35)] hover:-translate-y-px hover:bg-[#166534]`}
              >
                Get Started
              </Link>
            </div>

            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="grid h-[42px] w-[42px] place-items-center rounded-lg border border-white/30 bg-white/15 text-lg text-white min-[1000px]:hidden"
            >
              <i className="fas fa-bars" />
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={`${page} flex flex-col gap-2 border-b border-[#dfe5ec] bg-white px-5 pb-5 pt-3.5 min-[1000px]:hidden`}
          >
            {links.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                onClick={() => setOpen(false)}
                className={mobileLink}
              >
                {l}
              </a>
            ))}
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className={mobileLink}
            >
              Login
            </Link>
            <Link
              to="/signup"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-[#226db4] p-[13px] text-center text-sm font-semibold text-white"
            >
              Get Started
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
