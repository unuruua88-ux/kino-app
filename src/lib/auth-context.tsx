"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, isConfigured } from "./firebase";
import type { UserProfile } from "./types";

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  error: boolean;
}

const signedOut: AuthState = { user: null, profile: null, loading: false, error: false };
const AuthContext = createContext<AuthState>({ ...signedOut, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ ...signedOut, loading: true });

  useEffect(() => {
    if (!isConfigured) return;
    let stopProfile = () => {};
    let current = 0;

    const stopAuth = onAuthStateChanged(auth, async (user) => {
      const run = ++current;
      stopProfile();
      if (!user) return setState(signedOut);
      setState({ user, profile: null, loading: true, error: false });

      const fail = (e: unknown) => {
        console.error(e);
        if (run === current) setState({ user, profile: null, loading: false, error: true });
      };
      try {
        const userRef = doc(db, "users", user.uid);
        // Анх нэвтрэхэд users/{uid} баримтыг "guest" эрхтэй үүсгэнэ.
        if (!(await getDoc(userRef)).exists()) {
          await setDoc(userRef, {
            displayName: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
            role: "guest",
            createdAt: serverTimestamp(),
          });
        }
        if (run !== current) return;
        // Админ зөвшөөрмөгц эрх нь хуудас дахин ачаалахгүйгээр шинэчлэгдэнэ.
        stopProfile = onSnapshot(
          userRef,
          (snap) =>
            setState({ user, profile: (snap.data() as UserProfile) ?? null, loading: false, error: false }),
          fail,
        );
      } catch (e) {
        fail(e);
      }
    });

    return () => {
      current++;
      stopAuth();
      stopProfile();
    };
  }, []);

  return <AuthContext value={state}>{children}</AuthContext>;
}

export const useAuth = () => useContext(AuthContext);
