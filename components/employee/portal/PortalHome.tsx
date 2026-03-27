
import React from 'react';
import { WorkRecord } from '../../../types';
import { toBengaliNumber } from '../../../utils/formatters';

interface PortalHomeProps {
    stats: {
        totalWork: number;
        totalFitting: number;
        totalExpense: number;
        totalBill: number;
        totalDue: number;
    };
    workRecords: WorkRecord[];
}

export const PortalHome: React.FC<PortalHomeProps> = ({ stats, workRecords }) => {
    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
                {/* Total Work */}
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-5 text-white shadow-lg">
                    <p className="text-xs font-bold text-blue-100 uppercase tracking-wide">মোট কাজ</p>
                    <p className="text-2xl font-black mt-1">{toBengaliNumber(stats.totalWork)}</p>
                </div>
                {/* Total Fitting */}
                <div className="bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl p-5 text-white shadow-lg">
                    <p className="text-xs font-bold text-purple-100 uppercase tracking-wide">মোট ফিটিং</p>
                    <p className="text-2xl font-black mt-1">{toBengaliNumber(stats.totalFitting)}</p>
                </div>
                {/* Total Bill (Gross) */}
                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg">
                    <p className="text-xs font-bold text-emerald-100 uppercase tracking-wide">মোট বিল</p>
                    <p className="text-2xl font-black mt-1">৳{toBengaliNumber(stats.totalBill.toFixed(0))}</p>
                </div>
                {/* Total Expense */}
                <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl p-5 text-white shadow-lg">
                    <p className="text-xs font-bold text-rose-100 uppercase tracking-wide">মোট খরচ</p>
                    <p className="text-2xl font-black mt-1">৳{toBengaliNumber(stats.totalExpense.toFixed(0))}</p>
                </div>
                
                {/* Total Due (Net Payable) - Full Width New Card */}
                <div className="col-span-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden transform transition-transform hover:scale-[1.02]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    <div className="relative z-10 flex justify-between items-center">
                        <div>
                            <p className="text-sm font-bold text-cyan-100 uppercase tracking-widest mb-1">মোট পাওনা (বর্তমান)</p>
                            <p className="text-4xl font-black">৳{toBengaliNumber(stats.totalDue.toFixed(0))}</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent List */}
            <div>
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">সাম্প্রতিক কাজ</h3>
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {workRecords.slice(0, 5).map(record => (
                        <div key={record.id} className="p-4 border-b border-gray-100 dark:border-gray-700 last:border-0 flex justify-between items-center">
                            <div>
                                <p className="font-bold text-sm text-gray-800 dark:text-gray-200">{record.workCategoryName}</p>
                                <p className="text-xs text-gray-500">{new Date(record.date).toLocaleDateString('bn-BD')}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-gray-800 dark:text-white">{toBengaliNumber(record.quantity)} ডজন</p>
                                <p className="text-xs font-bold text-emerald-600">
                                    ৳{toBengaliNumber(((record.quantity * record.ratePerPair) + (record.fittingQuantity * record.fittingRate)).toFixed(0))}
                                </p>
                                {record.expense > 0 && (
                                    <p className="text-[10px] font-bold text-red-500">খরচ: ৳{toBengaliNumber(record.expense)}</p>
                                )}
                            </div>
                        </div>
                    ))}
                    {workRecords.length === 0 && <p className="p-6 text-center text-xs text-gray-400">কোন রেকর্ড নেই</p>}
                </div>
            </div>
        </div>
    );
};
