import { motion, MotionConfig } from "framer-motion";
import { Link } from "react-router-dom";
import useDashboard from "../../hooks/useDashboard";

// Colors from the design: mint, yellow, lavender, peach
const pastels = [
  "bg-[#c9f4d6]",
  "bg-[#ffe08a]",
  "bg-[#d9d6fe]",
  "bg-[#ffd0c2]",
];

const group = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

function createChartPoints(values) {
  const width = 640;
  const left = 48;
  const top = 25;
  const bottom = 195;

  const maxValue = Math.max(...values, 1);
  const minValue = 0;

  return values.map((value, index) => {
    const x =
      values.length === 1
        ? left + width / 2
        : left + (index * width) / (values.length - 1);

    const y =
      bottom - ((value - minValue) / (maxValue - minValue)) * (bottom - top);

    return { x, y, value };
  });
}

function createPath(points) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
}

function DashboardContent() {
  const {
    stats,
    activity,
    quickActions,
    chartPeriods,
    chartPeriod,
    setChartPeriod,
    currentChart,
    refreshInsights,
  } = useDashboard();

  const sentPoints = createChartPoints(currentChart.sent);
  const replyPoints = createChartPoints(currentChart.replies);

  const sentPath = createPath(sentPoints);
  const replyPath = createPath(replyPoints);

  const sentAreaPath = `${sentPath} L ${
    sentPoints[sentPoints.length - 1].x
  } 205 L ${sentPoints[0].x} 205 Z`;

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        variants={group}
        initial="hidden"
        animate="show"
        className="space-y-6 bg-white p-4 text-[#0b2a20] sm:p-6 lg:p-8"
      >
        {/* WELCOME SECTION */}
        <motion.div
          variants={item}
          className="relative overflow-hidden rounded-2xl bg-[#08533a] p-6 text-white sm:p-8"
        >
          <div className="relative z-10 max-w-2xl">
            <p className="text-sm font-medium text-[#c9f4d6]">Welcome back,</p>

            <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              Ventrix User!
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/90 sm:text-base">
              Manage your WhatsApp conversations, campaigns and customer
              engagement from one place.
            </p>

            <motion.div
              className="mt-6 inline-block"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              <Link
                to="/inbox"
                className="inline-flex items-center gap-2 rounded-xl bg-[#c9f4d6] px-5 py-3 text-sm font-bold text-[#08533a]"
              >
                Open Inbox
                <i className="bi bi-arrow-right" />
              </Link>
            </motion.div>
          </div>

          <motion.div
            className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10 sm:-right-5 sm:h-80 sm:w-80"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9 }}
          />

          <motion.div
            className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full border-[35px] border-white/10"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.15 }}
          />

          <div className="pointer-events-none absolute right-12 top-10 hidden text-white/10 sm:block">
            <i className="bi bi-whatsapp text-[150px]" />
          </div>
        </motion.div>

        {/* STATISTICS */}
        <motion.div
          variants={group}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat, index) => (
            <motion.div key={stat.title} variants={item}>
              <motion.div
                whileHover={{ y: -5 }}
                className={`h-full rounded-2xl p-5 ${pastels[index % 4]}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#29443a]">
                    {stat.title}
                  </p>

                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/70 text-xl text-[#08533a]">
                    <i className={stat.icon} />
                  </div>
                </div>

                <h3 className="mt-5 text-3xl font-extrabold">{stat.value}</h3>

                <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-[#08533a]">
                  <i className="bi bi-arrow-up-right" />
                  {stat.change} from last month
                </p>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* CHART AND RECENT ACTIVITY */}
        <motion.div
          variants={item}
          className="grid grid-cols-1 gap-6 xl:grid-cols-3"
        >
          {/* MESSAGE OVERVIEW CHART */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 xl:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">Message Overview</h3>

                <p className="mt-1 text-xs text-[#4b635a]">
                  Track your sent messages and replies
                </p>
              </div>

              <select
                value={chartPeriod}
                onChange={(event) => setChartPeriod(event.target.value)}
                className="cursor-pointer rounded-lg border border-[#c9f4d6] bg-[#c9f4d6] px-3 py-2 text-xs font-bold text-[#08533a] outline-none focus:border-[#08533a] focus:ring-2 focus:ring-[#c9f4d6]"
                aria-label="Select chart period"
              >
                {chartPeriods.map((period) => (
                  <option key={period.value} value={period.value}>
                    {period.label}
                  </option>
                ))}
              </select>
            </div>

            {/* CHART */}
            <div className="mt-6 w-full overflow-x-auto">
              <svg
                viewBox="0 0 720 250"
                className="h-auto w-full min-w-[520px]"
                role="img"
                aria-label="Message activity chart showing sent messages and replies"
              >
                <defs>
                  <linearGradient id="sentGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#08533a" stopOpacity="0.2" />
                    <stop
                      offset="100%"
                      stopColor="#08533a"
                      stopOpacity="0.01"
                    />
                  </linearGradient>
                </defs>

                {/* GRID LINES */}
                {[35, 80, 125, 170, 205].map((y) => (
                  <line
                    key={y}
                    x1="48"
                    y1={y}
                    x2="688"
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="5 5"
                  />
                ))}

                {/* SENT AREA */}
                <motion.path
                  key={`area-${chartPeriod}`}
                  d={sentAreaPath}
                  fill="url(#sentGradient)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.4 }}
                />

                {/* SENT AND REPLIES LINES */}
                {[
                  { name: "sent", d: sentPath, color: "#08533a" },
                  { name: "reply", d: replyPath, color: "#7565d9" },
                ].map((line) => (
                  <motion.path
                    key={`${line.name}-${chartPeriod}`}
                    d={line.d}
                    fill="none"
                    stroke={line.color}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, ease: "easeInOut" }}
                  />
                ))}

                {/* SENT POINTS */}
                {sentPoints.map((point, index) => (
                  <motion.circle
                    key={`sent-${chartPeriod}-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r="5"
                    fill="#08533a"
                    stroke="white"
                    strokeWidth="2.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + index * 0.08 }}
                  />
                ))}

                {/* REPLIES POINTS */}
                {replyPoints.map((point, index) => (
                  <motion.circle
                    key={`reply-${chartPeriod}-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r="5"
                    fill="#7565d9"
                    stroke="white"
                    strokeWidth="2.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + index * 0.08 }}
                  />
                ))}

                {/* X AXIS LABELS */}
                {currentChart.labels.map((label, index) => {
                  const x =
                    currentChart.labels.length === 1
                      ? 368
                      : 48 + (index * 640) / (currentChart.labels.length - 1);

                  return (
                    <text
                      key={label}
                      x={x}
                      y="235"
                      fontSize="12"
                      fill="#4b635a"
                      textAnchor="middle"
                    >
                      {label}
                    </text>
                  );
                })}
              </svg>
            </div>

            {/* CHART LEGEND */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-6">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#08533a]" />
                <span className="text-xs font-medium text-[#4b635a]">
                  Messages Sent
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7565d9]" />
                <span className="text-xs font-medium text-[#4b635a]">
                  Replies
                </span>
              </div>
            </div>
          </div>

          {/* RECENT ACTIVITY */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div>
              <h3 className="text-lg font-bold">Recent Activity</h3>

              <p className="mt-1 text-xs text-[#4b635a]">
                Latest account updates
              </p>
            </div>

            <motion.div variants={group} className="mt-6 space-y-6">
              {activity.map((entry, index) => (
                <motion.div
                  key={entry.title}
                  variants={item}
                  className="flex gap-3"
                >
                  <div className="relative">
                    <div
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#0b2a20] ${pastels[index % 4]}`}
                    >
                      <i className={`${entry.icon} text-base`} />
                    </div>

                    {index !== activity.length - 1 && (
                      <div className="absolute left-1/2 top-11 h-5 w-px -translate-x-1/2 bg-slate-200" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{entry.title}</p>

                    <p className="mt-1 text-xs leading-5 text-[#4b635a]">
                      {entry.description}
                    </p>

                    <p className="mt-2 text-[10px] font-medium text-[#4b635a]">
                      <i className="bi bi-clock mr-1" />
                      {entry.time}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* AI INSIGHTS */}
        <motion.div
          variants={item}
          className="flex flex-col gap-4 rounded-2xl bg-[#d9d6fe] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div className="flex items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-xl text-[#08533a]">
              <i className="bi bi-stars" />
            </div>

            <div>
              <h3 className="text-base font-bold">AI Campaign Insights</h3>

              <p className="mt-1 max-w-xl text-xs leading-5 text-[#29443a]">
                Get recommendations about campaign performance, message timing
                and inactive contacts.
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={refreshInsights}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#08533a] px-5 py-3 text-sm font-bold text-white"
          >
            <i className="bi bi-arrow-clockwise" />
            Refresh Insights
          </motion.button>
        </motion.div>

        {/* QUICK ACTIONS */}
        <motion.div
          variants={item}
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div>
            <h3 className="text-lg font-bold">Quick Actions</h3>

            <p className="mt-1 text-xs text-[#4b635a]">
              Quickly access your important features.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.label}
                className="grid"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
              >
                <Link
                  to={action.href}
                  className={`flex items-center gap-3 rounded-xl p-4 ${pastels[index % 4]}`}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/70 text-lg text-[#08533a]">
                    <i className={action.icon} />
                  </span>

                  <span className="flex-1 text-sm font-bold">
                    {action.label}
                  </span>

                  <i className="bi bi-arrow-up-right text-sm" />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.section>
    </MotionConfig>
  );
}

export default DashboardContent;
