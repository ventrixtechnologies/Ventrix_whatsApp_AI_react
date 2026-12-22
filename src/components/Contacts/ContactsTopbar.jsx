import { useState } from "react";
import { Link } from "react-router-dom";

function ContactsTopbar({ onMenuClick }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = () => {
    // Add your authentication logout logic here.
    window.location.href = "login.html";
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex min-h-[76px] items-center justify-between border-b border-[#e4e7ec] bg-white/90 px-4 py-[15px] backdrop-blur-[14px] sm:px-8 lg:left-[265px]">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="grid h-[37px] w-[37px] place-items-center rounded-lg bg-[#f5f7fa] text-[17px] text-[#172b4d] transition hover:bg-[#e4e7ec] lg:hidden"
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list" />
        </button>

        <div>
          <h2 className="text-base font-bold text-[#172b4d] sm:text-xl">
            Contacts
          </h2>

          <p className="mt-1 text-[10px] text-[#667085] sm:text-[11px]">
            Manage contacts with AI-powered insights
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 sm:gap-[13px]">
        <Link
          to={"/dashboard"}
          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#e4e7ec] bg-white px-3 text-[10px] font-bold text-[#172b4d] transition hover:border-[#2970ff] hover:text-[#2970ff] sm:min-h-10 sm:px-[15px] sm:text-[11px]"
        >
          <i className="bi bi-arrow-left" />
          <span className="hidden sm:inline">Back</span>
        </Link>

        {/* Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="grid h-[37px] w-[37px] place-items-center rounded-full bg-gradient-to-br from-[#2970ff] to-[#7f56d9] text-white transition hover:ring-[3px] hover:ring-[#2970ff]/30"
            title="Account"
            aria-haspopup="true"
            aria-expanded={isProfileOpen}
          >
            <i className="bi bi-person-fill text-[19px]" />
          </button>

          {/* Dropdown */}
          <div
            className={`absolute right-0 top-[calc(100%+10px)] z-[1100] w-[230px] rounded-[14px] border border-[#e4e7ec] bg-white p-2 shadow-[0_18px_40px_rgba(16,24,40,0.14)] transition-all duration-200 ${
              isProfileOpen
                ? "visible translate-y-0 opacity-100"
                : "invisible -translate-y-1.5 opacity-0"
            }`}
          >
            {/* Profile Info */}
            <div className="mb-1 flex items-center gap-2.5 border-b border-[#e4e7ec] px-2.5 pb-3 pt-2.5">
              <div className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2970ff] to-[#7f56d9] text-white">
                <i className="bi bi-person-fill text-sm" />
              </div>

              <div>
                <strong className="block text-[12.5px] text-[#172b4d]">
                  My Account
                </strong>

                <span className="text-[10.5px] text-[#667085]">
                  Growth Plan
                </span>
              </div>
            </div>

            {/* Settings */}
            <a
              href="settings.html"
              className="flex w-full items-center gap-2.5 rounded-lg p-2.5 text-left text-xs font-semibold text-[#344054] transition hover:bg-[#f5f7fa] hover:text-[#172b4d]"
            >
              <i className="bi bi-gear text-[15px] text-[#667085]" />
              Settings
            </a>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg p-2.5 text-left text-xs font-semibold text-[#f04438] transition hover:bg-[#fef3f2]"
            >
              <i className="bi bi-box-arrow-right text-[15px]" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default ContactsTopbar;
