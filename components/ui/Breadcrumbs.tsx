
import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

interface BreadcrumbItem {
    id: string;
    label: string;
    icon?: React.ReactNode;
}

interface BreadcrumbsProps {
    currentPage: string;
    navigate: (page: string, param?: string) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ currentPage, navigate }) => {
    const { t, language } = useLanguage();

    const getPath = (page: string): BreadcrumbItem[] => {
        const home = { 
            id: 'service-hub', 
            label: t('dashboard'), 
            icon: (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            ) 
        };
        
        const paths: Record<string, BreadcrumbItem[]> = {
            'service-hub': [home],
            'employee-management': [home, { id: 'employee-management', label: t('employee') }],
            'employee-profile': [home, { id: 'employee-management', label: t('employee') }, { id: 'employee-profile', label: 'প্রোফাইল' }],
            'categories': [home, { id: 'categories', label: 'ক্যাটাগরি' }],
            'cash-memo': [home, { id: 'cash-memo', label: t('memo') }],
            'memo-history': [home, { id: 'cash-memo', label: t('memo') }, { id: 'memo-history', label: 'মেমো হিস্টোরি' }],
            'daily-accounts': [home, { id: 'daily-accounts', label: t('accounts') }],
            'settings': [home, { id: 'settings', label: t('settings') }],
            'subscription': [home, { id: 'subscription', label: 'সাবস্ক্রিপশন' }],
            'profile': [home, { id: 'profile', label: 'ফ্যাক্টরি প্রোফাইল' }],
            'about-us': [home, { id: 'about-us', label: language === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us' }],
        };

        return paths[page] || [home];
    };

    const path = getPath(currentPage);

    // Hide on the main dashboard to keep UI clean
    if (currentPage === 'service-hub') return null;

    return (
        <nav className="flex mb-4 px-1 animate-fadeIn overflow-x-auto no-scrollbar py-0.5" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-3 whitespace-nowrap">
                {path.map((item, index) => (
                    <li key={item.id} className="inline-flex items-center">
                        {index > 0 && (
                            <svg className="w-4 h-4 text-gray-400 mx-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
                            </svg>
                        )}
                        <button
                            onClick={() => index < path.length - 1 && navigate(item.id)}
                            disabled={index === path.length - 1}
                            className={`inline-flex items-center text-[11px] md:text-xs font-bold uppercase tracking-wider transition-colors ${
                                index === path.length - 1
                                    ? 'text-gray-400 dark:text-gray-500 cursor-default'
                                    : 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300'
                            }`}
                        >
                            {item.icon && <span className="mr-1.5">{item.icon}</span>}
                            {item.label}
                        </button>
                    </li>
                ))}
            </ol>
        </nav>
    );
};
