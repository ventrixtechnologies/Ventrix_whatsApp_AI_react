import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Chart from "chart.js/auto";
import Layout from "../components/Layout";
import "./Dashboard.css";

const CHART_DATA = {
  7: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    sent: [120, 150, 180, 160, 200, 220, 190],
    replies: [30, 45, 55, 48, 65, 72, 60],
  },
  30: {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    sent: [800, 950, 1100, 1250],
    replies: [220, 280, 340, 400],
  },
  90: {
    labels: ["Month 1", "Month 2", "Month 3"],
    sent: [3200, 4100, 8240],
    replies: [900, 1200, 2360],
  },
};

const STATS = [
  ["i-green", "bi-people", "2,540", "Total Contacts"],
  ["i-blue", "bi-funnel", "486", "Active Leads"],
  ["i-orange", "bi-send", "8,240", "Messages Sent"],
  ["i-purple", "bi-reply", "28.6%", "Reply Rate"],
];

const CAMPAIGNS = [
  [
    "Festival Special Offer",
    "1,240 recipients · Today",
    "p-green",
    "Completed",
  ],
  ["Appointment Reminder", "486 recipients · Running", "p-blue", "Running"],
  [
    "New Customer Discount",
    "720 recipients · Tomorrow",
    "p-orange",
    "Scheduled",
  ],
];

function MessageChart({ period }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const { labels, sent, replies } = CHART_DATA[period];
    const chart = new Chart(canvasRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Sent",
            data: sent,
            borderColor: "#128c7e",
            backgroundColor: "rgba(18,140,126,.1)",
            fill: true,
            tension: 0.4,
          },
          {
            label: "Replies",
            data: replies,
            borderColor: "#2970ff",
            backgroundColor: "rgba(41,112,255,.1)",
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        plugins: { legend: { position: "bottom" } },
        scales: { y: { beginAtZero: true } },
      },
    });
    return () => chart.destroy();
  }, [period]);

  return <canvas ref={canvasRef} height="120" />;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState("7");

  return (
    <Layout
      pageClass="dashboard-page"
      title="Dashboard"
      subtitle="Welcome back — here's your marketing overview"
      actions={
        <button className="btn btn-outline" onClick={() => navigate("/")}>
          <i className="bi bi-house" /> Home
        </button>
      }
    >
      <div className="welcome">
        <div>
          <h1>Grow your business with AI marketing</h1>
          <p>
            Create WhatsApp campaigns, automate replies, track leads, and manage
            everything from one dashboard.
          </p>
          <button className="btn" onClick={() => navigate("/bulk-messages")}>
            <i className="bi bi-plus-lg" /> Create Campaign
          </button>
        </div>
        <div style={{ fontSize: 60 }}>
          <i className="bi bi-stars" />
        </div>
      </div>

      <div className="ai-insight">
        <h3>
          <i className="bi bi-stars" /> AI Insights
        </h3>
        <p>
          AI found: Telugu campaigns get 28% more replies. Best send time is
          6:00 PM. You have 214 inactive contacts to re-engage.
        </p>
        <button
          className="btn btn-ai"
          onClick={() =>
            window.alert(
              "AI refreshed: Telugu campaigns get 28% more replies. Best time 6:00 PM. 214 inactive contacts to re-engage.",
            )
          }
        >
          <i className="bi bi-robot" /> Refresh Insights
        </button>
      </div>

      <div className="stats">
        {STATS.map(([color, icon, value, label]) => (
          <div className="stat" key={label}>
            <div className={`ico ${color}`}>
              <i className={`bi ${icon}`} />
            </div>
            <h4>{value}</h4>
            <p>{label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3>
              <i
                className="bi bi-bar-chart"
                style={{ color: "var(--green-dark)" }}
              />{" "}
              Message Performance
            </h3>
            <div className="sub">Sent vs replies over the selected period</div>
          </div>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            style={{ width: "auto", minWidth: 140 }}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
          </select>
        </div>
        <MessageChart period={period} />
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3>
              <i className="bi bi-megaphone" style={{ color: "var(--blue)" }} />{" "}
              Recent Campaigns
            </h3>
            <div className="sub">Latest campaign activity</div>
          </div>
          <Link to="/campaigns" className="btn btn-outline">
            View All
          </Link>
        </div>
        <div className="camp-list">
          {CAMPAIGNS.map(([name, info, color, status]) => (
            <div className="camp-item" key={name}>
              <div className="camp-info">
                <strong>{name}</strong>
                <span>{info}</span>
              </div>
              <span className={`pill ${color}`}>{status}</span>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
