import React, { useState } from 'react';
import { Folder, Pencil, Trash2, CheckSquare, Edit2 } from 'lucide-react';

/**
 * Formatea un objeto Date a una cadena corta (ej: "25 nov").
 * @param {Date} date - El objeto Date a formatear.
 * @returns {string} - La fecha formateada o una cadena vacía si la fecha no es válida.
 */
const formatDate = (date) => {
    if (date instanceof Date && !isNaN(date)) {
        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    }
    return '';
};


const ContentCard = ({ 
    item, 
    isFolder, 
    onSelect, 
    isSelected, 
    onRename, 
    onDelete, 
    isMultiSelect 
}) => {
    const [isEditing, setIsEditing] = useState(false);
 
    const [name, setName] = useState(isFolder ? item.name : (item.title || ''));

    const handleSave = (e) => {
        e.stopPropagation();
        if (isFolder) {
            onRename(item.id, name);
        } else {
            
            onRename({ ...item, title: name });
        }
        setIsEditing(false);
    };
    
    const handleSelectClick = (e) => {
        if (isEditing) {
            e.stopPropagation(); 
            return;
        }
        onSelect(e);
    };

    return (
        <div 
            className={`flex items-center justify-between p-4 mb-2 rounded-lg transition-all ${
                isSelected ? 'bg-blue-100 dark:bg-blue-800' : 'bg-gray-50 dark:bg-gray-700 hover:shadow-md'
            } ${isEditing ? 'ring-2 ring-blue-500' : 'cursor-pointer'}`}
            onClick={handleSelectClick}
        >
            <div className="flex items-center flex-1 min-w-0">
                {isMultiSelect && (
                    <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={onSelect}
                        onClick={(e) => e.stopPropagation()} 
                        className="mr-3 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600 flex-shrink-0"
                    />
                )}
                <div className="mr-3 flex-shrink-0">
                    {isFolder ? <Folder size={20} className="text-yellow-500" /> : <Pencil size={20} className="text-blue-500" />}
                </div>
                <div className="flex-1 min-w-0">
                    {isEditing ? (
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(e); }}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                            className="w-full font-semibold bg-white dark:bg-gray-800 border border-blue-400 rounded px-2 py-1 text-sm"
                        />
                    ) : (
                        <>
                            <p className="font-semibold truncate">{name || (isFolder ? 'Carpeta sin nombre' : 'Nota sin título')}</p>
                            {!isFolder && (
                                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                                    {item.content ? item.content.substring(0, 50) + '...' : 'Nota vacía.'}
                                </p>
                            )}
                        </>
                    )}
                </div>
            </div>
            
            {!isFolder && (
                <div className="text-xs text-gray-400 dark:text-gray-500 w-16 text-right mr-2 flex-shrink-0">
                    {formatDate(item.updatedAt)}
                </div>
            )}
            
            {!isMultiSelect && (
                <div className="flex space-x-1 flex-shrink-0">
                    {isEditing ? (
                        <button 
                            onClick={handleSave}
                            className="p-1 rounded-full text-green-500 hover:bg-gray-200 dark:hover:bg-gray-600"
                            title="Guardar cambio"
                        >
                            <CheckSquare size={20} />
                        </button>
                    ) : (
                        <button 
                            onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} 
                            className="p-1 rounded-full text-blue-500 hover:bg-gray-200 dark:hover:bg-gray-600"
                            title="Renombrar"
                        >
                            <Edit2 size={20} />
                        </button>
                    )}
                    <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(item.id, item.name); }} 
                        className="p-1 rounded-full text-red-500 hover:bg-gray-200 dark:hover:bg-gray-600"
                        title={isFolder ? "Eliminar carpeta" : "Mover a Papelera"}
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default React.memo(ContentCard);
