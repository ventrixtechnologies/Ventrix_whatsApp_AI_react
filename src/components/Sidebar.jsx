import { NavLink } from "react-router-dom";
import { useAuth } from "../auth";

const MAIN_MENU = [
  { label: "Dashboard", path: "/dashboard", icon: "▦" },
  { label: "Inbox", path: "/inbox", icon: "▤" },
  { label: "Templates", path: "/templates", icon: "▧" },
  { label: "Contacts", path: "/contacts", icon: "♙" },
  { label: "Campaigns", path: "/campaigns", icon: "◉" },
  { label: "Bulk Messages", path: "/bulk-messages", icon: "➤" },
  { label: "Scheduler", path: "/scheduler", icon: "▣" },
  { label: "Support", path: "/support", icon: "?" },
  { label: "Analytics", path: "/analytics", icon: "▥" },
];

const sectionLabel =
  "mb-4 px-3 text-xs font-extrabold uppercase tracking-[0.22em] text-slate-500";

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();

  return (
    <>
      {/* Dark overlay behind the sidebar on phones */}
      {isOpen && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-[55] bg-slate-950/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-[60] flex w-[265px] flex-col overflow-y-auto
          bg-gradient-to-b from-[#050b1c] to-[#172b4d] text-white
          transition-transform duration-300 lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Logo */}
        <div className="mb-8 flex h-[150px] w-full shrink-0 items-center justify-center border-b border-white/10 px-5">
          <NavLink
            to="/dashboard"
            onClick={onClose}
            className="block h-[120px] w-full overflow-hidden rounded-2xl bg-white"
          >
            <img
              src="/logo.jpeg"
              alt="Ventrix AI Logo"
              className="h-full w-full object-cover object-center"
            />
          </NavLink>
        </div>

        {/* Main menu */}
        <div className="px-4">
          <p className={`${sectionLabel} mb-5`}>Main Menu</p>
          <nav className="space-y-2">
            {MAIN_MENU.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex h-[54px] items-center gap-4 rounded-xl px-4 text-[15px] transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-800 to-teal-600 font-bold text-white shadow-lg"
                      : "font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <span className="w-5 shrink-0 text-center text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Account (pinned to the bottom) */}
        <div className="mt-auto px-4 pt-7 pb-5">
          <div className="mb-5 border-t border-white/10" />
          <p className={sectionLabel}>Account</p>

          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex h-[50px] items-center gap-4 rounded-xl px-4 text-sm transition ${
                isActive
                  ? "bg-white/10 font-bold text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <span className="w-5 shrink-0 text-center text-lg">⚙</span>
            Settings
          </NavLink>

          <button
            onClick={logout}
            className="mt-1 flex h-[50px] w-full items-center gap-4 rounded-xl px-4 text-left text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <span className="w-5 shrink-0 text-center text-lg">↪</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}