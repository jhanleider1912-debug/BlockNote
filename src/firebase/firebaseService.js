import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from 'firebase/firestore';
import { db, firebaseConfig } from './config';



const getNoteCollectionRef = (userId) => {
    if (!firebaseConfig?.appId) throw new Error("Firebase is not configured correctly.");
    return collection(db, `/artifacts/${firebaseConfig.appId}/users/${userId}/notes`);
}
const getFolderCollectionRef = (userId) => {
    if (!firebaseConfig?.appId) throw new Error("Firebase is not configured correctly.");
    return collection(db, `/artifacts/${firebaseConfig.appId}/users/${userId}/folders`);
}
const getNoteDocRef = (userId, noteId) => doc(db, getNoteCollectionRef(userId).path, noteId);
const getFolderDocRef = (userId, folderId) => doc(db, getFolderCollectionRef(userId).path, folderId);

// Operaciones CRUD para Notas 

/**
 * Crea o actualiza una nota en Firestore.
 * @param {string} userId - ID del usuario.
 * @param {object} noteData - Datos de la nota. Debe incluir `id` para actualizar.
 */
export const saveNote = async (userId, noteData) => {
    if (!userId) throw new Error("User ID is required.");

    const { id, title, content, folderId, isDeleted = false } = noteData;

    const baseData = {
        title: title || 'Nueva nota sin título',
        content: content || '',
        folderId: folderId || null,
        isDeleted: isDeleted,
        updatedAt: serverTimestamp(),
    };

    if (id) {
        await updateDoc(getNoteDocRef(userId, id), baseData);
        return id;
    } else {
        const docRef = await addDoc(getNoteCollectionRef(userId), {
            ...baseData,
            createdAt: serverTimestamp(),
        });
        return docRef.id;
    }
};

/**
 * Mueve una nota a la papelera (soft delete).
 * @param {string} userId - ID del usuario.
 * @param {string} noteId - ID de la nota a mover a la papelera.
 */
export const deleteNote = async (userId, noteId) => {
    if (!userId || !noteId) throw new Error("User ID and Note ID are required.");
    await updateDoc(getNoteDocRef(userId, noteId), {
        isDeleted: true,
        updatedAt: serverTimestamp(),
    });
};

/**
 * Elimina permanentemente una nota de Firestore.
 * @param {string} userId - ID del usuario.
 * @param {string} noteId - ID de la nota a eliminar.
 */
export const destroyNote = async (userId, noteId) => {
    if (!userId || !noteId) throw new Error("User ID and Note ID are required.");
    await deleteDoc(getNoteDocRef(userId, noteId));
};

/**
 * Restaura una nota desde la papelera.
 * @param {string} userId - ID del usuario.
 * @param {string} noteId - ID de la nota a restaurar.
 */
export const restoreNote = async (userId, noteId) => {
    if (!userId || !noteId) throw new Error("User ID and Note ID are required.");
    await updateDoc(getNoteDocRef(userId, noteId), {
        isDeleted: false,
        updatedAt: serverTimestamp(),
    });
};

//Operaciones CRUD para Carpetas 

/**
 * Crea una nueva carpeta en Firestore.
 * @param {string} userId - ID del usuario.
 * @param {string} folderName - Nombre de la nueva carpeta.
 */
export const createFolder = async (userId, folderName) => {
    if (!userId || !folderName.trim()) throw new Error("User ID and folder name are required.");

    const docRef = await addDoc(getFolderCollectionRef(userId), {
        name: folderName.trim(),
        createdAt: serverTimestamp(),
    });
    return docRef.id;
};

/**
 * Renombra una carpeta en Firestore.
 * @param {string} userId - ID del usuario.
 * @param {string} folderId - ID de la carpeta a renombrar.
 * @param {string} newName - Nuevo nombre para la carpeta.
 */
export const renameFolder = async (userId, folderId, newName) => {
    if (!userId || !folderId || !newName.trim()) throw new Error("User ID, Folder ID, and new name are required.");
    await updateDoc(getFolderDocRef(userId, folderId), {
        name: newName.trim(),
    });
};

/**
 * Elimina una carpeta y mueve sus notas a la raíz.
 * @param {string} userId - ID del usuario.
 * @param {string} folderId - ID de la carpeta a eliminar.
 * @param {Array} notes - Array de todas las notas del usuario para filtrar las que están dentro de la carpeta.
 */
export const destroyFolderAndTrashNotes = async (userId, folderId, notes) => {
    if (!userId || !folderId) throw new Error("User ID and Folder ID are required.");
    
    // Mover notas a la papelera (isDeleted: true)
    const notesInFolder = notes.filter(n => n.folderId === folderId);
    const batchPromises = notesInFolder.map(note =>
        updateDoc(getNoteDocRef(userId, note.id), {
            isDeleted: true,
            updatedAt: serverTimestamp(),
        })
    );
    await Promise.all(batchPromises);
    await deleteDoc(getFolderDocRef(userId, folderId));
};
