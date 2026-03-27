import React from 'react';
import { WorkRecord, Employee } from '../../../types';
import { MobileRecordCard } from './MobileRecordCard';

interface RecordsListMobileProps {
    records: WorkRecord[];
    employees: Employee[];
    onEdit: (rec: WorkRecord) => void;
    onDelete: (id: string) => void;
    formatDate: (date: string) => string;
}

export const RecordsListMobile: React.FC<RecordsListMobileProps> = ({ 
    records, 
    employees, 
    onEdit, 
    onDelete, 
    formatDate 
}) => {
    return (
        <div className="md:hidden space-y-3 px-1 pb-20">
            {records.length > 0 ? records.map(rec => (
                <MobileRecordCard 
                    key={rec.id}
                    record={rec}
                    employee={employees.find(e => e.id === rec.employeeId)}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    formatDate={formatDate}
                />
            )) : (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-gray-700">
                    <div className="w-14 h-14 bg-gray-50 dark:bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-300">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    </div>
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">কোন তথ্য পাওয়া যায়নি</p>
                </div>
            )}
        </div>
    );
};