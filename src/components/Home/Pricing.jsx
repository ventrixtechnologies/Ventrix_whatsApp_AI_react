import { motion } from "framer-motion";
import {
  page,
  container,
  head,
  h2,
  btnLg,
  primary,
  shadow,
  reveal,
} from "./shared";
import { Link } from "react-router-dom";

const perks = [
  "WhatsApp enquiry management",
  "AI-powered automatic replies",
  "Bulk promotional campaigns",
  "Automatic customer follow-ups",
  "Lead status and customer notes",
  "Campaign and reply analytics",
];

function Pricing() {
  return (
    <section id="plans" className={`${page} bg-[#f5f7fa] py-[75px]`}>
      <div className={container}>
        <motion.div {...reveal()} className={head}>
          <h2 className={h2}>One simple plan for growing businesses</h2>
          <p className="text-[15px] text-[#68798a]">
            No complicated packages. Get full access with one affordable monthly
            subscription.
          </p>
        </motion.div>

        <motion.div {...reveal(0.08)}>
          <motion.div
            whileHover={{ y: -4 }}
            className={`mx-auto max-w-[420px] rounded-2xl border border-[#dfe5ec] bg-white p-[34px] text-center ${shadow}`}
          >
            <div className="mb-3.5 inline-block rounded-full bg-[#eaf3fb] px-3.5 py-1.5 text-xs font-bold text-[#226db4]">
              Growth Plan
            </div>
            <div className="my-2 text-5xl font-extrabold text-[#1b2a3a]">
              ₹499{" "}
              <small className="text-sm font-medium text-[#68798a]">
                / month
              </small>
            </div>
            <p className="text-[13px] text-[#68798a]">
              Full access · Cancel anytime
            </p>
            <div className="my-[22px] text-left">
              {perks.map((p) => (
                <div
                  key={p}
                  className="flex items-center gap-2.5 border-b border-dashed border-[#dfe5ec] py-[11px] text-sm text-[#1b2a3a]"
                >
                  <i className="fas fa-check-circle text-[#25d366]" /> {p}
                </div>
              ))}
            </div>
            <Link className={`${btnLg} ${primary} w-full`} to={"/signup"}>
              Get Started — ₹499/month
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default Pricing;
