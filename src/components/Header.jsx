import React from 'react';
import { ArrowLeft } from 'lucide-react';

/**
 * Componente de cabecera reutilizable para las diferentes vistas de la aplicación.
 * @param {object} props
 * @param {string} props.title - El título principal que se mostrará.
 * @param {string} [props.subTitle] - Un subtítulo opcional que aparecerá debajo del título.
 * @param {Function} [props.backAction] - Una función a ejecutar cuando se hace clic en el botón de retroceso. Si no se proporciona, el botón no se muestra.
 * @param {React.ReactNode} [props.rightContent] - Contenido (generalmente botones o inputs) para mostrar en el lado derecho de la cabecera.
 */
const Header = ({ title, backAction, rightContent, subTitle }) => (
    <header className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sticky top-0 z-10">
        <div className="flex items-center">
            {backAction && (
                <button onClick={backAction} className="p-2 mr-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeft size={24} />
                </button>
            )}
            <div>
                <h1 className={`text-2xl font-bold ${title === 'Bloc de notas' ? 'text-4xl' : ''}`}>
                    {title}
                </h1>
                {subTitle && <p className="text-sm text-gray-500 dark:text-gray-400">{subTitle}</p>}
            </div>
        </div>
        {rightContent && <div className="flex items-center space-x-2">{rightContent}</div>}
    </header>
);

export default React.memo(Header);
