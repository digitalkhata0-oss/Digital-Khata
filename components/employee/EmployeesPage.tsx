
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { Employee } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { EmployeeCard } from './EmployeeCard';
import { EditEmployeeModal } from '../modals/EditEmployeeModal';
import { EmployeeStatsStrip } from './EmployeeStatsStrip';
import { EmployeeSearchControl } from './EmployeeSearchControl';

interface EmployeesPageProps {
    navigate: (page: string, param: string) => void;
    filterDesignation?: string;
}

const EmployeesPage: React.FC<EmployeesPageProps> = ({ navigate, filterDesignation }) => {
    const { employees } = useData();
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentDesignationFilter, setCurrentDesignationFilter] = useState(filterDesignation || 'All');

    useEffect(() => {
        if (filterDesignation) {
            setCurrentDesignationFilter(filterDesignation);
        } else {
            setCurrentDesignationFilter('All');
        }
    }, [filterDesignation]);

    const filteredEmployees = useMemo(() => {
        let result = employees.filter(emp => {
            const empDesignation = emp.designation || '';
            const empName = emp.name || '';
            const matchesDesignation = currentDesignationFilter === 'All' ? true : empDesignation === currentDesignationFilter;
            const searchLower = searchTerm.toLowerCase();
            const matchesSearch = empName.toLowerCase().includes(searchLower) || 
                                  (emp.mobile && String(emp.mobile).includes(searchTerm)) ||
                                  (emp.loginCode && String(emp.loginCode).includes(searchTerm)) ||
                                  empDesignation.toLowerCase().includes(searchLower);
            return matchesDesignation && matchesSearch;
        });

        // Default sort by Name (A-Z)
        return result.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'bn'));
    }, [employees, currentDesignationFilter, searchTerm]);

    const stats = useMemo(() => {
        return {
            total: employees.length,
            upperMan: employees.filter(e => e?.designation === 'Upper Man').length,
            soleMan: employees.filter(e => e?.designation === 'Sole Man').length,
            fittingMan: employees.filter(e => e?.designation === 'Fitting Man').length
        };
    }, [employees]);

    return (
        <div className="space-y-4 pb-32 animate-fadeIn relative max-w-7xl mx-auto px-2 md:px-4"> 
            
            {/* Header Section */}
            <div className="flex justify-between items-center pt-2 pb-1 gap-2">
                <div>
                    <h2 className="text-lg md:text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">সদস্য তালিকা</h2>
                    <p className="text-gray-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-0.5">
                        {currentDesignationFilter === 'All' ? 'মোট' : currentDesignationFilter}: <span className="text-blue-600 dark:text-blue-400 font-black">{toBengaliNumber(filteredEmployees.length)}</span> জন
                    </p>
                </div>
                
                <button 
                    onClick={() => navigate('add-employee', '')}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-xl shadow-md active:scale-95 transition-all"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M12 4v16m8-8H4"></path></svg>
                    <span className="font-bold text-[10px] md:text-xs uppercase tracking-wider">নতুন যোগ</span>
                </button>
            </div>

            {/* Department Filter Strip */}
            <EmployeeStatsStrip 
                stats={stats} 
                currentFilter={currentDesignationFilter} 
                onFilterChange={setCurrentDesignationFilter} 
            />

            {/* Search Control */}
            <EmployeeSearchControl 
                searchTerm={searchTerm} 
                onSearchChange={setSearchTerm} 
            />

            {/* Employee Grid - Optimized gap-2 for mobile */}
            <div className="min-h-[300px]">
                {filteredEmployees.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-3">
                        {filteredEmployees.map(emp => (
                            <EmployeeCard 
                                key={emp.id} 
                                employee={emp}
                                onClick={() => navigate('user-profile', emp.id)}
                                onEdit={() => setEditingEmployee(emp)}
                                onAddWork={() => navigate('add-work', emp.id)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-100 dark:border-gray-700">
                        <div className="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mb-3 text-gray-300">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                        <h3 className="text-sm font-bold text-gray-600 dark:text-gray-300">সদস্য পাওয়া যায়নি</h3>
                        <button 
                            onClick={() => navigate('add-employee', '')}
                            className="mt-3 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold"
                        >
                            নতুন যোগ করুন
                        </button>
                    </div>
                )}
            </div>

            {editingEmployee && (
                <EditEmployeeModal 
                    employee={editingEmployee}
                    onClose={() => setEditingEmployee(null)}
                />
            )}
        </div>
    );
};

export default EmployeesPage;
