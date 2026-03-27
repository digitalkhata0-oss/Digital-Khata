
import React from 'react';
import { Employee } from '../../types';

interface EmployeeCardProps {
    employee: Employee;
    onClick: () => void;
    onEdit?: () => void;
    onAddWork?: () => void;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ employee, onClick, onEdit, onAddWork }) => {
    if (!employee) return null;
    
    return (
        <div 
            onClick={onClick}
            className="group relative bg-white dark:bg-gray-800 rounded-2xl p-3 border border-gray-100 dark:border-gray-700 cursor-pointer transition-all duration-300 hover:shadow-lg active:scale-[0.98] flex flex-col h-full justify-between w-full shadow-sm hover:border-blue-200 dark:hover:border-blue-900/50"
        >
            {/* Status Dot with Pulse Effect */}
            <span className="absolute top-3 right-3 flex h-2 w-2 z-10">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 ring-2 ring-white dark:ring-gray-800"></span>
            </span>

            {/* Content Container */}
            <div className="flex flex-col items-center w-full mb-3 flex-grow pt-2">
                {/* Avatar with Ring */}
                <div className="w-14 h-14 sm:w-16 sm:h-16 mb-3 relative shrink-0">
                    <div className="w-full h-full rounded-full p-0.5 bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-600 shadow-md group-hover:scale-105 transition-transform duration-300">
                        <div className="w-full h-full rounded-full border-2 border-white dark:border-gray-800 overflow-hidden bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                            {employee.imageUrl ? (
                                <img 
                                    src={employee.imageUrl} 
                                    alt={employee.name} 
                                    className="w-full h-full object-cover transition-opacity duration-300" 
                                    loading="lazy" 
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                        (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                                    }}
                                />
                            ) : null}
                            <span className={`text-xl sm:text-2xl font-bold text-gray-400 dark:text-gray-600 ${employee.imageUrl ? 'hidden' : ''}`}>
                                {(employee.name || '?').charAt(0)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Name & Role */}
                <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white text-center line-clamp-1 w-full leading-tight px-1 mb-1.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {employee.name}
                </h3>
                
                <div className="mb-2 w-full flex justify-center">
                    <DesignationBadge designation={employee.designation} />
                </div>
                
                {/* ID Badge */}
                {employee.loginCode && (
                    <div className="bg-gray-50 dark:bg-gray-700/50 px-2 py-1 rounded-md text-[10px] font-mono text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600 tracking-wider">
                        ID: {employee.loginCode}
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            {(onEdit || onAddWork) && (
                <div className={`w-full grid ${onAddWork && onEdit ? 'grid-cols-2' : 'grid-cols-1'} gap-2 mt-auto pt-3 border-t border-gray-100 dark:border-gray-700/50`}>
                    {onEdit && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); onEdit(); }}
                            className="py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-700/50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors w-full"
                        >
                            এডিট
                        </button>
                    )}
                    {onAddWork && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); onAddWork(); }}
                            className="py-2 bg-blue-600 text-white rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-md shadow-blue-500/20 hover:bg-blue-700 hover:shadow-blue-500/30 transition-all active:scale-95 w-full flex items-center justify-center gap-1.5"
                        >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            কাজ
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

const DesignationBadge: React.FC<{ designation: string }> = ({ designation }) => {
    let classes = 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800/30';
    
    if (designation === 'Upper Man') {
        classes = 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800/30';
    } else if (designation === 'Sole Man') {
        classes = 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-800/30';
    } else if (designation === 'Fitting Man') {
        classes = 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800/30';
    }

    return (
        <span className={`inline-flex px-2 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wide rounded-full border ${classes} max-w-full text-center leading-relaxed whitespace-nowrap`}>
            {designation}
        </span>
    );
};
