function AnalyticsSidebar({ isOpen, onClose }) {
  const mainMenu = [
    { icon: "bi-grid-1x2-fill", label: "Dashboard", link: "/dashboard" },
    { icon: "bi-chat-left-text", label: "Inbox", link: "/inbox" },
    { icon: "bi-people", label: "Contacts", link: "/contacts" },
    { icon: "bi-send", label: "Bulk Messages", link: "/bulk-messages" },
    { icon: "bi-calendar3", label: "Scheduler", link: "/scheduler" },
    { icon: "bi-megaphone", label: "Campaigns", link: "/campaigns" },
    { icon: "bi-file-earmark-text", label: "Templates", link: "/templates" },
    { icon: "bi-stars", label: "AI Assistant", link: "/ai-assistant" },
    {
      icon: "bi-bar-chart",
      label: "Analytics",
      link: "/analytics",
      active: true,
    },
  ];

  const renderMenu = (items) =>
    items.map((item) => (
      <li key={item.label}>
        <a
          href={item.link}
          onClick={onClose}
          aria-current={item.active ? "page" : undefined}
          className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-xs transition-all duration-200 hover:translate-x-1 hover:bg-white/10 hover:text-white ${
            item.active
              ? "bg-gradient-to-r from-[#075e54] to-[#128c7e] font-bold text-white"
              : "text-[#98a2b3]"
          }`}
        >
          <i
            className={`bi ${item.icon} w-[19px] text-center text-base ${
              item.active
                ? "text-white"
                : "text-[#98a2b3] group-hover:text-[#25d366]"
            }`}
          />
          {item.label}
        </a>
      </li>
    ));

  return (
    <aside
      className={`fixed left-0 top-0 z-[1000] flex h-screen w-[265px] flex-col overflow-y-auto bg-gradient-to-b from-[#101828] to-[#172b4d] px-4 py-[23px] text-[#98a2b3] shadow-xl transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Logo */}
      <a href="/dashboard" className="mb-[26px] -mx-1.5 block">
        <div className="flex h-[84px] items-center justify-center overflow-hidden rounded-[14px] bg-white">
          <img
            src="/logo.jpeg"
            alt="Ventrix AI"
            className="block h-[150px] w-[150px] max-w-none object-contain"
          />
        </div>
      </a>

      {/* Main Menu */}
      <div className="px-[11px] pb-[9px] pt-[14px] text-[9px] font-extrabold uppercase tracking-widest text-[#667085]">
        Main Menu
      </div>

      <ul className="flex list-none flex-col gap-1">{renderMenu(mainMenu)}</ul>

      {/* Account */}
      <div className="px-[11px] pb-[9px] pt-[22px] text-[9px] font-extrabold uppercase tracking-widest text-[#667085]">
        Account
      </div>

      <ul className="flex list-none flex-col gap-1">
        <li>
          <a
            href="/settings"
            onClick={onClose}
            className="group flex items-center gap-3 rounded-xl px-3 py-3 text-xs text-[#98a2b3] transition-all hover:translate-x-1 hover:bg-white/10 hover:text-white"
          >
            <i className="bi bi-gear w-[19px] text-center text-base group-hover:text-[#25d366]" />
            Settings
          </a>
        </li>

        <li>
          <a
            href="/logout"
            onClick={onClose}
            className="group flex items-center gap-3 rounded-xl px-3 py-3 text-xs text-[#98a2b3] transition-all hover:translate-x-1 hover:bg-white/10 hover:text-white"
          >
            <i className="bi bi-box-arrow-right w-[19px] text-center text-base group-hover:text-[#f04438]" />
            Logout
          </a>
        </li>
      </ul>

      {/* Upgrade Card */}
      <div className="mt-8 rounded-[13px] border border-[#25d366]/20 bg-[#25d366]/10 p-4">
        <h3 className="mb-1.5 text-xs font-bold text-white">Growth Plan</h3>

        <p className="mb-[13px] text-[10px] leading-relaxed text-[#98a2b3]">
          8,240 of 10,000 monthly messages used.
        </p>

        <button
          type="button"
          className="w-full rounded-lg bg-[#128c7e] p-[9px] text-[10px] font-bold text-white transition hover:bg-[#25d366]"
        >
          Upgrade Plan
        </button>
      </div>
    </aside>
  );
}

export default AnalyticsSidebar;
