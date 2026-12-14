import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem('hireshield_user');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    const token = localStorage.getItem('hireshield_token');
    if (!token) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const { data } = await api.get('/notifications?limit=1');
      setUnreadNotifications(data.unreadCount || 0);
    } catch {
      // Ignore background count errors
    }
  }, []);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem('hireshield_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/profile');
      setUser(data.user);
      localStorage.setItem('hireshield_user', JSON.stringify(data.user));
      await refreshUnreadCount();
    } catch {
      localStorage.removeItem('hireshield_token');
      localStorage.removeItem('hireshield_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('hireshield_token', data.token);
    localStorage.setItem('hireshield_user', JSON.stringify(data.user));
    setUser(data.user);
    await refreshUnreadCount();
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('hireshield_token', data.token);
    localStorage.setItem('hireshield_user', JSON.stringify(data.user));
    setUser(data.user);
    await refreshUnreadCount();
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('hireshield_token');
    localStorage.removeItem('hireshield_user');
    setUser(null);
    setUnreadNotifications(0);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('hireshield_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        unreadNotifications,
        refreshUnreadCount,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
