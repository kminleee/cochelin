import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { setToken, clearToken, getToken, UsersApi } from './api';
import type { User } from './types';

interface AuthState {
  user: User | null;
  loading: boolean;
  signInWithToken: (accessToken: string, user?: User) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) {
        setUser(null);
        return;
      }
      const me = await UsersApi.me();
      setUser(me as User);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await loadMe();
      setLoading(false);
    })();
  }, [loadMe]);

  const signInWithToken = useCallback(async (accessToken: string, u?: User) => {
    await setToken(accessToken);
    if (u) setUser(u);
    else await loadMe();
  }, [loadMe]);

  const signOut = useCallback(async () => {
    await clearToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signInWithToken, signOut, refresh: loadMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
