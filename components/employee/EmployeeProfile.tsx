
import React, { useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { toBengaliNumber } from '../../utils/formatters';

interface EmployeeProfileProps {
    employeeId: string;
    onBack: () => void;
}

export const EmployeeProfile: React.FC<EmployeeProfileProps> = ({ employeeId, onBack }) => {
    const { employees, workRecords } = useData();
    
    const employee = employees.find(e => e.id === employeeId);

    // Get Employee Records sorted by date (newest first)
    const empRecords = useMemo(() => {
        return workRecords
            .filter(r => r.employeeId === employeeId)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [workRecords, employeeId]);

    // Calculate Statistics
    const stats = useMemo(() => {
        let totalWork = 0;
        let totalFitting = 0;
        let totalBill = 0;
        let totalExpense = 0;

        empRecords.forEach(rec => {
            const workAmount = (rec.quantity || 0) * (rec.ratePerPair || 0);
            const fittingAmount = (rec.fittingQuantity || 0) * (rec.fittingRate || 0);
            
            totalWork += (rec.quantity || 0);
            totalFitting += (rec.fittingQuantity || 0);
            totalBill += (workAmount + fittingAmount);
            totalExpense += (rec.expense || 0);
        });

        return { totalWork, totalFitting, totalBill, totalExpense, netPayable: totalBill - totalExpense };
    }, [empRecords]);

    if (!employee) return null;

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen pb-10 animate-fadeIn">
            {/* Header / Navigation */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30 px-4 py-3 flex items-center gap-3 shadow-sm">
                <button 
                    onClick={onBack}
                    className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </button>
                <h2 className="text-lg font-bold text-gray-800 dark:text-white">প্রোফাইল ডিটেইলস</h2>
            </div>

            <div className="max-w-3xl mx-auto p-4 space-y-6">
                
                {/* Profile Info Card */}
                <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    
                    <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                        <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-blue-500 to-purple-500 shrink-0">
                            <div className="w-full h-full rounded-full border-4 border-white dark:border-gray-800 overflow-hidden bg-gray-100">
                                <img 
                                    src={employee.imageUrl} 
                                    alt={employee.name} 
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = `https://placehold.co/200x200/e2e8f0/64748b?text=${employee.name.charAt(0)}`;
                                    }}
                                />
                            </div>
                        </div>
                        
                        <div className="text-center md:text-left flex-1">
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">{employee.name}</h1>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                                <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 text-xs font-bold rounded-lg border border-blue-100 dark:border-blue-800">
                                    {employee.designation}
                                </span>
                                {employee.loginCode && (
                                    <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-mono font-bold rounded-lg">
                                        ID: {employee.loginCode}
                                    </span>
                                )}
                            </div>
                            {employee.mobile && (
                                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start gap-1">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                    {employee.mobile}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                        <p className="text-xs text-gray-500 font-bold uppercase">মোট কাজ</p>
                        <p className="text-xl font-black text-gray-800 dark:text-white mt-1">{toBengaliNumber(stats.totalWork)}</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                        <p className="text-xs text-gray-500 font-bold uppercase">মোট ফিটিং</p>
                        <p className="text-xl font-black text-gray-800 dark:text-white mt-1">{toBengaliNumber(stats.totalFitting)}</p>
                    </div>
                    <div className="bg-emerald-50 dark:bg-emerald-900/10 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-800 shadow-sm">
                        <p className="text-xs text-emerald-600 font-bold uppercase">মোট আয়</p>
                        <p className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1">৳{toBengaliNumber(stats.totalBill.toFixed(0))}</p>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-2xl border border-blue-100 dark:border-blue-800 shadow-sm">
                        <p className="text-xs text-blue-600 font-bold uppercase">নীট পাওনা</p>
                        <p className="text-xl font-black text-blue-700 dark:text-blue-400 mt-1">৳{toBengaliNumber(stats.netPayable.toFixed(0))}</p>
                    </div>
                </div>

                {/* Work History */}
                <div>
                    <h3 className="text-sm font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4 ml-1">কাজের ইতিহাস</h3>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
                        {empRecords.length > 0 ? empRecords.map((record, index) => (
                            <div key={record.id} className="p-4 border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <p className="font-bold text-sm text-gray-800 dark:text-gray-200">{record.workCategoryName}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{toBengaliNumber(new Date(record.date).toLocaleDateString('bn-BD'))}</p>
                                    </div>
                                    <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-bold px-2 py-1 rounded">
                                        ৳{toBengaliNumber(((record.quantity * record.ratePerPair) + (record.fittingQuantity * record.fittingRate)).toFixed(0))}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                                    <span>কাজ: <b className="text-gray-800 dark:text-gray-300">{toBengaliNumber(record.quantity)}</b></span>
                                    {record.fittingQuantity > 0 && (
                                        <>
                                            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                            <span>ফিটিং: <b className="text-gray-800 dark:text-gray-300">{toBengaliNumber(record.fittingQuantity)}</b></span>
                                        </>
                                    )}
                                    {record.expense > 0 && (
                                        <>
                                            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                            <span className="text-red-500">খরচ: <b>{toBengaliNumber(record.expense)}</b></span>
                                        </>
                                    )}
                                </div>
                            </div>
                        )) : (
                            <div className="py-12 text-center">
                                <p className="text-gray-400 text-sm">কোন কাজের রেকর্ড নেই</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
