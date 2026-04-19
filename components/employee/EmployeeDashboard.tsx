import React, { useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { toBengaliNumber } from '../../utils/formatters';
import { ServiceCard } from '../ServiceCard';
import { UserPlus, Briefcase, FileText, Tags, Layers, Scissors, Hammer, Zap, Users } from 'lucide-react';
import { useDynamicModules } from '../../hooks/useDynamicModules';
import * as Icons from 'lucide-react';

interface EmployeeDashboardProps {
    onNavigate: (page: string, param?: string) => void;
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onNavigate }) => {
    const { employees, userData } = useData();
    const { modules } = useDynamicModules();
    const employeeModules = modules.filter(m => {
        if (!m.allowEmployees) return false;
        if (userData?.allowedModules) {
            return userData.allowedModules.includes(m.id);
        }
        return false;
    });

    const stats = useMemo(() => {
        return {
            total: employees.length,
            upperMan: employees.filter(e => e?.designation === 'Upper Man').length,
            soleMan: employees.filter(e => e?.designation === 'Sole Man').length,
            fittingMan: employees.filter(e => e?.designation === 'Fitting Man').length
        };
    }, [employees]);

    return (
        <div className="space-y-6 md:space-y-8 animate-fadeIn max-w-7xl mx-auto pb-20">
            
            {/* Header Section */}
            <div className="px-1 pt-2">
                <div className="flex justify-between items-end">
                    <div>
                        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase font-display">কর্মচারী ম্যানেজমেন্ট হাব</h2>
                        <p className="text-[10px] md:text-xs font-bold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">
                            টিম ম্যানেজমেন্ট পোর্টাল
                        </p>
                    </div>
                    <div className="text-right bg-white dark:bg-slate-900 p-2 md:p-3 rounded-xl md:rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                        <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">মোট সদস্য</p>
                        <p className="text-xl md:text-2xl font-black text-blue-600 dark:text-blue-400 leading-none font-display">{toBengaliNumber(stats.total)} <span className="text-[10px] md:text-xs font-bold text-slate-400">জন</span></p>
                    </div>
                </div>
            </div>

            {/* Quick Actions Bento Box */}
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-4 md:p-6 rounded-2xl shadow-sm border border-white/20 dark:border-slate-800/50 relative overflow-hidden group">
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-colors duration-700 pointer-events-none"></div>
                
                <div className="flex items-center justify-between mb-4 relative z-10">
                    <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 font-display">
                        <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                            <Zap className="w-4 h-4" />
                        </div>
                        কর্মচারী ম্যানেজমেন্ট
                    </h3>
                </div>
                
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 relative z-10">
                    <ServiceCard 
                        title="সব কর্মচারী দেখুন" 
                        color="bg-indigo-500"
                        icon={<Users />}
                        onClick={() => onNavigate('employees', 'All')}
                    />
                    <ServiceCard 
                        title="নতুন সদস্য" 
                        color="bg-blue-500"
                        icon={<UserPlus />}
                        onClick={() => onNavigate('add-employee')}
                    />
                    <ServiceCard 
                        title="কাজ যোগ" 
                        color="bg-emerald-500"
                        icon={<Briefcase />}
                        onClick={() => onNavigate('add-work')}
                    />
                    <ServiceCard 
                        title="কাজের রিপোর্ট" 
                        color="bg-purple-500"
                        icon={<FileText />}
                        onClick={() => onNavigate('all-records')}
                    />
                    <ServiceCard 
                        title="ক্যাটাগরি" 
                        color="bg-orange-500"
                        icon={<Tags />}
                        onClick={() => onNavigate('categories')}
                    />
                </div>
            </div>

            {/* Departments Bento Box */}
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-4 md:p-6 rounded-2xl shadow-sm border border-white/20 dark:border-slate-800/50 relative overflow-hidden group">
                <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors duration-700 pointer-events-none"></div>
                
                <div className="flex items-center justify-between mb-4 relative z-10">
                    <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 font-display">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                            <Layers className="w-4 h-4" />
                        </div>
                        বিভাগ সমূহ
                    </h3>
                    <button 
                        onClick={() => onNavigate('employees', 'All')} 
                        className="text-[9px] md:text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 rounded-full border border-indigo-100 dark:border-indigo-800 transition-all hover:bg-indigo-600 hover:text-white"
                    >
                        সব কর্মচারী
                    </button>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 relative z-10">
                    <ServiceCard 
                        title={`আপার ম্যান (${toBengaliNumber(stats.upperMan)})`} 
                        color="bg-indigo-500"
                        icon={<Scissors />}
                        onClick={() => onNavigate('department', 'Upper Man')}
                    />
                    <ServiceCard 
                        title={`সোলম্যান (${toBengaliNumber(stats.soleMan)})`} 
                        color="bg-amber-500"
                        icon={<Layers />}
                        onClick={() => onNavigate('department', 'Sole Man')}
                    />
                    <ServiceCard 
                        title={`ফিটিং ম্যান (${toBengaliNumber(stats.fittingMan)})`} 
                        color="bg-teal-500"
                        icon={<Hammer />}
                        onClick={() => onNavigate('department', 'Fitting Man')}
                    />
                </div>
            </div>

            {/* Dynamic Modules Bento Box */}
            {employeeModules.length > 0 && (
                <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-4 md:p-6 rounded-2xl shadow-sm border border-white/20 dark:border-slate-800/50 relative overflow-hidden group">
                    <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-colors duration-700 pointer-events-none"></div>
                    
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 font-display">
                            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                                <Icons.Box className="w-4 h-4" />
                            </div>
                            অন্যান্য সার্ভিস
                        </h3>
                    </div>
                    
                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 relative z-10">
                        {employeeModules.map(module => {
                            const IconComp = (Icons as any)[module.icon] || Icons.Box;
                            return (
                                <ServiceCard 
                                    key={module.id}
                                    title={module.name} 
                                    color="bg-cyan-500"
                                    icon={<IconComp />}
                                    onClick={() => onNavigate(`dynamic-${module.id}`)}
                                />
                            );
                        })}
                    </div>
                </div>
            )}

        </div>
    );
};

export default EmployeeDashboard;