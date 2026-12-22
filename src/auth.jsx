
import {
  createContext,
  useContext,
  useState,
} from 'react';

import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';

const AuthContext = createContext(null);

const STORAGE_KEY = 'ventrix_mock_session';

// Read previously saved session
function getSavedSession() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [me, setMeState] = useState(getSavedSession);

  // Save or clear session
  const setMe = (userData) => {
    setMeState(userData);

    if (userData) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(userData)
      );
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  // Temporary login
  const login = (phone) => {
    const mockUser = {
      user: {
        fullName: 'Ventrix User',
        name: 'Ventrix User',
        phone,
        email: '',
      },

      account: {
        phoneVerified: true,
        nextStep: null,
      },

      isMockAccount: true,
    };

    setMe(mockUser);
    return mockUser;
  };

  // Logout
  const logout = () => {
    if (!window.confirm('Are you sure you want to logout?')) {
      return;
    }

    setMe(null);
    window.location.replace('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        me,
        setMe,
        login,
        loading: false,
        logout,
        isAuthenticated: Boolean(me),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Protect dashboard and inbox
export function RequireAuth() {
  const { me, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-700 border-t-transparent" />

          <p className="mt-4 text-sm text-slate-500">
            Checking authentication...
          </p>
        </div>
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
