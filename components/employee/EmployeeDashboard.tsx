import React, { useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { toBengaliNumber } from '../../utils/formatters';
import { DepartmentSection } from './dashboard/DepartmentSection';
import { QuickActionsSection } from './dashboard/QuickActionsSection';
import { RecentMembersSection } from './dashboard/RecentMembersSection';

interface EmployeeDashboardProps {
    onNavigate: (page: string, param?: string) => void;
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onNavigate }) => {
    const { employees } = useData();

    const stats = useMemo(() => {
        return {
            total: employees.length,
            upperMan: employees.filter(e => e?.designation === 'Upper Man').length,
            soleMan: employees.filter(e => e?.designation === 'Sole Man').length,
            fittingMan: employees.filter(e => e?.designation === 'Fitting Man').length
        };
    }, [employees]);

    const recentEmployees = useMemo(() => {
        return [...employees].sort((a, b) => (b.id > a.id ? 1 : -1)).slice(0, 5);
    }, [employees]);

    return (
        <div className="space-y-6 md:space-y-8 animate-fadeIn max-w-full pb-20">
            
            {/* Header Section - High Contrast */}
            <div className="px-1 pt-2">
                <div className="flex justify-between items-end">
                    <div>
                        <h2 className="text-2xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">কর্মচারী হাব</h2>
                        <p className="text-[10px] md:text-xs font-bold text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-widest">
                            টিম ম্যানেজমেন্ট পোর্টাল
                        </p>
                    </div>
                    <div className="text-right bg-white dark:bg-gray-800 p-2 md:p-3 rounded-xl md:rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                        <p className="text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">মোট সদস্য</p>
                        <p className="text-xl md:text-2xl font-black text-blue-600 dark:text-blue-400 leading-none">{toBengaliNumber(stats.total)} <span className="text-[10px] md:text-xs font-bold text-gray-400">জন</span></p>
                    </div>
                </div>
            </div>

            {/* Department Section (Horizontal Scroll) */}
            <DepartmentSection stats={stats} onNavigate={onNavigate} />

            {/* Action Menu (Grid) */}
            <QuickActionsSection onNavigate={onNavigate} />

            {/* Recent Members Section */}
            <RecentMembersSection employees={recentEmployees} onNavigate={onNavigate} />
            
        </div>
    );
};

export default EmployeeDashboard;