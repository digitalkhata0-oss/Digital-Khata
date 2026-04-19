
import React from 'react';
import { toBengaliNumber } from '../utils/formatters';
import { motion } from 'motion/react';

interface StatCardProps {
    title: string;
    value: number;
    subValue?: string;
    color: 'emerald' | 'rose' | 'blue' | 'purple' | 'amber' | 'indigo' | 'cyan'; 
    icon: React.ReactNode;
    onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, subValue, color, icon, onClick }) => {
    
    const colorStyles: Record<string, { gradient: string; shadow: string; iconBg: string }> = {
        emerald: {
            gradient: 'from-emerald-500 to-teal-600',
            shadow: 'shadow-emerald-500/20',
            iconBg: 'bg-emerald-400/20',
        },
        rose: {
            gradient: 'from-rose-500 to-pink-600',
            shadow: 'shadow-rose-500/20',
            iconBg: 'bg-rose-400/20',
        },
        blue: {
            gradient: 'from-blue-500 to-indigo-600',
            shadow: 'shadow-blue-500/20',
            iconBg: 'bg-blue-400/20',
        },
        purple: {
            gradient: 'from-purple-500 to-violet-600',
            shadow: 'shadow-purple-500/20',
            iconBg: 'bg-purple-400/20',
        },
        amber: {
            gradient: 'from-amber-500 to-orange-600',
            shadow: 'shadow-amber-500/20',
            iconBg: 'bg-amber-400/20',
        },
        indigo: {
            gradient: 'from-indigo-500 to-blue-600',
            shadow: 'shadow-indigo-500/20',
            iconBg: 'bg-indigo-400/20',
        },
        cyan: {
            gradient: 'from-cyan-500 to-blue-500',
            shadow: 'shadow-cyan-500/20',
            iconBg: 'bg-cyan-400/20',
        }
    };

    const theme = colorStyles[color] || colorStyles.blue;

    return (
        <motion.div 
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={`relative overflow-hidden rounded-[2rem] p-6 shadow-xl ${theme.shadow} bg-gradient-to-br ${theme.gradient} text-white cursor-pointer group`}
        >
            <div className="absolute top-0 right-0 -mr-4 -mt-4 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
            
            <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start">
                    <div className={`p-3 ${theme.iconBg} rounded-2xl backdrop-blur-md border border-white/10 shadow-inner`}>
                        <div className="w-6 h-6 text-white">
                            {icon}
                        </div>
                    </div>
                    {subValue && (
                        <span className="text-[10px] font-bold bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full uppercase tracking-wider">
                            {subValue}
                        </span>
                    )}
                </div>

                <div className="mt-6">
                    <p className="text-xs font-medium text-white/80 uppercase tracking-[0.15em] mb-1">{title}</p>
                    <div className="flex items-baseline gap-1.5">
                        <h3 className="text-3xl font-black font-display tracking-tight">
                            {toBengaliNumber(value)}
                        </h3>
                        <span className="text-xl font-bold text-white/70">৳</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
