// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC_ZdJ0YKknpVAexBbPdbeSHynFoA33fc4",
  authDomain: "shopnest-90ee9.firebaseapp.com",
  projectId: "shopnest-90ee9",
  storageBucket: "shopnest-90ee9.firebasestorage.app",
  messagingSenderId: "172795034619",
  appId: "1:172795034619:web:f9a75bf9a679211ea8a95e",
  measurementId: "G-ZNFGQSL65D",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);