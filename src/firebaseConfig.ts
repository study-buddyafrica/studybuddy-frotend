// src/firebaseConfig.ts
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBTc2pDl2smJoE1hHu0LqOydDbS_qt575Q",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "studybuddy-2e54b.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "studybuddy-2e54b",
  storageBucket: "studybuddy-2e54b.firebasestorage.app",
  messagingSenderId: "104317671386",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:104317671386:web:4a1406cfd38596e0ded2e3",
};

let firebaseAuth: Auth | null = null;

if (typeof window !== "undefined" || process.env.NODE_ENV === "test") {
  try {
    const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    firebaseAuth = getAuth(app);
  } catch (err) {
    console.warn("Firebase initialization deferred:", err);
  }
}

export { firebaseAuth };
