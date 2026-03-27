
import React from 'react';

interface SummaryFooterProps {
    total: number;
    advance: string;
    setAdvance: (val: string) => void;
    due: number;
    formatPrice: (num: number) => string;
    t: (key: string) => string;
    handleDownload: () => void;
    isSaving: boolean;
    printElement: (elementId: string, title: string) => void; // Added printElement prop
}

export const SummaryFooter: React.FC<SummaryFooterProps> = ({ total, advance, setAdvance, due, formatPrice, t, handleDownload, isSaving, printElement }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 sticky bottom-4 z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-100 dark:border-gray-600"><span className="text-gray-500 dark:text-gray-400 font-bold">{t('total')}</span><span className="text-2xl font-black text-gray-800 dark:text-gray-100">{formatPrice(total)}</span></div>
            <div className="flex justify-between items-center p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-800"><span className="text-blue-600 dark:text-blue-400 font-bold">{t('advance')}</span><input type="number" value={advance} onChange={e => setAdvance(e.target.value)} placeholder="0" className="w-32 text-right bg-transparent border-b-2 border-blue-200 focus:border-blue-500 font-bold text-2xl outline-none text-blue-700 dark:text-blue-300 placeholder-blue-200"/></div>
            <div className="flex justify-between items-center p-4 bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-800"><span className="text-red-600 dark:text-red-400 font-bold">{t('due')}</span><span className="text-2xl font-black text-red-600 dark:text-red-400">{formatPrice(due)}</span></div>
        </div>
        <div className="flex gap-4">
            <button onClick={() => printElement('memo-preview-container', 'Print Memo')} className="flex-1 py-4 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 rounded-2xl font-bold text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                প্রিন্ট প্রিভিউ
            </button>
            <button 
                onClick={handleDownload} 
                disabled={isSaving}
                className="flex-[2] py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-blue-500/30 hover:from-blue-700 hover:to-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
                {isSaving ? (
                    <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        সেভ হচ্ছে...
                    </>
                ) : (
                    <>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        সেভ এবং ডাউনলোড
                    </>
                )}
            </button>
        </div>
    </div>
);
