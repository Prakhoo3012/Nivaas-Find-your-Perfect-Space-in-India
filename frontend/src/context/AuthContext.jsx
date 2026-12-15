import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../api/axiosInstance";

const AuthContext = createContext(null);

const TOKEN_KEY = "accessToken";
const USER_KEY = "nivaas_user";

const hasSession = () =>
  Boolean(localStorage.getItem(USER_KEY) && localStorage.getItem(TOKEN_KEY));

const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(hasSession);

  useEffect(() => {
    if (!hasSession()) return;

    api
      .get("/users/current-user")
      .then((res) => {
        const userData = res.data?.data || res.data?.user || res.data;
        setUser(userData);
      })
      .catch(() => {
        // Token invalid/expired — clear everything
        clearSession();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  // ProtectedRoute sends the user to /auth once user is null
  useEffect(() => {
    const onExpired = () => {
      clearSession();
      setUser(null);
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  // Accepts login(formObj) or login(email, password)
  const login = useCallback(async (emailOrForm, password) => {
    const payload =
      typeof emailOrForm === "object"
        ? emailOrForm
        : { email: emailOrForm, password };

    const res = await api.post("/users/login", payload);
    const data = res.data;
    const token = data.accessToken || data.token || data.data?.accessToken;
    const userData = data.data?.user || data.user || data.data || data;

    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
    return userData;
  }, []);

  const logout = useCallback(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    clearSession();
    setUser(null);
    // Also revoke the refresh token; signing out locally must not wait for this
    api
      .post("/users/logout", null, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .catch(() => {});
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const updated = { ...prev, ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isOwner = user?.role === "owner";
  const isTenant = user?.role === "tenant";
  const initials = user
    ? (user.fullName || user.username || "?")
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateUser,
        isOwner,
        isTenant,
        initials,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
