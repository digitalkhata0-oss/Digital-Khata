
import React, { useState } from 'react';
import LoginForm from './auth/LoginForm';
import RegisterForm from './auth/RegisterForm';
import EmployeeLoginForm from './auth/EmployeeLoginForm';

interface AuthPageProps {
    onEmployeeLogin?: (employeeId: string) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onEmployeeLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [isEmployeeMode, setIsEmployeeMode] = useState(false);

    if (isEmployeeMode) {
        return (
            <EmployeeLoginForm 
                onEmployeeLogin={onEmployeeLogin} 
                onBack={() => setIsEmployeeMode(false)} 
            />
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
             {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-5%] left-[-5%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[80px]"></div>
                <div className="absolute bottom-[-5%] right-[-5%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[80px]"></div>
            </div>

            <div className="w-full max-w-[360px] z-10 flex flex-col items-center">
                {/* Brand Header */}
                <div className="text-center mb-6 animate-fadeIn">
                     <div className="brand-icon inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl shadow-lg mb-3">
                        <svg style={{width:'32px', height:'32px'}} className="text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">ডিজিটাল খাতা</h1>
                    <p className="text-gray-500 text-xs mt-1">আপনার বিশ্বস্ত ডিজিটাল সহকারী</p>
                </div>

                {/* Main Card */}
                <div className="w-full bg-white dark:bg-gray-800 rounded-[2rem] shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-fadeIn">
                    <div className="p-1 m-3 bg-gray-100 dark:bg-gray-700/50 rounded-xl flex">
                        <button 
                            onClick={() => setIsLogin(true)} 
                            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${isLogin ? 'bg-white dark:bg-gray-600 text-blue-600 shadow-sm' : 'text-gray-500'}`}
                        >
                            লগইন
                        </button>
                        <button 
                            onClick={() => setIsLogin(false)} 
                            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${!isLogin ? 'bg-white dark:bg-gray-600 text-blue-600 shadow-sm' : 'text-gray-500'}`}
                        >
                            রেজিস্ট্রেশন
                        </button>
                    </div>

                    <div className="px-5 pb-8 pt-2">
                        {isLogin ? <LoginForm onForgotPassword={() => {}} /> : <RegisterForm onSuccess={() => setIsLogin(true)} />}
                    </div>
                </div>

                {/* Employee Login Button */}
                <button 
                    onClick={() => setIsEmployeeMode(true)}
                    className="mt-8 flex items-center gap-2 px-5 py-2.5 bg-white/80 dark:bg-gray-800/80 rounded-full text-xs font-bold shadow-sm border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 active:scale-95 transition-transform"
                >
                    <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center text-purple-600">
                        <svg style={{width:'12px', height:'12px'}} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    কর্মচারী লগইন
                </button>

                {/* Security Footer */}
                <div className="mt-8 mb-4">
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center justify-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        Security by Digital Khata
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
