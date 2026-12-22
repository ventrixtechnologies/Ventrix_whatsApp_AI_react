
import { useState } from 'react';
import { useAuth } from '../auth';
import { Link, useLocation } from 'react-router-dom';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/inbox': 'Inbox',
  '/templates': 'Templates',
  '/contacts': 'Contacts',
  '/campaigns': 'Campaigns',
  '/bulk-messages': 'Bulk Messages',
  '/scheduler': 'Scheduler',
  '/support': 'Support',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const { me } = useAuth();

  const [profileOpen, setProfileOpen] = useState(false);

  const title = pageTitles[location.pathname] || 'Ventrix AI';

  const userName =
    me?.user?.fullName ||
    me?.user?.name ||
    me?.name ||
    'Ventrix User';

  const userEmail =
    me?.user?.email ||
    me?.email ||
    '';

  return (
    <header className="sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-8">

      {/* Page heading */}
      <div className="flex min-w-0 items-center gap-3">

        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-xl text-slate-800 lg:hidden"
        >
          ☰
        </button>

        <div>
          <h1 className="text-xl font-bold text-[#172b4d]">
            {title}
          </h1>

          <p className="mt-1 hidden text-xs text-slate-500 sm:block">
            Manage your Ventrix AI workspace
          </p>
        </div>
      </div>

      {/* User profile */}
      <div className="relative">

        <button
          onClick={() => setProfileOpen((open) => !open)}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 hover:bg-slate-50"
        >
          <div className="grid h-9 w-9 place-items-center rounded-full bg-emerald-100 font-bold text-emerald-800">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-bold text-slate-800">
              {userName}
            </p>

            <p className="text-xs text-slate-500">
              Account
            </p>
          </div>

          <span className="text-slate-400">▾</span>
        </button>

        {profileOpen && (
          <>
            <button
              aria-label="Close profile menu"
              onClick={() => setProfileOpen(false)}
              className="fixed inset-0 z-40 cursor-default"
            />

            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">

              <div className="border-b border-slate-100 px-3 py-3">
                <p className="text-sm font-bold text-slate-800">
                  {userName}
                </p>

                <p className="mt-1 break-all text-xs text-slate-500">
                  {userEmail}
                </p>
              </div>

              <Link
  to="/settings"
  onClick={() => setProfileOpen(false)}
  className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
>
  Account Settings
</Link>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
