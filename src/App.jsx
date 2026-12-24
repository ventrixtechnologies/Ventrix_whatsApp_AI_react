import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, RequireAuth } from "./auth";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import DashboardPage from "./pages/DashboardPage/DashboardPage";
import InboxPage from "./pages/InboxPage/InboxPage";
import AppLayout from "./layouts/AppLayout";
import AnalyticsPage from "./pages/AnalyticsPage/AnalyticsPage";
import TemplatesPage from "./pages/TemplatesPage/TemplatesPage";
import ContactsPage from "./pages/ContactsPage/ContactsPage";
import CampaignsPage from "./pages/CampaignsPage/CampaignsPage";
import BulkMessagesPage from "./pages/BulkMessagesPage/BulkMessagesPage";
import SchedulerPage from "./pages/SchedulerPage/SchedulerPage";
import SupportPage from "./pages/SupportPage/SupportPage";
import SettingsPage from "./pages/SettingsPage/SettingsPage";
import AiAssistantPage from "./pages/AIAssistantPage/AiAssistantPage";
import HomePage from "./pages/HomePage/HomePage";

function ComingSoon({ title }) {
  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-emerald-100 text-3xl text-emerald-800">
          ✦
        </div>

        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          This feature is currently under development. It will be available
          soon.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected application routes */}
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/inbox" element={<InboxPage />} />

              <Route path="/templates" element={<TemplatesPage />} />

              <Route path="/ai-assistant" element={<AiAssistantPage />} />

              <Route path="/contacts" element={<ContactsPage />} />

              <Route path="/campaigns" element={<CampaignsPage />} />

              <Route path="/bulk-messages" element={<BulkMessagesPage />} />

              <Route path="/scheduler" element={<SchedulerPage />} />

              <Route path="/support" element={<SupportPage />} />

              <Route path="/analytics" element={<AnalyticsPage />} />

              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Other account flows, outside the application layout */}
            <Route path="/payment" element={<ComingSoon title="Payment" />} />

            <Route
              path="/verify-phone"
              element={<ComingSoon title="Verify Phone" />}
            />

            <Route
              path="/verify-email"
              element={<ComingSoon title="Verify Email" />}
            />
          </Route>

          {/* Unknown route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
