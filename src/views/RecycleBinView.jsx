import React from 'react';
import Header from '../components/Header';
import ContentCard from '../components/ContentCard';
import { VIEWS } from '../utils/constants';
import { CheckSquare, X, CornerUpLeft, Trash2 } from 'lucide-react';

const RecycleBinView = ({
    setView,
    deletedNotes,
    restoreNote,
    destroyNote,
    isMultiSelect,
    setIsMultiSelect,
    selectedItems,
    toggleSelectItem,
    handleMultiRestore,
    handleMultiDestroy
}) => {
    return (
        <>
            <Header
                title="Papelera de reciclaje"
                backAction={() => setView(VIEWS.OPTIONS)}
                rightContent={
                    isMultiSelect ? (
                        <div className="flex space-x-2">
                            <button onClick={handleMultiRestore} className="p-2 rounded-full text-green-500 hover:bg-gray-100 dark:hover:bg-gray-700" title="Restaurar seleccionados">
                                <CornerUpLeft size={24} />
                            </button>
                            <button onClick={handleMultiDestroy} className="p-2 rounded-full text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700" title="Eliminar permanentemente">
                                <Trash2 size={24} />
                            </button>
                            <button onClick={() => setIsMultiSelect(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Cancelar">
                                <X size={24} />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsMultiSelect(true)}
                            className="flex items-center px-3 py-1 text-sm rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                        >
                            <CheckSquare size={16} className="mr-1" />
                            Selección múltiple
                        </button>
                    )
                }
            />
            <main className="flex-1 p-4 overflow-y-auto">
                {deletedNotes.length > 0 && !isMultiSelect && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    </p>
                )}

                <div className="space-y-2">
                    {deletedNotes.length > 0 ? (
                        deletedNotes.map(note => (
                            <ContentCard
                                key={note.id}
                                item={note}
                                isFolder={false}
                                isSelected={selectedItems.has(note.id)}
                                onSelect={() => isMultiSelect ? toggleSelectItem(note.id) : restoreNote(note.id)}                               
                                onRename={() => {}} 
                                onDelete={destroyNote}
                                isMultiSelect={isMultiSelect}
                            />
                        ))
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 text-center mt-10">No hay elementos en la papelera.</p>
                    )}
                </div>
            </main>
        </>
    );
};

export default RecycleBinView;
