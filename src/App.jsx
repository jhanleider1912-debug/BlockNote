import React, { useState, useEffect } from 'react';
import MainLayout from './components/MainLayout';

function App() {
    const [darkMode, setDarkMode] = useState(false);

    // Efecto para aplicar la clase 'dark' al elemento <html>
    useEffect(() => {
        const html = document.documentElement;
        if (darkMode) {
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
        }
    }, [darkMode]);

    return (
        <div className="bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 min-h-screen font-sans">
            {/* Estilos globales para elementos específicos como el toggle switch */}
            <style>{`
                .toggle-switch {
                    appearance: none;
                    width: 48px;
                    height: 24px;
                    border-radius: 12px;
                    background-color: #ccc;
                    position: relative;
                    cursor: pointer;
                    transition: background-color 0.3s;
                }
                .toggle-switch:checked {
                    background-color: #2563EB; /* Valor para blue-600 */
                }
                .toggle-switch::before {
                    content: '';
                    position: absolute;
                    top: 2px;
                    left: 2px;
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    background-color: white;
                    transition: transform 0.3s;
                }
                .toggle-switch:checked::before {
                    transform: translateX(24px);
                }
            `}</style>
            <MainLayout darkMode={darkMode} setDarkMode={setDarkMode} />
        </div>
    );
}

export default App;
