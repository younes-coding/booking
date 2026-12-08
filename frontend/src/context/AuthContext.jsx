import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { secureFetch, setCsrfToken, parseJsonSafe } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('./api/auth.php', { credentials: 'include' });
      const data = await parseJsonSafe(res);
      if (data.csrfToken) setCsrfToken(data.csrfToken);
      setUser(data.loggedIn ? data.user : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const login = async (email, password) => {
    const res = await secureFetch('./api/auth.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', email, password }),
    });
    const data = await parseJsonSafe(res);
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'فشل تسجيل الدخول');
    }
    setUser(data.user);
    return data.user;
  };

  const register = async (form) => {
    const res = await secureFetch('./api/auth.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'register', ...form }),
    });
    const data = await parseJsonSafe(res);
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'فشل إنشاء الحساب');
    }
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      const res = await secureFetch('./api/auth.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
      const data = await parseJsonSafe(res);
      if (data.csrfToken) setCsrfToken(data.csrfToken);
    } catch {
      // Ignore network failure on logout
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isLoggedIn: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
