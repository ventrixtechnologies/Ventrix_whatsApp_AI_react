import { NavLink } from "react-router-dom";
import { useAuth } from "../auth";

const MENU = [
  ["Dashboard", "/dashboard", "bi-grid-1x2-fill"],
  ["Inbox", "/inbox", "bi-chat-left-text"],
  ["Contacts", "/contacts", "bi-people"],
  ["Bulk messages", "/bulk-messages", "bi-send"],
  ["Scheduler", "/scheduler", "bi-calendar3"],
  ["Campaigns", "/campaigns", "bi-megaphone"],
  ["Templates", "/templates", "bi-file-earmark-text"],
  ["AI assistant", "/ai-assistant", "bi-stars"],
  ["Analytics", "/analytics", "bi-bar-chart"],
  ["Support", "/support", "bi-headset"],
];

const base =
  "flex w-full shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors";
const idle = "text-[#E2F5EB] hover:bg-white/10 hover:text-white";
const linkClass = ({ isActive }) =>
  `${base} ${isActive ? "bg-[#C9F5D6] font-bold text-[#07543A]" : idle}`;

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();

  return (
    <>
      {isOpen && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-[55] bg-slate-950/60 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-[60] flex w-[265px] flex-col overflow-y-auto bg-[#07543A] px-4 py-6 transition-transform lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <NavLink
          to="/dashboard"
          onClick={onClose}
          className="mb-6 flex h-[84px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-white"
        >
          <img
            src="/logo.jpeg"
            alt="Ventrix AI"
            className="h-[150px] w-[150px] max-w-none object-contain"
          />
        </NavLink>

        <nav aria-label="Main" className="flex flex-col gap-1">
          {MENU.map(([name, path, icon]) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={linkClass}
            >
              <i aria-hidden="true" className={`bi ${icon} text-base`} />
              {name}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-t border-white/15 pt-4">
          <NavLink to="/settings" onClick={onClose} className={linkClass}>
            <i aria-hidden="true" className="bi bi-gear text-base" />
            Settings
          </NavLink>
          <button onClick={logout} className={`${base} ${idle}`}>
            <i aria-hidden="true" className="bi bi-box-arrow-right text-base" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
