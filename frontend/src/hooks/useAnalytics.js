import { useState } from "react";

function useAnalytics() {
  const [insights, setInsights] = useState({
    title: "AI Analytics Insights",
    message:
      "AI found: Telugu campaigns get 28% more replies. Best send time is 6:00 PM. Your top-performing template is Diwali Offer — Telugu.",
  });

  const stats = [
    {
      title: "8,240",
      label: "Messages Sent",
      icon: "bi-send",
      iconStyle: "bg-[#e8f8ef] text-[#128c7e]",
    },
    {
      title: "7,910",
      label: "Delivered (96%)",
      icon: "bi-check2-all",
      iconStyle: "bg-[#eaf2ff] text-[#2970ff]",
    },
    {
      title: "5,770",
      label: "Read (70%)",
      icon: "bi-eye",
      iconStyle: "bg-[#fff4e5] text-[#f79009]",
    },
    {
      title: "1,400",
      label: "Replied (17%)",
      icon: "bi-reply",
      iconStyle: "bg-[#f2edff] text-[#7f56d9]",
    },
  ];

  const languagePerformance = [
    { language: "Telugu", percentage: 28, color: "bg-[#25d366]" },
    { language: "Hindi", percentage: 22, color: "bg-[#2970ff]" },
    { language: "English", percentage: 17, color: "bg-[#7f56d9]" },
    { language: "Marathi", percentage: 15, color: "bg-[#f79009]" },
  ];

  const timePerformance = [
    { time: "9 AM", percentage: 12, color: "bg-[#2970ff]" },
    { time: "12 PM", percentage: 18, color: "bg-[#2970ff]" },
    { time: "3 PM", percentage: 15, color: "bg-[#2970ff]" },
    { time: "6 PM", percentage: 34, color: "bg-[#25d366]" },
    { time: "8 PM", percentage: 28, color: "bg-[#25d366]" },
  ];

  const campaigns = [
    {
      name: "Diwali Offer — Telugu",
      sent: "2,400",
      read: "1,680",
      replied: "408",
      rate: "24%",
      badge: "bg-[#eaf9ef] text-[#12b76a]",
    },
    {
      name: "Weekend Offer — Telugu",
      sent: "860",
      read: "602",
      replied: "146",
      rate: "22%",
      badge: "bg-[#eaf9ef] text-[#12b76a]",
    },
    {
      name: "Welcome — English",
      sent: "1,200",
      read: "720",
      replied: "144",
      rate: "17%",
      badge: "bg-[#eaf2ff] text-[#2970ff]",
    },
    {
      name: "Follow-up — Telugu",
      sent: "320",
      read: "210",
      replied: "42",
      rate: "19%",
      badge: "bg-[#fff4e5] text-[#f79009]",
    },
  ];

  const refreshInsights = () => {
    setInsights({
      title: "AI Analytics Insights",
      message:
        "AI refreshed: Telugu campaigns get 28% more replies. Best send time is 6:00 PM. Your top-performing template is Diwali Offer — Telugu.",
    });
  };

  const exportReport = () => {
    const rows = [
      ["Metric", "Value"],
      ["Messages Sent", "8240"],
      ["Delivered", "7910"],
      ["Read", "5770"],
      ["Replied", "1400"],
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "analytics-report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return {
    insights,
    stats,
    languagePerformance,
    timePerformance,
    campaigns,
    refreshInsights,
    exportReport,
  };
}

export default useAnalytics;
