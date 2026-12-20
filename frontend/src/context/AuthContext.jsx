import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('pitchside_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await getMeRequest();
      setUser(response.data.user);
    } catch {
      localStorage.removeItem('pitchside_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const response = await loginRequest(credentials);
    localStorage.setItem('pitchside_token', response.data.token);
    setUser(response.data.user);
    return response;
  };

  const register = async (payload) => {
    const response = await registerRequest(payload);
    localStorage.setItem('pitchside_token', response.data.token);
    setUser(response.data.user);
    return response;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch {
      // Clear local session regardless of network hiccup
    }
    localStorage.removeItem('pitchside_token');
    setUser(null);
  };

  const hasRole = (...roles) => {
    if (!user?.roles) return false;
    return user.roles.some((r) => roles.includes(r));
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthenticated: !!user, login, register, logout, refreshUser: loadUser, hasRole }}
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
