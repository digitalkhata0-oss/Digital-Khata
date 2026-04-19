
import React from 'react';

interface SystemPreferencesProps {
    theme: string;
    toggleTheme: () => void;
    notificationsEnabled: boolean;
    isNotifProcessing: boolean;
    onToggleNotification: () => void;
    bioSupported: boolean;
    bioEnabled: boolean;
    onToggleBio: () => void;
}

export const SystemPreferences: React.FC<SystemPreferencesProps> = ({
    theme, toggleTheme, notificationsEnabled, isNotifProcessing, onToggleNotification, bioSupported, bioEnabled, onToggleBio
}) => {
    const sectionClass = "bg-white dark:bg-gray-800 p-5 md:p-8 rounded-3xl md:rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-700 mb-6";

    return (
        <div className={sectionClass}>
            <h2 className="text-2xl font-black text-center mb-8 text-gray-800 dark:text-gray-100 uppercase tracking-tight">সিস্টেম কনফিগারেশন</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Dark Mode Toggle */}
                <div className="flex items-center justify-between p-4 bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800 rounded-2xl transition-all hover:shadow-md">
                    <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl ${theme === 'dark' ? 'bg-indigo-900 text-indigo-300' : 'bg-white text-yellow-600 shadow-sm'}`}>
                            {theme === 'dark' ? '🌞' : '🌙'}
                        </div>
                        <span className="font-bold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider">থিম মোড</span>
                    </div>
                    <button type="button" onClick={toggleTheme} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${theme === 'dark' ? 'bg-indigo-600' : 'bg-gray-300'}`}><span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`} /></button>
                </div>

                {/* Notification Toggle */}
                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-2xl transition-all hover:shadow-md">
                    <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl ${notificationsEnabled ? 'bg-white text-blue-600 shadow-sm' : 'bg-gray-200 text-gray-500'}`}>
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        </div>
                        <div>
                            <span className="font-bold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider block">নোটিফিকেশন</span>
                            <span className="text-[9px] font-bold text-gray-400">{notificationsEnabled ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</span>
                        </div>
                    </div>
                    <button type="button" disabled={isNotifProcessing} onClick={onToggleNotification} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notificationsEnabled ? 'bg-blue-600' : 'bg-gray-300'} ${isNotifProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}><span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notificationsEnabled ? 'translate-x-6' : 'translate-x-1'}`} /></button>
                </div>

                {/* Biometric Toggle */}
                {bioSupported && (
                    <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 rounded-2xl md:col-span-2 transition-all hover:shadow-md">
                        <div className="flex items-center gap-3">
                            <div className={`p-2.5 rounded-xl ${bioEnabled ? 'bg-white text-emerald-600 shadow-sm' : 'bg-gray-200 text-gray-500'}`}>
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c1.268 0 2.39.234 3.414.659m-4.742 4.938L14.978 5.102M6.236 10.955L4.13 5.102m14.444 11.279c-1.129 1.433-2.483 2.664-4.007 3.64m1.118-13.593l3.374 3.374m-9.214 7.54l.054-.09" /></svg>
                            </div>
                            <div>
                                <span className="font-bold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider block">ফিংগারপ্রিন্ট লগইন</span>
                                <span className="text-[9px] font-bold text-gray-400">{bioEnabled ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</span>
                            </div>
                        </div>
                        <button type="button" onClick={onToggleBio} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${bioEnabled ? 'bg-emerald-500' : 'bg-gray-300'}`}><span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${bioEnabled ? 'translate-x-6' : 'translate-x-1'}`} /></button>
                    </div>
                )}
            </div>
        </div>
    );
};
