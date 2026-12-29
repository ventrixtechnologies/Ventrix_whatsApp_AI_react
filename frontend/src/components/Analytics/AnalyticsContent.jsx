import { motion } from "framer-motion";
import useAnalytics from "../../hooks/useAnalytics";

const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const card = "rounded-[20px] border border-[#DCE8E2] bg-white p-5 sm:p-6";
const primary =
  "inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#07543A] px-5 text-sm font-bold text-white hover:bg-[#053F2B]";
const secondary =
  "inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#07543A] bg-white px-5 text-sm font-bold text-[#07543A] hover:bg-[#E8F9EE]";
const tints = ["bg-[#C9F5D6]", "bg-[#FFE08A]", "bg-[#D8D6FF]", "bg-[#FFD0C2]"];

function Performance({ title, text, items, labelKey }) {
  return (
    <motion.div variants={item} className={card}>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mb-5 mt-1 text-sm text-[#476158]">{text}</p>

      {items.map((row) => (
        <div
          key={row[labelKey]}
          className="mb-3 flex items-center gap-3 last:mb-0"
        >
          <span className="w-24 shrink-0 text-sm text-[#476158]">
            {row[labelKey]}
          </span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#EEF6F2]">
            <motion.div
              className={`h-full rounded-full ${row.color}`}
              initial={{ width: 0 }}
              whileInView={{ width: `${row.percentage}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            />
          </div>
          <strong className="w-12 text-right text-sm">{row.percentage}%</strong>
        </div>
      ))}
    </motion.div>
  );
}

function AnalyticsContent() {
  const {
    insights,
    stats,
    languagePerformance,
    timePerformance,
    campaigns,
    refreshInsights,
    exportReport,
  } = useAnalytics();

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="space-y-6 bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      <motion.div variants={item} className="rounded-[20px] bg-[#C9F5D6] p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <i className="bi bi-stars" />
          {insights.title}
        </h2>
        <p className="mb-4 mt-2 text-[#27443A]">{insights.message}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={refreshInsights} className={primary}>
            <i className="bi bi-robot" />
            Refresh AI Insights
          </button>
          <button type="button" onClick={exportReport} className={secondary}>
            <i className="bi bi-download" />
            Export Report
          </button>
        </div>
      </motion.div>

      <motion.div
        variants={list}
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            variants={item}
            whileHover={{ y: -4 }}
            className={`rounded-[20px] p-5 ${tints[index % tints.length]}`}
          >
            <i className={`bi ${stat.icon} text-2xl`} />
            <p className="mt-3 text-3xl font-bold">{stat.title}</p>
            <p className="mt-1 text-sm text-[#27443A]">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      <Performance
        title="Performance by Language"
        text="Reply rate comparison across languages"
        items={languagePerformance}
        labelKey="language"
      />
      <Performance
        title="Performance by Time"
        text="Reply rate by send hour"
        items={timePerformance}
        labelKey="time"
      />

      <motion.div variants={item} className={card}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Top Campaigns</h2>
            <p className="mt-1 text-sm text-[#476158]">
              Best performing campaigns this month
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={secondary}
          >
            <i className="bi bi-arrow-repeat" />
            Refresh
          </button>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE8E2]">
                {["Campaign", "Sent", "Read", "Replied", "Reply Rate"].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="p-3 font-medium text-[#476158]"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr
                  key={campaign.name}
                  className="border-b border-[#EEF6F2] hover:bg-[#F6FAF8]"
                >
                  <td className="p-3 font-bold">{campaign.name}</td>
                  <td className="p-3">{campaign.sent}</td>
                  <td className="p-3">{campaign.read}</td>
                  <td className="p-3">{campaign.replied}</td>
                  <td className="p-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${campaign.badge}`}
                    >
                      {campaign.rate}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.section>
  );
}

export default AnalyticsContent;
