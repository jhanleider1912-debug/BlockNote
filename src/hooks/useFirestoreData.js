import { useState, useEffect } from 'react';
import {
    onAuthStateChanged,
    signInAnonymously,
    signInWithCustomToken
} from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db, firebaseConfig } from '../firebase/config';

/**
 * Hook para manejar la autenticación y la suscripción en tiempo real a los datos de Firestore.
 * @returns {object} - { userId, isAuthReady, isLoadingData, notes, folders }
 */
export const useFirestoreData = () => {
    const [userId, setUserId] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [notes, setNotes] = useState([]);
    const [folders, setFolders] = useState([]);

   
    useEffect(() => {
        if (!firebaseConfig) {
            console.error("Firebase config is missing, auth cannot proceed.");
            setIsAuthReady(true);
            setIsLoadingData(false);
            return;
        }

        const setupAuth = async () => {
            try {
                
                await signInAnonymously(auth);
            } catch (error) {
                console.error("Firebase Auth error during sign-in:", error);
            }
        };

        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setUserId(user.uid);
            } else {
                setUserId(null);
            }
            setIsAuthReady(true);
        });

        setupAuth();

        return () => unsubscribe();
    }, []);


    useEffect(() => {
        if (!isAuthReady || !userId || !db || !firebaseConfig?.appId) {
            // Si no hay usuario, deja de cargar (no hay datos que esperar)
            if(isAuthReady && !userId) setIsLoadingData(false);
            return;
        };

        setIsLoadingData(true);
        const userNotesPath = `/artifacts/${firebaseConfig.appId}/users/${userId}/notes`;
        const userFoldersPath = `/artifacts/${firebaseConfig.appId}/users/${userId}/folders`;

       
        const unsubscribeNotes = onSnapshot(collection(db, userNotesPath), (snapshot) => {
            const fetchedNotes = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
               
                updatedAt: doc.data().updatedAt?.toDate() || new Date(0),
                createdAt: doc.data().createdAt?.toDate() || new Date(0),
            }));
            setNotes(fetchedNotes);
            setIsLoadingData(false); 
        }, (error) => {
            console.error("Error fetching notes:", error);
            setIsLoadingData(false);
        });


        const unsubscribeFolders = onSnapshot(collection(db, userFoldersPath), (snapshot) => {
            const fetchedFolders = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(0), 
            }));
            setFolders(fetchedFolders);
        }, (error) => {
            console.error("Error fetching folders:", error);
            
        });

  
        return () => {
            unsubscribeNotes();
            unsubscribeFolders();
        };

    }, [isAuthReady, userId]);

    return { userId, isAuthReady, isLoadingData, notes, folders };
};
