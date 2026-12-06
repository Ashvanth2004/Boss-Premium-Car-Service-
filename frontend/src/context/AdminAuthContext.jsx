import { createContext, useContext, useEffect, useState } from 'react';
import { adminApi } from '../api/adminApi';
import {
  ACCESS_TOKEN_KEY,
  ADMIN_USER_KEY,
  REFRESH_TOKEN_KEY,
  clearAdminSession,
} from '../api/axiosClient';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem(ADMIN_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    adminApi
      .getProfile()
      .then((profile) => {
        setAdmin(profile);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(profile));
      })
      .catch(() => {
        clearAdminSession();
        setAdmin(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const data = await adminApi.login(credentials);
    localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.admin));
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    try {
      await adminApi.logout(refreshToken);
    } catch {
      // ignore network error during logout cleanup
    } finally {
      clearAdminSession();
      setAdmin(null);
    }
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, isAuthenticated: !!admin, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
