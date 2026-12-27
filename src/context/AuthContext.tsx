import React, { createContext, ReactNode, useContext, useState } from 'react';
import { AppUser } from '../types';

// Şimdilik oturum sadece uygulama içinde tutulur.
// Firebase Authentication 12. haftada eklenecek.
interface AuthContextValue {
  user: AppUser | null;
  initializing: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  changeName: (name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);

  const register = async (name: string, email: string, _password: string) => {
    setUser({ uid: 'local', email: email.trim(), displayName: name.trim() });
  };

  const login = async (email: string, _password: string) => {
    setUser({ uid: 'local', email: email.trim(), displayName: email.split('@')[0] });
  };

  const logout = async () => {
    setUser(null);
  };

  const changeName = async (name: string) => {
    setUser(prev => (prev ? { ...prev, displayName: name.trim() } : prev));
  };

  return (
    <AuthContext.Provider
      value={{ user, initializing: false, register, login, logout, changeName }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth, AuthProvider içinde kullanılmalı');
  }
  return context;
}
