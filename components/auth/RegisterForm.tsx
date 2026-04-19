
import React, { useState, FormEvent } from 'react';
import { auth, db } from '../../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, collection, addDoc } from 'firebase/firestore';
import { useLanguage } from '../../contexts/LanguageContext';

const RegisterForm: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { t } = useLanguage();

    const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMessage(null);
        setIsLoading(true);
        const form = e.currentTarget;
        const factoryName = (form.elements.namedItem('factory-name') as HTMLInputElement).value;
        const email = (form.elements.namedItem('register-email') as HTMLInputElement).value;
        const password = (form.elements.namedItem('register-password') as HTMLInputElement).value;
        const confirmPassword = (form.elements.namedItem('confirm-password') as HTMLInputElement).value;
        const referralCodeInput = (form.elements.namedItem('referral-code') as HTMLInputElement)?.value?.trim() || '';

        if (password !== confirmPassword) {
            setMessage({ text: t('passwords_not_match'), type: 'error' });
            setIsLoading(false);
            return;
        }

        try {
            let referrerUid = null;
            
            // Check referral code if provided
            if (referralCodeInput) {
                try {
                    const refDoc = await getDoc(doc(db, 'referralCodes', referralCodeInput));
                    if (refDoc.exists()) {
                        referrerUid = refDoc.data().uid;
                    } else {
                        setMessage({ text: t('invalid_referral_code'), type: 'error' });
                        setIsLoading(false);
                        return;
                    }
                } catch (refErr) {
                    console.error("Error checking referral code:", refErr);
                    setMessage({ text: t('referral_system_error'), type: 'error' });
                    setIsLoading(false);
                    return;
                }
            }

            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Generate a unique referral code for the new user
            const newReferralCode = user.uid.substring(0, 6).toUpperCase();

            // Calculate standard 7-day trial
            const now = new Date();
            now.setDate(now.getDate() + 7);
            const subscriptionEndsAt = now.toISOString();
            const subscriptionStatus = 'trial';

            // Create user document
            await setDoc(doc(db, 'users', user.uid), {
                uid: user.uid,
                email: user.email,
                factoryName: factoryName,
                proprietorName: '',
                proprietorMobile: '',
                factoryCode: '',
                role: 'user',
                status: 'active',
                subscriptionStatus: subscriptionStatus,
                subscriptionEndsAt: subscriptionEndsAt,
                referralCode: newReferralCode,
                referredBy: referrerUid || null,
                balance: 0,
                isBanned: false,
                biometricEnabled: false,
                createdAt: serverTimestamp()
            });

            try {
                // Save their referral code
                await setDoc(doc(db, 'referralCodes', newReferralCode), {
                    uid: user.uid,
                    createdAt: serverTimestamp()
                });

                // If referred, create a reward for the referrer
                if (referrerUid) {
                    await addDoc(collection(db, 'referralRewards'), {
                        referrerUid: referrerUid,
                        referredUid: user.uid,
                        referredName: factoryName,
                        status: 'pending',
                        createdAt: serverTimestamp()
                    });
                }
            } catch (refErr) {
                console.error("Referral system error (likely missing Firestore rules):", refErr);
                // We don't fail the registration if referral docs fail to create
            }

            setMessage({ text: t('registration_success'), type: 'success' });
            // onSuccess will be handled by AuthContext automatically switching to MainLayout
        } catch (err: any) {
            let msg = err.message || t('registration_failed');
            if (err.code === 'auth/email-already-in-use') {
                msg = t('email_in_use');
            } else if (err.code === 'auth/weak-password') {
                msg = t('weak_password');
            }
            setMessage({ text: msg, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleRegister} className="space-y-5 animate-fadeIn">
            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                </div>
                <input type="text" name="factory-name" placeholder={t('factory_name')} className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-inner" required />
            </div>

            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>
                </div>
                <input type="email" name="register-email" placeholder={t('your_email')} className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-inner" required />
            </div>
            
            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                </div>
                <input 
                    type={showPassword ? "text" : "password"} 
                    name="register-password" 
                    placeholder={t('password')} 
                    className="w-full pl-11 pr-12 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-inner" 
                    required 
                />
                <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute inset-y-0 right-0 px-4 flex items-center text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                    tabIndex={-1}
                >
                    {showPassword ? (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268-2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                </button>
            </div>

            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <input 
                    type={showConfirmPassword ? "text" : "password"} 
                    name="confirm-password" 
                    placeholder={t('confirm_password')} 
                    className="w-full pl-11 pr-12 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-inner" 
                    required 
                />
                <button 
                    type="button" 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                    className="absolute inset-y-0 right-0 px-4 flex items-center text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                    tabIndex={-1}
                >
                    {showConfirmPassword ? (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268-2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                </button>
            </div>

            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>
                </div>
                <input type="text" name="referral-code" placeholder={t('referral_code_optional')} className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-inner" />
            </div>

            <button 
                type="submit" 
                disabled={isLoading} 
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-2xl shadow-lg shadow-blue-500/30 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 text-sm uppercase tracking-wider"
            >
                {isLoading ? (
                    <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>{t('processing')}</span>
                    </>
                ) : t('register_btn')}
            </button>
            
            {message && (
                <div className={`p-4 rounded-xl text-xs font-bold flex items-start gap-3 animate-slideDown ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    <div className={`mt-0.5 p-1 rounded-full text-white shrink-0 ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
                        {message.type === 'success' ? <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg> : <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>}
                    </div>
                    <span>{message.text}</span>
                </div>
            )}
        </form>
    );
};

export default RegisterForm;
