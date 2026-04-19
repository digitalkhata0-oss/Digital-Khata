import React, { useState, FormEvent, useEffect } from 'react';
import { db, auth } from '../../firebase';
import { collection, query, where, getDocs, limit, doc, getDoc } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { QRScannerSection } from './QRScannerSection';
import { EmployeeBiometricService } from '../../services/employeeBiometricService';
import { useLanguage } from '../../contexts/LanguageContext';


interface EmployeeLoginFormProps {
    onEmployeeLogin?: (employeeId: string) => void;
    onBack: () => void;
}

const EmployeeLoginForm: React.FC<EmployeeLoginFormProps> = ({ onEmployeeLogin, onBack }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null);
    const [loginCode, setLoginCode] = useState('');
    const [loginMethod, setLoginMethod] = useState<'pin' | 'qr'>('pin'); // 'pin' or 'qr'
    const [biometricEmployeeId, setBiometricEmployeeId] = useState<string | null>(null);
    const { t } = useLanguage();

    useEffect(() => {
        const empId = EmployeeBiometricService.getBiometricEmployeeId();
        setBiometricEmployeeId(empId);
    }, []);

    const convertToEnglishNumerals = (str: string) => {
        const bengaliToEnglish: { [key: string]: string } = {
            '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
            '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9'
        };
        return str.replace(/[০-৯]/g, match => bengaliToEnglish[match]);
    };

    const performLogin = async (rawCode: string) => {
        setMessage(null);
        setIsLoading(true);

        const code = convertToEnglishNumerals(rawCode.trim());

        if (!code) {
            setMessage({ text: t('enter_login_code'), type: 'error' });
            setIsLoading(false);
            return;
        }

        try {
            let employeeId = null;

            const q = query(collection(db, 'employees'), where('loginCode', '==', code), limit(1));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                employeeId = querySnapshot.docs[0].id;
            } else {
                // Try as a number in case it was saved as a number
                const qNum = query(collection(db, 'employees'), where('loginCode', '==', Number(code)), limit(1));
                const querySnapshotNum = await getDocs(qNum);
                
                if (!querySnapshotNum.empty) {
                    employeeId = querySnapshotNum.docs[0].id;
                } else {
                    // Fallback for older QR codes that might contain the document ID
                    const docRef = doc(db, 'employees', code);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        employeeId = docSnap.id;
                    }
                }
            }

            if (!employeeId) {
                throw new Error(t('invalid_login_code'));
            }

            // Sign in anonymously to satisfy Firebase Auth rules and AppContent routing
            await signInAnonymously(auth);

            localStorage.setItem('employeeId', employeeId);
            
            if (onEmployeeLogin) {
                onEmployeeLogin(employeeId);
            }

        } catch (error: any) {
            console.error("Employee Login Error:", error);
            const errorMsg = error.message || t('login_problem');
            setMessage({ text: errorMsg, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleBiometricLogin = async () => {
        setIsLoading(true);
        setMessage(null);
        try {
            const loggedInEmployeeId = await EmployeeBiometricService.login();
            if (loggedInEmployeeId) {
                // Verify if employee still exists and has biometric enabled
                const employeeDoc = await getDoc(doc(db, 'employees', loggedInEmployeeId));

                if (!employeeDoc.exists() || employeeDoc.data().biometricEnabled !== true) {
                    throw new Error(t('bio_mismatch_disabled'));
                }

                // Sign in anonymously to satisfy Firebase Auth rules and AppContent routing
                await signInAnonymously(auth);

                localStorage.setItem('employeeId', loggedInEmployeeId);
                if (onEmployeeLogin) {
                    onEmployeeLogin(loggedInEmployeeId);
                }
            } else {
                setMessage({ text: t('bio_mismatch'), type: 'error' });
                setIsLoading(false);
            }
        } catch (e: any) {
            setMessage({ text: e.message || t('bio_problem_use_pin'), type: 'error' });
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        performLogin(loginCode.trim());
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex relative overflow-hidden font-sans">
            {/* Left Side - Branding (Hidden on small screens) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-purple-600 via-indigo-700 to-blue-800 items-center justify-center overflow-hidden">
                {/* Abstract Background Elements */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-white/10 rounded-full blur-[100px]"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-400/20 rounded-full blur-[120px]"></div>
                    <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] bg-purple-400/20 rounded-full blur-[80px]"></div>
                </div>

                <div className="relative z-10 p-12 text-white max-w-xl">
                    <div className="animate-fadeIn">
                        <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-3xl flex items-center justify-center shadow-2xl border border-white/20 mb-8">
                            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black mb-6 leading-tight tracking-tight">
                            {t('team_member')} <br/>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-indigo-300">{t('login_portal')}</span>
                        </h1>
                        <p className="text-lg text-purple-100/80 leading-relaxed font-medium max-w-md">
                            {t('employee_login_desc')}
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Side - Auth Form */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-4 sm:p-8 relative z-10">
                {/* Mobile Background Elements */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none lg:hidden">
                    <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-purple-500/10 rounded-full blur-[80px]"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[80px]"></div>
                </div>

                <div className="w-full max-w-[420px] z-10 flex flex-col">
                    {/* Mobile Brand Header */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-3xl shadow-xl shadow-purple-500/20 mb-4">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{t('team_member')} {t('login')}</h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 font-medium">{t('verify_identity')}</p>
                    </div>

                    <div className="hidden lg:block mb-8">
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{t('welcome')}</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 font-medium">{t('verify_identity_desktop')}</p>
                    </div>

                    {/* Main Card */}
                    <div className="w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-gray-200/50 dark:shadow-black/50 border border-white/50 dark:border-gray-800 overflow-hidden">
                        {/* Tabs */}
                        <div className="p-2 m-4 bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl flex relative">
                            <div 
                                className="absolute top-2 bottom-2 w-[calc(50%-8px)] bg-white dark:bg-gray-700 rounded-xl shadow-sm transition-all duration-300"
                                style={{ left: loginMethod === 'pin' ? '8px' : 'calc(50%)' }}
                            />
                            <button 
                                onClick={() => setLoginMethod('pin')}
                                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-colors relative z-10 flex items-center justify-center gap-2 ${loginMethod === 'pin' ? 'text-purple-600 dark:text-purple-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4h2v-4zM6 16H4v4h2v-4zM12 16h-2v4h2v-4zm6-8a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                {t('pin_code')}
                            </button>
                            <button 
                                onClick={() => setLoginMethod('qr')}
                                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-colors relative z-10 flex items-center justify-center gap-2 ${loginMethod === 'qr' ? 'text-purple-600 dark:text-purple-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4h2v-4zM6 16H4v4h2v-4zM12 16h-2v4h2v-4zm-6 8a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                {t('qr_scan')}
                            </button>
                        </div>

                        <div className="px-6 pb-8 pt-2 min-h-[320px] flex flex-col relative">
                            {loginMethod === 'pin' ? (
                                <div className="flex flex-col h-full animate-fadeIn">
                                    <form onSubmit={handleSubmit} className="space-y-6 flex-1 flex flex-col justify-center">
                                        <div className="text-center space-y-2">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('login_code')}</label>
                                            <input 
                                                type="text" 
                                                value={loginCode}
                                                onChange={e => setLoginCode(e.target.value)}
                                                placeholder="••••••••" 
                                                className="w-full p-5 bg-gray-50 dark:bg-gray-800/50 border-2 border-gray-100 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-purple-500 focus:bg-white dark:focus:bg-gray-800 font-mono text-center text-3xl font-black text-gray-800 dark:text-white placeholder-gray-300 dark:placeholder-gray-600 tracking-[0.5em] transition-all shadow-inner" 
                                                maxLength={8}
                                                inputMode="numeric"
                                                required 
                                            />
                                        </div>
                                        
                                        <button 
                                            type="submit" 
                                            disabled={isLoading} 
                                            className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-black text-base rounded-2xl shadow-lg shadow-purple-500/30 transform active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                                        >
                                            {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : t('enter')}
                                        </button>
                                    </form>

                                    {biometricEmployeeId && (
                                        <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
                                            <button 
                                                onClick={handleBiometricLogin}
                                                disabled={isLoading}
                                                className="mx-auto w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:scale-110 active:scale-90 transition-all group"
                                                title={t('use_fingerprint')}
                                            >
                                                <svg className="w-8 h-8 text-white group-hover:animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c1.268 0 2.39.234 3.414.659m-4.742 4.938L14.978 5.102M6.236 10.955L4.13 5.102m14.444 11.279c-1.129 1.433-2.483 2.664-4.007 3.64m1.118-13.593l3.374 3.374m-9.214 7.54l.054-.09" /></svg>
                                            </button>
                                            <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-wide">{t('fast_login')}</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="h-full flex flex-col animate-fadeIn">
                                    <div className="flex-1 flex flex-col items-center justify-center">
                                        <QRScannerSection
                                            onScan={code => performLogin(code)}
                                            onError={msg => setMessage({ text: msg, type: 'error' })}
                                        />
                                    </div>
                                    <p className="text-center text-[10px] text-gray-400 font-bold mt-4 uppercase">{t('scan_id_qr')}</p>
                                </div>
                            )}
                            
                            {message && (
                                <div className={`absolute bottom-6 left-6 right-6 p-3 rounded-xl text-xs text-center font-bold animate-fadeIn shadow-lg backdrop-blur-md ${message.type === 'success' ? 'bg-green-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
                                    {message.text}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-8 text-center animate-fadeIn">
                        <button 
                            onClick={onBack} 
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-gray-600 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-all text-sm font-bold shadow-sm border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                            {t('back_to_admin')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeLoginForm;