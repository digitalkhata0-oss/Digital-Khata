
import React, { ReactNode, useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useSubscription } from '../hooks/useSubscription';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNav from './MobileNav';
import { Breadcrumbs } from './ui/Breadcrumbs';

interface MainLayoutProps {
    children: ReactNode;
    navigate: (page: string, param?: string) => void;
    currentPage: string;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children, navigate, currentPage }) => {
    const { t, language } = useLanguage();
    const { canAccessFeatures, isLoading, isExpired } = useSubscription();
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!isLoading && isExpired && currentPage !== 'subscription' && currentPage !== 'profile' && currentPage !== 'about-us') {
            navigate('subscription');
        }
    }, [isLoading, isExpired, currentPage, navigate]);

    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const navItems = [
        { 
            id: 'service-hub', 
            label: t('dashboard'), 
            path: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /> 
        },
        { 
            id: 'employee-management', 
            label: t('employee'), 
            path: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /> 
        },
        { 
            id: 'cash-memo', 
            label: t('memo'), 
            path: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /> 
        },
        { 
            id: 'daily-accounts', 
            label: t('accounts'), 
            path: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /> 
        },
        { 
            id: 'settings', 
            label: t('settings'), 
            path: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /> 
        },
        { 
            id: 'categories', 
            label: 'ক্যাটাগরি', 
            path: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5a2 2 0 012 2v5a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 01-2-2zm0 0v11m0-11h11m-11 0h.01" /> 
        },
        { 
            id: 'about-us', 
            label: language === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us', 
            path: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /> 
        },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest animate-pulse">লোড হচ্ছে...</p>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200 overflow-x-hidden font-hind">
            <Sidebar 
                isOpen={isSidebarOpen} 
                setIsOpen={setSidebarOpen} 
                navigate={navigate} 
                currentPage={currentPage}
                navItems={navItems}
                canAccessFeatures={canAccessFeatures}
                onLogout={handleLogout}
            />
            {isSidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-black/50 md:hidden backdrop-blur-sm"></div>
            )}
            <main className="flex-1 md:ml-64 flex flex-col min-h-screen">
                <Header onLogout={handleLogout} navigate={navigate} />
                <div className="flex-1 p-4 md:p-6 w-full max-w-7xl mx-auto overflow-x-hidden">
                    <Breadcrumbs currentPage={currentPage} navigate={navigate} />
                    <div className="animate-fadeIn">
                        {children}
                    </div>
                </div>
                <footer className="bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 py-4 px-6 text-center mb-16 md:mb-0">
                    <div className="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            &copy; {new Date().getFullYear()} <span className="font-semibold">ডিজিটাল খাতা</span>
                        </p>
                        <span className="hidden md:block text-gray-300 dark:text-gray-600">|</span>
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                            Security by Digital Khata
                        </p>
                    </div>
                </footer>
            </main>
            <MobileNav 
                navItems={navItems} 
                navigate={navigate} 
                currentPage={currentPage} 
                canAccessFeatures={canAccessFeatures} 
            />
        </div>
    );
};

export default MainLayout;
