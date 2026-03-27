import React, { useState, FormEvent, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useData } from '../../contexts/DataContext';

interface AddEmployeeModalProps {
    onClose: () => void;
    currentFilter?: string;
}

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({ onClose, currentFilter }) => {
    const { addEmployee } = useData();
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        return () => {
            setMounted(false);
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const form = e.currentTarget;
        const name = (form.elements.namedItem('name') as HTMLInputElement).value;
        const designation = (form.elements.namedItem('designation') as HTMLSelectElement).value;
        const bio = (form.elements.namedItem('bio') as HTMLTextAreaElement).value;
        const mobile = (form.elements.namedItem('mobile') as HTMLInputElement).value;

        const loginCode = Math.floor(10000000 + Math.random() * 90000000).toString();

        if (name && designation) {
            try {
                await addEmployee({ name, designation, bio, loginCode, mobile });
                setMessage(`সফল! লগইন কোড: ${loginCode}`);
                form.reset();
                setTimeout(() => {
                    setMessage('');
                    onClose();
                }, 2000);
            } catch (error) {
                setMessage('ত্রুটি ঘটেছে।');
                setTimeout(() => setMessage(''), 3000);
            } finally {
                setIsSubmitting(false);
            }
        } else {
            setIsSubmitting(false);
        }
    };

    if (!mounted) return null;

    const modalRoot = document.getElementById('modal-root') || document.body;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn sm:p-4">
            {/* Modal Container */}
            <div className="bg-white dark:bg-gray-800 w-full h-[90vh] sm:h-auto sm:max-h-[85vh] sm:max-w-lg rounded-t-[2rem] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-transform transform translate-y-0">
                
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shrink-0 z-10">
                    <div>
                        <h3 className="text-xl font-black text-gray-800 dark:text-white tracking-tight">নতুন সদস্য</h3>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">নিচের ফর্মটি পূরণ করুন</p>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="w-9 h-9 flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-500 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-white dark:bg-gray-800">
                    <form id="add-employee-form" onSubmit={handleSubmit} className="space-y-5 pb-4">
                        
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase ml-1">নাম</label>
                            <input type="text" name="name" placeholder="পুরো নাম লিখুন" className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none font-bold text-gray-800 dark:text-white transition-all text-sm" required />
                        </div>
                        
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase ml-1">পদবি (Designation)</label>
                            <div className="relative">
                                <select 
                                    name="designation" 
                                    defaultValue={currentFilter && currentFilter !== 'All' ? currentFilter : ''}
                                    className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none font-bold text-gray-800 dark:text-white appearance-none cursor-pointer text-sm"
                                    required
                                >
                                    <option value="" disabled>পদবি সিলেক্ট করুন</option>
                                    <option value="Upper Man">আপার ম্যান (Upper Man)</option>
                                    <option value="Sole Man">সোলম্যান (Sole Man)</option>
                                    <option value="Fitting Man">ফিটিং ম্যান (Fitting Man)</option>
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase ml-1">মোবাইল নম্বর</label>
                            <input type="tel" name="mobile" placeholder="01XXX..." className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none font-bold text-gray-800 dark:text-white transition-all text-sm" />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase ml-1">নোট / বায়োডাটা</label>
                            <textarea name="bio" rows={3} placeholder="বিস্তারিত তথ্য..." className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none font-medium text-gray-800 dark:text-white transition-all resize-none text-sm"></textarea>
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="p-5 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 shrink-0 pb-safe">
                    {message && <p className="text-center text-xs font-bold text-green-500 mb-3 animate-pulse">{message}</p>}
                    <button 
                        type="submit" 
                        form="add-employee-form"
                        disabled={isSubmitting} 
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-lg shadow-blue-500/30 active:scale-95 transition-all text-sm tracking-wide flex items-center justify-center gap-2 disabled:opacity-70 uppercase"
                    >
                        {isSubmitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (
                            <>
                                নিশ্চিত করুন
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>,
        modalRoot
    );
};