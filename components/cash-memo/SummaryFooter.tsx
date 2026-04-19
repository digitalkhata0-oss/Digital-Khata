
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
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex justify-between items-center p-5 bg-slate-50/50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-200/50 dark:border-slate-700/50">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t('total')}</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white font-display">{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between items-center p-5 bg-blue-500/10 rounded-[2rem] border border-blue-500/20">
                <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-widest">{t('advance')}</span>
                <input 
                    type="number" 
                    value={advance} 
                    onChange={e => setAdvance(e.target.value)} 
                    placeholder="0" 
                    className="w-32 text-right bg-transparent border-b-2 border-blue-500/20 focus:border-blue-500 font-black text-2xl outline-none text-blue-700 dark:text-blue-300 placeholder-blue-500/30 transition-colors font-display"
                />
            </div>
            <div className="flex justify-between items-center p-5 bg-rose-500/10 rounded-[2rem] border border-rose-500/20">
                <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold uppercase tracking-widest">{t('due')}</span>
                <span className="text-2xl font-black text-rose-600 dark:text-rose-400 font-display">{formatPrice(due)}</span>
            </div>
        </div>
        <div className="flex gap-4">
            <button 
                onClick={() => printElement('memo-preview-container', 'Print Memo')} 
                className="flex-1 py-5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-[2rem] font-bold text-sm uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-3 shadow-inner"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                প্রিন্ট
            </button>
            <button 
                onClick={handleDownload} 
                disabled={isSaving}
                className="flex-[2] py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-[2rem] font-bold text-sm uppercase tracking-widest shadow-xl shadow-blue-500/30 hover:from-blue-700 hover:to-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-70"
            >
                {isSaving ? (
                    <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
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
