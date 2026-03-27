import React from 'react';
import { toBengaliNumber } from '../../utils/formatters';

interface DepartmentCardProps {
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    gradient: string;
    shadow: string;
    count?: number;
    statLabel?: string;
    onClick: () => void;
}

export const DepartmentCard: React.FC<DepartmentCardProps> = ({ title, subtitle, icon, gradient, shadow, count, statLabel, onClick }) => (
    <button
        onClick={onClick}
        className={`
            relative overflow-hidden rounded-[2rem] p-5 md:p-6 
            bg-gradient-to-br ${gradient} 
            ${shadow} shadow-lg hover:shadow-2xl
            transform transition-all duration-500 
            hover:-translate-y-1 hover:scale-[1.02]
            group text-left h-40 md:h-48 flex flex-col justify-between
            border border-white/20 ring-1 ring-white/10
        `}
    >
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700 ease-in-out"></div>
        <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 bg-black opacity-5 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-700"></div>
        
        <div className="flex justify-between items-start relative z-10 w-full">
            <div className="bg-white/20 w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-2xl backdrop-blur-md shadow-inner border border-white/10 group-hover:rotate-6 transition-transform duration-500">
                {icon}
            </div>
            {count !== undefined && (
                <div className="flex flex-col items-end">
                    <span className="text-3xl md:text-4xl font-black text-white drop-shadow-md">{toBengaliNumber(count)}</span>
                    {statLabel && <span className="text-[10px] text-white/80 font-bold uppercase tracking-wider">{statLabel}</span>}
                </div>
            )}
        </div>
        
        <div className="relative z-10 mt-auto">
            <h3 className="text-xl md:text-2xl font-bold text-white mb-1 tracking-tight group-hover:translate-x-1 transition-transform duration-300">{title}</h3>
            <p className="text-white/70 text-xs md:text-sm font-medium flex items-center gap-1">
                {subtitle}
                <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity -ml-2 group-hover:ml-0 duration-300 transform translate-y-[1px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </p>
        </div>
    </button>
);