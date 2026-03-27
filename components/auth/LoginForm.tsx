
import React, { useState, FormEvent, useEffect } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';
import { BiometricService } from '../../services/biometricService';

interface LoginFormProps {
    onForgotPassword: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onForgotPassword }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null);
    const [isBioSupported, setIsBioSupported] = useState(false);
    const [isBioEnabled, setIsBioEnabled] = useState(false);
    const [setupBioOnLogin, setSetupBioOnLogin] = useState(false);
    const [lockoutTimer, setLockoutTimer] = useState<number | null>(null);
    
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        const checkBioStatus = async () => {
            const supported = await BiometricService.isSupported();
            setIsBioSupported(supported);
            setIsBioEnabled(localStorage.getItem('bio_enabled') === 'true');
        };
        checkBioStatus();

        // Check for existing lockout
        const savedLockout = localStorage.getItem('login_lockout_until');
        if (savedLockout) {
            const until = parseInt(savedLockout, 10);
            const now = Date.now();
            if (until > now) {
                const remaining = Math.ceil((until - now) / 1000);
                setLockoutTimer(remaining);
            } else {
                localStorage.removeItem('login_lockout_until');
            }
        }
    }, []);

    // Countdown for lockout timer
    useEffect(() => {
        if (lockoutTimer !== null && lockoutTimer > 0) {
            const interval = setInterval(() => {
                setLockoutTimer(prev => {
                    if (prev && prev > 1) {
                        return prev - 1;
                    } else {
                        localStorage.removeItem('login_lockout_until');
                        return null;
                    }
                });
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [lockoutTimer]);

    const handleLockout = () => {
        const duration = 60; // 60 seconds
        setLockoutTimer(duration);
        localStorage.setItem('login_lockout_until', (Date.now() + duration * 1000).toString());
    };

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (lockoutTimer) return;

        setMessage(null);
        setIsLoading(true);
        const form = e.currentTarget;
        const email = (form.elements.namedItem('login-email') as HTMLInputElement).value;
        const password = (form.elements.namedItem('login-password') as HTMLInputElement).value;
        
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            // Critical Fix: Force reload the user data from Firebase server
            // This updates the 'emailVerified' status immediately after verification
            await user.reload();

            if (!user.emailVerified) {
                await sendEmailVerification(user);
                await signOut(auth);
                setMessage({ 
                    text: 'আপনার ইমেইল ভেরিফাই করা হয়নি। একটি ভেরিফিকেশন লিংক পাঠানো হয়েছে।', 
                    type: 'error' 
                });
                setIsLoading(false);
                return;
            }

            if (setupBioOnLogin && isBioSupported) {
                await BiometricService.register(email, password);
                setIsBioEnabled(true);
            }
            
            // Login successful
        } catch (error: any) {
            let errorMsg = 'লগইন ব্যর্থ হয়েছে।';

            if (error.code === 'auth/too-many-requests') {
                errorMsg = 'অতিরিক্ত ভুল প্রচেষ্টার কারণে অ্যাকাউন্টটি সাময়িকভাবে লক করা হয়েছে। ১ মিনিট অপেক্ষা করুন।';
                handleLockout();
                console.warn("Login Lockout:", error.code);
            } else {
                // Handle credential errors as warnings, not system errors
                const credentialErrors = [
                    'auth/invalid-credential', 
                    'auth/user-not-found', 
                    'auth/wrong-password',
                    'auth/invalid-login-credentials'
                ];

                if (credentialErrors.includes(error.code)) {
                    console.warn("Login Failed (Invalid Credentials):", error.code);
                    errorMsg = 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।';
                } else {
                    console.error("Login System Error:", error.code);
                    switch (error.code) {
                        case 'auth/network-request-failed':
                            errorMsg = 'ইন্টারনেট সংযোগ নেই।';
                            break;
                        case 'auth/user-disabled':
                            errorMsg = 'এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে।';
                            break;
                        default:
                            errorMsg = 'সমস্যা হয়েছে: ' + error.code;
                    }
                }
            }

            setMessage({ text: errorMsg, type: 'error' });
            setIsLoading(false);
        }
    };

    const handleBiometricLogin = async () => {
        if (!isBioEnabled) {
            setMessage({ text: 'প্রথমে পাসওয়ার্ড দিয়ে লগইন করে ফিংগারপ্রিন্ট চালু করুন।', type: 'error' });
            return;
        }
        if (lockoutTimer) return;

        setIsLoading(true);
        try {
            const user = await BiometricService.login();
            if (user) {
                await user.reload(); // Ensure fresh data on bio login too
                if (!user.emailVerified) {
                    await sendEmailVerification(user);
                    await signOut(auth);
                    setMessage({ text: 'ইমেইল ভেরিফাই করা হয়নি।', type: 'error' });
                    setIsLoading(false);
                }
            } else {
                setMessage({ text: 'ফিঙ্গারপ্রিন্ট কাজ করেনি।', type: 'error' });
                setIsLoading(false);
            }
        } catch (e) {
            setMessage({ text: 'বায়োমেট্রিক লগইন ব্যর্থ হয়েছে।', type: 'error' });
            setIsLoading(false);
        }
    };

    const handleResetPassword = () => {
        const emailInput = document.getElementById('login-email') as HTMLInputElement;
        const email = emailInput?.value;
        if (!email) {
            setMessage({ text: 'অনুগ্রহ করে ইমেইলটি লিখুন।', type: 'error' });
            return;
        }
        sendPasswordResetEmail(auth, email)
            .then(() => setMessage({ text: 'পাসওয়ার্ড রিসেট ইমেইল পাঠানো হয়েছে।', type: 'success' }))
            .catch(() => setMessage({ text: 'ইমেইল পাঠানো যায়নি।', type: 'error' }));
    };

    return (
        <form onSubmit={handleLogin} className="space-y-5 animate-fadeIn">
            <div className="space-y-4">
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" /></svg>
                    </div>
                    <input 
                        type="email" 
                        id="login-email" 
                        name="login-email" 
                        placeholder="আপনার ইমেইল" 
                        className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all dark:text-white placeholder-gray-400 dark:placeholder-gray-500" 
                        required 
                        disabled={lockoutTimer !== null}
                    />
                </div>
                
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    </div>
                    <input 
                        type={showPassword ? "text" : "password"}
                        id="login-password" 
                        name="login-password" 
                        placeholder="পাসওয়ার্ড" 
                        className="w-full pl-11 pr-12 py-3.5 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all dark:text-white placeholder-gray-400 dark:placeholder-gray-500" 
                        required 
                        disabled={lockoutTimer !== null}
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
            </div>

            <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group select-none">
                    <div className="relative flex items-center">
                        <input 
                            type="checkbox" 
                            checked={setupBioOnLogin} 
                            onChange={(e) => setSetupBioOnLogin(e.target.checked)}
                            className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-gray-300 shadow transition-all checked:border-blue-600 checked:bg-blue-600 hover:shadow-md focus:ring-2 focus:ring-blue-500/20" 
                        />
                        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100">
                            <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                        </span>
                    </div>
                    <span className="text-[11px] font-bold text-gray-500 group-hover:text-blue-600 transition-colors dark:text-gray-400">ফিংগারপ্রিন্ট চালু করুন</span>
                </label>
                <button type="button" onClick={handleResetPassword} className="text-[11px] font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline transition-all">পাসওয়ার্ড ভুলে গেছেন?</button>
            </div>

            <div className="flex gap-3 pt-2">
                <button 
                    type="submit" 
                    disabled={isLoading || lockoutTimer !== null} 
                    className={`flex-[3] py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-2xl shadow-lg shadow-blue-500/30 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 text-sm uppercase tracking-wider`}
                >
                    {lockoutTimer ? (
                        <span className="animate-pulse">অপেক্ষা করুন ({lockoutTimer}s)</span>
                    ) : (
                        isLoading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                <span>প্রসেসিং...</span>
                            </>
                        ) : (
                            <>
                                <span>লগইন</span>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                            </>
                        )
                    )}
                </button>
                
                {isBioSupported && (
                    <button 
                        type="button"
                        onClick={handleBiometricLogin}
                        disabled={isLoading || lockoutTimer !== null}
                        className={`flex-1 rounded-2xl border-2 flex items-center justify-center active:scale-90 transition-all shadow-sm group ${isBioEnabled ? 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-400' : 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed opacity-50'}`}
                        title={isBioEnabled ? "ফিঙ্গারপ্রিন্ট দিয়ে লগইন" : "ফিঙ্গারপ্রিন্ট সেটআপ করা নেই"}
                    >
                        <svg className="w-7 h-7 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3c1.268 0 2.39.234 3.414.659m-4.742 4.938L14.978 5.102M6.236 10.955L4.13 5.102m14.444 11.279c-1.129 1.433-2.483 2.664-4.007 3.64m1.118-13.593l3.374 3.374m-9.214 7.54l.054-.09" /></svg>
                    </button>
                )}
            </div>
            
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

export default LoginForm;
