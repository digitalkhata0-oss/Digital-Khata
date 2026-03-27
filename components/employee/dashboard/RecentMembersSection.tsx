import React from 'react';
import { Employee } from '../../../types';
import { EmployeeCard } from '../EmployeeCard';

interface RecentMembersSectionProps {
    employees: Employee[];
    onNavigate: (page: string, param?: string) => void;
}

export const RecentMembersSection: React.FC<RecentMembersSectionProps> = ({ employees, onNavigate }) => {
    return (
        <div className="px-1 pb-20">
            <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
                <div className="p-4 md:p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/20">
                    <h3 className="font-black text-gray-800 dark:text-gray-200 text-xs uppercase tracking-wider flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-emerald-500 rounded-full"></span>
                        সাম্প্রতিক সদস্য ({employees.length})
                    </h3>
                    <button 
                        onClick={() => onNavigate('employees')} 
                        className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-lg transition-colors hover:bg-emerald-100"
                    >
                        সব দেখুন
                    </button>
                </div>
                
                <div className="p-3 bg-gray-50/30 dark:bg-gray-900/10">
                    {employees.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {employees.map(emp => (
                                <EmployeeCard 
                                    key={emp.id} 
                                    employee={emp}
                                    onClick={() => onNavigate('user-profile', emp.id)}
                                    onAddWork={() => onNavigate('add-work', emp.id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 text-center">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-300">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            </div>
                            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">কোন সদস্য নেই</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
