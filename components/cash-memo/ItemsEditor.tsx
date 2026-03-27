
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
    <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="space-y-4">
            {items.map((item, index) => (
                <div key={index} className="bg-gray-50 dark:bg-gray-700/20 p-3 md:p-4 rounded-2xl border border-gray-100 dark:border-gray-700 transition-all relative">
                    
                    {/* Delete Button - Floating on mobile corner, In-grid on desktop */}
                    <button 
                        onClick={() => deleteItem(index)} 
                        className="md:hidden absolute -top-2 -right-2 w-7 h-7 bg-red-100 text-red-500 rounded-full flex items-center justify-center shadow-sm border border-white dark:border-gray-800 z-10"
                        title="Delete"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <div className="grid grid-cols-12 gap-2 md:gap-3 items-start">
                        
                        {/* Row 1: Article & Description */}
                        <div className="col-span-4 md:col-span-3 space-y-1">
                            <label className="text-[10px] text-gray-400 uppercase font-bold pl-1">{t('article')}</label>
                            <input 
                                type="text" 
                                value={item.article} 
                                onChange={e => handleItemChange(index, 'article', e.target.value)} 
                                placeholder="কোড"
                                className="w-full p-2.5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all dark:text-white" 
                            />
                        </div>

                        <div className="col-span-8 md:col-span-8 space-y-1">
                            <label className="text-[10px] text-gray-400 uppercase font-bold pl-1">{t('description')}</label>
                            <input 
                                type="text" 
                                value={item.description} 
                                onChange={e => handleItemChange(index, 'description', e.target.value)} 
                                placeholder="বিবরণ"
                                className="w-full p-2.5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all dark:text-white" 
                            />
                        </div>

                        {/* Desktop Delete Button Column */}
                        <div className="hidden md:flex md:col-span-1 items-end justify-center pb-1">
                            <button 
                                onClick={() => deleteItem(index)} 
                                className="w-10 h-10 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                                title="Delete"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                        
                        {/* Row 2: Numbers (Qty, Rate, Amount) */}
                        <div className="col-span-12 md:col-span-12 grid grid-cols-3 gap-2 md:gap-3">
                            <div className="space-y-1">
                                <label className="text-[10px] text-gray-400 uppercase font-bold text-center block">{t('quantity')}</label>
                                <input 
                                    type="number" 
                                    value={item.quantity === 0 ? '' : item.quantity} 
                                    onChange={e => handleItemChange(index, 'quantity', e.target.value)} 
                                    placeholder="0"
                                    className="w-full p-2.5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-bold text-center outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:text-white" 
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] text-gray-400 uppercase font-bold text-right block">{t('rate')}</label>
                                <input 
                                    type="number" 
                                    value={item.rate === 0 ? '' : item.rate} 
                                    onChange={e => handleItemChange(index, 'rate', e.target.value)} 
                                    placeholder="0"
                                    className="w-full p-2.5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-600 text-sm text-right outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:text-white" 
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] text-gray-400 uppercase font-bold text-right block">{t('amount')}</label>
                                <div className="w-full p-2.5 bg-gray-200 dark:bg-gray-600 rounded-xl text-sm text-right font-black h-[42px] flex items-center justify-end text-gray-700 dark:text-white">
                                    {formatPrice(item.quantity * item.rate)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
        <button onClick={addItem} className="mt-6 w-full py-4 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-2xl font-bold text-sm border-2 border-dashed border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            আরও আইটেম যোগ করুন
        </button>
    </div>
);
