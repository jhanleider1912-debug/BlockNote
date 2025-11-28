import React from 'react';
import Header from '../components/Header';
import { VIEWS } from '../utils/constants';
import { Moon, Sun, Home, Trash2 } from 'lucide-react';

const OptionsView = ({ setView, darkMode, setDarkMode, deletedNotesCount }) => {
    return (
        <>
            <Header title="Más Opciones" backAction={() => setView(VIEWS.FOLDERS)} />
            <main className="p-4 space-y-2">
                <div
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                    onClick={() => setDarkMode(prev => !prev)}
                >
                    <div className="flex items-center space-x-3">
                        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                        <span className="font-medium">Modo oscuro</span>
                    </div>
                    {/* Estilo para el toggle importado desde App.jsx o index.css */}
                    <input
                        type="checkbox"
                        checked={darkMode}
                        readOnly
                        className="toggle-switch"
                    />
                </div>

                <button
                    onClick={() => setView(VIEWS.HOME)}
                    className="w-full flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                >
                    <Home size={20} />
                    <span className="font-medium">Ir a inicio</span>
                </button>

                <button
                    onClick={() => setView(VIEWS.RECYCLE_BIN)}
                    className="w-full flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                >
                    <Trash2 size={20} />
                    <span className="font-medium">Papelera ({deletedNotesCount})</span>
                </button>
            </main>
        </>
    );
};

export default OptionsView;
