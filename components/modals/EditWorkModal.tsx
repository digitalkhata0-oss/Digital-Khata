import React, { useState, FormEvent } from 'react';
import { useData } from '../../contexts/DataContext';
import { WorkRecord } from '../../types';
import { Modal } from './BaseModal';

export const EditWorkModal: React.FC<{ workRecord: WorkRecord; onClose: () => void }> = ({ workRecord, onClose }) => {
    const { updateWorkRecord } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [record, setRecord] = useState(workRecord);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setRecord(prev => ({ ...prev, [name]: name.includes('quantity') || name.includes('rate') || name.includes('expense') ? Number(value) : value }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, uid, employeeName, workCategoryName, ...dataToUpdate } = record;
        try {
            await updateWorkRecord(workRecord.id, dataToUpdate);
            onClose();
        } catch (error) {
            console.error("Failed to update work record", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal title="কাজের হিসাব এডিট" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="date" name="date" value={record.date} onChange={handleChange} className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" required />
                <fieldset className="border border-gray-200 dark:border-gray-600 p-4 rounded-xl"><legend className="px-2 font-semibold text-gray-700 dark:text-gray-300">কাজের হিসাব</legend><div className="grid grid-cols-2 gap-4"><input type="number" name="quantity" value={record.quantity} onChange={handleChange} placeholder="কাজ সংখ্যা" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" /><input type="number" step="0.01" name="ratePerPair" value={record.ratePerPair} onChange={handleChange} placeholder="কাজের রেট" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" /></div></fieldset>
                <fieldset className="border border-gray-200 dark:border-gray-600 p-4 rounded-xl"><legend className="px-2 font-semibold text-gray-700 dark:text-gray-300">ফিটিং হিসাব</legend><div className="grid grid-cols-2 gap-4"><input type="number" name="fittingQuantity" value={record.fittingQuantity} onChange={handleChange} placeholder="ফিটিং সংখ্যা" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" /><input type="number" step="0.01" name="fittingRate" value={record.fittingRate} onChange={handleChange} placeholder="ফিটিং রেট" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" /></div></fieldset>
                <input type="number" step="0.01" name="expense" value={record.expense} onChange={handleChange} placeholder="অন্যান্য খরচ" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" />
                
                <div className="flex justify-end gap-3 mt-4">
                    <button type="button" onClick={onClose} className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">বাতিল</button>
                    <button type="submit" disabled={isSubmitting} className="flex-1 py-3 px-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-colors flex items-center justify-center gap-2">
                        {isSubmitting ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> আপডেট...</> : 'আপডেট'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};