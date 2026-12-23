import { motion } from "framer-motion";
import { page, container, btnLg, reveal } from "./shared";
import { Link } from "react-router-dom";

function Cta() {
  return (
    <section
      className={`${page} bg-gradient-to-br from-[#185a97] to-[#226db4] px-5 py-[60px] text-center`}
    >
      <motion.div {...reveal()} className={container}>
        <h2 className="mb-3 text-[clamp(24px,5vw,34px)] font-bold leading-tight text-white">
          Never miss another WhatsApp customer
        </h2>
        <p className="mx-auto mb-[26px] max-w-[600px] text-white/85">
          Let Ventrix AI respond, follow up, and organise your enquiries while
          you focus on growing your business.
        </p>
        <Link
          className={`${btnLg} bg-white text-[#185a97] hover:-translate-y-[3px]`}
          to={"/signup"}
        >
          <i className="fas fa-arrow-right" /> Get Started Today
        </Link>
      </motion.div>
    </section>
  );
}

export default Cta;
