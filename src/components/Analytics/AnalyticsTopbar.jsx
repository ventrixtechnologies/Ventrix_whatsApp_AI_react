import { useEffect, useRef, useState } from "react";

function AnalyticsTopbar({ onMenuClick }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [account, setAccount] = useState(() => {
    try {
      const savedAccount = localStorage.getItem("selectedAccount");
      return savedAccount ? JSON.parse(savedAccount) : null;
    } catch (error) {
      console.error("Unable to load account:", error);
      return null;
    }
  });

  const profileRef = useRef(null);

  const initials =
    (account?.name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "VT";

  // Close dropdown on outside click and Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = () => {
    const confirmed = window.confirm("Are you sure you want to logout?");

    if (!confirmed) return;

    localStorage.removeItem("selectedAccount");
    setAccount(null);
    window.location.href = "/index.html";
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex min-h-[76px] items-center justify-between border-b border-[#e4e7ec] bg-white/90 px-4 py-[15px] backdrop-blur-[14px] sm:px-8 lg:left-[265px]">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="grid h-[37px] w-[37px] place-items-center rounded-lg bg-[#f5f7fa] text-[17px] text-[#172b4d] transition hover:bg-[#e4e7ec] lg:hidden"
        >
          <i className="bi bi-list" />
        </button>

        <div>
          <h2 className="text-base font-bold text-[#172b4d] sm:text-xl">
            Analytics
          </h2>

          <p className="mt-1 hidden text-[11px] text-[#667085] sm:block">
            AI-powered insights into your WhatsApp performance
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 sm:gap-[13px]">
        <a
          href="/dashboard"
          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#e4e7ec] bg-white px-3 text-[10px] font-bold text-[#172b4d] transition hover:border-[#2970ff] hover:text-[#2970ff] sm:min-h-10 sm:px-[15px] sm:text-[11px]"
        >
          <i className="bi bi-arrow-left" />
          <span className="hidden sm:inline">Back</span>
        </a>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            title={account?.name || "Account"}
            aria-haspopup="true"
            aria-expanded={isProfileOpen}
            className="grid h-[37px] w-[37px] place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#2970ff] to-[#7f56d9] text-sm font-bold text-white transition hover:ring-[3px] hover:ring-[#2970ff]/30"
          >
            {account?.photo ? (
              <img
                src={account.photo}
                alt={account.name || "Profile"}
                className="h-full w-full object-cover"
                onError={() => {
                  setAccount((prev) => ({
                    ...prev,
                    photo: null,
                  }));
                }}
              />
            ) : (
              initials
            )}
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
              <div className="grid h-[34px] w-[34px] shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#2970ff] to-[#7f56d9] text-xs font-bold text-white">
                {account?.photo ? (
                  <img
                    src={account.photo}
                    alt={account.name || "Profile"}
                    className="h-full w-full object-cover"
                    onError={() =>
                      setAccount((prev) => ({
                        ...prev,
                        photo: null,
                      }))
                    }
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="min-w-0">
                <strong className="block truncate text-[12.5px] text-[#172b4d]">
                  {account?.name || "My Account"}
                </strong>

                <span className="text-[10.5px] text-[#667085]">
                  Growth Plan
                </span>
              </div>
            </div>

            {/* Settings */}
            <a
              href="/settings"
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

export default AnalyticsTopbar;
