import React from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';

interface TeamMemberProps {
    id?: string;
    name: string;
    imageUrl?: string;
    onClick: () => void;
    isAddButton?: boolean;
}

export const TeamMember: React.FC<TeamMemberProps> = ({ name, imageUrl, onClick, isAddButton }) => {
    if (isAddButton) {
        return (
            <motion.div 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClick} 
                className="flex flex-col items-center gap-3 min-w-[70px] md:min-w-[80px] cursor-pointer group"
            >
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 bg-slate-50 dark:bg-slate-800 group-hover:border-blue-500 group-hover:text-blue-500 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-all duration-500">
                    <Plus size={24} />
                </div>
                <span className="text-[10px] md:text-xs font-black text-slate-500 uppercase tracking-widest group-hover:text-blue-600 transition-colors">{name}</span>
            </motion.div>
        );
    }

    return (
        <motion.div 
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="flex flex-col items-center gap-3 min-w-[70px] md:min-w-[80px] cursor-pointer group"
        >
            <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full p-[3px] bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-500 group-hover:shadow-xl group-hover:shadow-blue-500/20 transition-all duration-500">
                <img 
                    src={imageUrl} 
                    alt={name} 
                    className="w-full h-full rounded-full object-cover border-2 border-white dark:border-slate-900 bg-white"
                    loading="lazy"
                />
                <div className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full shadow-sm"></div>
            </div>
            <span className="text-[10px] md:text-xs font-bold text-slate-700 dark:text-slate-300 truncate w-20 md:w-24 text-center font-display">{name.split(' ')[0]}</span>
        </motion.div>
    );
};
