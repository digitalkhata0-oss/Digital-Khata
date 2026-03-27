import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Modal } from './BaseModal';

interface DailyCategoryModalProps {
    onClose: () => void;
    type: 'income' | 'expense';
}

export const DailyCategoryModal: React.FC<DailyCategoryModalProps> = ({ onClose, type }) => {
    const { dailyCategories, addDailyCategory, deleteDailyCategory } = useData();
    const [newCategory, setNewCategory] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const filteredCategories = dailyCategories.filter(c => c.type === type);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategory.trim()) return;

        setIsSubmitting(true);
        try {
            await addDailyCategory({ name: newCategory.trim(), type });
            setNewCategory('');
        } catch (error) {
            alert('ক্যাটাগরি যোগ করা যায়নি।');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if(window.confirm('এই ক্যাটাগরিটি মুছতে চান?')) {
            await deleteDailyCategory(id);
        }
    };

    return (
        <Modal title={`${type === 'income' ? 'আয়ের' : 'ব্যয়ের'} ক্যাটাগরি ম্যানেজমেন্ট`} onClose={onClose}>
            <div className="space-y-6">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input 
                        type="text" 
                        value={newCategory} 
                        onChange={(e) => setNewCategory(e.target.value)} 
                        placeholder="নতুন ক্যাটাগরি লিখুন..." 
                        className="flex-1 p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                        autoFocus
                    />
                    <button 
                        type="submit" 
                        disabled={isSubmitting || !newCategory.trim()} 
                        className="px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
                    >
                        {isSubmitting ? '...' : 'যোগ'}
                    </button>
                </form>

                <div className="bg-gray-50 dark:bg-gray-700/30 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">ক্যাটাগরি তালিকা</h4>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                        {filteredCategories.length > 0 ? filteredCategories.map(cat => (
                            <div key={cat.id} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600">
                                <span className="font-bold text-gray-700 dark:text-gray-200">{cat.name}</span>
                                <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        )) : (
                            <p className="text-center text-sm text-gray-400 py-4">কোন ক্যাটাগরি নেই</p>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    );
};
