
import React from 'react';
import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { NotificationBell } from './ui/NotificationSystem';

interface HeaderProps {
    onLogout: () => void;
    navigate?: (page: string, param?: string) => void;
}

const SUPER_ADMIN_EMAIL = "digitalkhata0@gmail.com";

const Header: React.FC<HeaderProps> = ({ onLogout, navigate }) => {
    const { userData } = useData();
    const { currentUser } = useAuth();
    const { toggleTheme, theme } = useTheme();

    const isAdmin = currentUser?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
    // Logic: If Admin show 'ডিজিটাল খাতা', else show factory name
    const displayName = isAdmin ? 'ডিজিটাল খাতা' : (userData?.factoryName || 'ডিজিটাল খাতা');

    return (
        <header className="md:hidden h-16 bg-white dark:bg-gray-800 shadow-sm flex items-center justify-between px-4 sticky top-0 z-30">
            <div 
                className="flex items-center gap-2 overflow-hidden cursor-pointer"
                onClick={() => navigate && navigate('profile')}
            >
                {/* Logo or Icon */}
                {userData?.logoUrl && !isAdmin ? (
                    <img 
                        src={userData.logoUrl} 
                        alt="Logo" 
                        className="w-8 h-8 rounded-lg object-contain bg-white border border-gray-200 dark:border-gray-700" 
                        loading="lazy"
                    />
                ) : (
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white font-bold">
                        {displayName.charAt(0).toUpperCase()}
                    </div>
                )}
                <span className="font-bold text-lg text-gray-800 dark:text-gray-100 truncate">
                    {displayName}
                </span>
            </div>
            
            {/* Header Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={toggleTheme} className="p-2 text-gray-600 dark:text-gray-300">
                        {theme === 'dark' ? '🌞' : '🌙'}
                    </button>
                    
                    <NotificationBell />

                    <button onClick={onLogout} className="p-2 text-red-500">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    </button>
            </div>
        </header>
    );
};

export default Header;
