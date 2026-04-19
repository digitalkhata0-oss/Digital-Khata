
import React from 'react';
import { useData } from '../../contexts/DataContext';
import { toBengaliNumber } from '../../utils/formatters';

interface DepartmentDashboardProps {
    designation: string;
    onNavigate: (page: string, param?: string) => void;
}

const DepartmentDashboard: React.FC<DepartmentDashboardProps> = ({ designation, onNavigate }) => {
    const { employees, workRecords } = useData();

    // Filter data based on designation
    const deptEmployees = employees.filter(e => e?.designation === designation);
    const deptEmployeeIds = deptEmployees.map(e => e.id);
    
    // Calculate current month stats
    const currentMonth = new Date().toISOString().slice(0, 7);
    const deptWorkRecords = workRecords.filter(r => 
        deptEmployeeIds.includes(r.employeeId) && 
        r.date.startsWith(currentMonth)
    );

    const totalWork = deptWorkRecords.reduce((sum, r) => sum + (r.quantity || 0), 0);
    const totalFitting = deptWorkRecords.reduce((sum, r) => sum + (r.fittingQuantity || 0), 0);
    const totalBill = deptWorkRecords.reduce((sum, r) => sum + ((r.quantity * r.ratePerPair) + (r.fittingQuantity * r.fittingRate)), 0);

    // Color theme based on designation
    const getTheme = () => {
        switch(designation) {
            case 'Upper Man': return { 
                bg: 'bg-indigo-600', 
                light: 'bg-indigo-50 text-indigo-700', 
                border: 'border-indigo-200',
                gradient: 'from-indigo-500 to-purple-600'
            };
            case 'Sole Man': return { 
                bg: 'bg-orange-600', 
                light: 'bg-orange-50 text-orange-700', 
                border: 'border-orange-200',
                gradient: 'from-orange-500 to-amber-600'
            };
            case 'Fitting Man': return { 
                bg: 'bg-emerald-600', 
                light: 'bg-emerald-50 text-emerald-700', 
                border: 'border-emerald-200',
                gradient: 'from-emerald-500 to-teal-600'
            };
            default: return { 
                bg: 'bg-blue-600', 
                light: 'bg-blue-50 text-blue-700', 
                border: 'border-blue-200',
                gradient: 'from-blue-500 to-cyan-600'
            };
        }
    };

    const theme = getTheme();
    const showFitting = designation !== 'Upper Man';

    return (
        <div className="space-y-4 md:space-y-5 px-1 md:px-0">
            {/* Compact Header Card */}
            <div className={`rounded-3xl md:rounded-2xl p-5 md:p-6 text-white shadow-lg relative overflow-hidden bg-gradient-to-r ${theme.gradient}`}>
                <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-end gap-4">
                    <div>
                        <h2 className="text-xl md:text-2xl font-bold">{designation} ড্যাশবোর্ড</h2>
                        <p className="opacity-90 text-xs md:text-sm">সক্রিয় সদস্য: {toBengaliNumber(deptEmployees.length)} জন</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 md:gap-3">
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl md:rounded-lg px-3 md:px-4 py-2 text-center border border-white/10 flex-grow sm:flex-grow-0">
                            <p className="text-[9px] md:text-[10px] opacity-80 uppercase font-bold">কাজ</p>
                            <p className="text-lg md:text-xl font-bold leading-none">{toBengaliNumber(totalWork)}</p>
                        </div>
                        {showFitting && (
                            <div className="bg-white/20 backdrop-blur-sm rounded-xl md:rounded-lg px-3 md:px-4 py-2 text-center border border-white/10 flex-grow sm:flex-grow-0">
                                <p className="text-[9px] md:text-[10px] opacity-80 uppercase font-bold">ফিটিং</p>
                                <p className="text-lg md:text-xl font-bold leading-none">{toBengaliNumber(totalFitting)}</p>
                            </div>
                        )}
                        <div className="bg-white/20 backdrop-blur-sm rounded-xl md:rounded-lg px-3 md:px-4 py-2 text-center border border-white/10 min-w-[80px] flex-grow sm:flex-grow-0">
                            <p className="text-[9px] md:text-[10px] opacity-80 uppercase font-bold">বিল</p>
                            <p className="text-lg md:text-xl font-bold leading-none">{toBengaliNumber(totalBill.toFixed(0))}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                <button 
                    onClick={() => onNavigate('add-work', designation)}
                    className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 hover:shadow-md transition-shadow group"
                >
                    <div className={`p-3 rounded-lg ${theme.light} group-hover:scale-110 transition-transform`}>
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                    </div>
                    <div className="text-left">
                        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">নতুন কাজ যোগ</h3>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">{designation} এর হিসাব</p>
                    </div>
                </button>

                <button 
                    onClick={() => onNavigate('employees', designation)}
                    className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 hover:shadow-md transition-shadow group"
                >
                    <div className={`p-3 rounded-lg ${theme.light} group-hover:scale-110 transition-transform`}>
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    <div className="text-left">
                        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">কর্মচারী তালিকা</h3>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">সকল {designation} দেখুন</p>
                    </div>
                </button>

                <button 
                    onClick={() => onNavigate('all-records', designation)}
                    className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 hover:shadow-md transition-shadow group"
                >
                    <div className={`p-3 rounded-lg ${theme.light} group-hover:scale-110 transition-transform`}>
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <div className="text-left">
                        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">রিপোর্ট</h3>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">{designation} এর রিপোর্ট</p>
                    </div>
                </button>
            </div>

            {/* Recent Employees Horizontal Scroll */}
            <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">সক্রিয় {designation}</h3>
                    <button onClick={() => onNavigate('employees', designation)} className="text-xs text-blue-600 font-bold bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded">সব দেখুন</button>
                </div>
                
                <div className="flex gap-4 overflow-x-auto pb-1 no-scrollbar -mx-2 px-2 md:mx-0 md:px-0">
                    {deptEmployees.length > 0 ? deptEmployees.map(emp => (
                        <div 
                            key={emp.id} 
                            onClick={() => onNavigate('user-profile', emp.id)}
                            className="flex flex-col items-center min-w-[60px] cursor-pointer group"
                        >
                            <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-gray-200 to-gray-300 group-hover:from-blue-500 group-hover:to-purple-500 transition-colors">
                                <img src={emp.imageUrl} alt={emp.name} className="w-full h-full rounded-full object-cover border-2 border-white dark:border-gray-800" loading="lazy" />
                            </div>
                            <span className="text-[10px] font-bold mt-1 text-center truncate w-16 text-gray-700 dark:text-gray-300">{emp.name.split(' ')[0]}</span>
                        </div>
                    )) : (
                        <p className="text-xs text-gray-500">কোন কর্মচারী নেই</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DepartmentDashboard;