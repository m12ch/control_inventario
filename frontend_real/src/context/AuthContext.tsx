'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SciUser, AuthResponse } from '@/types/sci';

interface AuthContextProps {
  user: SciUser | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: SciUser) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SciUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('sci_token');
    const storedUser = localStorage.getItem('sci_user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (tokenValue: string, userData: SciUser) => {
    localStorage.setItem('sci_token', tokenValue);
    localStorage.setItem('sci_user', JSON.stringify(userData));
    setToken(tokenValue);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('sci_token');
    localStorage.removeItem('sci_user');
    setToken(null);
    setUser(null);
    window.location.href = '/auth/login';
  };

  const isAuthenticated = () => !!token && !!user;
  const hasRole = (role: string) => user?.rol === role;
  const hasAnyRole = (roles: string[]) => roles.includes(user?.rol || '');

  const value: AuthContextProps = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated,
    hasRole,
    hasAnyRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
