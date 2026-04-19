import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { MemoItem } from '../types';
import { toBengaliNumber, toDevanagariNumber } from '../utils/formatters';
import { generateMemoPDF } from '../utils/pdfUtils';
import { printElement } from '../utils/printUtils';
import { useLanguage } from '../contexts/LanguageContext';
// import { motion } from 'motion/react';
// Direct import to avoid index resolution issues
import { getCashMemoHTML } from '../utils/reports/cashMemo';

// Import extracted components
import { InputGroup } from './cash-memo/InputGroup';
import { ItemsEditor } from './cash-memo/ItemsEditor';
import { SummaryFooter } from './cash-memo/SummaryFooter';

const CASH_MEMO_DRAFT_KEY = 'cash_memo_draft_v1';

interface CashMemoPageProps {
    navigate?: (page: string, param?: string) => void;
}

const CashMemoPage: React.FC<CashMemoPageProps> = ({ navigate }) => {
    const { userData, saveCashMemo } = useData();
    const { t, language } = useLanguage();
    
    // State
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [customerName, setCustomerName] = useState('');
    const [customerContact, setCustomerContact] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    // Initialize with safe separate objects
    const [items, setItems] = useState<MemoItem[]>(() => 
        Array.from({ length: 5 }, () => ({ article: '', description: '', quantity: 0, rate: 0 }))
    );
    const [advance, setAdvance] = useState<string>('');
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Live Preview State
    const [memoHtml, setMemoHtml] = useState('');

    // Auto Memo Number Logic
    const currentMemoNo = userData?.nextMemoNo || 1;

    // Load Draft from LocalStorage on Mount
    useEffect(() => {
        const savedDraft = localStorage.getItem(CASH_MEMO_DRAFT_KEY);
        if (savedDraft) {
            try {
                const parsed = JSON.parse(savedDraft);
                if (parsed) {
                    if (parsed.date) setDate(parsed.date);
                    if (parsed.customerName !== undefined) setCustomerName(parsed.customerName);
                    if (parsed.customerContact !== undefined) setCustomerContact(parsed.customerContact);
                    if (parsed.customerAddress !== undefined) setCustomerAddress(parsed.customerAddress);
                    if (parsed.items && Array.isArray(parsed.items)) setItems(parsed.items);
                    if (parsed.advance !== undefined) setAdvance(parsed.advance);
                }
            } catch (e) {
                console.error("Failed to load draft:", e);
            }
        }
    }, []);

    // Auto-Save Draft on Change
    useEffect(() => {
        const draft = {
            date,
            customerName,
            customerContact,
            customerAddress,
            items,
            advance
        };
        localStorage.setItem(CASH_MEMO_DRAFT_KEY, JSON.stringify(draft));
    }, [date, customerName, customerContact, customerAddress, items, advance]);

    // Calculations
    const { total, due } = useMemo(() => {
        const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
        const advanceAmount = parseFloat(advance) || 0;
        const dueAmount = totalAmount - advanceAmount;
        return { total: totalAmount, due: dueAmount };
    }, [items, advance]);

    // Handlers
    const handleItemChange = (index: number, field: keyof MemoItem, value: string | number) => {
        const newItems = [...items];
        const numValue = typeof value === 'string' ? parseFloat(value) : value;
        newItems[index] = { 
            ...newItems[index], 
            [field]: (field === 'article' || field === 'description') ? value : (isNaN(numValue) ? 0 : numValue) 
        };
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { article: '', description: '', quantity: 0, rate: 0 }]);
    };

    const deleteItem = (index: number) => {
        if (items.length <= 1) {
            const newItems = [...items];
            newItems[index] = { article: '', description: '', quantity: 0, rate: 0 };
            setItems(newItems);
            return;
        }
        const newItems = items.filter((_, i) => i !== index);
        setItems(newItems);
    };

    const clearForm = () => {
        setCustomerName('');
        setCustomerAddress('');
        setCustomerContact('');
        
        // Reset items
        const resetItems = Array.from({ length: 5 }, (_, i) => ({
            article: '',
            description: '',
            quantity: 0,
            rate: 0
        }));
        setItems(resetItems);
        
        setAdvance('');
        showFeedback('নতুন মেমোর জন্য ফর্ম রেডি', 'success');
        
        // Clearing state will trigger the auto-save useEffect, effectively saving the clear state.
    };

    const showFeedback = (msg: string, type: 'success' | 'error') => {
        setFeedbackMsg(msg);
        setTimeout(() => setFeedbackMsg(''), 3000);
    };

    const formatPrice = (num: number) => {
        if (language === 'bn') return toBengaliNumber(num.toFixed(2));
        return num.toFixed(2);
    };

    const handleDownload = async () => {
        if (!customerName) {
            showFeedback('ক্রেতার নাম প্রদান করুন', 'error');
            return;
        }

        setIsSaving(true);
        try {
            // 1. Save to DB
            await saveCashMemo({
                memoNo: currentMemoNo,
                date: date,
                customerName: customerName,
                customerAddress: customerAddress,
                customerContact: customerContact,
                items: items.filter(i => i.quantity > 0 || i.description || i.article),
                total: total,
                advance: parseFloat(advance) || 0,
                due: due
            });

            // 2. Generate PDF
            await generateMemoPDF(String(currentMemoNo));
            
            // 3. Reset
            clearForm();
            showFeedback(`মেমো #${currentMemoNo} সেভ হয়েছে এবং ডাউনলোড সম্পন্ন হয়েছে`, 'success');

        } catch (e) {
            console.error(e);
            alert("মেমো সেভ বা ডাউনলোড ব্যর্থ হয়েছে।");
        } finally {
            setIsSaving(false);
        }
    };
    
    // Update HTML for PDF and Live Preview
    useEffect(() => {
        try {
            const generatedHtml = getCashMemoHTML(
                userData, 
                date, 
                customerName, 
                customerAddress, 
                customerContact, 
                items, 
                total, 
                parseFloat(advance) || 0, 
                due, 
                language, 
                t, 
                String(currentMemoNo)
            );
            setMemoHtml(generatedHtml);

            // Update hidden container for direct print/pdf utilities
            const container = document.getElementById('memo-preview-container');
            if (container) {
                container.innerHTML = generatedHtml;
            }
        } catch (error) {
            console.error("Error generating memo HTML:", error);
        }
    }, [date, customerName, customerAddress, customerContact, items, advance, total, due, userData, language, currentMemoNo, t]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 pb-20 max-w-7xl mx-auto">
            {/* Left Side: Input Forms */}
            <div 
                className="space-y-6"
            >
                {/* Header Card */}
                <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-5 md:p-8 rounded-3xl md:rounded-[2.5rem] shadow-sm border border-white/20 dark:border-slate-800/50 relative overflow-hidden group">
                    <div 
                        className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"
                    ></div>
                    
                    <div className="flex flex-wrap justify-between items-center mb-6 gap-4 relative z-10">
                         <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3 font-display">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
                                <span className="w-2 h-2 bg-purple-600 rounded-full"></span>
                            </div>
                            {t('create_memo')}
                         </h2>
                         <div className="flex gap-2">
                            {navigate && (
                                <button onClick={() => navigate('memo-history')} className="px-3 py-2 md:px-4 md:py-2 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-500/20 transition-colors font-bold text-xs flex items-center gap-2 border border-indigo-500/20">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    <span className="hidden sm:inline">হিস্টোরি</span>
                                </button>
                            )}
                            <button onClick={clearForm} className="p-2 bg-slate-500/10 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-slate-500/20 transition-colors" title="রিসেট">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            </button>
                         </div>
                    </div>

                    {feedbackMsg && <div className={`mb-4 p-3 rounded-xl text-center text-sm font-bold animate-fadeIn ${feedbackMsg.includes('ব্যর্থ') || feedbackMsg.includes('রিসেট') || feedbackMsg.includes('প্রদান') ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20'}`}>{feedbackMsg}</div>}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Read-Only Auto Memo Number */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">মেমো নং (Automatic)</label>
                            <div className="w-full p-3 bg-slate-500/5 rounded-xl text-sm font-bold text-slate-500 dark:text-slate-400 border border-transparent cursor-not-allowed select-none">
                                #{currentMemoNo}
                            </div>
                        </div>
                        
                        <InputGroup label="তারিখ" value={date} onChange={setDate} type="date" />
                        <InputGroup label={t('customer_name')} value={customerName} onChange={setCustomerName} placeholder="নাম লিখুন" />
                        <InputGroup label="মোবাইল / আইডি" value={customerContact} onChange={setCustomerContact} placeholder="01XXXXXXXXX" />
                        <div className="col-span-1 md:col-span-2"><InputGroup label={t('address')} value={customerAddress} onChange={setCustomerAddress} placeholder="ঠিকানা লিখুন" /></div>
                    </div>
                </div>

                {/* Items Table Section */}
                <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-5 md:p-8 rounded-3xl md:rounded-[2.5rem] shadow-sm border border-white/20 dark:border-slate-800/50">
                    <ItemsEditor items={items} handleItemChange={handleItemChange} deleteItem={deleteItem} addItem={addItem} t={t} formatPrice={formatPrice} />
                </div>

                {/* Footer Summary */}
                <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-5 md:p-8 rounded-3xl md:rounded-[2.5rem] shadow-sm border border-white/20 dark:border-slate-800/50">
                    <SummaryFooter 
                        total={total} 
                        advance={advance} 
                        setAdvance={setAdvance} 
                        due={due} 
                        formatPrice={formatPrice} 
                        t={t} 
                        handleDownload={handleDownload}
                        isSaving={isSaving}
                        printElement={printElement} 
                    />
                </div>
            </div>

            {/* Right Side: Live Preview */}
            <div className="hidden lg:block">
                <div className="sticky top-4 space-y-4">
                     <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">লাইভ প্রিভিউ</h3>
                        <span className="text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-500/10 px-2 py-1 rounded-md border border-green-500/20">● Auto-Saved</span>
                     </div>
                    <div id="live-memo-preview-wrapper" className="bg-white rounded-[2.5rem] shadow-xl p-4 border border-slate-200 dark:border-slate-700 overflow-hidden">
                        <div style={{ transform: 'scale(0.95)', transformOrigin: 'top', height: '1120px' }}>
                            <div dangerouslySetInnerHTML={{ __html: memoHtml }} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CashMemoPage;