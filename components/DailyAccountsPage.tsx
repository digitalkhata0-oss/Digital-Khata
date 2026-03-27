import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { toBengaliNumber, toDevanagariNumber } from '../utils/formatters';
import { generateDailyReportPDF } from '../utils/pdfUtils';
import { printElement } from '../utils/printUtils';
import { useLanguage } from '../contexts/LanguageContext';
import { getDailyReportHTML } from '../utils/reports/dailyReport';
import { DailyCategoryModal } from './modals/DailyCategoryModal';

const DailyAccountsPage: React.FC = () => {
    const { dailyRecords, addDailyRecordsBatch, deleteDailyRecord, userData, dailyCategories } = useData();
    const { t, language } = useLanguage();
    const today = new Date().toISOString().split('T')[0];
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(today);
    
    const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income'); 
    const [entryType, setEntryType] = useState<'income' | 'expense'>('income'); 
    // State now holds categoryId and optional note instead of just description
    const [entries, setEntries] = useState([{ categoryId: '', note: '', amount: '' }]);
    const [isSaving, setIsSaving] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

    // Filter categories based on current entry type
    const availableCategories = dailyCategories.filter(c => c.type === entryType);

    const recordsInRange = dailyRecords
        .filter(r => r.date >= startDate && r.date <= endDate)
        .sort((a, b) => {
            if (a.date !== b.date) return b.date.localeCompare(a.date);
            return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
        });

    const { totalIncome, totalExpense, netBalance } = recordsInRange.reduce((acc, rec) => {
        if (rec.type === 'income') acc.totalIncome += rec.amount;
        else acc.totalExpense += rec.amount;
        acc.netBalance = acc.totalIncome - acc.totalExpense;
        return acc;
    }, { totalIncome: 0, totalExpense: 0, netBalance: 0 });

    const handleAddRow = () => {
        setEntries([...entries, { categoryId: '', note: '', amount: '' }]);
    };

    const handleRemoveRow = (index: number) => {
        const newEntries = entries.filter((_, i) => i !== index);
        setEntries(newEntries.length ? newEntries : [{ categoryId: '', note: '', amount: '' }]);
    };

    const handleEntryChange = (index: number, field: 'categoryId' | 'note' | 'amount', value: string) => {
        const newEntries = [...entries];
        (newEntries[index] as any)[field] = value;
        setEntries(newEntries);
    };

    const handleSaveRecords = async () => {
        // Validation: Category ID is required, amount should be valid
        const validRecords = entries.filter(e => e.categoryId && parseFloat(e.amount) > 0);
        
        if (validRecords.length === 0) {
            alert('দয়া করে ক্যাটাগরি সিলেক্ট করুন এবং টাকার পরিমাণ দিন।');
            return;
        }

        setIsSaving(true);
        try {
            const formattedRecords = validRecords.map(e => {
                const category = dailyCategories.find(c => c.id === e.categoryId);
                const categoryName = category ? category.name : 'Unknown';
                // Combine Category Name and Note for the description field (Backward compatibility)
                const finalDescription = e.note.trim() ? `${categoryName} - ${e.note.trim()}` : categoryName;

                return {
                    categoryId: e.categoryId,
                    description: finalDescription,
                    amount: parseFloat(e.amount) || 0,
                    type: entryType,
                    date: today
                };
            });

            await addDailyRecordsBatch(formattedRecords);
            setEntries([{ categoryId: '', note: '', amount: '' }]);
            setActiveTab(entryType);
        } catch (error) {
            console.error(error);
            alert('সেভ করা যায়নি।');
        } finally {
            setIsSaving(false);
        }
    };
    
    const formatNumber = (num: number) => {
        if (language === 'bn') return toBengaliNumber(num.toFixed(2));
        if (language === 'hi') return toDevanagariNumber(num.toFixed(2));
        return num.toFixed(2);
    };

    const formatDate = (date: string) => {
        if (language === 'bn') return toBengaliNumber(date);
        if (language === 'hi') return toDevanagariNumber(date);
        return date;
    };

    useEffect(() => {
        try {
            const container = document.getElementById('daily-report-preview-container');
            if (container) {
                container.innerHTML = getDailyReportHTML(
                    userData, startDate, endDate, recordsInRange, { totalIncome, totalExpense, netBalance }, language, t
                );
            }
        } catch (e) {
            console.error("Failed to generate daily report HTML", e);
        }
    }, [startDate, endDate, dailyRecords, userData, recordsInRange, language, totalIncome, totalExpense, netBalance, t]);
    
    const activeList = recordsInRange.filter(r => r.type === activeTab);

    return (
        <div className="page space-y-6 pb-24 max-w-6xl mx-auto">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
                
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div>
                        <p className="text-blue-100 text-base font-medium mb-1">{t('net_balance')}</p>
                        <h2 className="text-5xl font-bold mb-1">{formatNumber(netBalance)} <span className="text-2xl font-normal opacity-70">৳</span></h2>
                    </div>
                    
                    <div className="flex gap-4">
                        <div className="flex-1 bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 rounded-full bg-green-400 flex items-center justify-center">
                                    <svg className="w-3.5 h-3.5 text-green-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 14l-7 7m0 0l-7-7m7 7V3" transform="rotate(180 12 12)" /></svg>
                                </div>
                                <span className="text-sm font-bold text-blue-50">{t('income')}</span>
                            </div>
                            <p className="text-2xl font-bold truncate">{formatNumber(totalIncome)}</p>
                        </div>
                        <div className="flex-1 bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                             <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 rounded-full bg-red-400 flex items-center justify-center">
                                    <svg className="w-3.5 h-3.5 text-red-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                                </div>
                                <span className="text-sm font-bold text-blue-50">{t('expense')}</span>
                            </div>
                            <p className="text-2xl font-bold truncate">{formatNumber(totalExpense)}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 h-fit">
                    <div className="flex bg-gray-100 dark:bg-gray-700 rounded-full p-1.5 mb-6">
                        <button 
                            onClick={() => { setEntryType('income'); setEntries([{ categoryId: '', note: '', amount: '' }]); }}
                            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition-all ${entryType === 'income' ? 'bg-green-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-300'}`}
                        >
                            {t('income')}
                        </button>
                        <button 
                            onClick={() => { setEntryType('expense'); setEntries([{ categoryId: '', note: '', amount: '' }]); }}
                            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition-all ${entryType === 'expense' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-300'}`}
                        >
                            {t('expense')}
                        </button>
                    </div>

                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                            {entryType === 'income' ? 'আয়ের' : 'ব্যয়ের'} বিবরণ যোগ করুন
                        </h3>
                        <button 
                            onClick={() => setIsCategoryModalOpen(true)}
                            className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg border border-blue-100 dark:border-blue-800 hover:bg-blue-100 transition-colors"
                        >
                            + ক্যাটাগরি তৈরি
                        </button>
                    </div>

                    <div className="space-y-4">
                        {entries.map((entry, index) => (
                            <div key={index} className="flex flex-col gap-2 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                                <div className="flex gap-2">
                                    <div className="flex-[2] relative">
                                        <select 
                                            value={entry.categoryId}
                                            onChange={e => handleEntryChange(index, 'categoryId', e.target.value)}
                                            className="w-full p-3.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-base focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white appearance-none"
                                        >
                                            <option value="" disabled>ক্যাটাগরি সিলেক্ট করুন</option>
                                            {availableCategories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-[100px]">
                                        <input 
                                            type="number" 
                                            inputMode="decimal"
                                            placeholder="৳ 0.00"
                                            value={entry.amount}
                                            onChange={e => handleEntryChange(index, 'amount', e.target.value)}
                                            className="w-full p-3.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-lg font-bold text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none text-center"
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        placeholder="নোট / বিস্তারিত (অপশনাল)"
                                        value={entry.note}
                                        onChange={e => handleEntryChange(index, 'note', e.target.value)}
                                        className="flex-[3] p-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white"
                                    />
                                    {entries.length > 1 && (
                                        <button onClick={() => handleRemoveRow(index)} className="px-3 bg-red-50 text-red-500 rounded-xl border border-red-100 hover:bg-red-100 transition-colors flex-shrink-0">
                                            &times;
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                        
                        <div className="flex gap-3 pt-2">
                            <button onClick={handleAddRow} className="px-5 py-3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl font-bold text-xl active:bg-gray-200 transition-colors hover:bg-gray-200 dark:hover:bg-gray-600 tooltip" title="আরও যোগ করুন">+</button>
                            <button 
                                onClick={handleSaveRecords} 
                                disabled={isSaving}
                                className={`flex-1 py-3 text-white rounded-xl font-bold text-base shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 ${entryType === 'income' ? 'bg-green-600 shadow-green-500/30 hover:bg-green-700' : 'bg-red-600 shadow-red-500/30 hover:bg-red-700'} disabled:opacity-70 disabled:cursor-not-allowed`}
                            >
                                {isSaving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> সেভ হচ্ছে...</> : (entryType === 'income' ? t('save_income') : t('save_expense'))}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-[500px] lg:h-auto">
                     <div className="flex flex-col sm:flex-row justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700 gap-3 bg-gray-50 dark:bg-gray-800/50">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">লেনদেনের তালিকা</h3>
                        <div className="flex items-center gap-2 text-sm bg-white dark:bg-gray-900 p-1 rounded-lg border border-gray-200 dark:border-gray-600">
                            <input type="date" value={startDate} onChange={e => { setStartDate(e.target.value); if(e.target.value > endDate) setEndDate(e.target.value); }} className="p-1 bg-transparent outline-none w-28 text-center" />
                            <span className="text-gray-400">-</span>
                            <input type="date" value={endDate} min={startDate} onChange={e => setEndDate(e.target.value)} className="p-1 bg-transparent outline-none w-28 text-center" />
                        </div>
                     </div>

                     <div className="flex border-b border-gray-200 dark:border-gray-700">
                        <button 
                            onClick={() => setActiveTab('income')}
                            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'income' ? 'border-green-500 text-green-600 bg-green-50/50 dark:bg-green-900/10' : 'border-transparent text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
                        >
                            {t('income')} ({recordsInRange.filter(r=>r.type==='income').length})
                        </button>
                        <button 
                            onClick={() => setActiveTab('expense')}
                            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'expense' ? 'border-red-500 text-red-600 bg-red-50/50 dark:bg-green-900/10' : 'border-transparent text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
                        >
                            {t('expense')} ({recordsInRange.filter(r=>r.type==='expense').length})
                        </button>
                     </div>

                     <div className="p-3 space-y-2 overflow-y-auto flex-1">
                        {activeList.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-3">
                                    <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                                </div>
                                <p>{t('no_data')}</p>
                            </div>
                        ) : (
                            activeList.map((rec) => (
                                <div key={rec.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 flex justify-between items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group">
                                    <div className="flex items-center gap-4 overflow-hidden">
                                        <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${rec.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                            {rec.type === 'income' ? 
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 11l5-5m0 0l5 5m-5-5v12" /></svg> :
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 13l-5 5m0 0l-5-5m5 5V6" /></svg>
                                            }
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-gray-800 dark:text-gray-200 text-sm break-words">{rec.description}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">{formatDate(rec.date)}</p>
                                        </div>
                                    </div>
                                    <div className="text-right flex-shrink-0 flex flex-col items-end">
                                        <p className={`font-bold text-base ${rec.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                            {rec.type === 'income' ? '+' : '-'}{formatNumber(rec.amount)}
                                        </p>
                                        <button onClick={() => deleteDailyRecord(rec.id)} className="text-xs text-red-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity hover:underline">ডিলিট</button>
                                    </div>
                                </div>
                            ))
                        )}
                     </div>
                </div>
            </div>

             <div className="grid grid-cols-2 gap-6 mt-6">
                <button onClick={() => generateDailyReportPDF(startDate, endDate, userData?.factoryName || 'Digital Khata')} className="py-4 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-xl font-bold text-base border border-blue-100 dark:border-blue-800 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    PDF ডাউনলোড
                </button>
                <button onClick={() => printElement('daily-report-preview-container', `Report`)} className="py-4 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 rounded-xl font-bold text-base border border-gray-200 dark:border-gray-600 hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                    প্রিন্ট
                </button>
             </div>

             {isCategoryModalOpen && (
                 <DailyCategoryModal 
                    type={entryType} 
                    onClose={() => setIsCategoryModalOpen(false)} 
                 />
             )}
        </div>
    );
};

export default DailyAccountsPage;