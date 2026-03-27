import React, { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { toBengaliNumber } from '../utils/formatters';
import { generateMemoPDF } from '../utils/pdfUtils';
import { printElement } from '../utils/printUtils';
import { useLanguage } from '../contexts/LanguageContext';
import { getCashMemoHTML } from '../utils/reports';
import { SavedMemo } from '../types';

const MemoHistoryPage: React.FC = () => {
    const { savedMemos, deleteSavedMemo, userData } = useData();
    const { t, language } = useLanguage();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredMemos = useMemo(() => {
        return savedMemos.filter(memo => 
            memo.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            String(memo.memoNo).includes(searchTerm) ||
            memo.customerContact?.includes(searchTerm)
        );
    }, [savedMemos, searchTerm]);

    const totalSales = useMemo(() => filteredMemos.reduce((sum, m) => sum + m.total, 0), [filteredMemos]);
    const totalDue = useMemo(() => filteredMemos.reduce((sum, m) => sum + m.due, 0), [filteredMemos]);

    const handleDelete = async (id: string) => {
        if (window.confirm('আপনি কি নিশ্চিত যে এই মেমোটি ডিলিট করতে চান?')) {
            await deleteSavedMemo(id);
        }
    };

    const prepareAndPrint = (memo: SavedMemo, mode: 'pdf' | 'print') => {
        if (!userData) return;
        const container = document.getElementById('memo-preview-container');
        if (container) {
            container.innerHTML = getCashMemoHTML(
                userData, 
                memo.date, 
                memo.customerName, 
                memo.customerAddress, 
                memo.customerContact, 
                memo.items, 
                memo.total, 
                memo.advance, 
                memo.due, 
                language, 
                t, 
                String(memo.memoNo)
            );
            if (mode === 'pdf') {
                generateMemoPDF(String(memo.memoNo));
            } else {
                printElement('memo-preview-container', `Memo_${memo.memoNo}`);
            }
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-fadeIn">
            {/* Header with Stats */}
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-6 rounded-3xl shadow-lg text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <span className="p-2 bg-white/10 rounded-lg">📜</span>
                            মেমো হিস্টোরি
                        </h2>
                        <p className="text-blue-100 text-sm mt-1">সংরক্ষিত সকল মেমোর তালিকা</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-center">
                            <p className="text-[10px] uppercase text-blue-200 font-bold">মোট মেমো</p>
                            <p className="text-2xl font-bold">{toBengaliNumber(filteredMemos.length)}</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-center">
                            <p className="text-[10px] uppercase text-blue-200 font-bold">মোট বিক্রয়</p>
                            <p className="text-2xl font-bold text-emerald-300">৳{toBengaliNumber(totalSales)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md mx-auto md:mx-0">
                <input 
                    type="text" 
                    placeholder="নাম, মোবাইল বা মেমো নং দিয়ে খুঁজুন..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-white dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all dark:text-white font-medium"
                />
                <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>

            {/* Memo List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredMemos.length > 0 ? filteredMemos.map(memo => (
                    <div key={memo.id} className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300 group">
                        
                        <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 flex justify-between items-start">
                            <div>
                                <span className="inline-block bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-black mb-2">
                                    #{toBengaliNumber(memo.memoNo)}
                                </span>
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">{toBengaliNumber(memo.date)}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-lg font-black text-gray-800 dark:text-white">৳{toBengaliNumber(memo.total)}</p>
                                {memo.due > 0 ? (
                                    <p className="text-xs font-bold text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-md inline-block">বাকি: {toBengaliNumber(memo.due)}</p>
                                ) : (
                                    <p className="text-xs font-bold text-green-500 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-md inline-block">পরিশোধিত</p>
                                )}
                            </div>
                        </div>

                        <div className="p-5">
                            <h3 className="font-bold text-gray-800 dark:text-gray-100 text-base truncate">{memo.customerName}</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{memo.customerAddress}</p>
                            <p className="text-xs text-gray-400 mt-2 font-mono">{memo.items.length} Items</p>
                        </div>

                        <div className="px-5 pb-5 pt-0 flex gap-2">
                            <button 
                                onClick={() => prepareAndPrint(memo, 'pdf')}
                                className="flex-1 py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center justify-center gap-1.5"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                PDF
                            </button>
                            <button 
                                onClick={() => prepareAndPrint(memo, 'print')}
                                className="p-2.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                title="Print"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                            </button>
                            <button 
                                onClick={() => handleDelete(memo.id)}
                                className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                                title="Delete"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                    </div>
                )) : (
                    <div className="col-span-full py-20 text-center bg-white dark:bg-gray-800 rounded-[3rem] border-2 border-dashed border-gray-200 dark:border-gray-700">
                        <div className="w-20 h-20 bg-gray-50 dark:bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-600 dark:text-gray-300">কোন মেমো পাওয়া যায়নি</h3>
                        <p className="text-gray-400 text-sm mt-1">নতুন মেমো তৈরি করলে এখানে দেখা যাবে</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MemoHistoryPage;