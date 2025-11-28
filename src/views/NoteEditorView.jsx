import React, { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import { VIEWS } from '../utils/constants';
import { CornerUpLeft } from 'lucide-react';

const NoteEditorView = ({
    selectedNote,
    saveNote,
    setView,
    currentFolder,
    currentFolderId
}) => {
    const [title, setTitle] = useState(selectedNote?.title || '');
    const [content, setContent] = useState(selectedNote?.content || '');
    
    // Cerrojo para asegurar que la función de guardado se ejecute una sola vez.
    const hasSaved = useRef(false);

    const folderToAssign = selectedNote?.folderId ?? currentFolderId;

    // Sincroniza el estado local y reinicia el cerrojo si la nota seleccionada cambia.
    useEffect(() => {
        setTitle(selectedNote?.title || '');
        setContent(selectedNote?.content || '');
        hasSaved.current = false; // <-- La corrección clave: Reinicia el cerrojo.
    }, [selectedNote]);

    const handleSaveAndBack = () => {
        // Si el cerrojo está en 'true', significa que ya se está guardando.
        if (hasSaved.current) return;

        // Activa el cerrojo para prevenir guardados duplicados.
        hasSaved.current = true;

        // Llama a la función de guardado del padre.
        saveNote({
            id: selectedNote?.id,
            title: title,
            content: content,
            folderId: folderToAssign,
        });
        
        // Navega hacia atrás.
        setView(folderToAssign ? VIEWS.FOLDER_CONTENT : VIEWS.FOLDERS);
    };

    return (
        <>
            <Header
                title={selectedNote?.id ? 'Editar Nota' : 'Nueva Nota'}
                backAction={handleSaveAndBack}
                subTitle={folderToAssign ? `En carpeta: ${currentFolder?.name || ''}` : 'En Notas en Raíz'}
                rightContent={
                    <button
                        onClick={handleSaveAndBack}
                        className="flex items-center px-4 py-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 transition"
                    >
                        <CornerUpLeft size={18} className="mr-1" />
                        Listo
                    </button>
                }
            />
            <main className="flex-1 p-4 overflow-y-auto flex flex-col">
                <input
                    type="text"
                    placeholder="Título de la nota"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-3xl font-bold bg-transparent border-none focus:outline-none mb-4 dark:text-white"
                />
                <textarea
                    placeholder="Escribe tu nota aquí..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full flex-1 text-base bg-transparent border-none focus:outline-none resize-none dark:text-gray-300"
                />
            </main>
        </>
    );
};

export default NoteEditorView;
