import React, { useState, useMemo, useCallback } from 'react';
import { useFirestoreData } from '../hooks/useFirestoreData';
import * as firebaseService from '../firebase/firebaseService';
import { VIEWS, SORT_CRITERIA } from '../utils/constants';


import HomeView from '../views/HomeView';
import FoldersView from '../views/FoldersView';
import FolderContentView from '../views/FolderContentView';
import NoteEditorView from '../views/NoteEditorView';
import OptionsView from '../views/OptionsView';
import RecycleBinView from '../views/RecycleBinView';

const MainLayout = ({ darkMode, setDarkMode }) => {
   
    const { userId, isAuthReady, isLoadingData, notes, folders } = useFirestoreData();

  
    const [view, setView] = useState(VIEWS.HOME);
    const [currentFolderId, setCurrentFolderId] = useState(null);
    const [selectedNote, setSelectedNote] = useState(null); 
    const [searchTerm, setSearchTerm] = useState('');

   
    const [sortCriteria, setSortCriteria] = useState(SORT_CRITERIA.UPDATED_DESC);
    const [isMultiSelect, setIsMultiSelect] = useState(false);
    const [selectedItems, setSelectedItems] = useState(new Set());

    
    const [newFolderName, setNewFolderName] = useState('');
    const [showNewFolderInput, setShowNewFolderInput] = useState(false);



    const sortNotes = useCallback((notesArray) => {
        return [...notesArray].sort((a, b) => {
            switch (sortCriteria) {
                case SORT_CRITERIA.TITLE_ASC:
                    return (a.title || '').localeCompare(b.title || '');
                case SORT_CRITERIA.CREATED_DESC:
                    return (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
                case SORT_CRITERIA.UPDATED_DESC:
                default:
                    return (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0);
            }
        });
    }, [sortCriteria]);

    const sortFolders = useCallback((foldersArray) => {
        return [...foldersArray].sort((a, b) => {
            switch (sortCriteria) {
                case SORT_CRITERIA.TITLE_ASC:
                    return (a.name || '').localeCompare(b.name || '');
                case SORT_CRITERIA.CREATED_DESC:
                case SORT_CRITERIA.UPDATED_DESC: 
                default:
                    return (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
            }
        });
    }, [sortCriteria]);

    const filteredNotes = useMemo(() => {
        const nonDeleted = notes.filter(note => !note.isDeleted);
        if (!searchTerm) return nonDeleted;
        return nonDeleted.filter(n =>
            (n.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (n.content || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [notes, searchTerm]);

    const rootNotes = useMemo(() => sortNotes(filteredNotes.filter(n => !n.folderId)), [filteredNotes, sortNotes]);
    const currentFolderNotes = useMemo(() => sortNotes(filteredNotes.filter(n => n.folderId === currentFolderId)), [filteredNotes, currentFolderId, sortNotes]);
    const deletedNotes = useMemo(() => notes.filter(note => note.isDeleted).sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0)), [notes]);
    const currentFolder = useMemo(() => folders.find(f => f.id === currentFolderId), [folders, currentFolderId]);
    

    const resetMultiSelect = () => {
        setIsMultiSelect(false);
        setSelectedItems(new Set());
    };

    const handleSetView = (newView) => {
        setView(newView);
        setSearchTerm('');
        resetMultiSelect();
    };
    
   
    
    const callFirebaseService = async (serviceFunc, ...args) => {
        if (!userId) return;
        try {
            return await serviceFunc(userId, ...args);
        } catch (error) {
            console.error(`Error calling ${serviceFunc.name}:`, error);
        }
    };
    
    const handleSaveNote = useCallback(async (noteData) => {
        const isNewNote = !noteData.id;
        const isEffectivelyEmpty = !noteData.title?.trim() && !noteData.content?.trim();

        // Barrera de seguridad: No guardar una nota nueva si está completamente vacía.
        if (isNewNote && isEffectivelyEmpty) {
            return; // No hace nada.
        }
        
        const savedId = await callFirebaseService(firebaseService.saveNote, noteData);

        if (savedId && isNewNote) {
            setSelectedNote({ ...noteData, id: savedId });
        }

        return savedId;
    }, [userId]);

    const handleDeleteNote = useCallback((noteId) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar la nota?')) {
            callFirebaseService(firebaseService.deleteNote, noteId);
        }
    }, [userId]);
    
    const handleDestroyNote = useCallback((noteId) => callFirebaseService(firebaseService.destroyNote, noteId), [userId]);
    const handleRestoreNote = useCallback((noteId) => callFirebaseService(firebaseService.restoreNote, noteId), [userId]);
    const handleCreateFolder = useCallback(async () => {
        if (!newFolderName.trim()) return;
        await callFirebaseService(firebaseService.createFolder, newFolderName);
        setNewFolderName('');
        setShowNewFolderInput(false);
    }, [userId, newFolderName]);
    const handleRenameFolder = useCallback((folderId, newName) => callFirebaseService(firebaseService.renameFolder, folderId, newName), [userId]);
    const handleDestroyFolder = useCallback(async (folderId) => {
        await callFirebaseService(firebaseService.destroyFolderAndTrashNotes, folderId, notes);
        if (currentFolderId === folderId) {
            setCurrentFolderId(null);
            handleSetView(VIEWS.FOLDERS);
        }
    }, [userId, notes, currentFolderId]);


    // Multi-Selección 
    
    const toggleSelectItem = (itemId) => {
        const newSelection = new Set(selectedItems);
        if (newSelection.has(itemId)) newSelection.delete(itemId);
        else newSelection.add(itemId);
        setSelectedItems(newSelection);
    };

    const handleMultiAction = async (actionFunc) => {
        if (selectedItems.size === 0) return;
        const promises = Array.from(selectedItems).map(id => actionFunc(id));
        await Promise.all(promises);
        resetMultiSelect();
    };

    const handleMultiDelete = async () => {
        if (selectedItems.size === 0) return;

        if (window.confirm(`¿Estás seguro de que quieres enviar ${selectedItems.size} elementos a la Papelera?`)) {
            const promises = [];

            Array.from(selectedItems).forEach(itemId => {
                if (notes.some(note => note.id === itemId)) {
                    promises.push(callFirebaseService(firebaseService.deleteNote, itemId));
                } else if (folders.some(folder => folder.id === itemId)) {
                    promises.push(callFirebaseService(firebaseService.destroyFolderAndTrashNotes, itemId, notes));
                }
            });

            await Promise.all(promises);
            resetMultiSelect();
        }
    };
    const handleMultiDestroy = () => {
        if (window.confirm(`¿Estás seguro de que quieres eliminar PERMANENTEMENTE ${selectedItems.size} elementos? Esta acción es irreversible.`)) {
            handleMultiAction(handleDestroyNote);
        }
    };
    const handleMultiRestore = () => handleMultiAction(handleRestoreNote);


    //Navegación 
    
    const handleOpenFolder = (folderId) => {
        setCurrentFolderId(folderId);
        handleSetView(VIEWS.FOLDER_CONTENT);
    };

    const handleEditNote = (note) => {
        setSelectedNote(note);
        handleSetView(VIEWS.NOTE_EDITOR);
    };

    const handleNewRootNote = () => {
        setSelectedNote(null);
        setCurrentFolderId(null);
        handleSetView(VIEWS.NOTE_EDITOR);
    };
    
    const handleNewNoteInFolder = () => {
        setSelectedNote(null); 
        handleSetView(VIEWS.NOTE_EDITOR);
    };


    const renderView = () => {
        if (!isAuthReady || isLoadingData) {
            return <div className="flex justify-center items-center h-full">Cargando aplicación...</div>;
        }
        if (view === VIEWS.FOLDER_CONTENT && !currentFolder) {
            return (
                <div className="flex flex-col justify-center items-center h-full text-red-500 p-8">
                    <p className="mb-4">Error: La carpeta ya no existe.</p>
                    <button onClick={() => handleSetView(VIEWS.FOLDERS)} className="px-4 py-2 bg-blue-500 text-white rounded-lg">
                        Volver a Carpetas
                    </button>
                </div>
            );
        }

        switch (view) {
            case VIEWS.HOME:
                return <HomeView setView={handleSetView} userId={userId} />;
            case VIEWS.FOLDERS:
                return (
                    <FoldersView
                        setView={handleSetView}
                        folders={folders}
                        rootNotes={rootNotes}
                        handleOpenFolder={handleOpenFolder}
                        handleOpenRootNote={handleEditNote}
                        handleNewRootNote={handleNewRootNote}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        showNewFolderInput={showNewFolderInput}
                        setShowNewFolderInput={setShowNewFolderInput}
                        newFolderName={newFolderName}
                        setNewFolderName={setNewFolderName}
                        createFolder={handleCreateFolder}
                        renameFolder={handleRenameFolder}
                        destroyFolder={handleDestroyFolder}
                        deleteNote={handleDeleteNote}
                        saveNote={handleSaveNote}
                        isMultiSelect={isMultiSelect}
                        setIsMultiSelect={(val) => { setIsMultiSelect(val); if (!val) resetMultiSelect(); }}
                        selectedItems={selectedItems}
                        toggleSelectItem={toggleSelectItem}
                        handleMultiDelete={handleMultiDelete}
                        sortCriteria={sortCriteria}
                        setSortCriteria={setSortCriteria}
                        sortFolders={sortFolders}
                    />
                );
            case VIEWS.FOLDER_CONTENT:
                return (
                    <FolderContentView
                        currentFolder={currentFolder}
                        currentFolderNotes={currentFolderNotes}
                        setView={handleSetView}
                        setCurrentFolderId={setCurrentFolderId}
                        handleEditNote={handleEditNote}
                        handleNewNoteInFolder={handleNewNoteInFolder}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        saveNote={handleSaveNote}
                        deleteNote={handleDeleteNote}
                        isMultiSelect={isMultiSelect}
                        setIsMultiSelect={(val) => { setIsMultiSelect(val); if (!val) resetMultiSelect(); }}
                        selectedItems={selectedItems}
                        toggleSelectItem={toggleSelectItem}
                        handleMultiDelete={handleMultiDelete}
                        sortCriteria={sortCriteria}
                        setSortCriteria={setSortCriteria}
                    />
                );
            case VIEWS.NOTE_EDITOR:
                return (
                    <NoteEditorView
                        selectedNote={selectedNote}
                        saveNote={handleSaveNote}
                        setView={handleSetView}
                        currentFolder={currentFolder}
                        currentFolderId={currentFolderId}
                    />
                );
            case VIEWS.OPTIONS:
                return <OptionsView setView={handleSetView} darkMode={darkMode} setDarkMode={setDarkMode} deletedNotesCount={deletedNotes.length} />;
            case VIEWS.RECYCLE_BIN:
                return (
                    <RecycleBinView
                        setView={handleSetView}
                        deletedNotes={deletedNotes}
                        restoreNote={handleRestoreNote}
                        destroyNote={handleDestroyNote}
                        isMultiSelect={isMultiSelect}
                        setIsMultiSelect={(val) => { setIsMultiSelect(val); if (!val) resetMultiSelect(); }}
                        selectedItems={selectedItems}
                        toggleSelectItem={toggleSelectItem}
                        handleMultiRestore={handleMultiRestore}
                        handleMultiDestroy={handleMultiDestroy}
                    />
                );
            default:
                return <HomeView setView={handleSetView} userId={userId} />;
        }
    };

    return <div className="flex flex-col min-h-screen overflow-x-hidden">{renderView()}</div>;
};

export default MainLayout;
