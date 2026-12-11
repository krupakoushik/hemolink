// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBaFLvD9TCklllzrWK3O1mRUzDIChSLkFY",
  authDomain: "hemolink-729b9.firebaseapp.com",
  projectId: "hemolink-729b9",
  storageBucket: "hemolink-729b9.firebasestorage.app",
  messagingSenderId: "25823819888",
  appId: "1:25823819888:web:4ff78d5963e1a89ba25cb5",
  measurementId: "G-56PN2FCR4D"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);