
import React from 'react';
import { toBengaliNumber } from '../../../utils/formatters';

interface RecordsHeaderProps {
    recordCount: number;
    startDate: string;
    endDate: string;
    onStartDateChange: (val: string) => void;
    onEndDateChange: (val: string) => void;
    onExportCSV: () => void;
    onDownloadPDF: () => void;
}

export const RecordsHeader: React.FC<RecordsHeaderProps> = ({ 
    recordCount, 
    startDate,
    endDate,
    onStartDateChange,
    onEndDateChange,
    onExportCSV, 
    onDownloadPDF 
}) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-3 sticky top-0 z-10">
            <div className="w-full sm:w-auto flex justify-between items-center sm:block">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">কাজের তালিকা</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    {toBengaliNumber(recordCount)} টি রেকর্ড
                </p>
            </div>
            
            <div className="flex flex-wrap gap-2 w-full sm:w-auto items-center justify-between sm:justify-end">
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700 p-1 rounded-xl border border-gray-200 dark:border-gray-600 w-full sm:w-auto justify-between">
                    <input 
                        type="date" 
                        value={startDate} 
                        onChange={(e) => onStartDateChange(e.target.value)} 
                        className="p-1.5 bg-transparent text-xs md:text-sm font-medium focus:outline-none dark:text-white w-full max-w-[130px]"
                    />
                    <span className="text-gray-400">-</span>
                    <input 
                        type="date" 
                        value={endDate} 
                        onChange={(e) => onEndDateChange(e.target.value)} 
                        className="p-1.5 bg-transparent text-xs md:text-sm font-medium focus:outline-none dark:text-white w-full max-w-[130px]"
                    />
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                    <button 
                        onClick={onExportCSV} 
                        className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-green-500/30 active:scale-95 transition-transform flex items-center justify-center gap-2"
                        title="CSV ডাউনলোড"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        CSV
                    </button>
                    <button 
                        onClick={onDownloadPDF} 
                        className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-blue-500/30 active:scale-95 transition-transform flex items-center justify-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        PDF
                    </button>
                </div>
            </div>
        </div>
    );
};
