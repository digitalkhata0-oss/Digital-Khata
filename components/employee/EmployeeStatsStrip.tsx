
import React from 'react';
import { toBengaliNumber } from '../../utils/formatters';

interface EmployeeStatsStripProps {
    stats: {
        total: number;
        upperMan: number;
        soleMan: number;
        fittingMan: number;
    };
    currentFilter: string;
    onFilterChange: (filter: string) => void;
}

const FilterCard = ({ title, count, type, gradient, icon, isActive, onClick }: any) => {
    return (
        <button
            onClick={onClick}
            className={`
                relative flex-shrink-0 w-20 md:w-36 h-20 md:h-32 p-2 md:p-4 rounded-xl md:rounded-[2rem] flex flex-col justify-between text-left text-white shadow-md transition-all duration-300
                bg-gradient-to-br ${gradient} border overflow-hidden group snap-center
                ${isActive ? 'border-white/80 scale-105 z-10 ring-2 ring-blue-500/30' : 'border-white/5 opacity-90 hover:opacity-100'}
            `}
        >
            {/* Background Icon */}
            <div className="absolute -right-2 -top-2 opacity-10 transform scale-75 md:scale-100">
                {icon}
            </div>
            
            <div className="bg-white/20 w-4 h-4 md:w-8 md:h-8 rounded-full flex items-center justify-center backdrop-blur-sm shadow-inner mb-auto">
                {isActive ? (
                    <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 bg-white rounded-full animate-pulse shadow-[0_0_8px_white]"></div>
                ) : (
                    <div className="w-1 h-1 md:w-1.5 md:h-1.5 bg-white/40 rounded-full"></div>
                )}
            </div>

            <div className="relative z-10">
                <span className="text-lg md:text-3xl font-black leading-none block drop-shadow-sm tracking-tighter">
                    {toBengaliNumber(count)}
                </span>
                <span className="text-[7px] md:text-[10px] font-bold uppercase tracking-wider opacity-90 block mt-0.5 leading-tight truncate">
                    {title}
                </span>
            </div>
        </button>
    );
};

export const EmployeeStatsStrip: React.FC<EmployeeStatsStripProps> = ({ stats, currentFilter, onFilterChange }) => {
    return (
        <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 no-scrollbar snap-x -mx-2 px-2 md:mx-0 md:px-0">
            <FilterCard 
                title="সবাই" count={stats.total} type="All" gradient="from-slate-700 to-slate-900" 
                isActive={currentFilter === 'All'} onClick={() => onFilterChange('All')}
                icon={<svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>}
            />
            <FilterCard 
                title="আপার ম্যান" count={stats.upperMan} type="Upper Man" gradient="from-indigo-500 to-purple-700" 
                isActive={currentFilter === 'Upper Man'} onClick={() => onFilterChange('Upper Man')}
                icon={<svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.1 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>}
            />
            <FilterCard 
                title="সোলম্যান" count={stats.soleMan} type="Sole Man" gradient="from-orange-500 to-amber-600" 
                isActive={currentFilter === 'Sole Man'} onClick={() => onFilterChange('Sole Man')}
                icon={<svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24"><path d="M21.9 8.89l-1.05-4.37c-.22-.9-1-1.52-1.91-1.52H5.05c-.9 0-1.69.63-1.9 1.52L2.1 8.89c-.24 1.02-.02 2.06.62 2.94.64.88 1.63 1.37 2.68 1.27l.6-.06V19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2v-5.96l.6.06c1.05.1 2.03-.39 2.68-1.27.64-.88.85-1.92.62-2.94zM8 19v-6h8v6H8z"/></svg>}
            />
            <FilterCard 
                title="ফিটিং ম্যান" count={stats.fittingMan} type="Fitting Man" gradient="from-emerald-500 to-teal-600" 
                isActive={currentFilter === 'Fitting Man'} onClick={() => onFilterChange('Fitting Man')}
                icon={<svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24"><path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6zm-2 0l-8 5-8-5h16zm0 12H4V8l8 5 8-5v10z"/></svg>}
            />
        </div>
    );
};
