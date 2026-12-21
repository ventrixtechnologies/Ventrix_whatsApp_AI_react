import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";

const MENU = [
  ["/dashboard", "bi-grid-1x2-fill", "Dashboard"],
  ["/inbox", "bi-chat-left-text", "Inbox"],
  ["/contacts", "bi-people", "Contacts"],
  ["/bulk-messages", "bi-send", "Bulk Messages"],
  ["/scheduler", "bi-calendar3", "Scheduler"],
  ["/campaigns", "bi-megaphone", "Campaigns"],
  ["/templates", "bi-file-earmark-text", "Templates"],
  ["/ai-assistant", "bi-stars", "AI Assistant"],
  ["/analytics", "bi-bar-chart", "Analytics"],
];

function getAccount() {
  try {
    return JSON.parse(localStorage.getItem("selectedAccount"));
  } catch {
    return null;
  }
}

export default function Layout({ pageClass, title, subtitle, actions, children }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const account = getAccount();
  const name = account?.name || "My Account";
  const initials = account?.name
    ? account.name.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "";
  const avatar = initials || <i className="bi bi-person-fill" />;

  useEffect(() => {
    const close = () => setMenuOpen(false);
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function logout() {
    if (!window.confirm("Are you sure you want to logout?")) return;
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (err) {
      console.error(err);
    }
    localStorage.removeItem("selectedAccount");
    navigate("/");
  }

  return (
    <div className={pageClass}>
      <div className="app">
        <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
          <Link className="brand" to="/dashboard">
            <div
  style={{
  width: "calc(100% + 30px)",
  marginLeft: "-15px",
  marginRight: "-15px",
  marginBottom: "12px",
  boxSizing: "border-box",
  height: "84px",
  background: "#ffffff",
  borderRadius: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
}}
>
  <img
    src="/logo.jpeg"
    alt="Ventrix AI"
    style={{
      height: "150px",
      width: "auto",
      maxWidth: "none",
      objectFit: "contain",
      display: "block",
    }}
  />
</div>
          </Link>
          <div className="menu-label">Main Menu</div>
          <ul className="nav-list">
            {MENU.map(([to, icon, label]) => (
              <li key={to}>
                <NavLink className="nav-link" to={to}>
                  <i className={`bi ${icon}`} /> {label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="menu-label">Account</div>
          <ul className="nav-list">
            <li>
              <NavLink className="nav-link" to="/settings">
                <i className="bi bi-gear" /> Settings
              </NavLink>
            </li>
            <li>
              <a className="nav-link" href="#" onClick={(e) => { e.preventDefault(); logout(); }}>
                <i className="bi bi-box-arrow-right" /> Logout
              </a>
            </li>
          </ul>
          <div className="upgrade-card">
            <h3>Growth Plan</h3>
            <p>8,240 of 10,000 monthly messages used.</p>
            <button className="upgrade-button" onClick={() => navigate("/plans")}>Upgrade Plan</button>
          </div>
        </aside>

        <div className={`overlay ${sidebarOpen ? "show" : ""}`} onClick={() => setSidebarOpen(false)} />

        <main className="main">
          <header className="topbar" style={{ zIndex: menuOpen ? 100 : undefined }}>
            <div className="topbar-left">
              <button className="mobile-menu" aria-label="Menu" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <i className="bi bi-list" />
              </button>
              <div className="topbar-title">
                <h2>{title}</h2>
                <p>{subtitle}</p>
              </div>
            </div>
            <div className="topbar-right">
              {actions}
              <div className="profile-wrap" onClick={(e) => e.stopPropagation()}>
                <button className="avatar" title={name} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
                  {avatar}
                </button>
                <div className={`profile-menu ${menuOpen ? "show" : ""}`} role="menu">
                  <div className="profile-head">
                    <div className="mini">{avatar}</div>
                    <div><strong>{name}</strong><span>Growth Plan</span></div>
                  </div>
                  <button className="menu-item" onClick={() => navigate("/settings")}>
                    <i className="bi bi-gear" /> Settings
                  </button>
                  <button className="menu-item logout" onClick={logout}>
                    <i className="bi bi-box-arrow-right" /> Logout
                  </button>
                </div>
              </div>
            </div>
          </header>
          <section className="content">{children}</section>
        </main>
      </div>
    </div>
  );
}