import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { Category } from '../../types';
import { EditCategoryModal, AddCategoryModal } from '../modals/CategoryModals';
import { toBengaliNumber } from '../../utils/formatters';

const CategoriesPage: React.FC = () => {
    const { categories, deleteCategory } = useData();
    const [message, setMessage] = useState('');
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDesignation, setFilterDesignation] = useState('All');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const handleDelete = async (id: string) => {
        if (window.confirm('সতর্কতা: এই ক্যাটাগরি ডিলিট করলে এর সাথে সম্পর্কিত সকল কাজের হিসাব প্রভাবিত হতে পারে। আপনি কি নিশ্চিত?')) {
            await deleteCategory(id);
            setMessage('ক্যাটাগরি ডিলিট হয়েছে।');
            setTimeout(() => setMessage(''), 3000);
        }
    };

    const filteredCategories = useMemo(() => {
        return categories.filter(cat => {
            const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
            let matchesDesignation = true;
            if (filterDesignation !== 'All') {
                matchesDesignation = cat.designation === filterDesignation;
            }
            return matchesSearch && matchesDesignation;
        });
    }, [categories, searchTerm, filterDesignation]);

    const getDesignationBadge = (des: string | undefined) => {
        switch(des) {
            case 'Upper Man': return <span className="text-[10px] px-2 py-0.5 bg-purple-500/10 text-purple-400 rounded border border-purple-500/20">আপার ম্যান</span>;
            case 'Sole Man': return <span className="text-[10px] px-2 py-0.5 bg-orange-500/10 text-orange-400 rounded border border-orange-500/20">সোলম্যান</span>;
            case 'Fitting Man': return <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20">ফিটিং ম্যান</span>;
            default: return <span className="text-[10px] px-2 py-0.5 bg-gray-700 text-gray-300 rounded border border-gray-600">সবার জন্য</span>;
        }
    };

    return (
        <div className="space-y-6 pb-20">
            {/* Header Section */}
            <div className="bg-[#1e2330] p-6 rounded-3xl shadow-lg border border-gray-800">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-6">
                    <div>
                        <h2 className="text-2xl font-black text-white">ক্যাটাগরি তালিকা</h2>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                            মোট আইটেম: <span className="text-blue-400">{toBengaliNumber(filteredCategories.length)}</span>
                        </p>
                    </div>
                    
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 active:scale-95 transition-transform"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                        নতুন ক্যাটাগরি
                    </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-grow">
                        <input 
                            type="text" 
                            placeholder="নাম দিয়ে খুঁজুন..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-[#2b3245] border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <svg className="w-5 h-5 absolute left-3.5 top-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </div>

                    <div className="relative sm:w-48">
                        <select
                            value={filterDesignation}
                            onChange={(e) => setFilterDesignation(e.target.value)}
                            className="w-full px-4 py-3 bg-[#2b3245] border border-gray-700 rounded-xl text-white appearance-none focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                        >
                            <option value="All">সব ধরণ</option>
                            <option value="Upper Man">আপার ম্যান</option>
                            <option value="Sole Man">সোলম্যান</option>
                            <option value="Fitting Man">ফিটিং ম্যান</option>
                        </select>
                        <div className="absolute right-3.5 top-3.5 pointer-events-none text-gray-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Grid */}
            {filteredCategories.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCategories.map(cat => (
                        <div key={cat.id} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all group relative overflow-hidden">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg">
                                        {cat.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 dark:text-gray-100">{cat.name}</h3>
                                        {getDesignationBadge(cat.designation)}
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button 
                                        onClick={() => setEditingCategory(cat)} 
                                        className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(cat.id)} 
                                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 mt-4">
                                <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg text-center border border-gray-100 dark:border-gray-700">
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold">কাজের রেট</p>
                                    <p className="text-lg font-black text-gray-800 dark:text-white">{toBengaliNumber(cat.rate || 0)} ৳</p>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded-lg text-center border border-gray-100 dark:border-gray-700">
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold">ফিটিং রেট</p>
                                    <p className="text-lg font-black text-gray-800 dark:text-white">{toBengaliNumber(cat.fittingRate || 0)} ৳</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-[#1e2330] rounded-3xl border-2 border-dashed border-gray-700">
                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4 text-gray-600">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" /></svg>
                    </div>
                    <h3 className="text-lg font-bold text-gray-300">কোন ক্যাটাগরি পাওয়া যায়নি</h3>
                    <p className="text-gray-500 text-sm mt-1">নতুন ক্যাটাগরি যোগ করতে বাটনে ক্লিক করুন</p>
                </div>
            )}

            {/* Modals */}
            {isAddModalOpen && (
                <AddCategoryModal onClose={() => setIsAddModalOpen(false)} />
            )}

            {editingCategory && (
                <EditCategoryModal 
                    category={editingCategory}
                    onClose={() => setEditingCategory(null)}
                />
            )}

            {/* Success Toast */}
            {message && (
                <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 bg-gray-900 border border-gray-700 text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-2 animate-fadeIn">
                    <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    {message}
                </div>
            )}
        </div>
    );
};

export default CategoriesPage;