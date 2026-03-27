
import React from 'react';

interface ServiceCardProps {
    title: string;
    description?: string;
    icon: React.ReactNode;
    color: string;
    onClick: () => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ title, icon, color, onClick }) => {
    // Extract standard color class names for dynamic usage
    // Assuming 'color' prop comes in as 'bg-color-500' format
    const baseColorClass = color.replace('bg-', 'text-');
    const borderClass = color.replace('bg-', 'border-').replace('500', '200');
    const darkBorderClass = color.replace('bg-', 'dark:border-').replace('500', '800');
    const bgLightClass = color.replace('bg-', 'bg-').replace('500', '50');
    const bgDarkClass = color.replace('bg-', 'dark:bg-').replace('500', '900/20');

    return (
        <button 
            onClick={onClick} 
            className={`
                relative w-full h-28 md:h-36
                flex flex-col items-center justify-center gap-3
                bg-white dark:bg-gray-800 
                rounded-2xl 
                border border-gray-100 dark:border-gray-700
                shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)]
                hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]
                hover:-translate-y-1.5
                active:scale-95 
                transition-all duration-300 ease-out
                group overflow-hidden
            `}
        >
            {/* Background Decoration */}
            <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${color.replace('bg-', 'from-').replace('500', '400')} to-transparent opacity-[0.08] rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-150 duration-500`}></div>
            
            {/* Icon Container */}
            <div className={`
                p-3.5 rounded-xl md:rounded-2xl
                ${bgLightClass} ${bgDarkClass}
                ${baseColorClass}
                shadow-sm
                group-hover:scale-110 transition-transform duration-300
            `}>
                <div className="w-6 h-6 md:w-8 md:h-8 flex items-center justify-center">
                    {icon}
                </div>
            </div>

            {/* Title */}
            <h3 className="text-xs md:text-sm font-bold text-gray-700 dark:text-gray-200 text-center tracking-wide group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                {title}
            </h3>
        </button>
    );
};
