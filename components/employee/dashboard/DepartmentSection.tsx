
import React from 'react';
import { toBengaliNumber } from '../../../utils/formatters';

interface DepartmentSectionProps {
    stats: {
        upperMan: number;
        soleMan: number;
        fittingMan: number;
    };
    onNavigate: (page: string, param?: string) => void;
}

export const DepartmentSection: React.FC<DepartmentSectionProps> = ({ stats, onNavigate }) => {
    
    const DeptCard = ({ title, count, icon, gradient, onClick, fullWidthMobile }: any) => (
        <button 
            onClick={onClick}
            className={`
                relative w-full h-24 md:h-32 p-3 md:p-5 rounded-xl md:rounded-[2.5rem]
                transition-all duration-300 flex flex-col justify-between text-left text-white
                shadow-md hover:shadow-xl active:scale-95 group overflow-hidden ${gradient} border border-white/10
                ${fullWidthMobile ? 'col-span-2 md:col-span-1' : ''}
            `}
        >
            {/* Background Decorative Shape */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8 transition-transform group-hover:scale-150 duration-700"></div>
            
            <div className="relative z-10 flex justify-between items-start w-full">
                <div className="p-1.5 md:p-2.5 bg-white/20 backdrop-blur-md rounded-lg md:rounded-2xl w-fit border border-white/20 shadow-sm group-hover:rotate-6 transition-transform duration-500">
                    {React.cloneElement(icon as React.ReactElement, { className: "w-4 h-4 md:w-6 md:h-6" })}
                </div>
            </div>
            
            <div className="relative z-10">
                <span className="text-xl md:text-4xl font-black leading-none tracking-tighter block mb-0.5 drop-shadow-md">
                    {toBengaliNumber(count)}
                </span>
                <span className="block text-[9px] md:text-xs font-black uppercase tracking-widest opacity-90">{title}</span>
            </div>
        </button>
    );

    return (
        <div className="px-1">
            <div className="flex justify-between items-center mb-3 px-1">
                <div className="flex items-center gap-2">
                    <span className="w-1.5 h-5 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm md:text-base font-black text-gray-800 dark:text-gray-200 uppercase tracking-widest">বিভাগ সমূহ</h3>
                </div>
                <button 
                    onClick={() => onNavigate('employees', 'All')} 
                    className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 rounded-full border border-blue-100 dark:border-blue-800 transition-all hover:bg-blue-600 hover:text-white"
                >
                    সব দেখুন
                </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 md:gap-6">
                <DeptCard 
                    title="আপার ম্যান" 
                    count={stats.upperMan} 
                    gradient="bg-gradient-to-br from-indigo-500 to-purple-700" 
                    onClick={() => onNavigate('employees', 'Upper Man')} 
                    icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} 
                />
                <DeptCard 
                    title="সোলম্যান" 
                    count={stats.soleMan} 
                    gradient="bg-gradient-to-br from-orange-500 to-amber-600" 
                    onClick={() => onNavigate('employees', 'Sole Man')} 
                    icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>} 
                />
                <DeptCard 
                    title="ফিটিং ম্যান" 
                    count={stats.fittingMan} 
                    gradient="bg-gradient-to-br from-emerald-500 to-teal-600" 
                    onClick={() => onNavigate('employees', 'Fitting Man')} 
                    icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" /></svg>}
                    fullWidthMobile={true}
                />
            </div>
        </div>
    );
};
