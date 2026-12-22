import { Link } from 'react-router-dom';
const stats = [
  {
    title: 'Total Messages',
    value: '12,458',
    change: '+12.5%',
    icon: '✉',
  },
  {
    title: 'Active Contacts',
    value: '3,245',
    change: '+8.2%',
    icon: '♙',
  },
  {
    title: 'Campaigns',
    value: '24',
    change: '+4.3%',
    icon: '◉',
  },
  {
    title: 'Response Rate',
    value: '94.8%',
    change: '+6.1%',
    icon: '↗',
  },
];

const activity = [
  {
    title: 'New campaign created',
    description: 'Summer Sale Campaign',
    time: '10 minutes ago',
    icon: '◉',
  },
  {
    title: 'New contact added',
    description: 'Rahul Sharma',
    time: '30 minutes ago',
    icon: '♙',
  },
  {
    title: 'Message delivered',
    description: 'Campaign message delivered successfully',
    time: '1 hour ago',
    icon: '✓',
  },
  {
    title: 'Campaign completed',
    description: 'Welcome Campaign',
    time: '2 hours ago',
    icon: '★',
  },
];

export default function Dashboard() {
  return (
    <section className="space-y-6 p-4 sm:p-8">

      {/* WELCOME */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-600 p-6 text-white shadow-lg sm:p-8">

        <p className="text-sm font-medium text-emerald-100">
          Welcome back,
        </p>

        <h2 className="mt-2 text-3xl font-extrabold">
          Ventrix User!
        </h2>

        <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50">
          Manage your WhatsApp conversations, campaigns and
          customer engagement from one place.
        </p>

        <a
          href="/inbox"
          className="mt-6 inline-block rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
        >
          Open Inbox →
        </a>
      </div>

      {/* STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                {stat.title}
              </p>

              <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-xl text-emerald-700">
                {stat.icon}
              </div>
            </div>

            <h3 className="mt-5 text-3xl font-extrabold text-[#172b4d]">
              {stat.value}
            </h3>

            <p className="mt-2 text-xs font-semibold text-emerald-600">
              {stat.change} from last month
            </p>
          </div>
        ))}

      </div>

      {/* CHART AND ACTIVITY */}
      <div className="grid gap-6 xl:grid-cols-3">

        {/* CHART */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#172b4d]">
                Message Overview
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Weekly message activity
              </p>
            </div>

            <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
              This Week
            </span>
          </div>

          <div className="mt-6 overflow-hidden">
            <svg
              viewBox="0 0 700 260"
              className="h-auto w-full"
              role="img"
              aria-label="Illustrative weekly message activity chart"
            >
              {[50, 100, 150, 200].map((y) => (
                <line
                  key={y}
                  x1="40"
                  y1={y}
                  x2="680"
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="5 5"
                />
              ))}

              <defs>
                <linearGradient
                  id="chartGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#0d9488" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#0d9488" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              <path
                d="M40 180 L140 130 L240 150 L340 85 L440 110 L540 55 L640 80 L640 220 L40 220 Z"
                fill="url(#chartGradient)"
              />

              <path
                d="M40 180 L140 130 L240 150 L340 85 L440 110 L540 55 L640 80"
                fill="none"
                stroke="#0d9488"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {[
                [40, 180],
                [140, 130],
                [240, 150],
                [340, 85],
                [440, 110],
                [540, 55],
                [640, 80],
              ].map(([x, y]) => (
                <circle
                  key={x}
                  cx={x}
                  cy={y}
                  r="5"
                  fill="#0d9488"
                  stroke="white"
                  strokeWidth="3"
                />
              ))}

              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(
                (day, index) => (
                  <text
                    key={day}
                    x={40 + index * 100}
                    y="245"
                    fontSize="12"
                    fill="#64748b"
                    textAnchor="middle"
                  >
                    {day}
                  </text>
                )
              )}
            </svg>
          </div>
        </div>

        {/* RECENT ACTIVITY */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <h3 className="text-lg font-bold text-[#172b4d]">
            Recent Activity
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Latest account updates
          </p>

          <div className="mt-5 space-y-5">
            {activity.map((item) => (
              <div key={item.title} className="flex gap-3">

                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-50 font-bold text-emerald-700">
                  {item.icon}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {item.description}
                  </p>

                  <p className="mt-1 text-[10px] text-slate-400">
                    {item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <h3 className="text-lg font-bold text-[#172b4d]">
          Quick Actions
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Quickly access your important features.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Open Inbox', '/inbox', '✉'],
            ['Manage Contacts', '/contacts', '♙'],
            ['Create Campaign', '/campaigns', '◉'],
            ['View Analytics', '/analytics', '▥'],
          ].map(([label, href, icon]) => (
            <a
              key={label}
              href={href}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-emerald-400 hover:bg-emerald-50"
            >
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-100 text-lg text-emerald-800">
                {icon}
              </span>

              <span className="text-sm font-bold text-slate-700">
                {label}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
