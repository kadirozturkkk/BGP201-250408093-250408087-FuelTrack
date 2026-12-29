import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { AppUser } from '../types';
import {
  loginUser,
  logoutUser,
  registerUser,
  subscribeToAuth,
  updateDisplayName,
} from '../services/authService';

interface AuthContextValue {
  user: AppUser | null;
  initializing: boolean; // uygulama açılırken oturum kontrol ediliyor mu
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  changeName: (name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  // Firebase oturum durumunu dinle
  useEffect(() => {
    const unsubscribe = subscribeToAuth(firebaseUser => {
      setUser(firebaseUser);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  const register = async (name: string, email: string, password: string) => {
    const newUser = await registerUser(name, email, password);
    setUser(newUser); // displayName hemen görünsün
  };

  const login = async (email: string, password: string) => {
    await loginUser(email, password);
  };

  const logout = async () => {
    await logoutUser();
  };

  const changeName = async (name: string) => {
    await updateDisplayName(name);
    setUser(prev => (prev ? { ...prev, displayName: name.trim() } : prev));
  };

  return (
    <AuthContext.Provider value={{ user, initializing, register, login, logout, changeName }}>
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
