import React, { useMemo } from 'react';
import Header from '../components/Header';
import ContentCard from '../components/ContentCard';
import { VIEWS, SORT_CRITERIA } from '../utils/constants';
import { Search, FolderPlus, CheckSquare, X, MoreVertical, Trash2, Plus } from 'lucide-react';
import SortSelector from '../components/SortSelector'; 

const FoldersView = ({
    setView,
    folders,
    rootNotes,
    handleOpenFolder,
    handleOpenRootNote,
    handleNewRootNote,
    searchTerm,
    setSearchTerm,
    showNewFolderInput,
    setShowNewFolderInput,
    newFolderName,
    setNewFolderName,
    createFolder,
    renameFolder,
    destroyFolder,
    deleteNote,
    saveNote,
    isMultiSelect,
    setIsMultiSelect,
    selectedItems,
    toggleSelectItem,
    handleMultiDelete,
    sortCriteria,
    setSortCriteria,
    sortFolders 
}) => {
    
    // Las carpetas se filtran y luego se ordenan usando la función pasada por prop
    const sortedAndFilteredFolders = useMemo(() => {
        const filtered = folders
            .filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()));
        return sortFolders(filtered);
    }, [folders, searchTerm, sortFolders]); 

    return (
        <>
            <Header
                title="Carpetas"
                backAction={() => setView(VIEWS.HOME)}
                rightContent={
                    isMultiSelect ? (
                        <div className="flex space-x-2">
                            <button onClick={handleMultiDelete} className="p-2 rounded-full text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700" title="Enviar a Papelera">
                                <Trash2 size={24} />
                            </button>
                            <button onClick={() => { setIsMultiSelect(false); }} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Cancelar">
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
                            <button onClick={() => setView(VIEWS.OPTIONS)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Más opciones">
                                <MoreVertical size={24} />
                            </button>
                        </div>
                    )
                }
            />
            <main className="flex-1 p-4 overflow-y-auto overflow-x-hidden">
                <div className="mb-4 flex items-center bg-gray-100 dark:bg-gray-700 p-3 rounded-xl">
                    <Search size={20} className="text-gray-500 dark:text-gray-400 mr-2" />
                    <input
                        type="text"
                        placeholder="Buscar notas o carpetas..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-transparent focus:outline-none dark:text-white"
                    />
                </div>

                <div className="mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
                    {!showNewFolderInput ? (
                        <button onClick={() => setShowNewFolderInput(true)} className="flex items-center p-2 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-gray-700 font-semibold">
                            <FolderPlus size={20} className="mr-2" /> Nueva carpeta
                        </button>
                    ) : (
                        <div className="flex items-center space-x-2 p-2">
                            <input
                                type="text"
                                placeholder="Nombre de la carpeta"
                                value={newFolderName}
                                onChange={(e) => setNewFolderName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && createFolder()}
                                className="flex-1 p-2 border border-blue-300 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-blue-500"
                            />
                            <button onClick={createFolder} className="p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600" title="Crear">
                                <CheckSquare size={20} />
                            </button>
                            <button onClick={() => setShowNewFolderInput(false)} className="p-2 rounded-full bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500" title="Cancelar">
                                <X size={20} />
                            </button>
                        </div>
                    )}
                </div>

                <h2 className="text-xl font-bold mb-3 text-gray-700 dark:text-gray-300">Carpetas</h2>
                <div className="space-y-2 mb-6">
                    {sortedAndFilteredFolders.length > 0 ? (
                        sortedAndFilteredFolders.map(folder => (
                            <ContentCard
                                key={folder.id}
                                item={folder}
                                isFolder={true}
                                isSelected={selectedItems.has(folder.id)}
                                onSelect={() => isMultiSelect ? toggleSelectItem(folder.id) : handleOpenFolder(folder.id)}
                                onRename={renameFolder}
                                onDelete={(folderId) => {
                                    if (window.confirm("¿Estás seguro de que quieres eliminar esta carpeta? Sus notas serán movidas a la papelera.")) {
                                        destroyFolder(folderId);
                                    }
                                }}
                                isMultiSelect={isMultiSelect}
                            />
                        ))
                    ) : <p className="text-gray-500 dark:text-gray-400">No hay carpetas.</p>}
                </div>

                <h2 className="text-xl font-bold mt-6 mb-3 text-gray-700 dark:text-gray-300">Notas</h2>
                <div className="space-y-2 pb-20">
                    {rootNotes.length > 0 ? (
                        rootNotes.map(note => (
                            <ContentCard
                                key={note.id}
                                item={note}
                                isFolder={false}
                                isSelected={selectedItems.has(note.id)}
                                onSelect={() => isMultiSelect ? toggleSelectItem(note.id) : handleOpenRootNote(note)}
                                onRename={saveNote}
                                onDelete={deleteNote}
                                isMultiSelect={isMultiSelect}
                            />
                        ))
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400">
                            {searchTerm ? '' : 'No hay notas fuera de las carpetas.'}
                        </p>
                    )}
                </div>

                {!isMultiSelect && (
                    <button
                        onClick={handleNewRootNote}
                        className="fixed bottom-6 right-6 p-4 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition transform hover:scale-105"
                        title="Crear nueva nota"
                    >
                        <Plus size={28} />
                    </button>
                )}
            </main>
        </>
    );
};

export default FoldersView;
