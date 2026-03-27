
import React from 'react';
import { toBengaliNumber } from '../utils/formatters';

interface StatCardProps {
    title: string;
    value: number;
    subValue?: string;
    color: 'emerald' | 'rose' | 'blue' | 'purple' | 'amber' | 'indigo' | 'cyan'; 
    icon: React.ReactNode;
    onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, subValue, color, icon, onClick }) => {
    
    // Dynamic Color Mapping
    const colorStyles: any = {
        emerald: {
            bg: 'bg-emerald-500',
            gradient: 'from-emerald-500 to-teal-600',
            shadow: 'shadow-emerald-500/30',
            text: 'text-emerald-50',
            subText: 'text-emerald-100'
        },
        rose: {
            bg: 'bg-rose-500',
            gradient: 'from-rose-500 to-pink-600',
            shadow: 'shadow-rose-500/30',
            text: 'text-rose-50',
            subText: 'text-rose-100'
        },
        blue: {
            bg: 'bg-blue-500',
            gradient: 'from-blue-500 to-indigo-600',
            shadow: 'shadow-blue-500/30',
            text: 'text-blue-50',
            subText: 'text-blue-100'
        },
        purple: {
            bg: 'bg-purple-500',
            gradient: 'from-purple-500 to-violet-600',
            shadow: 'shadow-purple-500/30',
            text: 'text-purple-50',
            subText: 'text-purple-100'
        },
        amber: {
            bg: 'bg-amber-500',
            gradient: 'from-amber-500 to-orange-600',
            shadow: 'shadow-amber-500/30',
            text: 'text-amber-50',
            subText: 'text-amber-100'
        },
        indigo: {
            bg: 'bg-indigo-500',
            gradient: 'from-indigo-500 to-blue-600',
            shadow: 'shadow-indigo-500/30',
            text: 'text-indigo-50',
            subText: 'text-indigo-100'
        },
        cyan: {
            bg: 'bg-cyan-500',
            gradient: 'from-cyan-500 to-blue-500',
            shadow: 'shadow-cyan-500/30',
            text: 'text-cyan-50',
            subText: 'text-cyan-100'
        }
    };

    const theme = colorStyles[color] || colorStyles.blue;

    return (
        <div 
            onClick={onClick}
            className={`relative overflow-hidden rounded-3xl p-5 shadow-lg ${theme.shadow} bg-gradient-to-br ${theme.gradient} text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer group`}
        >
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-700"></div>
            <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 bg-black opacity-5 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex justify-between items-start">
                <div>
                    <p className={`text-xs font-bold uppercase tracking-wider opacity-90 ${theme.subText}`}>{title}</p>
                    <div className="mt-2 flex items-baseline gap-1">
                        <h3 className="text-3xl font-black tracking-tight">
                            {toBengaliNumber(value)}
                        </h3>
                        <span className="text-lg font-bold opacity-80">৳</span>
                    </div>
                    {subValue && (
                        <p className={`mt-2 text-[10px] font-bold bg-white/20 inline-block px-2 py-0.5 rounded-lg ${theme.subText}`}>
                            {subValue}
                        </p>
                    )}
                </div>
                
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm shadow-inner border border-white/10">
                    <div className="w-6 h-6 text-white">
                        {icon}
                    </div>
                </div>
            </div>
        </div>
    );
};
