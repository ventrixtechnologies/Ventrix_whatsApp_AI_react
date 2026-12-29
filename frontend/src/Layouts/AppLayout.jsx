
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-700">

      {/* Shared sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main application */}
      <div className="min-w-0 lg:pl-[265px]">

        {/* Shared header */}
        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* Only this content changes between routes */}
        <main className="min-h-[calc(100vh-72px)]">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
