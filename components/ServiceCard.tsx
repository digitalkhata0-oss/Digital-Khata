
import React from 'react';

interface ServiceCardProps {
    title: string;
    description?: string;
    icon: React.ReactNode;
    color: string;
    onClick: () => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ title, icon, color, onClick }) => {
    const baseColorClass = color.replace('bg-', 'text-');
    const bgLightClass = color.replace('bg-', 'bg-').replace('500', '50');
    const bgDarkClass = color.replace('bg-', 'dark:bg-').replace('500', '900/20');

    return (
        <button 
            onClick={onClick} 
            className="relative w-full h-24 md:h-28 flex flex-col items-center justify-center gap-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-blue-200 dark:hover:border-blue-900/50 hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-300 group overflow-hidden"
        >
            <div className={`absolute -top-6 -right-6 w-20 h-20 bg-gradient-to-br ${color.replace('bg-', 'from-').replace('500', '400')} to-transparent opacity-[0.05] rounded-full transition-transform group-hover:scale-150 duration-700`}></div>
            
            <div className={`p-3 rounded-xl ${bgLightClass} ${bgDarkClass} ${baseColorClass} shadow-inner transition-transform duration-500 group-hover:rotate-6`}>
                <div className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center">
                    {icon}
                </div>
            </div>

            <h3 className="text-[11px] md:text-xs font-bold text-slate-700 dark:text-slate-200 text-center tracking-tight font-display group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {title}
            </h3>
        </button>
    );
};
