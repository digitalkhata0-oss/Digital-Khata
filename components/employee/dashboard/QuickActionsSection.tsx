
import React from 'react';

interface QuickActionsSectionProps {
    onNavigate: (page: string, param?: string) => void;
}

export const QuickActionsSection: React.FC<QuickActionsSectionProps> = ({ onNavigate }) => {
    
    const ActionCard = ({ title, icon, colorClass, onClick }: any) => (
        <button 
            onClick={onClick}
            className={`
                relative w-full aspect-square p-2 md:p-3 rounded-xl md:rounded-3xl flex flex-col items-center justify-center gap-1.5
                ${colorClass} transition-all duration-300 active:scale-95 group overflow-hidden shadow-md border border-white/10
            `}
        >
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            {/* Icon Container */}
            <div className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md shadow-inner relative z-10 border border-white/20">
                {React.cloneElement(icon, { className: "w-5 h-5 md:w-7 md:h-7 text-white" })}
            </div>
            
            <span className="text-[10px] md:text-sm font-black text-white uppercase tracking-wider relative z-10 text-center px-1 leading-tight">
                {title}
            </span>
        </button>
    );

    return (
        <div className="px-1">
            <div className="flex items-center gap-2 mb-3 px-1">
                <span className="w-1.5 h-5 bg-orange-500 rounded-full"></span>
                <h3 className="text-sm md:text-base font-black text-gray-800 dark:text-gray-200 uppercase tracking-widest">অ্যাকশন মেনু</h3>
            </div>
            
            {/* Grid changed to 4 columns for compact look */}
            <div className="grid grid-cols-4 gap-2.5 md:gap-6">
                <ActionCard 
                    title="কাজ যোগ" 
                    icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M12 4v16m8-8H4" /></svg>}
                    colorClass="bg-gradient-to-br from-indigo-500 to-blue-700"
                    onClick={() => onNavigate('add-work')} 
                />
                <ActionCard 
                    title="সদস্য" 
                    icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>}
                    colorClass="bg-gradient-to-br from-emerald-500 to-teal-600"
                    onClick={() => onNavigate('add-employee')}
                />
                <ActionCard 
                    title="ক্যাটাগরি" 
                    icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M7 7h.01M7 3h5a2 2 0 012 2v5a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 01-2-2zm0 0v11m0-11h11m-11 0h.01" /></svg>}
                    colorClass="bg-gradient-to-br from-amber-500 to-orange-600"
                    onClick={() => onNavigate('categories')}
                />
                <ActionCard 
                    title="রিপোর্ট" 
                    icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                    colorClass="bg-gradient-to-br from-slate-600 to-gray-700"
                    onClick={() => onNavigate('all-records')}
                />
            </div>
        </div>
    );
};
