import React, { useState, useEffect, useRef } from 'react';

interface TwoFactorAuthProps {
    method: 'email' | 'code';
    targetLabel: string;
    onVerify: (otp: string) => Promise<boolean>;
    onResend: () => void;
    onCancel: () => void;
}

export const TwoFactorAuth: React.FC<TwoFactorAuthProps> = ({ method, targetLabel, onVerify, onResend, onCancel }) => {
    const otpLength = method === 'email' ? 6 : 4;
    const [otp, setOtp] = useState<string[]>(new Array(otpLength).fill(''));
    const [timer, setTimer] = useState(59);
    const [isVerifying, setIsVerifying] = useState(false);
    const [error, setError] = useState('');
    const inputs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        const countdown = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(countdown);
    }, []);

    const handleChange = (element: HTMLInputElement, index: number) => {
        if (isNaN(Number(element.value))) return;
        
        const newOtp = [...otp];
        newOtp[index] = element.value;
        setOtp(newOtp);

        // Move to next input
        if (element.value !== '' && index < otpLength - 1) {
            inputs.current[index + 1]?.focus();
        }

        // Auto-submit when full
        if (newOtp.every(val => val !== '')) {
            handleVerify(newOtp.join(''));
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async (finalOtp: string) => {
        setIsVerifying(true);
        setError('');
        try {
            const success = await onVerify(finalOtp);
            if (!success) {
                setError('ভুল কোড! আবার চেষ্টা করুন।');
                setOtp(new Array(otpLength).fill(''));
                inputs.current[0]?.focus();
            }
        } catch (err) {
            setError('যাচাইকরণ ব্যর্থ হয়েছে।');
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <div className="flex flex-col items-center animate-fadeIn">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-6 shadow-inner">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
            </div>
            
            <h2 className="text-xl font-black text-gray-800 dark:text-white uppercase tracking-tight text-center">
                {method === 'email' ? 'Email Verification' : 'Login PIN'}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center max-w-[200px]">
                {method === 'email' 
                    ? `আপনার ইমেইল (${targetLabel}) এ পাঠানো কোডটি লিখুন` 
                    : `আপনার ব্যক্তিগত ৪ ডিজিটের পিন কোডটি দিন`}
            </p>

            <div className="flex gap-2 my-8">
                {otp.map((digit, idx) => (
                    <input
                        key={idx}
                        // FIX: Ref callback function should not return a value. Wrapped assignment in curly braces.
                        ref={(el) => { inputs.current[idx] = el; }}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleChange(e.target, idx)}
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                        className={`w-10 h-14 md:w-12 md:h-16 text-center text-2xl font-black rounded-xl border-2 transition-all outline-none 
                            ${digit ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:border-blue-300'}`}
                        disabled={isVerifying}
                    />
                ))}
            </div>

            {error && <p className="text-[11px] text-red-500 font-bold mb-4 animate-shake text-center">{error}</p>}

            {isVerifying ? (
                <div className="flex items-center gap-2 text-blue-600 font-bold text-sm animate-pulse">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    যাচাই করা হচ্ছে...
                </div>
            ) : (
                <div className="flex flex-col items-center gap-4 w-full">
                    {method === 'email' && (
                        <button 
                            onClick={onResend} 
                            disabled={timer > 0}
                            className={`text-xs font-bold uppercase tracking-widest ${timer > 0 ? 'text-gray-400' : 'text-blue-600 hover:underline'}`}
                        >
                            {timer > 0 ? `Resend in ${timer}s` : 'Resend Code'}
                        </button>
                    )}
                    <button 
                        onClick={onCancel}
                        className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] hover:text-red-500 transition-colors"
                    >
                        Back to Login
                    </button>
                </div>
            )}
        </div>
    );
};
