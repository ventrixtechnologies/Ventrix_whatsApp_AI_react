import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth';

const MENU = [
  ['Dashboard', '/dashboard', 'bi-grid-1x2-fill'],
  ['Inbox', '/inbox', 'bi-chat-left-text'],
  ['Contacts', '/contacts', 'bi-people'],
  ['Bulk Messages', '/bulk-messages', 'bi-send'],
  ['Scheduler', '/scheduler', 'bi-calendar3'],
  ['Campaigns', '/campaigns', 'bi-megaphone'],
  ['Templates', '/templates', 'bi-file-earmark-text'],
  ['AI Assistant', '/ai-assistant', 'bi-stars'],
  ['Analytics', '/analytics', 'bi-bar-chart'],
];

const base = 'flex w-full items-center gap-3 rounded-xl px-3 py-3 text-xs transition-all hover:bg-white/10 hover:text-white';
const linkClass = ({ isActive }) =>
  `${base} ${isActive ? 'bg-gradient-to-r from-[#075e54] to-[#128c7e] font-bold text-white' : 'text-[#98a2b3]'}`;
const label = 'px-3 pb-2 pt-4 text-[9px] font-extrabold uppercase tracking-widest text-[#667085]';

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();

  return (
    <>
      {isOpen && (
        <button aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-[55] bg-slate-950/60 lg:hidden" />
      )}
      <aside className={`fixed inset-y-0 left-0 z-[60] flex w-[265px] flex-col overflow-y-auto bg-gradient-to-b from-[#101828] to-[#172b4d] px-4 py-6 transition-transform lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <NavLink to="/dashboard" onClick={onClose} className="mb-4 flex h-[84px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-white">
          <img src="/logo.jpeg" alt="Ventrix AI" className="h-[150px] w-[150px] max-w-none object-contain" />
        </NavLink>

        <p className={label}>Main Menu</p>
        <nav className="space-y-1">
          {MENU.map(([name, path, icon]) => (
            <NavLink key={path} to={path} onClick={onClose} className={linkClass}>
              <i className={`bi ${icon} text-base`} /> {name}
            </NavLink>
          ))}
        </nav>

        <p className={label}>Account</p>
        <NavLink to="/settings" onClick={onClose} className={linkClass}>
          <i className="bi bi-gear text-base" /> Settings
        </NavLink>
        <button onClick={logout} className={`${base} text-[#98a2b3]`}>
          <i className="bi bi-box-arrow-right text-base" /> Logout
        </button>
      </aside>
    </>
  );
}