
import React, { useState, FormEvent } from 'react';
import { useData } from '../../contexts/DataContext';
import { Category } from '../../types';
import { Modal } from './BaseModal';

const inputClass = "w-full p-3.5 bg-gray-50 dark:bg-[#2b3245] border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 dark:focus:border-blue-500 outline-none text-gray-800 dark:text-white transition-all";
const labelClass = "block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1 ml-1";

export const AddCategoryModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { addCategory } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: 'Sewing',
        rate: '100',
        fittingRate: '50',
        designation: 'All'
    });

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) return;

        setIsSubmitting(true);
        try {
            await addCategory({
                name: formData.name.trim(),
                rate: parseFloat(formData.rate) || 0,
                fittingRate: parseFloat(formData.fittingRate) || 0,
                designation: formData.designation
            });
            onClose();
        } catch (error) {
            console.error("Failed to add category", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal title="নতুন ক্যাটাগরি যোগ" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className={labelClass}>ক্যাটাগরির ধরণ</label>
                    <div className="relative">
                        <select 
                            value={formData.designation}
                            onChange={e => setFormData({ ...formData, designation: e.target.value })}
                            className={`${inputClass} appearance-none`}
                        >
                            <option value="All">সাধারণ (সবার জন্য)</option>
                            <option value="Upper Man">আপার ম্যান</option>
                            <option value="Sole Man">সোলম্যান</option>
                            <option value="Fitting Man">ফিটিং ম্যান</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>
                </div>
                <div>
                    <label className={labelClass}>ক্যাটাগরির নাম</label>
                    <input 
                        type="text" 
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        placeholder="উদাহরণ: পাম্প সু, লফার..." 
                        className={inputClass} 
                        required 
                        autoFocus
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelClass}>কাজের রেট</label>
                        <input 
                            type="number"
                            step="0.01" 
                            value={formData.rate}
                            onChange={e => setFormData({ ...formData, rate: e.target.value })}
                            placeholder="0.00" 
                            className={inputClass} 
                        />
                    </div>
                    <div>
                        <label className={labelClass}>ফিটিং রেট</label>
                        <input 
                            type="number"
                            step="0.01" 
                            value={formData.fittingRate}
                            onChange={e => setFormData({ ...formData, fittingRate: e.target.value })}
                            placeholder="0.00" 
                            className={inputClass} 
                        />
                    </div>
                </div>
                <div className="flex gap-3 pt-4">
                    <button type="button" onClick={onClose} className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">বাতিল</button>
                    <button type="submit" disabled={isSubmitting} className="flex-1 py-3 px-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                        {isSubmitting ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> সেভ হচ্ছে...</> : 'সেভ করুন'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export const EditCategoryModal: React.FC<{ category: Category; onClose: () => void }> = ({ category, onClose }) => {
    const { updateCategory } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [name, setName] = useState(category.name);
    const [rate, setRate] = useState(category.rate || 0);
    const [fittingRate, setFittingRate] = useState(category.fittingRate || 0);
    const [designation, setDesignation] = useState(category.designation || 'All');

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await updateCategory(category.id, { name, rate, fittingRate, designation });
            onClose();
        } catch (error) {
            console.error("Failed to update category", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal title="ক্যাটাগরি এডিট" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className={labelClass}>ক্যাটাগরির ধরণ</label>
                    <div className="relative">
                        <select 
                            value={designation}
                            onChange={e => setDesignation(e.target.value)}
                            className={`${inputClass} appearance-none`}
                        >
                            <option value="All">সাধারণ (সবার জন্য)</option>
                            <option value="Upper Man">আপার ম্যান</option>
                            <option value="Sole Man">সোলম্যান</option>
                            <option value="Fitting Man">ফিটিং ম্যান</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>
                </div>
                <div>
                    <label className={labelClass}>ক্যাটাগরির নাম</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputClass} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelClass}>কাজের রেট</label>
                        <input type="number" step="0.01" value={rate === 0 ? '' : rate} onChange={e => setRate(parseFloat(e.target.value) || 0)} placeholder="রেট" className={inputClass} />
                    </div>
                    <div>
                        <label className={labelClass}>ফিটিং রেট</label>
                        <input type="number" step="0.01" value={fittingRate === 0 ? '' : fittingRate} onChange={e => setFittingRate(parseFloat(e.target.value) || 0)} placeholder="ফিটিং রেট" className={inputClass} />
                    </div>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                    <button type="button" onClick={onClose} className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">বাতিল</button>
                    <button type="submit" disabled={isSubmitting} className="flex-1 py-3 px-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-colors flex items-center justify-center gap-2">
                        {isSubmitting ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> আপডেট...</> : 'আপডেট'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};
