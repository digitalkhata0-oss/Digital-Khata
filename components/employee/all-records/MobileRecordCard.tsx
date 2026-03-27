import React from 'react';
import { WorkRecord, Employee } from '../../../types';
import { toBengaliNumber } from '../../../utils/formatters';

interface MobileRecordCardProps {
    record: WorkRecord;
    employee?: Employee;
    onEdit: (rec: WorkRecord) => void;
    onDelete: (id: string) => void;
    formatDate: (date: string) => string;
}

export const MobileRecordCard: React.FC<MobileRecordCardProps> = ({ 
    record, 
    employee, 
    onEdit, 
    onDelete, 
    formatDate 
}) => {
    const total = ((record.quantity || 0) * (record.ratePerPair || 0)) + ((record.fittingQuantity || 0) * (record.fittingRate || 0));

    return (
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 relative animate-fadeIn flex flex-col gap-3">
            
            {/* Header: Name, Date, Amount */}
            <div className="flex justify-between items-start gap-3">
                <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-blue-500 to-purple-600 shrink-0">
                        <div className="w-full h-full rounded-full border-2 border-white dark:border-gray-800 overflow-hidden bg-gray-100">
                            {employee?.imageUrl ? (
                                <img src={employee.imageUrl} className="w-full h-full object-cover" loading="lazy" alt={employee.name} />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center font-black text-blue-600 text-xs">
                                    {record.employeeName.charAt(0)}
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Name & Date */}
                    <div className="min-w-0">
                        <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm truncate">{record.employeeName}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded-md">
                                {formatDate(record.date)}
                            </span>
                            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded-md truncate max-w-[100px]">
                                {record.workCategoryName}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Amount */}
                <div className="text-right shrink-0">
                    <p className="font-black text-lg text-emerald-600 dark:text-emerald-400">
                        {toBengaliNumber(total.toFixed(0))}
                        <span className="text-[10px] ml-0.5">৳</span>
                    </p>
                </div>
            </div>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-2">
                {record.quantity > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-700/30 p-2 rounded-xl border border-gray-100 dark:border-gray-700 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">কাজ</span>
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-200">{toBengaliNumber(record.quantity)}</span>
                    </div>
                )}
                {record.fittingQuantity > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-700/30 p-2 rounded-xl border border-gray-100 dark:border-gray-700 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">ফিটিং</span>
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-200">{toBengaliNumber(record.fittingQuantity)}</span>
                    </div>
                )}
                {record.expense > 0 && (
                    <div className="col-span-2 bg-rose-50 dark:bg-rose-900/10 p-2 rounded-xl border border-rose-100 dark:border-rose-900/30 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-rose-500 uppercase">খরচ</span>
                        <span className="text-xs font-bold text-rose-600 dark:text-rose-400">-{toBengaliNumber(record.expense)} ৳</span>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
                <button 
                    onClick={() => onEdit(record)} 
                    className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-gray-200 dark:hover:bg-gray-600 transition-all active:scale-95"
                >
                    এডিট
                </button>
                <button 
                    onClick={() => onDelete(record.id)} 
                    className="flex-1 py-2.5 bg-red-50 dark:bg-red-900/10 text-red-500 dark:text-red-400 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-red-100 dark:hover:bg-red-900/30 transition-all active:scale-95"
                >
                    ডিলিট
                </button>
            </div>
        </div>
    );
};