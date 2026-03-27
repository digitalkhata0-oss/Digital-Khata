import React from 'react';
import { WorkRecord, Employee } from '../../../types';
import { toBengaliNumber } from '../../../utils/formatters';

interface RecordsTableProps {
    records: WorkRecord[];
    employees: Employee[];
    onEdit: (rec: WorkRecord) => void;
    onDelete: (id: string) => void;
    formatDate: (date: string) => string;
}

export const RecordsTable: React.FC<RecordsTableProps> = ({ 
    records, 
    employees, 
    onEdit, 
    onDelete, 
    formatDate 
}) => {
    return (
        <div className="hidden md:block bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">
                        <tr>
                            <th className="py-4 px-6 w-32">তারিখ</th>
                            <th className="py-4 px-6">কর্মচারী</th>
                            <th className="py-4 px-6 text-center">বিবরণ</th>
                            <th className="py-4 px-6 text-center">পরিমাণ</th>
                            <th className="py-4 px-6 text-right">বিল</th>
                            <th className="py-4 px-6 text-right">খরচ</th>
                            <th className="py-4 px-6 text-right">অ্যাকশন</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {records.length > 0 ? records.map(rec => {
                            const total = ((rec.quantity || 0) * (rec.ratePerPair || 0)) + ((rec.fittingQuantity || 0) * (rec.fittingRate || 0));
                            const employee = employees.find(e => e.id === rec.employeeId);
                            
                            return (
                                <tr key={rec.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group">
                                    <td className="py-4 px-6 font-medium text-gray-600 dark:text-gray-300 whitespace-nowrap">
                                        {formatDate(rec.date)}
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            {employee?.imageUrl ? (
                                                <img src={employee.imageUrl} alt="" className="w-8 h-8 rounded-full object-cover border border-gray-200" loading="lazy" />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                                                    {rec.employeeName.charAt(0)}
                                                </div>
                                            )}
                                            <span className="font-semibold text-gray-700 dark:text-gray-200">{rec.employeeName}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300">
                                            {rec.workCategoryName}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <div className="flex flex-col text-xs text-gray-500 dark:text-gray-400">
                                            {rec.quantity > 0 && <span>কাজ: <b className="text-gray-800 dark:text-gray-200">{toBengaliNumber(rec.quantity)}</b></span>}
                                            {rec.fittingQuantity > 0 && <span>ফিটিং: <b className="text-gray-800 dark:text-gray-200">{toBengaliNumber(rec.fittingQuantity)}</b></span>}
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-base">
                                            {toBengaliNumber(total.toFixed(2))}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        {rec.expense > 0 ? (
                                            <span className="font-bold text-rose-500 dark:text-rose-400">
                                                {toBengaliNumber(rec.expense.toFixed(2))}
                                            </span>
                                        ) : <span className="text-gray-300">-</span>}
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => onEdit(rec)} 
                                                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50"
                                                title="এডিট"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                            </button>
                                            <button 
                                                onClick={() => onDelete(rec.id)} 
                                                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50"
                                                title="ডিলিট"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan={7} className="py-12 text-center text-gray-400">
                                    এই মাসে কোন হিসাব পাওয়া যায়নি
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};