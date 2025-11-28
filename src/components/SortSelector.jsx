import React from 'react';
import { ListOrdered } from 'lucide-react';
import { SORT_CRITERIA } from '../utils/constants';

const SortSelector = ({ sortCriteria, setSortCriteria }) => {
    const criteriaOptions = [
        { key: SORT_CRITERIA.UPDATED_DESC, label: 'Modificación (Reciente)' },
        { key: SORT_CRITERIA.CREATED_DESC, label: 'Creación (Reciente)' },
        { key: SORT_CRITERIA.TITLE_ASC, label: 'Nombre (A-Z)' },
    ];
    
    return (
        <div className="relative">
            <select
                value={sortCriteria}
                onChange={(e) => setSortCriteria(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-sm rounded-lg p-2 pr-8 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
            >
                {criteriaOptions.map(option => (
                    <option key={option.key} value={option.key}>
                        {option.label}
                    </option>
                ))}
            </select>
            <ListOrdered size={16} className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-500 dark:text-gray-400" />
        </div>
    );
};

export default React.memo(SortSelector);
