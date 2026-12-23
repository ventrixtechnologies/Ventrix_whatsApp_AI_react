// Shared Tailwind classes (converted from style.css)
export const page =
  "font-[Inter,system-ui,sans-serif] leading-[1.7] text-[#4a5a6a]";
export const container = "mx-auto max-w-[1180px] px-5 min-[760px]:px-[30px]";
export const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-transparent font-bold transition duration-200";
export const btnLg = `${btn} min-h-[50px] rounded-[10px] px-[26px] text-[15px]`;
export const primary = "bg-[#226db4] text-white hover:bg-[#185a97]";
export const head = "mx-auto mb-[45px] max-w-[680px] text-center";
export const h2 =
  "mb-3 text-[clamp(25px,5vw,36px)] font-bold leading-tight text-[#1b2a3a]";
export const shadow = "shadow-[0_8px_24px_rgba(27,42,58,.08)]";

// Replaces the old .reveal / .visible classes
export const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.7, delay },
});
