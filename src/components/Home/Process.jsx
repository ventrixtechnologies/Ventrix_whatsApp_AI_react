import { motion } from "framer-motion";
import { page, container, head, h2, shadow, reveal } from "./shared";

const steps = [
  [
    "Connect Your Business",
    "Add your business details and connect your WhatsApp number.",
  ],
  [
    "Add Your Customers",
    "Import existing contacts or capture new enquiries automatically.",
  ],
  [
    "Set AI Rules",
    "Teach the AI how to answer questions, share information, and qualify leads.",
  ],
  [
    "Grow Automatically",
    "Send campaigns, follow up, and track results from your dashboard.",
  ],
];

function Process() {
  return (
    <section id="process" className={`${page} bg-[#f5f7fa] py-[75px]`}>
      <div className={container}>
        <motion.div {...reveal()} className={head}>
          <h2 className={h2}>From enquiry to customer in four steps</h2>
          <p className="text-[15px] text-[#68798a]">
            A simple process designed for busy business owners.
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-[1000px] gap-[18px] min-[760px]:grid-cols-2">
          {steps.map(([title, text], i) => (
            <motion.div key={title} {...reveal(0.08 * (i + 1))}>
              <motion.div
                whileHover={{ y: -3 }}
                className={`flex h-full gap-4 rounded-xl border border-[#dfe5ec] bg-white p-[22px] transition-colors hover:border-[#c6d8ea] ${shadow}`}
              >
                <div className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-[#226db4] font-extrabold text-white">
                  {i + 1}
                </div>
                <div>
                  <h3 className="mb-1.5 text-base font-bold leading-tight text-[#1b2a3a]">
                    {title}
                  </h3>
                  <p className="text-sm text-[#68798a]">{text}</p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Process;
