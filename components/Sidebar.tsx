
import React from 'react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { ElementInspector } from './ui/ElementInspector';
import { motion } from 'motion/react';
import { LogOut, Moon, Sun, Globe, ShieldCheck } from 'lucide-react';

interface NavItem {
    id: string;
    label: string;
    path: React.ReactNode;
}

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    navigate: (page: string, param?: string) => void;
    currentPage: string;
    navItems: NavItem[];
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
    const displayName = isAdmin ? t('app_name') : (userData?.factoryName || t('app_name'));

    return (
        <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 shadow-2xl border-r border-slate-100 dark:border-slate-800 transform transition-transform duration-500 ease-[0.16,1,0.3,1] md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex flex-col h-full">
                {/* Logo Area */}
                <div 
                    onClick={() => { navigate('service-hub'); setIsOpen(false); }}
                    className="flex items-center justify-center h-20 bg-blue-600 dark:bg-blue-700 px-6 cursor-pointer hover:bg-blue-700 dark:hover:bg-blue-600 transition-all group"
                >
                    <ElementInspector>
                        <h1 className="text-xl font-black text-white tracking-tight font-display truncate group-hover:scale-105 transition-transform">
                            {displayName}
                        </h1>
                    </ElementInspector>
                </div>
                
                {/* User Info */}
                <div className="p-6 border-b dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group" onClick={() => { navigate('profile'); setIsOpen(false); }}>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            {userData?.logoUrl && !isAdmin ? (
                                <img 
                                    src={userData.logoUrl} 
                                    alt="Profile" 
                                    className="w-12 h-12 rounded-2xl object-cover bg-white border-2 border-white dark:border-slate-800 shadow-md group-hover:shadow-blue-500/20 transition-all"
                                    loading="lazy"
                                />
                            ) : (
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md group-hover:shadow-blue-500/20 transition-all">
                                    {displayName.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                        </div>
                        <div className="overflow-hidden">
                            <p className="font-bold text-sm truncate text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {isAdmin ? t('system_admin') : (userData?.factoryName || t('user'))}
                            </p>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${isAdmin ? 'text-amber-500' : 'text-blue-500'}`}>
                                {isAdmin ? t('full_access') : (userData?.subscriptionStatus === 'active' ? t('premium') : t('free_trial'))}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Nav Items */}
                <nav className="flex-1 overflow-y-auto py-6 px-4 no-scrollbar">
                    <ul className="space-y-1.5">
                        {navItems.map(item => {
                            const isAllowedFeature = canAccessFeatures || ['subscription', 'profile', 'settings', 'about-us'].includes(item.id);
                            return (
                            <li key={item.id}>
                                <motion.button
                                    whileHover={{ x: 4 }}
                                    whileTap={{ scale: 0.98 }}
                                    disabled={!isAllowedFeature}
                                    onClick={() => { navigate(item.id); setIsOpen(false); }}
                                    className={`flex items-center w-full px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                                        currentPage === item.id 
                                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 shadow-sm' 
                                        : !isAllowedFeature 
                                            ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed opacity-50' 
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                                >
                                    <svg className={`w-5 h-5 mr-3.5 transition-transform ${currentPage === item.id ? 'scale-110' : 'group-hover:scale-110'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        {item.path}
                                    </svg>
                                    <span className="tracking-tight">{item.label}</span>
                                    {!isAllowedFeature && <span className="ml-auto text-xs">🔒</span>}
                                </motion.button>
                            </li>
                        )})}
                    </ul>
                </nav>

                {/* Footer Actions */}
                <div className="p-6 border-t dark:border-slate-800 space-y-4">
                    <button 
                        onClick={(e) => { e.stopPropagation(); toggleTheme(); }} 
                        className="w-full flex items-center justify-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                        title={theme === 'dark' ? t('light_mode') : t('dark_mode')}
                    >
                        {theme === 'dark' ? <Sun size={18} className="mr-2" /> : <Moon size={18} className="mr-2" />}
                        <span className="text-sm font-medium">{theme === 'dark' ? t('light_mode') : t('dark_mode')}</span>
                    </button>
                    
                    <button 
                        onClick={onLogout} 
                        className="w-full flex items-center justify-center px-4 py-3.5 rounded-2xl text-sm font-bold text-rose-600 bg-rose-50 dark:bg-rose-900/10 hover:bg-rose-100 dark:hover:bg-rose-900/20 transition-all group"
                    >
                        <LogOut size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                        {t('logout')}
                    </button>

                    <div className="flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em]">
                        <ShieldCheck size={12} />
                        {t('secured_by_short')}
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
