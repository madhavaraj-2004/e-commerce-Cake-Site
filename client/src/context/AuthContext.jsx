import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('bakernest_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('bakernest_token') || '');
  const [authLoading, setAuthLoading] = useState(false);

  // Hydrate session on mount if token exists
  useEffect(() => {
    if (!token) return;
    let active = true;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.success && data.user) {
          setUser(data.user);
          localStorage.setItem('bakernest_user', JSON.stringify(data.user));
        } else {
          logout();
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const persistSession = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('bakernest_token', newToken);
    localStorage.setItem('bakernest_user', JSON.stringify(newUser));
  };

  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Login failed' };
      }
      persistSession(data.token, data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, message: 'Network error during sign in.' };
    } finally {
      setAuthLoading(false);
    }
  };

  const signup = async ({ name, email, password, phone }) => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Signup failed' };
      }
      persistSession(data.token, data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, message: 'Network error during signup.' };
    } finally {
      setAuthLoading(false);
    }
  };

  const googleLogin = async (payload) => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Google authentication failed' };
      }
      persistSession(data.token, data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, message: 'Network error during Google sign in.' };
    } finally {
      setAuthLoading(false);
    }
  };

  const updateProfile = async (updates) => {
    if (!token) return { success: false, message: 'Not signed in' };
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        localStorage.setItem('bakernest_user', JSON.stringify(data.user));
      }
      return data;
    } catch {
      return { success: false, message: 'Profile update failed' };
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('bakernest_token');
    localStorage.removeItem('bakernest_user');
  };

  const authFetch = (url, options = {}) => {
    const headers = { ...(options.headers || {}) };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return fetch(url, { ...options, headers });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'Admin',
        authLoading,
        login,
        signup,
        googleLogin,
        updateProfile,
        logout,
        authFetch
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
