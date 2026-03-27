
import React from 'react';
import { Employee } from '../../../types';

interface PortalHeaderProps {
    employee: Employee;
    onLogout: () => void;
}

export const PortalHeader: React.FC<PortalHeaderProps> = ({ employee, onLogout }) => {
    return (
        <div className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
            <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200">
                        <img src={employee.imageUrl} alt={employee.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-gray-800 dark:text-white leading-tight">{employee.name}</h2>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">{employee.designation}</p>
                    </div>
                </div>
                <button onClick={onLogout} className="text-red-500 p-2 rounded-full hover:bg-red-50 transition-colors">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                </button>
            </div>
        </div>
    );
};
