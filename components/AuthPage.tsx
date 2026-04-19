
import React, { useState } from 'react';
import LoginForm from './auth/LoginForm';
import RegisterForm from './auth/RegisterForm';
import EmployeeLoginForm from './auth/EmployeeLoginForm';
import { useLanguage } from '../contexts/LanguageContext';
// import { motion, AnimatePresence } from 'motion/react';

interface AuthPageProps {
    onEmployeeLogin?: (employeeId: string) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onEmployeeLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [isEmployeeMode, setIsEmployeeMode] = useState(false);
    const { t } = useLanguage();

    if (isEmployeeMode) {
        return (
            <EmployeeLoginForm 
                onEmployeeLogin={onEmployeeLogin} 
                onBack={() => setIsEmployeeMode(false)} 
            />
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex relative overflow-hidden font-sans">
            {/* Left Side - Branding (Hidden on small screens) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 items-center justify-center overflow-hidden">
                {/* Abstract Background Elements */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-white/10 rounded-full blur-[100px]"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-400/20 rounded-full blur-[120px]"></div>
                    <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] bg-blue-400/20 rounded-full blur-[80px]"></div>
                </div>

                <div className="relative z-10 p-12 text-white max-w-xl">
                    <div 
                        className=""
                    >
                        <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-3xl flex items-center justify-center shadow-2xl border border-white/20 mb-8">
                            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-black mb-6 leading-tight tracking-tight">
                            {t('your_business')} <br/>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400">{t('digital_transformation')}</span>
                        </h1>
                        <p className="text-lg text-blue-100/80 leading-relaxed font-medium max-w-md">
                            {t('auth_hero_desc')}
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Side - Auth Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 relative z-10">
                {/* Mobile Background Elements */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none lg:hidden">
                    <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[80px]"></div>
                    <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[80px]"></div>
                </div>

                <div className="w-full max-w-[420px] z-10 flex flex-col">
                    {/* Mobile Brand Header */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl shadow-xl shadow-blue-500/20 mb-4">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{t('digital_khata')}</h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 font-medium">{t('digital_khata_subtitle')}</p>
                    </div>

                    <div className="hidden lg:block mb-8">
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{t('welcome')}</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 font-medium">{t('login_to_continue')}</p>
                    </div>

                    {/* Main Card */}
                    <div 
                        className="w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-gray-200/50 dark:shadow-black/50 border border-white/50 dark:border-gray-800 overflow-hidden"
                    >
                        <div className="p-2 m-4 bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl flex relative">
                            <div 
                                className="absolute top-2 bottom-2 w-[calc(50%-8px)] bg-white dark:bg-gray-700 rounded-xl shadow-sm"
                                style={{ left: isLogin ? '8px' : 'calc(50%)' }}
                            />
                            <button 
                                onClick={() => setIsLogin(true)} 
                                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-colors relative z-10 ${isLogin ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                            >
                                {t('login')}
                            </button>
                            <button 
                                onClick={() => setIsLogin(false)} 
                                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-colors relative z-10 ${!isLogin ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
                            >
                                {t('registration')}
                            </button>
                        </div>

                        <div className="px-6 pb-8 pt-2">
                                <div
                                    key={isLogin ? 'login' : 'register'}
                                >
                                    {isLogin ? <LoginForm onForgotPassword={() => {}} /> : <RegisterForm onSuccess={() => setIsLogin(true)} />}
                                </div>
                        </div>
                    </div>

                    {/* Employee Login Button */}
                    <div 
                        className="mt-8 flex justify-center"
                    >
                        <button 
                            onClick={() => setIsEmployeeMode(true)}
                            className="flex items-center gap-3 px-6 py-3 bg-white dark:bg-gray-800 rounded-full text-sm font-bold shadow-lg shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:scale-105 active:scale-95 transition-all group"
                        >
                            <div className="w-8 h-8 bg-purple-50 dark:bg-purple-900/30 rounded-full flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:bg-purple-100 transition-colors">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            {t('employee_login')}
                        </button>
                    </div>

                    {/* Security Footer */}
                    <div className="mt-10 mb-4 text-center">
                        <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] flex items-center justify-center gap-1.5">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                            Security by Digital Khata
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
