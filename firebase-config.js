import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-analytics.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDgPLrImmrMxQqeQVvbfGlLdAPOtiN3p1A",
  authDomain: "odyvia-80ad3.firebaseapp.com",
  projectId: "odyvia-80ad3",
  storageBucket: "odyvia-80ad3.firebasestorage.app",
  messagingSenderId: "718485641116",
  appId: "1:718485641116:web:a3a1a64394e92d338cda59",
  measurementId: "G-ZT2EWSYEHE",
};

const app = initializeApp(firebaseConfig);

try {
  getAnalytics(app);
} catch (error) {
  console.error("Firebase analytics initialization failed:", error);
}

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db, firebaseConfig };
