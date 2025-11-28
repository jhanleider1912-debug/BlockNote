import React from 'react';
import Header from '../components/Header';
import { VIEWS } from '../utils/constants';
import { Folder, Settings } from 'lucide-react';

const HomeView = ({ setView, userId }) => {
    return (
        <>
            <Header 
                title="Bloc de notas" 
                rightContent={
                    <button 
                        onClick={() => setView(VIEWS.OPTIONS)} 
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" 
                        title="Más opciones"
                    >
                        <Settings size={24} />
                    </button>
                }
            />
            <main className="flex flex-col items-center justify-center flex-1 p-4">
                <p className="text-gray-500 dark:text-gray-400 mb-8 text-lg">Organiza tus notas en carpetas.</p>
                <button 
                    onClick={() => setView(VIEWS.FOLDERS)}
                    className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl shadow-xl hover:bg-blue-700 transition transform hover:scale-105 flex items-center"
                >
                    <Folder size={24} className="mr-2" />
                    Ir a Carpetas
                </button>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-6">
                    ID de Usuario: <span className="font-mono text-xs">{userId || 'Cargando...'}</span>
                </p>
            </main>
        </>
    );
};

export default HomeView;
