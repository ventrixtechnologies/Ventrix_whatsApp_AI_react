import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { api } from "./api";

const AuthContext = createContext(null);

// Users taken as per the backend
async function fetchMe() {
  try {
    const data = await api("/auth/me");
    return { ...data, user: { ...data.user, name: data.user.fullName } };
  } catch {
    return null;
  }
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    localStorage.removeItem("ventrix_mock_session");
    fetchMe().then((user) => {
      setMe(user);
      setLoading(false);
    });
  }, []);

  // calls it after the OTP verification
  const login = async () => {
    const user = await fetchMe();
    setMe(user);
    return user;
  };

  const logout = async () => {
    if (!window.confirm("Are you sure you want to logout?")) return;
    try {
      await api("/auth/logout", { method: "POST" });
      window.location.replace("/login");
    } catch (err) {
      alert(err.message || "Logout failed. Please try again.");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        me,
        setMe,
        login,
        logout,
        loading,
        isAuthenticated: Boolean(me),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function RequireAuth() {
  const { me, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Checking authentication...
      </div>
    );
  }

  if (!me) {
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  return <Outlet />;
}
