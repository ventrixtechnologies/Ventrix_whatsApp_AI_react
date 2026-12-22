import { useState } from "react";

import AnalyticsSidebar from "../../components/Analytics/AnalyticsSidebar";
import AnalyticsTopbar from "../../components/Analytics/AnalyticsTopbar";
import AnalyticsContent from "../../components/Analytics/AnalyticsContent";

function AnalyticsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex min-h-screen bg-[#f5f7fa] text-[#344054]">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-[999] bg-[#101828]/60 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <AnalyticsSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      {/* Main Content */}
      <main className="ml-0 min-h-screen min-w-0 w-full pt-[76px] lg:ml-[265px] lg:w-[calc(100%-265px)]">
        <AnalyticsTopbar
          onMenuClick={() => setIsSidebarOpen((prev) => !prev)}
        />

        <AnalyticsContent />
      </main>
    </div>
  );
}

export default AnalyticsPage;
