"use client";

import React, { useEffect, useState, useCallback } from "react";

export type UserSession = {
  id: string;
  email: string;
  full_name?: string;
  linkbank_address?: string;
  mode?: string;
};

type AuthContextType = {
  user: UserSession | null;
  balances: any[];
  loading: boolean;
  refetch: () => Promise<void>;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [balances, setBalances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        setBalances(data.balances ?? []);
      } else {
        setUser(null);
        setBalances([]);
      }
    } catch {
      setUser(null);
      setBalances([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const refetch = useCallback(() => {
    return fetchMe();
  }, [fetchMe]);

  return (
    <authContext.Provider value={{ user, balances, loading, refetch }}>
      {children}
    </authContext.Provider>
  );
}

const authContext = React.createContext<AuthContextType>({
  user: null,
  balances: [],
  loading: true,
  refetch: async () => {},
});

export const useAuth = () => React.useContext(authContext);