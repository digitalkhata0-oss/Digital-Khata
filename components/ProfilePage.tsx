
import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { toBengaliNumber } from '../utils/formatters';

interface ProfilePageProps {
    navigate: (page: string, param?: string) => void;
}

const SUPER_ADMIN_EMAIL = "digitalkhata0@gmail.com";

const ProfilePage: React.FC<ProfilePageProps> = ({ navigate }) => {
    const { userData } = useData();
    const { currentUser } = useAuth();
    const { t, language } = useLanguage();
    const [copied, setCopied] = useState(false);

    const isAdmin = currentUser?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

    const handleCopyCode = () => {
        if (userData?.factoryCode) {
            navigator.clipboard.writeText(userData.factoryCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (!userData) return null;

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20">
            {/* Header / Banner Card */}
            <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                {/* Banner Background */}
                <div className="h-32 bg-gradient-to-r from-blue-600 to-purple-600"></div>
                
                <div className="px-6 pb-6">
                    <div className="flex flex-col md:flex-row items-center md:items-end -mt-12 mb-4 gap-4">
                        {/* Avatar */}
                        <div className="w-24 h-24 rounded-full p-1.5 bg-white dark:bg-gray-800 shadow-lg">
                            {userData.logoUrl ? (
                                <img src={userData.logoUrl} alt="Logo" className="w-full h-full rounded-full object-contain bg-gray-50" loading="lazy" />
                            ) : (
                                <div className="w-full h-full rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-3xl font-bold text-blue-600 dark:text-blue-300">
                                    {userData.factoryName.charAt(0)}
                                </div>
                            )}
                        </div>
                        
                        {/* Name & Actions */}
                        <div className="flex-1 text-center md:text-left">
                            <div className="flex items-center justify-center md:justify-start gap-2">
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{userData.factoryName}</h1>
                                {isAdmin && <span className="bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full font-black uppercase">Admin</span>}
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">{userData.slogan}</p>
                        </div>

                        <div className="flex gap-2">
                            <button 
                                onClick={() => navigate('settings')}
                                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl font-bold text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                {t('edit_profile')}
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        {/* Info Cards */}
                        <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-100 dark:border-gray-700">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('email')}</p>
                            <p className="font-medium text-gray-800 dark:text-gray-200 break-all">{userData.email}</p>
                        </div>
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 relative group cursor-pointer" onClick={handleCopyCode}>
                            <p className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">{t('factory_code')}</p>
                            <div className="flex items-center justify-between">
                                <p className="font-mono text-xl font-bold text-blue-700 dark:text-blue-300 tracking-widest">{userData.factoryCode || 'N/A'}</p>
                                <button className="text-blue-400 hover:text-blue-600 transition-colors">
                                    {copied ? (
                                        <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Business Details */}
                <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 border-b dark:border-gray-700 pb-2">{t('business_info')}</h3>
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">{t('proprietor')}</span>
                            <span className="text-gray-800 dark:text-gray-200 font-bold">{userData.proprietorName || t('not_provided')}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">{t('mobile')}</span>
                            <span className="text-gray-800 dark:text-gray-200 font-bold font-mono">{userData.proprietorMobile || t('not_provided')}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium shrink-0">{t('address')}</span>
                            <span className="text-gray-800 dark:text-gray-200 font-bold text-right max-w-xs">{userData.address || t('not_provided')}</span>
                        </div>
                    </div>
                </div>

                {/* Subscription Status */}
                <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 border-b dark:border-gray-700 pb-2">{t('subscription')}</h3>
                    
                    <div className="text-center py-4">
                        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-3 ${isAdmin || userData.subscriptionStatus === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-yellow-100 text-yellow-600'}`}>
                            {isAdmin || userData.subscriptionStatus === 'active' ? (
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            ) : (
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            )}
                        </div>
                        <h4 className="text-xl font-bold text-gray-800 dark:text-white capitalize mb-1">
                            {isAdmin ? t('lifetime_access') : (userData.subscriptionStatus === 'active' ? t('premium_plan') : (userData.subscriptionStatus === 'trial' ? t('trial_period') : t('expired')))}
                        </h4>
                        
                        {!isAdmin && userData.subscriptionEndsAt && (
                            <p className="text-sm text-gray-500 mb-4">
                                {t('expire_date')} {new Date(userData.subscriptionEndsAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}
                            </p>
                        )}

                        {isAdmin && <p className="text-xs text-emerald-500 font-bold mb-4 uppercase">Unlimited Admin Node</p>}
                        
                        {!isAdmin && (
                            <button 
                                onClick={() => navigate('subscription')}
                                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:from-blue-700 hover:to-indigo-700 transition-all active:scale-95"
                            >
                                {userData.subscriptionStatus === 'active' ? t('renew') : t('upgrade')}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
