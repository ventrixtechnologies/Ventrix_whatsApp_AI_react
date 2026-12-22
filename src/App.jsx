
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { AuthProvider, RequireAuth } from './auth';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inbox from './pages/Inbox';
import AppLayout from './layouts/AppLayout';

function ComingSoon({ title }) {
  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-emerald-100 text-3xl text-emerald-800">
          ✦
        </div>

        <h2 className="text-2xl font-bold text-slate-800">
          {title}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          This feature is currently under development.
          It will be available soon.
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
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          {/* Protected application routes */}
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>

              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/inbox" element={<Inbox />} />

              <Route
                path="/templates"
                element={<ComingSoon title="Templates" />}
              />

              <Route
                path="/contacts"
                element={<ComingSoon title="Contacts" />}
              />

              <Route
                path="/campaigns"
                element={<ComingSoon title="Campaigns" />}
              />

              <Route
                path="/bulk-messages"
                element={<ComingSoon title="Bulk Messages" />}
              />

              <Route
                path="/scheduler"
                element={<ComingSoon title="Scheduler" />}
              />

              <Route
                path="/support"
                element={<ComingSoon title="Support" />}
              />

              <Route
                path="/analytics"
                element={<ComingSoon title="Analytics" />}
              />

              <Route
                path="/settings"
                element={<ComingSoon title="Settings" />}
              />

            </Route>

            {/* Other account flows, outside the application layout */}
            <Route
              path="/payment"
              element={<ComingSoon title="Payment" />}
            />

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
          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
