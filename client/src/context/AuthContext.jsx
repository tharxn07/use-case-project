import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api';

const AuthContext = createContext(null);

const DEFAULT_ADMIN = {
  _id: 'user-001',
  name: 'Sarah Jenkins',
  email: 'admin@enterprise.internal',
  role: 'admin',
  department: 'Security & Governance',
  title: 'Chief Information Security Officer & Admin',
  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ekh_user');
      return saved ? JSON.parse(saved) : DEFAULT_ADMIN;
    } catch {
      return DEFAULT_ADMIN;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('ekh_token') || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await authApi.getMe();
          setUser(res.data);
          localStorage.setItem('ekh_user', JSON.stringify(res.data));
        } catch (err) {
          console.warn('Session check fallback:', err.message);
        }
      } else {
        // Automatically log in as demo admin on first visit
        try {
          const res = await authApi.demoSwitch('admin');
          const { token: newToken, ...userData } = res.data;
          localStorage.setItem('ekh_token', newToken);
          localStorage.setItem('ekh_user', JSON.stringify(userData));
          setToken(newToken);
          setUser(userData);
        } catch (err) {
          console.warn('Auto demo login failed:', err.message);
        }
      }
    };
    initAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token: newToken, ...userData } = res.data;
    localStorage.setItem('ekh_token', newToken);
    localStorage.setItem('ekh_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (userData) => {
    const res = await authApi.register(userData);
    const { token: newToken, ...userProfile } = res.data;
    localStorage.setItem('ekh_token', newToken);
    localStorage.setItem('ekh_user', JSON.stringify(userProfile));
    setToken(newToken);
    setUser(userProfile);
    return userProfile;
  };

  const quickSwitch = async (targetRole) => {
    try {
      const res = await authApi.demoSwitch(targetRole);
      const { token: newToken, ...userData } = res.data;
      localStorage.setItem('ekh_token', newToken);
      localStorage.setItem('ekh_user', JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);
      return userData;
    } catch (err) {
      console.error('Failed to switch role:', err);
    }
  };

  const logout = () => {
    localStorage.removeItem('ekh_token');
    localStorage.removeItem('ekh_user');
    setToken('');
    setUser(null);
  };

  const value = {
    user,
    token,
    role: user?.role || 'viewer',
    isAdmin: user?.role === 'admin',
    isEditor: user?.role === 'admin' || user?.role === 'editor',
    isViewer: user?.role === 'viewer',
    loading,
    login,
    register,
    logout,
    quickSwitch
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
