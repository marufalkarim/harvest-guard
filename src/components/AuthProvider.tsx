"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { onAuthChange } from '../lib/auth';
import { ensurePrimaryFarmerProfile } from '../lib/firestore';

type AuthContextType = {
  user: User | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const ensuredRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const uid = user?.uid;
  const displayName = user?.displayName;
  const email = user?.email;
  const phoneNumber = user?.phoneNumber;

  useEffect(() => {
    if (!uid) return;
    if (ensuredRef.current.has(uid)) return;

    ensuredRef.current.add(uid);
    ensurePrimaryFarmerProfile({
      uid,
      name: displayName,
      email,
      phone: phoneNumber,
    }).catch((error) => {
      console.error("ensurePrimaryFarmerProfile failed", error);
      ensuredRef.current.delete(uid);
    });
  }, [uid, displayName, email, phoneNumber]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
