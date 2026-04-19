
import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAppSettings } from '../../hooks/useAppSettings';

interface PaymentGatewayProps {
    planId: string;
    customPlanDetails?: any;
    onBack: () => void;
    onSuccess: () => void;
}

const PaymentGateway: React.FC<PaymentGatewayProps> = ({ planId, customPlanDetails, onBack, onSuccess }) => {
    const { submitSubscriptionRequest, handleSubscription, userData } = useData();
    const { settings, loading } = useAppSettings();
    const [mode, setMode] = useState<'online' | 'manual'>('manual');
    const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'bank'>('bkash');
    const [senderNumber, setSenderNumber] = useState('');
    const [trxId, setTrxId] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    const plan = customPlanDetails || settings.plans?.find(p => p.id === planId);
    const amount = plan?.price || 0;
    const isGatewayEnabled = settings.gatewayConfig?.isEnabled || false;

    useEffect(() => {
        if (isGatewayEnabled) setMode('online');
        if (userData?.preferredPaymentMethod) {
            setPaymentMethod(userData.preferredPaymentMethod);
        }
    }, [isGatewayEnabled, userData]);

    const adminNumber = settings.paymentNumbers ? settings.paymentNumbers[paymentMethod] : '01XXXXXXXXX';

    const handleCopy = () => {
        navigator.clipboard.writeText(adminNumber);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleOnlinePayment = async () => {
        setIsProcessing(true);
        setError('');
        
        try {
            // Call Firebase Cloud Function
            // Note: Replace this URL with your deployed function URL
            const FUNCTION_URL = "https://us-central1-digitalkhata9.cloudfunctions.net/initPayment";
            
            const response = await fetch(FUNCTION_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: amount,
                    planId: planId,
                    uid: userData?.uid,
                    userName: userData?.factoryName,
                    userEmail: userData?.email,
                    userPhone: userData?.proprietorMobile
                }),
            });

            const data = await response.json();

            if (data.paymentUrl) {
                // Redirect user to Gateway
                window.location.href = data.paymentUrl;
            } else {
                throw new Error("Payment URL generation failed");
            }

        } catch (e: any) {
            console.error(e);
            setError('পেমেন্ট গেটওয়ে কানেক্ট করা যাচ্ছে না। দয়া করে ম্যানুয়াল পেমেন্ট ব্যবহার করুন।');
            setIsProcessing(false);
        }
    };

    const handleVerifyManual = async () => {
        setError('');
        
        // Validation for numbers (skip strict phone regex for 'bank')
        if (paymentMethod !== 'bank') {
            const phoneRegex = /^01[3-9]\d{8}$/;
            if (!phoneRegex.test(senderNumber)) {
                setError('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন');
                return;
            }
        } else if (!senderNumber) {
            setError('অ্যাকাউন্ট নম্বর বা রেফারেন্স দিন');
            return;
        }

        if (trxId.length < 6) {
            setError('সঠিক ট্রানজেকশন আইডি বা রেফারেন্স দিন');
            return;
        }

        setIsProcessing(true);
        try {
            await submitSubscriptionRequest({
                plan: planId as any,
                method: paymentMethod,
                amount,
                trxId: trxId.toUpperCase(),
                senderNumber,
                customPlanDetails: customPlanDetails ? customPlanDetails.customDetails : undefined
            });
            onSuccess();
        } catch (err) {
            setError('অনুরোধ পাঠানো যায়নি।');
        } finally {
            setIsProcessing(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="font-bold text-blue-600 animate-pulse uppercase tracking-widest text-xs">Loading Payment...</p>
        </div>
    );

    return (
        <div className="max-w-md mx-auto px-4 animate-fadeIn pb-20">
            <button onClick={onBack} className="mb-6 text-sm font-black text-gray-500 hover:text-blue-600 flex items-center gap-1 transition-all active:scale-95">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
                প্ল্যান পরিবর্তন করুন
            </button>
            
            <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-700">
                
                <div className="flex p-2 bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                    {isGatewayEnabled && (
                        <button 
                            onClick={() => setMode('online')}
                            className={`flex-1 py-3 text-xs font-black uppercase rounded-2xl transition-all ${mode === 'online' ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm border border-gray-100 dark:border-gray-700' : 'text-gray-400'}`}
                        >
                            অটো পেমেন্ট
                        </button>
                    )}
                    <button 
                        onClick={() => setMode('manual')}
                        className={`flex-1 py-3 text-xs font-black uppercase rounded-2xl transition-all ${mode === 'manual' ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm border border-gray-100 dark:border-gray-700' : 'text-gray-400'}`}
                    >
                        ম্যানুয়াল পেমেন্ট
                    </button>
                </div>

                <div className="p-8">
                    <h2 className="text-xl font-black text-center mb-1 text-gray-900 dark:text-white uppercase tracking-tighter">
                        {mode === 'online' ? 'নিরাপদ অনলাইন পেমেন্ট' : 'সাবস্ক্রিপশন পেমেন্ট'}
                    </h2>
                    <p className="text-center text-[10px] font-bold text-gray-400 mb-8 uppercase tracking-widest">
                        {plan?.name} — {amount} ৳
                    </p>
                    
                    {mode === 'online' ? (
                        <div className="space-y-6 text-center">
                            <div className="p-6 bg-blue-50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-800">
                                <p className="text-xs text-blue-700 dark:text-blue-300 font-bold">বিকাশ, নগদ, রকেট বা কার্ড দিয়ে পেমেন্ট করুন। পেমেন্ট সফল হলে অ্যাকাউন্ট সাথে সাথে একটিভ হয়ে যাবে।</p>
                            </div>
                            
                            {error && <p className="text-xs text-red-500 font-black text-center animate-shake uppercase">{error}</p>}

                            <button 
                                onClick={handleOnlinePayment}
                                disabled={isProcessing}
                                className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-blue-500/30 active:scale-95 transition-all disabled:opacity-50 text-lg uppercase tracking-tighter flex items-center justify-center gap-3"
                            >
                                {isProcessing ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        প্রসেসিং...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                        পেমেন্ট শুরু করুন
                                    </>
                                )}
                            </button>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em]">Secured by {settings.gatewayConfig?.provider?.toUpperCase() || 'SSL'}</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="grid grid-cols-4 gap-2">
                                {(['bkash', 'nagad', 'rocket', 'bank'] as const).map((method) => (
                                    <button 
                                        key={method}
                                        onClick={() => setPaymentMethod(method)} 
                                        className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all active:scale-95 ${
                                            paymentMethod === method 
                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                            : 'border-gray-50 dark:border-gray-700 opacity-60'
                                        }`}
                                    >
                                        <span className="text-[9px] font-black uppercase">{method}</span>
                                    </button>
                                ))}
                            </div>

                            <div className="p-6 rounded-3xl text-center bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 shadow-inner">
                                <p className="text-[10px] text-gray-400 mb-2 uppercase font-black tracking-widest">{paymentMethod === 'bank' ? 'Bank Details' : 'Send Money (Personal)'}</p>
                                <div className="flex items-center justify-center gap-3 cursor-pointer group" onClick={handleCopy}>
                                    <p className={`font-mono font-black text-gray-900 dark:text-white ${paymentMethod === 'bank' ? 'text-sm' : 'text-2xl'}`}>{adminNumber}</p>
                                    <div className={`p-2 rounded-xl transition-all ${copied ? 'bg-green-500 text-white scale-110' : 'bg-white dark:bg-gray-800 text-gray-400 shadow-sm border dark:border-gray-700'}`}>
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <input 
                                    type="text" 
                                    value={senderNumber} 
                                    onChange={(e) => setSenderNumber(e.target.value)} 
                                    placeholder={paymentMethod === 'bank' ? "ব্যাংক অ্যাকাউন্ট নম্বর" : "বিকাশ/নগদ নম্বর"} 
                                    className="w-full p-4 rounded-2xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-blue-500 outline-none font-black text-lg" 
                                />
                                <input 
                                    type="text" 
                                    value={trxId} 
                                    onChange={(e) => setTrxId(e.target.value)} 
                                    placeholder={paymentMethod === 'bank' ? "রেফারেন্স নম্বর" : "ট্রানজেকশন আইডি"} 
                                    className="w-full p-4 rounded-2xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-blue-500 outline-none font-mono font-black text-lg uppercase" 
                                />
                                {error && <p className="text-xs text-red-500 font-black text-center animate-shake uppercase">{error}</p>}
                                <button onClick={handleVerifyManual} disabled={isProcessing} className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-500/30 active:scale-95 transition-all disabled:opacity-50 text-lg uppercase tracking-tighter">
                                    {isProcessing ? 'Verifying...' : 'ম্যানুয়াল পেমেন্ট কনফার্ম করুন'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="mt-8 text-center">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Secure Billing Infrastructure</p>
            </div>
        </div>
    );
};

export default PaymentGateway;
