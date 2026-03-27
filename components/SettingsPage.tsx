import React, { useState, useEffect, ChangeEvent } from 'react';
import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { BiometricService } from '../services/biometricService';
import { requestForToken, deleteTokenFromProfile } from '../services/notificationService';
import { auth } from '../services/firebase';
import { ImageService } from '../services/imageService';
import { BiometricModal } from './settings/BiometricModal';
import { SystemPreferences } from './settings/SystemPreferences';
import { FactoryForm } from './settings/FactoryForm';
import { IdCardTheme } from '../types';

const SettingsPage: React.FC = () => {
    const { userData, updateUserSettings } = useData();
    const { currentUser } = useAuth();
    const { theme, toggleTheme } = useTheme();
    
    // Default theme
    const defaultTheme: IdCardTheme = {
        headerColor: '#111827',
        accentColor: '#eab308',
        textColor: '#1f2937',
        fontFamily: "'Hind Siliguri', sans-serif"
    };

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
        } catch (error) {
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
        } catch (error) {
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
            if (auth.currentUser?.email) {
                const success = await BiometricService.register(auth.currentUser.email, password);
                if (success) {
                    setBioEnabled(true);
                    setMessage({ text: 'ফিঙ্গারপ্রিন্ট সফলভাবে সক্রিয় হয়েছে!', type: 'success' });
                    setShowBioModal(false);
                } else {
                    setMessage({ text: "ফিঙ্গারপ্রিন্ট সেটআপ ব্যর্থ হয়েছে।", type: 'error' });
                }
            }
        } catch (error) {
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

    return (
        <div className="max-w-3xl mx-auto pb-24">
            {showBioModal && (
                <BiometricModal 
                    onClose={() => setShowBioModal(false)}
                    onConfirm={confirmBioSetup}
                    isProcessing={isBioProcessing}
                />
            )}

            <SystemPreferences 
                theme={theme}
                toggleTheme={toggleTheme}
                notificationsEnabled={notificationsEnabled}
                isNotifProcessing={isNotifProcessing}
                onToggleNotification={handleNotificationToggle}
                bioSupported={bioSupported}
                bioEnabled={bioEnabled}
                onToggleBio={handleBioToggle}
            />

            <FactoryForm 
                formData={formData}
                setFormData={setFormData}
                onSubmit={handleSubmit}
                isUpdating={isUpdating}
                isUploading={isUploading}
                onLogoUpload={handleLogoUpload}
                onRemoveLogo={handleRemoveLogo}
            />

            {message && (
                <div className={`fixed bottom-10 right-10 z-50 px-6 py-3 rounded-xl shadow-2xl text-sm font-bold animate-fadeIn ${message.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
                    {message.text}
                </div>
            )}

            {/* Support Line Section */}
            <div className="bg-gradient-to-r from-cyan-600 to-blue-700 rounded-[2rem] p-8 shadow-lg relative overflow-hidden mt-8 text-white">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
                
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="text-center md:text-left">
                        <h2 className="text-2xl font-black uppercase tracking-tight flex items-center justify-center md:justify-start gap-2">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                            সাপোর্ট লাইন
                        </h2>
                        <p className="text-cyan-100 font-medium mt-2 text-sm max-w-md">
                            অ্যাপ ব্যবহার করতে কোনো সমস্যা হচ্ছে? অথবা কোনো পরামর্শ আছে? আমাদের সাপোর্ট টিমের সাথে সরাসরি যোগাযোগ করুন।
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                        <a href="tel:+8801911904067" className="flex items-center justify-center gap-3 px-6 py-4 bg-white text-blue-700 rounded-2xl font-bold shadow-lg active:scale-95 transition-transform hover:bg-gray-50">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                            কল করুন
                        </a>
                        <a href="https://wa.me/8801911904067" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-3 px-6 py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg active:scale-95 transition-transform hover:bg-emerald-600 border border-emerald-400">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 1.492 1.64.047.52.047 1.046 0 1.566-.316.368-.687.644-1.102.833-.415.19-1.053.351-1.899-.085-.846-.436-3.262-1.339-6.385-4.122-3.123-2.784-5.114-5.759-5.114-5.759s-.235-.314-.657-1.579c-.422-1.265.012-2.122.393-2.529.289-.307.785-.436 1.261-.436.477 0 .966.012 1.372.012.406 0 .866-.06.866-.06.406 0 .866-.06 1.347 1.103.481 1.163 1.636 4.022 1.636 4.022s.138.337.012.675c-.126.337-.699.855-1.016 1.164-.317.309-.435.436.197 1.54 1.265 2.208 3.322 4.08 6.071 5.25.792.337 1.176.012 1.611-.471.435-.482 1.861-2.181 2.357-2.929.496-.749.991-.624 1.66-.372.669.252 4.226 2.008 4.226 2.008s.699.349.991.497c.292.148.669.699.377 1.899z"/></svg>
                            মেসেজ করুন
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;