import React, { useState, FormEvent, useEffect } from 'react';
import { signInAnonymously, signOut } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../../services/firebase';
import { QRScannerSection } from './QRScannerSection';
import { EmployeeBiometricService } from '../../services/employeeBiometricService';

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

    useEffect(() => {
        const empId = EmployeeBiometricService.getBiometricEmployeeId();
        setBiometricEmployeeId(empId);
    }, []);

    const performLogin = async (code: string) => {
        setMessage(null);
        setIsLoading(true);

        if (!code) {
            setMessage({ text: 'লগইন কোড প্রদান করুন।', type: 'error' });
            setIsLoading(false);
            return;
        }

        try {
            await signInAnonymously(auth);

            const employeesRef = collection(db, "employees");
            const q = query(employeesRef, where("loginCode", "==", code));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const employeeDoc = querySnapshot.docs[0];
                const employeeId = employeeDoc.id;
                
                if (onEmployeeLogin) {
                    onEmployeeLogin(employeeId);
                }
            } else {
                await signOut(auth);
                setMessage({ text: 'ভুল লগইন কোড! অনুগ্রহ করে যাচাই করুন।', type: 'error' });
            }

        } catch (error: any) {
            console.error("Employee Login Error:", error);
            let errorMsg = 'লগইন সমস্যা। আবার চেষ্টা করুন।';
            if (error.code === 'auth/network-request-failed') errorMsg = 'ইন্টারনেট সংযোগ চেক করুন।';
            setMessage({ text: errorMsg, type: 'error' });
            await signOut(auth).catch(() => {});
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
                await signInAnonymously(auth);
                if (onEmployeeLogin) {
                    onEmployeeLogin(loggedInEmployeeId);
                }
            } else {
                setMessage({ text: 'ফিঙ্গারপ্রিন্ট ম্যাচ করেনি।', type: 'error' });
                setIsLoading(false);
            }
        } catch (e) {
            setMessage({ text: 'বায়োমেট্রিক সমস্যা। পিন কোড ব্যবহার করুন।', type: 'error' });
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        performLogin(loginCode.trim());
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 p-4 relative overflow-hidden">
            
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-blue-600 to-slate-50 dark:to-slate-950 z-0"></div>
            <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute top-10 right-10 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl"></div>

            <div className="w-full max-w-sm z-10">
                
                {/* Header Section */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-3xl mx-auto shadow-xl flex items-center justify-center mb-4 relative group">
                        <div className="absolute inset-0 bg-blue-500/10 rounded-3xl blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <svg className="w-10 h-10 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-black text-white dark:text-white tracking-tight drop-shadow-md">টিম মেম্বার লগইন</h1>
                    <p className="text-blue-100 text-xs font-medium opacity-90 mt-1">কাজে যোগ দিতে আপনার পরিচয় নিশ্চিত করুন</p>
                </div>

                {/* Main Card */}
                <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl shadow-blue-900/10 border border-white/50 dark:border-gray-700 overflow-hidden relative backdrop-blur-xl">
                    
                    {/* Tabs */}
                    <div className="flex p-1.5 m-2 bg-gray-100 dark:bg-gray-700/50 rounded-2xl">
                        <button 
                            onClick={() => setLoginMethod('pin')}
                            className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${loginMethod === 'pin' ? 'bg-white dark:bg-gray-600 text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4h2v-4zM6 16H4v4h2v-4zM12 16h-2v4h2v-4zm6-8a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            পিন কোড
                        </button>
                        <button 
                            onClick={() => setLoginMethod('qr')}
                            className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${loginMethod === 'qr' ? 'bg-white dark:bg-gray-600 text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4h2v-4zM6 16H4v4h2v-4zM12 16h-2v4h2v-4zm-6 8a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            QR স্ক্যান
                        </button>
                    </div>

                    <div className="p-6 pt-4 min-h-[320px] flex flex-col">
                        {loginMethod === 'pin' ? (
                            <div className="animate-fadeIn flex flex-col h-full">
                                <form onSubmit={handleSubmit} className="space-y-6 flex-1 flex flex-col justify-center">
                                    <div className="text-center space-y-2">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">লগইন কোড</label>
                                        <input 
                                            type="text" 
                                            value={loginCode}
                                            onChange={e => setLoginCode(e.target.value)}
                                            placeholder="••••••••" 
                                            className="w-full p-5 bg-gray-50 dark:bg-gray-900 border-2 border-gray-100 dark:border-gray-600 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 font-mono text-center text-3xl font-black text-gray-800 dark:text-white placeholder-gray-300 tracking-[0.5em] transition-all shadow-inner" 
                                            maxLength={8}
                                            inputMode="numeric"
                                            required 
                                        />
                                    </div>
                                    
                                    <button 
                                        type="submit" 
                                        disabled={isLoading} 
                                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-base rounded-2xl shadow-lg shadow-blue-500/30 transform active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                                    >
                                        {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'প্রবেশ করুন'}
                                    </button>
                                </form>

                                {biometricEmployeeId && (
                                    <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700 text-center">
                                        <button 
                                            onClick={handleBiometricLogin}
                                            disabled={isLoading}
                                            className="mx-auto w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 hover:scale-110 active:scale-90 transition-all group"
                                            title="ফিঙ্গারপ্রিন্ট ব্যবহার করুন"
                                        >
                                            <svg className="w-8 h-8 text-white group-hover:animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c1.268 0 2.39.234 3.414.659m-4.742 4.938L14.978 5.102M6.236 10.955L4.13 5.102m14.444 11.279c-1.129 1.433-2.483 2.664-4.007 3.64m1.118-13.593l3.374 3.374m-9.214 7.54l.054-.09" /></svg>
                                        </button>
                                        <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-wide">ফাস্ট লগইন</p>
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
                                <p className="text-center text-[10px] text-gray-400 font-bold mt-4 uppercase">আইডি কার্ডের QR কোড স্ক্যান করুন</p>
                            </div>
                        )}
                        
                        {message && (
                            <div className={`absolute bottom-6 left-6 right-6 p-3 rounded-xl text-xs text-center font-bold animate-fadeIn shadow-lg backdrop-blur-md ${message.type === 'success' ? 'bg-green-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
                                {message.text}
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <button 
                        onClick={onBack} 
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800 hover:text-gray-800 dark:hover:text-white transition-all text-xs font-bold"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        অ্যাডমিন লগইনে ফিরে যান
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EmployeeLoginForm;