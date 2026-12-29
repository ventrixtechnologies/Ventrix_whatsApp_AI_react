import { useState } from "react";

export default function useDashboard() {
  const [chartPeriod, setChartPeriod] = useState("7");

  const stats = [
    {
      title: "Total Messages",
      value: "12,458",
      change: "+12.5%",
      icon: "bi bi-envelope",
    },
    {
      title: "Active Contacts",
      value: "3,245",
      change: "+8.2%",
      icon: "bi bi-people",
    },
    {
      title: "Campaigns",
      value: "24",
      change: "+4.3%",
      icon: "bi bi-megaphone",
    },
    {
      title: "Response Rate",
      value: "94.8%",
      change: "+6.1%",
      icon: "bi bi-graph-up-arrow",
    },
  ];

  const activity = [
    {
      title: "New campaign created",
      description: "Summer Sale Campaign",
      time: "10 minutes ago",
      icon: "bi bi-megaphone",
    },
    {
      title: "New contact added",
      description: "Rahul Sharma",
      time: "30 minutes ago",
      icon: "bi bi-person-plus",
    },
    {
      title: "Message delivered",
      description: "Campaign message delivered successfully",
      time: "1 hour ago",
      icon: "bi bi-check-lg",
    },
    {
      title: "Campaign completed",
      description: "Welcome Campaign",
      time: "2 hours ago",
      icon: "bi bi-star",
    },
  ];

  const quickActions = [
    {
      label: "Open Inbox",
      href: "/inbox",
      icon: "bi bi-envelope",
    },
    {
      label: "Manage Contacts",
      href: "/contacts",
      icon: "bi bi-people",
    },
    {
      label: "Create Campaign",
      href: "/campaigns",
      icon: "bi bi-megaphone",
    },
    {
      label: "View Analytics",
      href: "/analytics",
      icon: "bi bi-bar-chart",
    },
  ];

  const chartPeriods = [
    { label: "This Week", value: "7" },
    { label: "Last 30 Days", value: "30" },
    { label: "Last 90 Days", value: "90" },
  ];

  const chartData = {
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

  const currentChart = chartData[chartPeriod];

  const refreshInsights = () => {
    window.alert(
      "AI Insights refreshed!\n\n" +
        "• Telugu campaigns get 28% more replies.\n" +
        "• Best time to send messages: 6:00 PM.\n" +
        "• 214 inactive contacts are available to re-engage.",
    );
  };

  return {
    stats,
    activity,
    quickActions,
    chartPeriods,
    chartPeriod,
    setChartPeriod,
    currentChart,
    refreshInsights,
  };
}
