
import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { WorkRecord, Employee, UserData } from '../../../types';
import { toBengaliNumber } from '../../../utils/formatters';
import { useLanguage } from '../../../contexts/LanguageContext';

interface PortalHistoryProps {
    workRecords: WorkRecord[];
    employee: Employee;
    userData: UserData | null;
}

export const PortalHistory: React.FC<PortalHistoryProps> = ({ workRecords, employee, userData }) => {
    const { t } = useLanguage();
    const [viewMode, setViewMode] = useState<string>('last30');
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);

    const displayRecords = useMemo(() => {
        const cutoff = new Date();
        cutoff.setHours(0, 0, 0, 0);

        switch (viewMode) {
            case 'last15': cutoff.setDate(cutoff.getDate() - 15); break;
            case 'last30': cutoff.setDate(cutoff.getDate() - 30); break;
            case 'last3months': cutoff.setMonth(cutoff.getMonth() - 3); break;
            case 'last6months': cutoff.setMonth(cutoff.getMonth() - 6); break;
            case 'all': return workRecords;
            default: cutoff.setDate(cutoff.getDate() - 30);
        }

        return workRecords.filter(r => new Date(r.date) >= cutoff);
    }, [workRecords, viewMode]);

    const generatePDF = async (period: string) => {
        setShowReportModal(false); // Close modal immediately
        if (!employee || !userData) return;
        
        setIsGeneratingReport(true);
        try {
            // Filter records based on selected period for PDF
            const reportCutoff = new Date();
            reportCutoff.setHours(0, 0, 0, 0);
            let filteredForPdf = workRecords;

            if (period !== 'all') {
                if (period === 'last15') reportCutoff.setDate(reportCutoff.getDate() - 15);
                else if (period === 'last30') reportCutoff.setDate(reportCutoff.getDate() - 30);
                else if (period === 'last3months') reportCutoff.setMonth(reportCutoff.getMonth() - 3);
                else if (period === 'last6months') reportCutoff.setMonth(reportCutoff.getMonth() - 6);
                
                filteredForPdf = workRecords.filter(r => new Date(r.date) >= reportCutoff);
            }

            const { getEmployeeReportHTML } = await import('../../../utils/reports');
            const { generateEmployeeReportPDF } = await import('../../../utils/pdfUtils');

            const htmlContent = getEmployeeReportHTML(
                employee, 
                filteredForPdf, 
                userData, 
                'bn', 
                t
            );
            
            const container = document.getElementById('pdf-content-template');
            if (container) {
                container.innerHTML = htmlContent;
                await generateEmployeeReportPDF(employee, filteredForPdf, userData);
                container.innerHTML = '';
            }
        } catch (e) {
            console.error(e);
            alert("রিপোর্ট জেনারেট করা সম্ভব হয়নি।");
        } finally {
            setIsGeneratingReport(false);
        }
    };

    return (
        <div className="space-y-4 relative">
            <div className="flex flex-wrap justify-between items-center gap-3 bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide ml-1">কাজের ইতিহাস</h3>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setShowReportModal(true)}
                        disabled={isGeneratingReport || workRecords.length === 0}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                        {isGeneratingReport ? (
                            <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        )}
                        <span>PDF</span>
                    </button>
                    <select 
                        value={viewMode} 
                        onChange={(e) => setViewMode(e.target.value)}
                        className="px-3 py-1.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-xs font-bold outline-none text-gray-700 dark:text-gray-200"
                    >
                        <option value="last15">গত ১৫ দিন</option>
                        <option value="last30">গত ৩০ দিন</option>
                        <option value="last3months">গত ৩ মাস</option>
                        <option value="last6months">গত ৬ মাস</option>
                        <option value="all">সব সময়</option>
                    </select>
                </div>
            </div>

            {/* Records List */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                {displayRecords.length > 0 ? displayRecords.map(record => (
                    <div key={record.id} className="p-4 border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                            <span className="text-xs font-bold text-gray-400">{new Date(record.date).toLocaleDateString('bn-BD')}</span>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded">
                                ৳{toBengaliNumber(((record.quantity * record.ratePerPair) + (record.fittingQuantity * record.fittingRate)).toFixed(0))}
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <p className="font-bold text-sm text-gray-800 dark:text-gray-200">{record.workCategoryName}</p>
                            <div className="text-right text-xs text-gray-500">
                                <span>কাজ: {toBengaliNumber(record.quantity)}</span>
                                {record.fittingQuantity > 0 && <span className="ml-2">ফিটিং: {toBengaliNumber(record.fittingQuantity)}</span>}
                                {record.expense > 0 && <span className="ml-2 text-red-500 font-bold">খরচ: {toBengaliNumber(record.expense)}</span>}
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="p-10 text-center text-gray-400 text-xs">কোন রেকর্ড পাওয়া যায়নি</div>
                )}
            </div>

            {/* PDF Option Modal Popup (Using Portal to fix z-index/overflow issues) */}
            {showReportModal && createPortal(
                <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fadeIn" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
                    <div className="bg-white dark:bg-gray-800 w-full sm:w-full sm:max-w-xs rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-slideUp sm:animate-fadeIn">
                        <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-center relative">
                            <h3 className="font-bold text-lg">রিপোর্ট ডাউনলোড</h3>
                            <p className="text-xs opacity-80 mt-1">কত দিনের রিপোর্ট চান?</p>
                            <button 
                                onClick={() => setShowReportModal(false)}
                                className="absolute top-4 right-4 text-white/70 hover:text-white"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="p-4 grid gap-2 max-h-[60vh] overflow-y-auto">
                            <button onClick={() => generatePDF('last15')} className="py-3 px-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-700 dark:text-gray-200 font-bold text-sm text-left transition-colors flex justify-between items-center group">
                                গত ১৫ দিন
                                <span className="text-gray-400 group-hover:text-blue-500">⬇</span>
                            </button>
                            <button onClick={() => generatePDF('last30')} className="py-3 px-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-700 dark:text-gray-200 font-bold text-sm text-left transition-colors flex justify-between items-center group">
                                গত ৩০ দিন
                                <span className="text-gray-400 group-hover:text-blue-500">⬇</span>
                            </button>
                            <button onClick={() => generatePDF('last3months')} className="py-3 px-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-700 dark:text-gray-200 font-bold text-sm text-left transition-colors flex justify-between items-center group">
                                গত ৩ মাস
                                <span className="text-gray-400 group-hover:text-blue-500">⬇</span>
                            </button>
                            <button onClick={() => generatePDF('last6months')} className="py-3 px-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-700 dark:text-gray-200 font-bold text-sm text-left transition-colors flex justify-between items-center group">
                                গত ৬ মাস
                                <span className="text-gray-400 group-hover:text-blue-500">⬇</span>
                            </button>
                            <button onClick={() => generatePDF('all')} className="py-3 px-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-700 dark:text-gray-200 font-bold text-sm text-left transition-colors flex justify-between items-center group">
                                সব সময় (All Time)
                                <span className="text-gray-400 group-hover:text-blue-500">⬇</span>
                            </button>
                        </div>
                        <div className="p-4 border-t border-gray-100 dark:border-gray-700 sm:hidden">
                            <button onClick={() => setShowReportModal(false)} className="w-full py-3 bg-red-50 text-red-500 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors">বাতিল করুন</button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};
