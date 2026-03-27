
import React, { useState } from 'react';

interface BiometricModalProps {
    onClose: () => void;
    onConfirm: (password: string) => void;
    isProcessing: boolean;
}

export const BiometricModal: React.FC<BiometricModalProps> = ({ onClose, onConfirm, isProcessing }) => {
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onConfirm(password);
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-md animate-fadeIn">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-8 rounded-3xl max-w-sm w-full shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-red-500 transition-colors">✕</button>
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">পাসওয়ার্ড নিশ্চিত করুন</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-xs mt-2">ফিঙ্গারপ্রিন্ট চালু করতে আপনার বর্তমান পাসওয়ার্ডটি দিন।</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="পাসওয়ার্ড"
                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 p-4 rounded-xl text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-colors text-center font-bold tracking-widest"
                        autoFocus
                    />
                    <button 
                        type="submit" 
                        disabled={isProcessing}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50"
                    >
                        {isProcessing ? 'যাচাই হচ্ছে...' : 'নিশ্চিত করুন'}
                    </button>
                </form>
            </div>
        </div>
    );
};
