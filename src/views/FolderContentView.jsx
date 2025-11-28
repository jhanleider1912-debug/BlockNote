import React from 'react';
import Header from '../components/Header';
import ContentCard from '../components/ContentCard';
import { VIEWS } from '../utils/constants';
import { Search, Plus, CheckSquare, X, Trash2 } from 'lucide-react';
import SortSelector from '../components/SortSelector';

const FolderContentView = ({
    currentFolder,
    currentFolderNotes,
    setView,
    setCurrentFolderId,
    handleEditNote,
    handleNewNoteInFolder,
    searchTerm,
    setSearchTerm,
    saveNote,
    deleteNote,
    isMultiSelect,
    setIsMultiSelect,
    selectedItems,
    toggleSelectItem,
    handleMultiDelete,
    sortCriteria,
    setSortCriteria,
}) => {
  
    if (!currentFolder) {
        return null; 
    }

    const handleBack = () => {
        setView(VIEWS.FOLDERS);
        setCurrentFolderId(null);
        setSearchTerm('');
    };

    return (
        <>
            <Header
                title={currentFolder.name}
                backAction={handleBack}
                rightContent={
                    isMultiSelect ? (
                        <div className="flex space-x-2">
                            <button onClick={handleMultiDelete} className="p-2 rounded-full text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700" title="Enviar a Papelera">
                                <Trash2 size={24} />
                            </button>
                            <button onClick={() => setIsMultiSelect(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Cancelar">
                                <X size={24} />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center space-x-2">
                            <SortSelector sortCriteria={sortCriteria} setSortCriteria={setSortCriteria} />
                            <button onClick={() => setIsMultiSelect(true)} className="flex items-center px-3 py-1 text-sm rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600" title="Selección Múltiple">
                                <CheckSquare size={16} className="mr-1" />
                                Selección
                            </button>
                        </div>
                    )
                }
            />

            <main className="flex-1 p-4 overflow-y-auto">
                <div className="mb-4 flex items-center bg-gray-100 dark:bg-gray-700 p-3 rounded-xl">
                    <Search size={20} className="text-gray-500 dark:text-gray-400 mr-2" />
                    <input
                        type="text"
                        placeholder="Buscar notas en esta carpeta..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-transparent focus:outline-none dark:text-white"
                    />
                </div>

                <h2 className="text-xl font-bold mb-3 text-gray-700 dark:text-gray-300">Notas</h2>
                <div className="space-y-2 pb-20">
                    {currentFolderNotes.length > 0 ? (
                        currentFolderNotes.map(note => (
                            <ContentCard
                                key={note.id}
                                item={note}
                                isFolder={false}
                                isSelected={selectedItems.has(note.id)}
                                onSelect={() => isMultiSelect ? toggleSelectItem(note.id) : handleEditNote(note)}
                                onRename={saveNote} 
                                onDelete={deleteNote}
                                isMultiSelect={isMultiSelect}
                            />
                        ))
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400">
                            {searchTerm ? 'No hay notas que coincidan con la búsqueda.' : 'No hay notas en esta carpeta.'}
                        </p>
                    )}
                </div>

                {!isMultiSelect && (
                    <button
                        onClick={handleNewNoteInFolder}
                        className="fixed bottom-6 right-6 p-4 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition transform hover:scale-105"
                        title="Crear nueva nota en esta carpeta"
                    >
                        <Plus size={28} />
                    </button>
                )}
            </main>
        </>
    );
};

export default FolderContentView;
