import React, { useState, FormEvent, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { Employee } from '../../types';
import { Modal } from './BaseModal';

interface EditEmployeeModalProps {
    employee: Employee;
    onClose: () => void;
}

export const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({ employee, onClose }) => {
    const { updateEmployee } = useData();

    const [initialState] = useState({
        name: employee.name,
        designation: employee.designation,
        loginCode: employee.loginCode || '',
        bio: employee.bio || '',
        mobile: employee.mobile || ''
    });

    const [name, setName] = useState(initialState.name);
    const [designation, setDesignation] = useState(initialState.designation);
    const [loginCode, setLoginCode] = useState(initialState.loginCode);
    const [bio, setBio] = useState(initialState.bio);
    const [mobile, setMobile] = useState(initialState.mobile);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        const changed = name !== initialState.name ||
                        designation !== initialState.designation ||
                        loginCode !== initialState.loginCode ||
                        bio !== initialState.bio ||
                        mobile !== initialState.mobile;
        setHasChanges(changed);
    }, [name, designation, loginCode, bio, mobile, initialState]);

    const generateNewCode = () => {
        setLoginCode(Math.floor(10000000 + Math.random() * 90000000).toString());
    };

    const handleClose = () => {
        if (hasChanges) {
            if (!window.confirm('আপনার করা পরিবর্তনগুলো সেভ করা হয়নি। আপনি কি নিশ্চিতভাবে বন্ধ করতে চান?')) {
                return;
            }
        }
        onClose();
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await updateEmployee(employee.id, { name, designation, bio, loginCode, mobile });
            onClose();
        } catch (error) {
            console.error("Failed to update", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal title="কর্মচারী এডিট" onClose={handleClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">নাম</label>
                    <input 
                        type="text" 
                        value={name} 
                        onChange={e => setName(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" 
                        required 
                    />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">লগইন কোড</label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={loginCode} 
                            onChange={e => setLoginCode(e.target.value)} 
                            placeholder="৮ ডিজিটের কোড"
                            className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white font-mono" 
                        />
                        <button 
                            type="button" 
                            onClick={generateNewCode}
                            className="px-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl text-xs font-bold"
                            title="নতুন কোড জেনারেট করুন"
                        >
                            🔄
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">এটি দিয়ে কর্মচারী লগইন করবে।</p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">পদবি</label>
                    <select 
                        value={designation} 
                        onChange={e => setDesignation(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" 
                        required
                    >
                        <option value="" disabled>পদবি সিলেক্ট করুন</option>
                        <option value="Upper Man">আপার ম্যান (Upper Man)</option>
                        <option value="Sole Man">সোলম্যান (Sole Man)</option>
                        <option value="Fitting Man">ফিটিং ম্যান (Fitting Man)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">মোবাইল নম্বর</label>
                    <input 
                        type="text" 
                        value={mobile} 
                        onChange={e => setMobile(e.target.value)} 
                        placeholder="01XXXXXXXXX"
                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-white" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">বায়োডাটা</label>
                    <textarea 
                        value={bio} 
                        onChange={e => setBio(e.target.value)} 
                        rows={3} 
                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none dark:text-white"
                    ></textarea>
                </div>
                
                <div className="flex gap-3 pt-2">
                    <button type="button" onClick={handleClose} className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">বাতিল</button>
                    <button type="submit" disabled={isSubmitting || !hasChanges} className="flex-1 py-3 px-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                        {isSubmitting ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> আপডেট...</> : 'আপডেট করুন'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};