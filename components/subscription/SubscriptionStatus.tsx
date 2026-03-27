
import React from 'react';
import { toBengaliNumber } from '../../utils/formatters';
import { UserData } from '../../types';

interface SubscriptionStatusProps {
    status: 'trial' | 'active' | 'expired' | 'pending';
    trialDaysLeft: number;
    subscriptionDaysLeft?: number;
    userData: UserData | null;
    onRenew?: () => void;
}

const CircularProgress = ({ days, total, color, label }: { days: number, total: number, color: string, label: string }) => {
    const percentage = Math.min(100, Math.max(0, (days / total) * 100));
    const strokeDasharray = 283; // 2 * pi * 45
    const strokeDashoffset = strokeDasharray - (percentage / 100) * strokeDasharray;

    return (
        <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-gray-200 dark:text-gray-700 opacity-20" />
                <circle 
                    cx="64" cy="64" r="45" fill="none" stroke="currentColor" strokeWidth="8" 
                    strokeDasharray={strokeDasharray} 
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className={`${color} transition-all duration-1000 ease-out`}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className={`text-3xl font-black ${color}`}>{toBengaliNumber(days)}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-60 text-gray-600 dark:text-gray-300">{label}</span>
            </div>
        </div>
    );
};

const SubscriptionStatus: React.FC<SubscriptionStatusProps> = ({ status, trialDaysLeft, subscriptionDaysLeft, userData, onRenew }) => {
    
    // Pending State
    if (status === 'pending') {
        return (
            <div className="max-w-2xl mx-auto mt-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-[2rem] p-8 flex flex-col md:flex-row items-center gap-6 animate-pulse">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-full flex items-center justify-center shrink-0">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div className="text-center md:text-left">
                    <h2 className="text-xl font-bold text-amber-800 dark:text-amber-400">পেমেন্ট ভেরিফিকেশন চলছে</h2>
                    <p className="text-sm text-amber-700 dark:text-amber-500 mt-1">আপনার রিকোয়েস্টটি অ্যাডমিন প্যানেলে জমা হয়েছে। ৩০-৬০ মিনিটের মধ্যে এক্টিভ হবে।</p>
                </div>
            </div>
        );
    }

    // Active Premium State
    if (status === 'active') {
        const endDate = userData?.subscriptionEndsAt ? new Date(userData.subscriptionEndsAt.seconds * 1000).toLocaleDateString('bn-BD') : 'N/A';
        const daysLeft = subscriptionDaysLeft || 0;
        
        return (
            <div className="max-w-3xl mx-auto mt-6 relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
                <div className="relative bg-white dark:bg-gray-800 rounded-[2.5rem] p-8 shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {/* Decorative Background */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        {/* Text Info */}
                        <div className="text-center md:text-left space-y-4 flex-1">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-black uppercase tracking-widest">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                Premium Active
                            </div>
                            <div>
                                <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-1">
                                    {userData?.factoryName || 'আপনার ফ্যাক্টরি'}
                                </h2>
                                <p className="text-gray-500 dark:text-gray-400 font-medium">ডিজিটাল খাতা প্রিমিয়াম মেম্বার</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-600 inline-block w-full md:w-auto">
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">মেয়াদ শেষ হবে</p>
                                <p className="text-lg font-bold text-gray-800 dark:text-gray-200 font-mono">{toBengaliNumber(endDate)}</p>
                            </div>
                        </div>

                        {/* Visual Circular Progress */}
                        <div className="flex-shrink-0 flex flex-col items-center">
                            <CircularProgress days={daysLeft} total={30} color="text-emerald-500" label="দিন বাকি" />
                            <button 
                                onClick={onRenew}
                                className="mt-4 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/30 active:scale-95"
                            >
                                {daysLeft < 7 ? 'দ্রুত রিনিউ করুন' : 'প্লা‌ন বাড়ান'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Trial State
    if (status === 'trial' && trialDaysLeft > 0) {
        return (
            <div className="max-w-3xl mx-auto mt-6 relative">
                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 shadow-2xl text-white relative overflow-hidden">
                    {/* Abstract Shapes */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500 opacity-20 rounded-full -ml-10 -mb-10 blur-2xl"></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="text-center md:text-left">
                            <h2 className="text-2xl font-black mb-2">ফ্রি ট্রায়াল ভার্সন</h2>
                            <p className="text-blue-100 text-sm max-w-sm">আপনি বর্তমানে ট্রায়াল পিরিয়ডে আছেন। সম্পূর্ণ সুবিধা পেতে মেয়াদ শেষ হওয়ার আগেই আপগ্রেড করুন।</p>
                            <div className="mt-6 flex flex-wrap gap-3 justify-center md:justify-start">
                                <span className="px-3 py-1 bg-white/20 rounded-lg text-xs font-bold backdrop-blur-sm">আনলিমিটেড এন্ট্রি</span>
                                <span className="px-3 py-1 bg-white/20 rounded-lg text-xs font-bold backdrop-blur-sm">PDF রিপোর্ট</span>
                            </div>
                            <button 
                                onClick={onRenew}
                                className="mt-6 px-6 py-2 bg-white text-blue-600 font-bold rounded-xl shadow-lg text-xs uppercase tracking-wide hover:bg-gray-100 transition-colors active:scale-95"
                            >
                                এখনই আপগ্রেড করুন
                            </button>
                        </div>
                        
                        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 flex flex-col items-center min-w-[160px]">
                            <span className="text-4xl font-black">{toBengaliNumber(trialDaysLeft)}</span>
                            <span className="text-xs font-bold uppercase tracking-widest opacity-80 mt-1">দিন বাকি</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Expired State
    return (
        <div className="max-w-3xl mx-auto mt-6 bg-white dark:bg-gray-800 border-l-8 border-red-500 rounded-[2rem] p-8 shadow-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-full flex items-center justify-center shrink-0 animate-pulse">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-800 dark:text-white">মেয়াদ শেষ হয়েছে!</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">আপনার সাবস্ক্রিপশনের মেয়াদ শেষ। ডেটা সুরক্ষিত আছে কিন্তু নতুন এন্ট্রি বন্ধ।</p>
                    </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <div className="bg-red-50 dark:bg-red-900/20 px-6 py-2 rounded-xl border border-red-100 dark:border-red-900/30">
                        <p className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-widest text-center">Status</p>
                        <p className="text-lg font-black text-red-700 dark:text-red-300">EXPIRED</p>
                    </div>
                    <button 
                        onClick={onRenew}
                        className="px-6 py-2 bg-red-600 text-white font-bold rounded-xl shadow-lg hover:bg-red-700 transition-colors text-xs uppercase tracking-wide w-full"
                    >
                        রিনিউ করুন
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionStatus;
