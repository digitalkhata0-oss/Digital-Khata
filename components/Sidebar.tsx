
import React from 'react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { NotificationBell } from './ui/NotificationSystem';
import { ElementInspector } from './ui/ElementInspector';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    navigate: (page: string, param?: string) => void;
    currentPage: string;
    navItems: any[];
    canAccessFeatures: boolean;
    onLogout: () => void;
}

const SUPER_ADMIN_EMAIL = "digitalkhata0@gmail.com";

const Sidebar: React.FC<SidebarProps> = ({ 
    isOpen, 
    setIsOpen, 
    navigate, 
    currentPage, 
    navItems, 
    canAccessFeatures, 
    onLogout 
}) => {
    const { userData } = useData();
    const { currentUser } = useAuth();
    const { t, toggleLanguage, language } = useLanguage();
    const { theme, toggleTheme } = useTheme();

    const isAdmin = currentUser?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
    const displayName = isAdmin ? 'ডিজিটাল খাতা' : (userData?.factoryName || 'ডিজিটাল খাতা');

    return (
        <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex flex-col h-full">
                {/* Logo Area */}
                <div 
                    onClick={() => { navigate('service-hub'); setIsOpen(false); }}
                    className="flex items-center justify-center h-16 border-b dark:border-gray-700 bg-blue-600 dark:bg-blue-900 px-4 text-center cursor-pointer hover:bg-blue-700 dark:hover:bg-blue-800 transition-colors"
                >
                    <ElementInspector>
                        <h1 className="text-xl font-bold text-white tracking-wider truncate">
                            {displayName}
                        </h1>
                    </ElementInspector>
                </div>
                
                {/* User Info */}
                <div className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-800 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group" onClick={() => { navigate('profile'); setIsOpen(false); }}>
                    <div className="flex items-center gap-3">
                        {userData?.logoUrl && !isAdmin ? (
                            <img 
                                src={userData.logoUrl} 
                                alt="Profile" 
                                className="w-10 h-10 rounded-full object-contain bg-white border border-gray-200 dark:border-gray-700 group-hover:border-blue-300 transition-colors"
                                loading="lazy"
                            />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-200 font-bold text-lg group-hover:bg-blue-200 transition-colors">
                                {displayName.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="overflow-hidden">
                            <p className="font-semibold text-sm truncate text-gray-800 dark:text-gray-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {isAdmin ? 'System Admin' : (userData?.factoryName || 'User')}
                            </p>
                            <span className={`text-xs font-bold ${isAdmin ? 'text-amber-500' : 'text-blue-500'}`}>
                                {isAdmin ? 'Full Access' : (userData?.subscriptionStatus === 'active' ? 'Premium' : 'Free Trial')}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Nav Items */}
                <nav className="flex-1 overflow-y-auto py-4">
                    <ul className="space-y-1 px-2">
                        {navItems.map(item => (
                            <li key={item.id}>
                                <button
                                    disabled={!canAccessFeatures}
                                    onClick={() => { navigate(item.id); setIsOpen(false); }}
                                    className={`flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                                        currentPage === item.id 
                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-200' 
                                        : !canAccessFeatures 
                                            ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-50' 
                                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }`}
                                >
                                    <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        {item.path}
                                    </svg>
                                    {item.label}
                                    {!canAccessFeatures && <span className="ml-auto text-xs">🔒</span>}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Footer Actions */}
                <div className="p-4 border-t dark:border-gray-700 space-y-2">
                        <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); toggleTheme(); }} className="flex-1 p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600">
                            {theme === 'dark' ? '🌞' : '🌙'}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); toggleLanguage(); }} className="flex-1 p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 font-bold text-xs">
                            {language === 'bn' ? 'EN' : (language === 'en' ? 'हिंदी' : 'বাংলা')}
                        </button>
                    </div>
                    <div className="flex gap-2">
                        <div className="flex-shrink-0">
                            <NotificationBell className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg w-10 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" />
                        </div>
                        <button onClick={onLogout} className="flex-1 flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
                            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            {t('logout')}
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
