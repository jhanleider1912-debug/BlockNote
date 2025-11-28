import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, setLogLevel } from 'firebase/firestore';


const firebaseConfig = {
  apiKey: "AIzaSyAYtOPup6_VJAV1s8xBg7lNF3FpBY_1hD0",
  authDomain: "blocknote-99de2.firebaseapp.com",
  projectId: "blocknote-99de2",
  storageBucket: "blocknote-99de2.firebasestorage.app",
  messagingSenderId: "121711398180",
  appId: "1:121711398180:web:f3c90fac0accadf664b7b1",
  measurementId: "G-TDQ7FSNQNX"
};


let app;
let db;
let auth;

if (firebaseConfig && firebaseConfig.apiKey !== "TU_API_KEY") {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
} else {
  
    console.error("Configuración de Firebase no encontrada. Por favor, edita src/firebase/config.js");
}

export { db, auth, app, firebaseConfig };
