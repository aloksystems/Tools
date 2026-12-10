"use client";

import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithCredential,
  signOut,
  type User,
} from "firebase/auth";
import { Capacitor } from "@capacitor/core";
import { auth } from "@/lib/firebase";

const provider = new GoogleAuthProvider();

/**
 * Detect whether we are running inside the native Android app (Capacitor)
 * versus a normal web browser. In the native WebView the browser popup/redirect
 * flow is unreliable, so we use the native Google sign-in via the
 * @capacitor-firebase/authentication plugin instead.
 */
function isNative(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

async function nativeGoogleSignIn() {
  // Dynamic import so the web build stays free of the native plugin.
  const { FirebaseAuthentication } = await import(
    "@capacitor-firebase/authentication"
  );
  const result = await FirebaseAuthentication.signInWithGoogle();
  const idToken = result.credential?.idToken;
  if (!idToken) {
    throw new Error("Google sign-in did not return an ID token.");
  }
  await signInWithCredential(auth!, GoogleAuthProvider.credential(idToken));
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  // If Firebase is not configured, we are not "loading" — show the login UI
  // immediately. Otherwise wait for the auth state to resolve.
  const [loading, setLoading] = useState(() => (auth ? true : false));

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async () => {
    if (!auth) throw new Error("Firebase auth is not configured");
    try {
      if (isNative()) {
        await nativeGoogleSignIn();
      } else {
        await signInWithPopup(auth, provider);
      }
    } catch (err) {
      console.error("login failed", err);
      throw err;
    }
  };

  const logout = async () => {
    if (auth) await signOut(auth);
  };

  return { user, loading, login, logout };
}
