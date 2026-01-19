// src/config/firebase.ts
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBNO744C4pdw2gGsCsnetuzUOQrJt3qsbI",
  authDomain: "jobradar-14de2.firebaseapp.com",
  projectId: "jobradar-14de2",
  storageBucket: "jobradar-14de2.firebasestorage.app",
  messagingSenderId: "316351575310",
  appId: "1:316351575310:web:fe9a71b9dca7df1928535f",
  measurementId: "G-VTJ0Y38230"
};

// Initialisation de l'application
const app = initializeApp(firebaseConfig);

// Initialisation des services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Analytics doit être vérifié car il ne fonctionne pas dans tous les environnements (ex: SSR)
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;

export default app;