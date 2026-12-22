
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inbox from "./pages/Inbox";
import ContactsPage from "./pages/ContactsPage/ContactsPage";
import AnalyticsPage from "./pages/AnalyticsPage/AnalyticsPage";
import Contacts from "./pages/Contacts/Contacts";

import Signup from "./pages/Signup";
import Campaigns from "./pages/Campaigns";
import BulkMessages from "./pages/BulkMessages";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Existing developers' pages */}
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/contacts" element={<Contacts />} />

        {/* Your assigned pages */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/campaigns" element={<Campaigns />} />
        <Route path="/bulk-messages" element={<BulkMessages />} />

        {/* Other pages */}
        <Route path="*" element={<h2>Page coming soon</h2>} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
