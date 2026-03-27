import React from 'react';

interface ActionCardProps {
    title: string;
    icon: React.ReactNode;
    color: string;
    bgColor: string;
    onClick: () => void;
}

export const ActionCard: React.FC<ActionCardProps> = ({ title, icon, color, bgColor, onClick }) => (
    <button 
        onClick={onClick}
        className="flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg active:shadow-inner transition-all active:scale-95 group w-full"
    >
        <div className={`p-3 md:p-4 rounded-xl md:rounded-2xl ${bgColor} ${color} mb-2 md:mb-3 group-hover:scale-110 transition-transform duration-300 shadow-inner flex items-center justify-center`}>
            {icon}
        </div>
        <span className="font-black text-[10px] md:text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider text-center line-clamp-1">{title}</span>
    </button>
);