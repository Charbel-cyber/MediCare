// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB0PgTpPQZCw4cwUpt6aMwURe8QLLtZI3M",
  authDomain: "medicare-dbee9.firebaseapp.com",
  projectId: "medicare-dbee9",
  storageBucket: "medicare-dbee9.firebasestorage.app",
  messagingSenderId: "497646556633",
  appId: "1:497646556633:web:ad93fff101d560f35f75c8",
  measurementId: "G-EMEFJTKZFK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;