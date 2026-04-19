import React from 'react';
import { motion } from 'motion/react';

interface ActionCardProps {
    title: string;
    icon: React.ReactNode;
    color: string;
    bgColor: string;
    onClick: () => void;
}

export const ActionCard: React.FC<ActionCardProps> = ({ title, icon, color, bgColor, onClick }) => (
    <motion.button 
        whileHover={{ y: -4, scale: 1.02 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className="flex flex-col items-center justify-center p-5 md:p-7 rounded-[2rem] bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:border-blue-100 dark:hover:border-blue-900/30 transition-all group w-full"
    >
        <div className={`p-4 md:p-5 rounded-2xl ${bgColor} ${color} mb-3 md:mb-4 group-hover:rotate-6 transition-transform duration-500 shadow-inner flex items-center justify-center`}>
            {icon}
        </div>
        <span className="font-black text-[10px] md:text-xs text-slate-700 dark:text-slate-300 uppercase tracking-[0.15em] text-center line-clamp-1 font-display">{title}</span>
    </motion.button>
);
