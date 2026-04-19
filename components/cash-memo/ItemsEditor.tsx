
import React from 'react';
import { MemoItem } from '../../types';

interface ItemsEditorProps {
    items: MemoItem[];
    handleItemChange: (index: number, field: keyof MemoItem, value: string | number) => void;
    deleteItem: (index: number) => void;
    addItem: () => void;
    t: (key: string) => string;
    formatPrice: (num: number) => string;
}

export const ItemsEditor: React.FC<ItemsEditorProps> = ({ items, handleItemChange, deleteItem, addItem, t, formatPrice }) => (
    <div className="space-y-4">
        {items.map((item, index) => (
            <div key={index} className="bg-slate-50/50 dark:bg-slate-800/50 p-4 md:p-5 rounded-3xl border border-slate-200/50 dark:border-slate-700/50 transition-all relative group">
                
                {/* Delete Button - Floating on mobile corner, In-grid on desktop */}
                <button 
                    onClick={() => deleteItem(index)} 
                    className="md:hidden absolute -top-2 -right-2 w-7 h-7 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center shadow-sm border border-white dark:border-slate-800 z-10"
                    title="Delete"
                >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="grid grid-cols-12 gap-3 items-start">
                    
                    {/* Row 1: Article & Description */}
                    <div className="col-span-4 md:col-span-3 space-y-1.5">
                        <label className="text-[10px] text-slate-400 uppercase font-bold pl-1 tracking-wider">{t('article')}</label>
                        <input 
                            type="text" 
                            value={item.article} 
                            onChange={e => handleItemChange(index, 'article', e.target.value)} 
                            placeholder="কোড"
                            className="w-full p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all dark:text-white" 
                        />
                    </div>

                    <div className="col-span-8 md:col-span-8 space-y-1.5">
                        <label className="text-[10px] text-slate-400 uppercase font-bold pl-1 tracking-wider">{t('description')}</label>
                        <input 
                            type="text" 
                            value={item.description} 
                            onChange={e => handleItemChange(index, 'description', e.target.value)} 
                            placeholder="বিবরণ"
                            className="w-full p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all dark:text-white" 
                        />
                    </div>

                    {/* Desktop Delete Button Column */}
                    <div className="hidden md:flex md:col-span-1 items-end justify-center pb-1">
                        <button 
                            onClick={() => deleteItem(index)} 
                            className="w-10 h-10 flex items-center justify-center text-rose-400 opacity-0 group-hover:opacity-100 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                            title="Delete"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                    
                    {/* Row 2: Numbers (Qty, Rate, Amount) */}
                    <div className="col-span-12 md:col-span-12 grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-[10px] text-slate-400 uppercase font-bold text-center block tracking-wider">{t('quantity')}</label>
                            <input 
                                type="number" 
                                value={item.quantity === 0 ? '' : item.quantity} 
                                onChange={e => handleItemChange(index, 'quantity', e.target.value)} 
                                placeholder="0"
                                className="w-full p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-center outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 dark:text-white transition-all font-display" 
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] text-slate-400 uppercase font-bold text-right block tracking-wider">{t('rate')}</label>
                            <input 
                                type="number" 
                                value={item.rate === 0 ? '' : item.rate} 
                                onChange={e => handleItemChange(index, 'rate', e.target.value)} 
                                placeholder="0"
                                className="w-full p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm text-right outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 dark:text-white transition-all font-display" 
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] text-slate-400 uppercase font-bold text-right block tracking-wider">{t('amount')}</label>
                            <div className="w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl text-sm text-right font-black h-[46px] flex items-center justify-end text-slate-900 dark:text-white font-display">
                                {formatPrice(item.quantity * item.rate)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        ))}
        <button onClick={addItem} className="mt-6 w-full py-4 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-2xl font-bold text-sm border-2 border-dashed border-purple-500/20 hover:bg-purple-500/20 transition-colors flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            আরও আইটেম যোগ করুন
        </button>
    </div>
);
