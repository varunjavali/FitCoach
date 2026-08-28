import { createContext, useContext, useState, useEffect } from "react";
import { getProfile } from "../services/gymAdminService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      if (!savedUser) return null;
      const parsed = JSON.parse(savedUser);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      // Corrupt or incompatible stored user — clear it and treat as logged out
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return null;
    }
  });

  // Self-heal stale sessions: if a token exists on load, refresh the
  // user + permissions from the server so a pre-fix/localStorage user
  // object (or outdated permissions) can't strand the app in a broken state.
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    let active = true;
    getProfile()
      .then((res) => {
        if (!active || !res?.success) return;
        // Backend returns { success: true, data: { ...user, permissions } }
        // The user object is directly in data, not nested
        const fresh = res.data || {};
        setUser((prev) => {
          const merged = { ...(prev || {}), ...fresh };
          localStorage.setItem("user", JSON.stringify(merged));
          return merged;
        });
      })
      .catch(() => {
        // Token invalid/expired — clear so the app routes to login.
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const hasPermission = (code) => {
    if (!user) return false;
    const roleName = typeof user.role === "object" ? user.role?.name : user.role;
    // Admins always have full access
    if (roleName === "Gym Admin" || roleName === "Super Admin") return true;
    if (!code) return true;
    // Normalize: permissions may be plain strings OR legacy objects { code: "PERM_CODE" }
    const rawPerms = Array.isArray(user.permissions)
      ? user.permissions
      : Array.isArray(user.role?.permissions)
      ? user.role.permissions
      : [];
    const permCodes = rawPerms.map((p) =>
      typeof p === "object" && p !== null ? p.code || "" : p
    );
    return permCodes.includes(code);
  };

  const hasAnyPermission = (codes = []) => {
    if (!codes || codes.length === 0) return true;
    return codes.some((c) => hasPermission(c));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, hasPermission, hasAnyPermission }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => useContext(AuthContext);
