
import React from 'react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { NotificationBell } from './ui/NotificationSystem';

interface HeaderProps {
    onLogout: () => void;
    navigate?: (page: string, param?: string) => void;
}

const SUPER_ADMIN_EMAIL = "digitalkhata0@gmail.com";

const Header: React.FC<HeaderProps> = ({ onLogout, navigate }) => {
    const { userData } = useData();
    const { currentUser } = useAuth();
    const { t } = useLanguage();

    const isAdmin = currentUser?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
    // Logic: If Admin show 'ডিজিটাল খাতা', else show factory name
    const displayName = isAdmin ? t('digital_khata') : (userData?.factoryName || t('digital_khata'));

    return (
        <header className="h-16 bg-white dark:bg-gray-800 shadow-sm flex items-center justify-between md:justify-end px-4 md:px-8 sticky top-0 z-30">
            <div 
                className="flex md:hidden items-center gap-2 overflow-hidden cursor-pointer"
                onClick={() => navigate && navigate('settings')}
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
            <div className="flex items-center gap-3 flex-shrink-0">
                <NotificationBell />
            </div>
        </header>
    );
};

export default Header;
