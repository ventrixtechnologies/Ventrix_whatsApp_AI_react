import useAnalytics from "../../hooks/useAnalytics";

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

  const renderPerformance = (items, labelKey) =>
    items.map((item) => (
      <div
        key={item[labelKey]}
        className="mb-3 flex items-center gap-2.5 last:mb-0"
      >
        <span className="w-[75px] shrink-0 text-[11px] text-[#667085] sm:w-[90px]">
          {item[labelKey]}
        </span>

        <div className="h-[10px] flex-1 overflow-hidden rounded-full bg-[#e4e7ec]">
          <div
            className={`h-full rounded-full transition-all duration-700 ${item.color}`}
            style={{ width: `${item.percentage}%` }}
          />
        </div>

        <strong className="w-10 text-right text-[11px] text-[#172b4d]">
          {item.percentage}%
        </strong>
      </div>
    ));

  return (
    <section className="px-4 py-5 sm:px-8 sm:py-[30px]">
      {/* AI Insights */}
      <div className="mb-[18px] rounded-[14px] border border-[#c7d7fe] bg-gradient-to-r from-[#eaf2ff] to-[#f5f3ff] p-5">
        <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#2970ff]">
          <i className="bi bi-stars" />
          {insights.title}
        </h3>

        <p className="mb-3 text-xs leading-relaxed text-[#344054]">
          {insights.message}
        </p>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={refreshInsights}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#075e54] via-[#128c7e] to-[#25d366] px-[15px] text-[11px] font-extrabold text-white transition hover:-translate-y-0.5"
          >
            <i className="bi bi-robot" />
            Refresh AI Insights
          </button>

          <button
            type="button"
            onClick={exportReport}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#2970ff] px-[15px] text-[11px] font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#175cd3]"
          >
            <i className="bi bi-download" />
            Export Report
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-[18px] grid grid-cols-2 gap-[15px] lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.07)] sm:p-[18px]"
          >
            <div
              className={`mb-3 grid h-10 w-10 place-items-center rounded-[11px] text-base ${stat.iconStyle}`}
            >
              <i className={`bi ${stat.icon}`} />
            </div>

            <h4 className="text-xl font-bold text-[#172b4d] sm:text-[22px]">
              {stat.title}
            </h4>

            <p className="mt-[3px] text-[11px] text-[#667085]">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Performance by Language */}
      <div className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.07)] sm:p-[22px]">
        <div className="mb-4">
          <h3 className="text-[15px] font-bold text-[#172b4d]">
            <i className="bi bi-bar-chart mr-2 text-[#128c7e]" />
            Performance by Language
          </h3>

          <p className="mt-1 text-[10.5px] text-[#667085]">
            Reply rate comparison across languages
          </p>
        </div>

        <div className="mt-3 rounded-xl border border-[#e4e7ec] bg-[#f5f7fa] p-4 sm:p-[18px]">
          {renderPerformance(languagePerformance, "language")}
        </div>
      </div>

      {/* Performance by Time */}
      <div className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.07)] sm:p-[22px]">
        <div className="mb-4">
          <h3 className="text-[15px] font-bold text-[#172b4d]">
            <i className="bi bi-clock mr-2 text-[#2970ff]" />
            Performance by Time
          </h3>

          <p className="mt-1 text-[10.5px] text-[#667085]">
            Reply rate by send hour
          </p>
        </div>

        <div className="mt-3 rounded-xl border border-[#e4e7ec] bg-[#f5f7fa] p-4 sm:p-[18px]">
          {renderPerformance(timePerformance, "time")}
        </div>
      </div>

      {/* Top Campaigns */}
      <div className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.07)] sm:p-[22px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-bold text-[#172b4d]">
              <i className="bi bi-list-ul mr-2 text-[#7f56d9]" />
              Top Campaigns
            </h3>

            <p className="mt-1 text-[10.5px] text-[#667085]">
              Best performing campaigns this month
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#e4e7ec] bg-white px-3 text-[10px] font-bold text-[#172b4d] transition hover:border-[#2970ff] hover:text-[#2970ff]"
          >
            <i className="bi bi-arrow-repeat" />
            Refresh
          </button>
        </div>

        <div className="mt-3 w-full overflow-x-auto">
          <table className="w-full min-w-[650px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e4e7ec]">
                {["Campaign", "Sent", "Read", "Replied", "Reply Rate"].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="px-3 py-3 text-[9.5px] font-bold uppercase tracking-wide text-[#667085]"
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
                  className="border-b border-[#f0f2f5] transition hover:bg-[#f8fcfa]"
                >
                  <td className="px-3 py-3 font-semibold text-[#172b4d]">
                    {campaign.name}
                  </td>

                  <td className="px-3 py-3 text-[#344054]">{campaign.sent}</td>

                  <td className="px-3 py-3 text-[#344054]">{campaign.read}</td>

                  <td className="px-3 py-3 text-[#344054]">
                    {campaign.replied}
                  </td>

                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-[5px] text-[9.5px] font-bold ${campaign.badge}`}
                    >
                      {campaign.rate}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default AnalyticsContent;
