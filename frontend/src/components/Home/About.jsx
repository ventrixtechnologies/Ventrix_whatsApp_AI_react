import { motion } from "framer-motion";
import { page, container, btnLg, reveal } from "./shared";
import { Link } from "react-router-dom";

const points = [
  "Designed for non-technical business owners",
  "Affordable monthly pricing",
  "Works for shops, agencies, coaches, and clinics",
  "Helps reduce missed customer enquiries",
];

const stats = [
  ["₹499", "Per month"],
  ["Full Access", "All features included"],
  ["24/7", "AI availability"],
  ["1 Dashboard", "Complete control"],
];

function About() {
  return (
    <section id="company" className={`${page} bg-white py-[75px]`}>
      <div
        className={`${container} grid items-center gap-[30px] min-[760px]:grid-cols-2`}
      >
        <motion.div {...reveal()}>
          <h2 className="mb-3.5 text-[clamp(24px,5vw,34px)] font-bold leading-tight text-[#1b2a3a]">
            Technology that works like your best sales assistant
          </h2>
          <p className="mb-3.5 text-[#68798a]">
            Ventrix AI is designed for businesses that receive regular customer
            enquiries on WhatsApp but struggle to reply quickly, follow up
            consistently, and manage leads properly.
          </p>
          <p className="mb-3.5 text-[#68798a]">
            Our platform combines automation, AI conversations, and simple
            reporting so business owners can focus on service and sales.
          </p>
          <div className="mt-5 grid gap-3 min-[760px]:grid-cols-2">
            {points.map((p) => (
              <div
                key={p}
                className="flex items-start gap-[11px] rounded-[10px] border border-[#dfe5ec] bg-[#f5f7fa] p-[15px] text-sm text-[#1b2a3a]"
              >
                <i className="fas fa-check-circle mt-[3px] text-[#25d366]" />{" "}
                {p}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          {...reveal(0.16)}
          className="rounded-2xl bg-gradient-to-br from-[#226db4] to-[#185a97] p-[30px] text-white"
        >
          <h3 className="mb-2.5 text-lg font-bold leading-tight">
            Ventrix AI Growth Plan
          </h3>
          <p className="text-sm text-white/85">
            Everything you need to manage WhatsApp marketing and customer
            conversations.
          </p>
          <div className="mt-[22px] grid grid-cols-2 gap-3.5">
            {stats.map(([value, label]) => (
              <div
                key={label}
                className="rounded-xl border border-white/20 bg-white/10 p-4"
              >
                <strong className="block text-[22px]">{value}</strong>
                <span className="text-[11px] opacity-85">{label}</span>
              </div>
            ))}
          </div>
          <Link
            className={`${btnLg} mt-[22px] w-full bg-[#25d366] text-white hover:bg-[#128c7e]`}
            to={"/signup"}
          >
            Get Started — ₹499/month
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export default About;
