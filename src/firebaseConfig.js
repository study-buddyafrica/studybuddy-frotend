// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Web app Firebase configuration mapped to NEXT_PUBLIC_* variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "«redacted:AIza…»",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "studybuddy-2e54b.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "studybuddy-2e54b",
  storageBucket: "studybuddy-2e54b.firebasestorage.app",
  messagingSenderId: "104317671386",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:104317671386:web:4a1406cfd38596e0ded2e3",
};

// Initialize Firebase singleton safely
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const firebaseAuth = getAuth(app);

export { firebaseAuth };
