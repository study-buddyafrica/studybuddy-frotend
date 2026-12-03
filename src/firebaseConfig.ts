// src/firebaseConfig.ts
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let firebaseAuth: Auth | null = null;

// Gate 1B: Isolated client-only Firebase initialization with SSR guard
if (typeof window !== "undefined" || process.env.NODE_ENV === "test") {
  if (firebaseConfig.apiKey) {
    try {
      const app: FirebaseApp = !getApps().length
        ? initializeApp(firebaseConfig)
        : getApp();
      firebaseAuth = getAuth(app);
    } catch (err) {
      console.warn("Firebase initialization deferred:", err);
    }
  }
}

export { firebaseAuth };
