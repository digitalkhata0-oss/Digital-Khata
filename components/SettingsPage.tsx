import React, { useState, useEffect, ChangeEvent } from 'react';
import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { BiometricService } from '../services/biometricService';
import { requestForToken, deleteTokenFromProfile } from '../services/notificationService';
import { ImageService } from '../services/imageService';
import { BiometricModal } from './settings/BiometricModal';
import { FactoryForm } from './settings/FactoryForm';
import { ServiceCard } from './ServiceCard';
import { Modal } from './modals/BaseModal';
import { IdCardTheme } from '../types';
import { useAppSettings } from '../hooks/useAppSettings';

interface SettingsPageProps {
    navigate: (page: string, param?: string) => void;
}

const defaultTheme: IdCardTheme = {
    headerColor: '#111827',
    accentColor: '#eab308',
    textColor: '#1f2937',
    fontFamily: "'Hind Siliguri', sans-serif"
};

const SettingsPage: React.FC<SettingsPageProps> = ({ navigate }) => {
    const { userData, updateUserSettings } = useData();
    const { currentUser, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { language, toggleLanguage, t } = useLanguage();
    const { settings } = useAppSettings();
    const isAdmin = currentUser?.email?.toLowerCase() === "digitalkhata0@gmail.com";

    // Form State
    const [formData, setFormData] = useState({
        factoryName: '',
        proprietorName: '',
        proprietorMobile: '',
        slogan: '',
        address: '',
        memoHeaderText: '',
        logoUrl: '',
        preferredPaymentMethod: 'bkash' as 'bkash' | 'nagad' | 'rocket' | 'bank',
        idCardTheme: defaultTheme
    });
    
    const [message, setMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    
    // Biometric State
    const [bioSupported, setBioSupported] = useState(false);
    const [bioEnabled, setBioEnabled] = useState(false);
    const [showBioModal, setShowBioModal] = useState(false);
    const [isBioProcessing, setIsBioProcessing] = useState(false);

    // Notification State
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [isNotifProcessing, setIsNotifProcessing] = useState(false);

    // Modal States
    const [isFactoryModalOpen, setIsFactoryModalOpen] = useState(false);
    const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

    useEffect(() => {
        if (userData) {
            setFormData({
                factoryName: userData.factoryName || '',
                proprietorName: userData.proprietorName || '',
                proprietorMobile: userData.proprietorMobile || '',
                slogan: userData.slogan || '',
                address: userData.address || '',
                memoHeaderText: userData.memoHeaderText || 'بِسْمِ اللهِ الرَّحْمٰনِ الرَّহِيْمِ',
                logoUrl: userData.logoUrl || '',
                preferredPaymentMethod: userData.preferredPaymentMethod || 'bkash',
                idCardTheme: userData.idCardTheme || defaultTheme
            });
        }

        BiometricService.isSupported().then(setBioSupported);
        setBioEnabled(localStorage.getItem('bio_enabled') === 'true');

        // Check Notification Permission
        if (Notification.permission === 'granted') {
            setNotificationsEnabled(true);
        }
    }, [userData]);

    const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !currentUser) return;

        setIsUploading(true);
        try {
            const downloadURL = await ImageService.upload(file, `logos/${currentUser.uid}`);
            setFormData(prev => ({ ...prev, logoUrl: downloadURL }));
            setMessage({text: 'লোগো আপলোড হয়েছে। সেভ বাটনে ক্লিক করুন।', type: 'success'});
        } catch (err) {
            console.error(err);
            setMessage({text: 'লোগো আপলোড ব্যর্থ হয়েছে।', type: 'error'});
        } finally {
            setIsUploading(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleRemoveLogo = () => {
        setFormData(prev => ({ ...prev, logoUrl: '' }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdating(true);
        try {
            await updateUserSettings(formData);
            setMessage({text: 'তথ্য সফলভাবে আপডেট হয়েছে!', type: 'success'});
        } catch (err) {
            console.error(err);
            setMessage({text: 'তথ্য আপডেট করতে সমস্যা হয়েছে।', type: 'error'});
        } finally {
            setIsUpdating(false);
            setTimeout(() => setMessage(null), 4000);
        }
    };

    const handleBioToggle = () => {
        if (bioEnabled) {
            if(window.confirm('আপনি কি নিশ্চিত যে আপনি ফিঙ্গারপ্রিন্ট লগইন বন্ধ করতে চান?')) {
                BiometricService.disable();
                setBioEnabled(false);
                setMessage({ text: 'ফিঙ্গারপ্রিন্ট লগইন বন্ধ করা হয়েছে।', type: 'success' });
                setTimeout(() => setMessage(null), 3000);
            }
        } else {
            setShowBioModal(true);
        }
    };

    const confirmBioSetup = async (password: string) => {
        if(!password) return;

        setIsBioProcessing(true);
        try {
            if (currentUser?.email) {
                const success = await BiometricService.register(currentUser.email, password);
                if (success) {
                    setBioEnabled(true);
                    setMessage({ text: 'ফিঙ্গারপ্রিন্ট সফলভাবে সক্রিয় হয়েছে!', type: 'success' });
                    setShowBioModal(false);
                } else {
                    setMessage({ text: "ফিঙ্গারপ্রিন্ট সেটআপ ব্যর্থ হয়েছে।", type: 'error' });
                }
            }
        } catch (err) {
            console.error(err);
            setMessage({ text: 'ত্রুটি হয়েছে। আবার চেষ্টা করুন।', type: 'error' });
        } finally {
            setIsBioProcessing(false);
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleNotificationToggle = async () => {
        if (!currentUser) return;
        setIsNotifProcessing(true);

        if (notificationsEnabled) {
            try {
                const success = await deleteTokenFromProfile(currentUser.uid);
                if (success) {
                    setNotificationsEnabled(false);
                    setMessage({ text: 'নোটিফিকেশন বন্ধ করা হয়েছে।', type: 'success' });
                } else {
                    alert("নোটিফিকেশন বন্ধ করতে ব্রাউজারের সেটিংস থেকে পারমিশন রিসেট করুন।");
                }
            } catch (error) {
                console.error(error);
                setMessage({ text: 'সমস্যা হয়েছে।', type: 'error' });
            }
        } else {
            try {
                const token = await requestForToken(currentUser.uid);
                if (token) {
                    setNotificationsEnabled(true);
                    setMessage({ text: 'পুশ নোটিফিকেশন চালু হয়েছে!', type: 'success' });
                } else {
                    setMessage({ text: 'নোটিফিকেশন পারমিশন দেওয়া হয়নি।', type: 'error' });
                }
            } catch (error) {
                console.error(error);
                setMessage({ text: 'নোটিফিকেশন চালু করতে সমস্যা হয়েছে।', type: 'error' });
            }
        }
        
        setIsNotifProcessing(false);
        setTimeout(() => setMessage(null), 3000);
    };

    const [copied, setCopied] = useState(false);
    const [referralStats, setReferralStats] = useState({ total: 0, valid: 0 });

    useEffect(() => {
        const fetchReferralStats = async () => {
            if (currentUser && !isAdmin) {
                try {
                    const { collection, query, where, getDocs } = await import('firebase/firestore');
                    const { db } = await import('../firebase');
                    const q = query(collection(db, 'referralRewards'), where("referrerUid", "==", currentUser.uid));
                    const snapshot = await getDocs(q);
                    let total = 0;
                    let valid = 0;
                    snapshot.forEach(doc => {
                        total++;
                        const data = doc.data();
                        if (data.status === 'valid' || data.status === 'claimed') {
                            valid++;
                        }
                    });
                    setReferralStats({ total, valid });
                } catch (err) {
                    console.error("Error fetching referral stats", err);
                }
            }
        };
        fetchReferralStats();
    }, [currentUser, isAdmin]);

    const handleCopyCode = () => {
        if (userData?.factoryCode) {
            navigator.clipboard.writeText(userData.factoryCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="max-w-4xl mx-auto pb-24 px-4 md:px-0 space-y-6">
            {showBioModal && (
                <BiometricModal 
                    onClose={() => setShowBioModal(false)}
                    onConfirm={confirmBioSetup}
                    isProcessing={isBioProcessing}
                />
            )}

            {/* Profile Header / Banner Card */}
            {userData && (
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
                                        {userData.factoryName?.charAt(0) || 'F'}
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
                        </div>

                        <div className="grid grid-cols-1 gap-4 mt-6">
                            {/* Info Cards */}
                            <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-100 dark:border-gray-700">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('email')}</p>
                                <p className="font-medium text-gray-800 dark:text-gray-200 break-all">{currentUser?.email || userData.email}</p>
                            </div>
                            
                            {/* Subscription Info */}
                            <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800/50 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isAdmin || userData.subscriptionStatus === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                        {isAdmin || userData.subscriptionStatus === 'active' ? (
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        ) : (
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-indigo-400 dark:text-indigo-300 uppercase tracking-wider mb-0.5">{t('sub_status')}</p>
                                        <h4 className="text-lg font-bold text-gray-800 dark:text-white capitalize">
                                            {isAdmin ? t('lifetime_access') : (userData.subscriptionStatus === 'active' ? t('premium_plan') : (userData.subscriptionStatus === 'trial' ? t('trial_period') : t('expired')))}
                                        </h4>
                                        {!isAdmin && userData.subscriptionEndsAt && (
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                {t('expire_date')} {new Date(userData.subscriptionEndsAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {!isAdmin && (
                                    <button 
                                        onClick={() => navigate('subscription')}
                                        className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:from-blue-700 hover:to-indigo-700 transition-all active:scale-95 whitespace-nowrap"
                                    >
                                        {userData.subscriptionStatus === 'active' ? t('renew') : t('upgrade')}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between mb-6 mt-8">
                <h2 className="text-xl md:text-2xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight">{t('settings_title')}</h2>
                
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-full p-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); if (language !== 'en') toggleLanguage(); }}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                            language === 'en' 
                                ? 'bg-[#5C729B] text-white shadow-sm' 
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                    >
                        EN
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); if (language !== 'bn') toggleLanguage(); }}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                            language === 'bn' 
                                ? 'bg-[#5C729B] text-white shadow-sm' 
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                    >
                        BN
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
                <ServiceCard 
                    title={t('factory_settings')} 
                    icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>} 
                    color="bg-blue-500" 
                    onClick={() => setIsFactoryModalOpen(true)} 
                />
                <ServiceCard 
                    title={theme === 'dark' ? t('light_mode') : t('dark_mode')} 
                    icon={<span className="text-2xl">{theme === 'dark' ? '🌞' : '🌙'}</span>} 
                    color="bg-indigo-500" 
                    onClick={toggleTheme} 
                />
                <ServiceCard 
                    title={notificationsEnabled ? t('notif_off') : t('notif_on')} 
                    icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>} 
                    color={notificationsEnabled ? "bg-emerald-500" : "bg-gray-500"} 
                    onClick={handleNotificationToggle} 
                />
                {bioSupported && (
                    <ServiceCard 
                        title={bioEnabled ? t('bio_off') : t('bio_on')} 
                        icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c1.268 0 2.39.234 3.414.659m-4.742 4.938L14.978 5.102M6.236 10.955L4.13 5.102m14.444 11.279c-1.129 1.433-2.483 2.664-4.007 3.64m1.118-13.593l3.374 3.374m-9.214 7.54l.054-.09" /></svg>} 
                        color={bioEnabled ? "bg-emerald-500" : "bg-gray-500"} 
                        onClick={handleBioToggle} 
                    />
                )}
                <ServiceCard 
                    title={t('support_line')} 
                    icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>} 
                    color="bg-cyan-500" 
                    onClick={() => setIsSupportModalOpen(true)} 
                />
                <ServiceCard 
                    title={t('logout')} 
                    icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>} 
                    color="bg-red-500" 
                    onClick={logout} 
                />
            </div>

            {/* Refer and Earn Section */}
            {!isAdmin && userData && settings.referralConfig?.isEnabled !== false && (
                <div className="mt-8 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-400/20 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex-1 text-center md:text-left">
                            <h3 className="text-2xl font-black mb-2 flex items-center justify-center md:justify-start gap-2">
                                <svg className="w-6 h-6 text-yellow-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>
                                {t('refer_earn')}
                            </h3>
                            <div className="text-indigo-100 text-sm font-medium max-w-md mx-auto md:mx-0 mb-4 whitespace-pre-wrap">
                                {settings.referralConfig?.rulesText || t('refer_desc')}
                            </div>
                            <div className="flex items-center justify-center md:justify-start gap-4">
                                <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20">
                                    <p className="text-[10px] text-indigo-200 uppercase tracking-widest font-bold">{t('total_referral')}</p>
                                    <p className="text-xl font-black text-white">{referralStats.total}</p>
                                </div>
                                <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20">
                                    <p className="text-[10px] text-indigo-200 uppercase tracking-widest font-bold">{t('valid_referral')}</p>
                                    <p className="text-xl font-black text-emerald-400">{referralStats.valid}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl w-full md:w-auto text-center">
                            <p className="text-xs text-indigo-200 uppercase tracking-widest font-bold mb-2">{t('your_referral_code')}</p>
                            <div className="flex items-center justify-center gap-3">
                                <span className="text-3xl font-black tracking-widest text-white">{userData.referralCode || 'N/A'}</span>
                                {userData.referralCode && (
                                    <button 
                                        onClick={() => {
                                            if (userData.referralCode) {
                                                navigator.clipboard.writeText(userData.referralCode);
                                                setMessage({text: 'রেফারেল কোড কপি হয়েছে!', type: 'success'});
                                            }
                                        }}
                                        className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                                        title="কপি করুন"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modals */}
            {isFactoryModalOpen && (
                <Modal title="ফ্যাক্টরি সেটিংস" onClose={() => setIsFactoryModalOpen(false)}>
                    <FactoryForm 
                        formData={formData}
                        setFormData={setFormData}
                        onSubmit={handleSubmit}
                        isUpdating={isUpdating}
                        isUploading={isUploading}
                        onLogoUpload={handleLogoUpload}
                        onRemoveLogo={handleRemoveLogo}
                    />
                </Modal>
            )}

            {isSupportModalOpen && (
                <Modal title="সাপোর্ট লাইন" onClose={() => setIsSupportModalOpen(false)}>
                    <div className="text-center space-y-6 py-4">
                        <div className="w-16 h-16 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 rounded-full flex items-center justify-center mx-auto">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 font-medium text-sm">
                            অ্যাপ ব্যবহার করতে কোনো সমস্যা হচ্ছে? অথবা কোনো পরামর্শ আছে? আমাদের সাপোর্ট টিমের সাথে সরাসরি যোগাযোগ করুন।
                        </p>
                        <div className="flex flex-col gap-3">
                            <a href="tel:+8801911904067" className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-50 text-blue-700 rounded-xl font-bold hover:bg-blue-100 transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                কল করুন
                            </a>
                            <a href="https://wa.me/8801911904067" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-50 text-emerald-700 rounded-xl font-bold hover:bg-emerald-100 transition-colors">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 1.492 1.64.047.52.047 1.046 0 1.566-.316.368-.687.644-1.102.833-.415.19-1.053.351-1.899-.085-.846-.436-3.262-1.339-6.385-4.122-3.123-2.784-5.114-5.759-5.114-5.759s-.235-.314-.657-1.579c-.422-1.265.012-2.122.393-2.529.289-.307.785-.436 1.261-.436.477 0 .966.012 1.372.012.406 0 .866-.06.866-.06.406 0 .866-.06 1.347 1.103.481 1.163 1.636 4.022 1.636 4.022s.138.337.012.675c-.126.337-.699.855-1.016 1.164-.317.309-.435.436.197 1.54 1.265 2.208 3.322 4.08 6.071 5.25.792.337 1.176.012 1.611-.471.435-.482 1.861-2.181 2.357-2.929.496-.749.991-.624 1.66-.372.669.252 4.226 2.008 4.226 2.008s.699.349.991.497c.292.148.669.699.377 1.899z"/></svg>
                                মেসেজ করুন
                            </a>
                        </div>
                    </div>
                </Modal>
            )}

            {message && (
                <div className={`fixed bottom-10 right-10 z-50 px-6 py-3 rounded-xl shadow-2xl text-sm font-bold animate-fadeIn ${message.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
                    {message.text}
                </div>
            )}
        </div>
    );
};

export default SettingsPage;