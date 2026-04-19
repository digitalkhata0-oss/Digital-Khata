import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { toBengaliNumber, toDevanagariNumber } from '../utils/formatters';
import { generateDailyReportPDF } from '../utils/pdfUtils';
import { printElement } from '../utils/printUtils';
import { useLanguage } from '../contexts/LanguageContext';
import { getDailyReportHTML } from '../utils/reports/dailyReport';
import { DailyCategoryModal } from './modals/DailyCategoryModal';
import { motion, AnimatePresence } from 'motion/react';
import { 
    TrendingUp, 
    TrendingDown, 
    Wallet, 
    Plus, 
    Trash2, 
    Download, 
    Printer, 
    Calendar, 
    ChevronDown,
    PlusCircle,
    FileText
} from 'lucide-react';

const DailyAccountsPage: React.FC = () => {
    const { dailyRecords, addDailyRecordsBatch, deleteDailyRecord, userData, dailyCategories } = useData();
    const { t, language } = useLanguage();
    const today = new Date().toISOString().split('T')[0];
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(today);
    
    const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income'); 
    const [entryType, setEntryType] = useState<'income' | 'expense'>('income'); 
    const [entries, setEntries] = useState([{ categoryId: '', note: '', amount: '' }]);
    const [isSaving, setIsSaving] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

    const availableCategories = dailyCategories.filter(c => c.type === entryType);

    const recordsInRange = dailyRecords
        .filter(r => r.date >= startDate && r.date <= endDate)
        .sort((a, b) => {
            if (a.date !== b.date) return b.date.localeCompare(a.date);
            const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return timeB - timeA;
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
        newEntries[index][field] = value;
        setEntries(newEntries);
    };

    const handleSaveRecords = async () => {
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
        return num.toFixed(2);
    };

    const formatDate = (date: string) => {
        if (language === 'bn') return toBengaliNumber(date);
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

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="page space-y-6 md:space-y-8 pb-24 max-w-6xl mx-auto"
        >
            {/* Header Card */}
            <motion.div 
                variants={itemVariants}
                className="bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-700 rounded-3xl md:rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl relative overflow-hidden"
            >
                <motion.div 
                    animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-0 right-0 w-96 h-96 bg-white opacity-10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"
                ></motion.div>
                <motion.div 
                    animate={{ 
                        scale: [1, 1.5, 1],
                        rotate: [0, -90, 0]
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400 opacity-10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"
                ></motion.div>
                
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md w-fit px-4 py-2 rounded-full border border-white/20">
                            <Wallet size={18} className="text-blue-200" />
                            <p className="text-blue-100 text-xs font-black uppercase tracking-[0.2em]">{t('net_balance')}</p>
                        </div>
                        <h2 className="text-4xl md:text-7xl font-black tracking-tighter font-display leading-none">
                            {formatNumber(netBalance)} <span className="text-2xl md:text-3xl font-normal opacity-50">৳</span>
                        </h2>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 md:gap-4">
                        <motion.div 
                            whileHover={{ y: -5, scale: 1.02 }}
                            className="bg-white/10 backdrop-blur-xl rounded-2xl md:rounded-[2rem] p-4 md:p-6 border border-white/20 shadow-inner group hover:bg-white/20 transition-all duration-500"
                        >
                            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
                                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl bg-emerald-400/20 flex items-center justify-center text-emerald-400 shadow-lg">
                                    <TrendingUp size={16} className="md:w-5 md:h-5" />
                                </div>
                                <span className="text-[10px] font-black text-blue-100 uppercase tracking-widest">{t('income')}</span>
                            </div>
                            <p className="text-xl md:text-3xl font-black truncate font-display">{formatNumber(totalIncome)}</p>
                        </motion.div>
                        <motion.div 
                            whileHover={{ y: -5, scale: 1.02 }}
                            className="bg-white/10 backdrop-blur-xl rounded-2xl md:rounded-[2rem] p-4 md:p-6 border border-white/20 shadow-inner group hover:bg-white/20 transition-all duration-500"
                        >
                             <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
                                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl bg-rose-400/20 flex items-center justify-center text-rose-400 shadow-lg">
                                    <TrendingDown size={16} className="md:w-5 md:h-5" />
                                </div>
                                <span className="text-[10px] font-black text-blue-100 uppercase tracking-widest">{t('expense')}</span>
                            </div>
                            <p className="text-xl md:text-3xl font-black truncate font-display">{formatNumber(totalExpense)}</p>
                        </motion.div>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                {/* Entry Form */}
                <motion.div 
                    variants={itemVariants}
                    className="bg-white dark:bg-slate-900 p-5 md:p-8 rounded-3xl md:rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 h-fit"
                >
                    <div className="flex bg-slate-100 dark:bg-slate-800 rounded-2xl p-1.5 mb-8">
                        <button 
                            onClick={() => { setEntryType('income'); setEntries([{ categoryId: '', note: '', amount: '' }]); }}
                            className={`flex-1 py-3.5 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${entryType === 'income' ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-500/20' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            {t('income')}
                        </button>
                        <button 
                            onClick={() => { setEntryType('expense'); setEntries([{ categoryId: '', note: '', amount: '' }]); }}
                            className={`flex-1 py-3.5 rounded-xl text-sm font-black uppercase tracking-widest transition-all ${entryType === 'expense' ? 'bg-rose-600 text-white shadow-xl shadow-rose-500/20' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            {t('expense')}
                        </button>
                    </div>

                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
                            {entryType === 'income' ? 'আয়ের' : 'ব্যয়ের'} বিবরণ যোগ করুন
                        </h3>
                        <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsCategoryModalOpen(true)}
                            className="flex items-center gap-2 text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-4 py-2 rounded-full border border-blue-100 dark:border-blue-800 transition-all uppercase tracking-widest"
                        >
                            <PlusCircle size={14} />
                            ক্যাটাগরি
                        </motion.button>
                    </div>

                    <div className="space-y-5">
                        <AnimatePresence mode="popLayout">
                            {entries.map((entry, index) => (
                                <motion.div 
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex flex-col gap-3 p-5 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-800 group"
                                >
                                    <div className="flex gap-3">
                                        <div className="flex-[2] relative">
                                            <select 
                                                value={entry.categoryId}
                                                onChange={e => handleEntryChange(index, 'categoryId', e.target.value)}
                                                className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white appearance-none transition-all"
                                            >
                                                <option value="" disabled>ক্যাটাগরি সিলেক্ট করুন</option>
                                                {availableCategories.map(cat => (
                                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                ))}
                                            </select>
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                <ChevronDown size={18} />
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-[120px]">
                                            <input 
                                                type="number" 
                                                inputMode="decimal"
                                                placeholder="৳ 0.00"
                                                value={entry.amount}
                                                onChange={e => handleEntryChange(index, 'amount', e.target.value)}
                                                className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-lg font-black text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none text-center font-display transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <input 
                                            type="text" 
                                            placeholder="নোট / বিস্তারিত (অপশনাল)"
                                            value={entry.note}
                                            onChange={e => handleEntryChange(index, 'note', e.target.value)}
                                            className="flex-[3] p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white transition-all"
                                        />
                                        {entries.length > 1 && (
                                            <motion.button 
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleRemoveRow(index)} 
                                                className="p-3.5 bg-rose-50 text-rose-500 rounded-2xl border border-rose-100 hover:bg-rose-100 transition-colors flex-shrink-0"
                                            >
                                                <Trash2 size={18} />
                                            </motion.button>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        
                        <div className="flex gap-4 pt-4">
                            <motion.button 
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleAddRow} 
                                className="w-14 h-14 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl font-black text-2xl flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-all shadow-inner"
                            >
                                <Plus size={24} />
                            </motion.button>
                            <motion.button 
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleSaveRecords} 
                                disabled={isSaving}
                                className={`flex-1 py-4 text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-xl transition-all flex items-center justify-center gap-3 ${entryType === 'income' ? 'bg-emerald-600 shadow-emerald-500/20 hover:bg-emerald-700' : 'bg-rose-600 shadow-rose-500/20 hover:bg-rose-700'} disabled:opacity-70 disabled:cursor-not-allowed`}
                            >
                                {isSaving ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    entryType === 'income' ? t('save_income') : t('save_expense')
                                )}
                            </motion.button>
                        </div>
                    </div>
                </motion.div>

                {/* Transaction List */}
                <motion.div 
                    variants={itemVariants}
                    className="bg-white dark:bg-slate-900 rounded-3xl md:rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col h-[600px] lg:h-auto"
                >
                     <div className="flex flex-col sm:flex-row justify-between items-center p-5 md:p-6 border-b border-slate-100 dark:border-slate-800 gap-4 bg-slate-50/50 dark:bg-slate-900/50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
                                <FileText size={20} />
                            </div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight font-display">লেনদেনের তালিকা</h3>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-1 md:gap-2 text-[10px] font-black bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner w-full sm:w-auto">
                            <Calendar size={14} className="text-slate-400 hidden sm:block ml-2" />
                            <input type="date" value={startDate} onChange={e => { setStartDate(e.target.value); if(e.target.value > endDate) setEndDate(e.target.value); }} className="p-1 bg-transparent outline-none w-24 md:w-28 text-center uppercase tracking-widest" />
                            <span className="text-slate-300">/</span>
                            <input type="date" value={endDate} min={startDate} onChange={e => setEndDate(e.target.value)} className="p-1 bg-transparent outline-none w-24 md:w-28 text-center uppercase tracking-widest" />
                        </div>
                     </div>

                     <div className="flex border-b border-slate-100 dark:border-slate-800 p-2 bg-slate-50/30 dark:bg-slate-900/30">
                        <button 
                            onClick={() => setActiveTab('income')}
                            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${activeTab === 'income' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 shadow-sm' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                        >
                            {t('income')} ({recordsInRange.filter(r=>r.type==='income').length})
                        </button>
                        <button 
                            onClick={() => setActiveTab('expense')}
                            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${activeTab === 'expense' ? 'bg-rose-50 text-rose-600 dark:bg-rose-900/20 shadow-sm' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                        >
                            {t('expense')} ({recordsInRange.filter(r=>r.type==='expense').length})
                        </button>
                     </div>

                     <div className="p-6 space-y-3 overflow-y-auto flex-1 no-scrollbar">
                        <AnimatePresence mode="popLayout">
                            {activeList.length === 0 ? (
                                <motion.div 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4"
                                >
                                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center shadow-inner">
                                        <Wallet size={32} className="text-slate-200 dark:text-slate-700" />
                                    </div>
                                    <p className="text-sm font-bold uppercase tracking-widest">{t('no_data')}</p>
                                </motion.div>
                            ) : (
                                activeList.map((rec) => (
                                    <motion.div 
                                        key={rec.id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-white dark:bg-slate-900 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 flex justify-between items-center gap-4 hover:shadow-lg hover:border-blue-100 dark:hover:border-blue-900/30 transition-all group"
                                    >
                                        <div className="flex items-center gap-5 overflow-hidden">
                                            <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-inner ${rec.type === 'income' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-900/20'}`}>
                                                {rec.type === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-900 dark:text-white text-sm break-words tracking-tight">{rec.description}</p>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{formatDate(rec.date)}</p>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0 flex flex-col items-end">
                                            <p className={`font-black text-lg font-display ${rec.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                {rec.type === 'income' ? '+' : '-'}{formatNumber(rec.amount)}
                                            </p>
                                            <motion.button 
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => {
                                                    if (window.confirm('আপনি কি নিশ্চিত যে এই রেকর্ডটি মুছতে চান?')) {
                                                        deleteDailyRecord(rec.id);
                                                    }
                                                }} 
                                                className="p-2 text-rose-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg"
                                            >
                                                <Trash2 size={14} />
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                     </div>
                </motion.div>
            </div>

             <motion.div 
                variants={itemVariants}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mt-6 md:mt-8"
            >
                <motion.button 
                    whileHover={{ y: -4, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => generateDailyReportPDF(startDate, endDate)} 
                    className="py-4 md:py-5 bg-blue-600 text-white rounded-2xl md:rounded-[2rem] font-black text-xs md:text-sm uppercase tracking-[0.2em] shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 md:gap-3"
                >
                    <Download size={18} className="md:w-5 md:h-5" />
                    PDF ডাউনলোড
                </motion.button>
                <motion.button 
                    whileHover={{ y: -4, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => printElement('daily-report-preview-container', `Report`)} 
                    className="py-4 md:py-5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-2xl md:rounded-[2rem] font-black text-xs md:text-sm uppercase tracking-[0.2em] shadow-xl hover:bg-slate-800 dark:hover:bg-slate-100 transition-all flex items-center justify-center gap-2 md:gap-3"
                >
                    <Printer size={18} className="md:w-5 md:h-5" />
                    প্রিন্ট
                </motion.button>
             </motion.div>

             {isCategoryModalOpen && (
                 <DailyCategoryModal 
                    onClose={() => setIsCategoryModalOpen(false)} 
                    type={entryType}
                 />
             )}
        </motion.div>
    );
};

export default DailyAccountsPage;
