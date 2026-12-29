import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function useAccountMenu() {
  const navigate = useNavigate();

  const [account, setAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("selectedAccount")) || {};
    } catch {
      return {};
    }
  });

  const [menuOpen, setMenuOpen] = useState(false);

  const initials = account.name
    ? account.name
        .split(" ")
        .filter(Boolean)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  useEffect(() => {
    const handleClickOutside = () => setMenuOpen(false);

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleMenu = (event) => {
    event.stopPropagation();
    setMenuOpen((prev) => !prev);
  };

  const logoutNow = async () => {
    if (!window.confirm("Are you sure you want to logout?")) return;

    try {
      if (window.api) {
        await window.api("/auth/logout", { method: "POST" });
      }
    } catch (error) {
      console.error("Logout request failed:", error);
    }

    localStorage.removeItem("selectedAccount");
    setAccount({});
    setMenuOpen(false);
    navigate("/login");
  };

  return {
    account,
    initials,
    menuOpen,
    toggleMenu,
    setMenuOpen,
    logoutNow,
  };
}
