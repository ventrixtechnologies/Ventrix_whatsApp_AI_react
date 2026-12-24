import { motion } from "framer-motion";
import { page, container, head, h2, shadow, reveal } from "./shared";

const blue = "bg-[#eaf3fb] text-[#226db4]";
const green = "bg-[#e7f9ef] text-[#128c7e]";

const cards = [
  [
    "fa-comments",
    blue,
    "Instant Customer Response",
    "Answer common questions immediately, even when your team is busy or offline.",
  ],
  [
    "fa-user-check",
    green,
    "Smart Lead Qualification",
    "Identify serious buyers automatically and prioritise the customers most likely to purchase.",
  ],
  [
    "fa-rotate",
    "bg-[#fff4e5] text-[#f79009]",
    "Automatic Follow-ups",
    "Send reminders and follow-up messages without manually tracking every customer.",
  ],
  [
    "fa-tags",
    "bg-[#f1ecfb] text-[#7c5cd6]",
    "Organised Enquiries",
    "Keep every customer conversation, requirement, and status in one organised system.",
  ],
  [
    "fa-chart-simple",
    blue,
    "Business Insights",
    "Understand which campaigns bring replies, leads, and actual customer interest.",
  ],
  [
    "fa-users",
    green,
    "Team-friendly Dashboard",
    "Manage customer conversations and marketing activities from one simple workspace.",
  ],
];

// onCardClick: optional, use it to open your sign-up popup
function Solutions({ onCardClick }) {
  return (
    <section id="solutions" className={`${page} py-[75px]`}>
      <div className={container}>
        <motion.div {...reveal()} className={head}>
          <h2 className={h2}>Built to solve everyday business problems</h2>
          <p className="text-[15px] text-[#68798a]">
            Stop losing customers because of late replies, missed follow-ups,
            and unorganised enquiries.
          </p>
        </motion.div>

        <div className="grid gap-5 min-[760px]:grid-cols-2 min-[1000px]:grid-cols-3">
          {cards.map(([icon, color, title, text], i) => (
            <motion.div key={title} {...reveal(0.08 * (i + 1))}>
              <motion.div
                whileHover={{ y: -4 }}
                onClick={() => onCardClick?.(title)}
                className={`h-full cursor-pointer rounded-[14px] border border-[#dfe5ec] bg-white p-[26px] transition-colors hover:border-[#c6d8ea] ${shadow}`}
              >
                <div
                  className={`mb-4 grid h-12 w-12 place-items-center rounded-xl text-[19px] ${color}`}
                >
                  <i className={`fas ${icon}`} />
                </div>
                <h3 className="mb-2 text-[17px] font-bold leading-tight text-[#1b2a3a]">
                  {title}
                </h3>
                <p className="text-sm text-[#68798a]">{text}</p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Solutions;
