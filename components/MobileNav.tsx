import React from 'react';

interface MobileNavProps {
    navItems: any[];
    navigate: (page: string, param?: string) => void;
    currentPage: string;
    canAccessFeatures: boolean;
}

const MobileNav: React.FC<MobileNavProps> = ({ navItems, navigate, currentPage, canAccessFeatures }) => {
    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] pb-safe">
            <div className="flex justify-around items-center h-16 px-2">
                {navItems.filter(item => item.id !== 'categories').map(item => {
                    const isAllowedFeature = canAccessFeatures || ['subscription', 'profile', 'settings', 'about-us'].includes(item.id);
                    return (
                    <button
                        key={item.id}
                        disabled={!isAllowedFeature}
                        onClick={() => { if(isAllowedFeature) navigate(item.id) }}
                        className={`flex flex-col items-center justify-center w-full h-full space-y-1 active:scale-95 transition-transform rounded-lg ${
                            currentPage === item.id || (currentPage === 'employee-profile' && item.id === 'employee-management')
                                ? 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20'
                                : !isAllowedFeature 
                                    ? 'text-gray-300 dark:text-gray-600' 
                                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            {item.path}
                        </svg>
                        <span className="text-[10px] font-medium leading-none">{item.label}</span>
                    </button>
                )})}
            </div>
        </div>
    );
};

export default MobileNav;