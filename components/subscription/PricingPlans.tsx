import React from 'react';
import { useAppSettings } from '../../hooks/useAppSettings';

interface PricingPlansProps {
    onSelectPlan: (planId: any) => void;
}

const PricingPlans: React.FC<PricingPlansProps> = ({ onSelectPlan }) => {
    const { settings, loading } = useAppSettings();

    const CheckIcon = ({ className = "text-green-500" }: { className?: string }) => (
        <svg className={`w-5 h-5 mr-3 flex-shrink-0 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
        </svg>
    );

    if (loading) return (
        <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto px-4 animate-fadeIn">
            {settings.plans.map((plan) => (
                <div key={plan.id} className={`relative bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border-2 transition-all duration-300 flex flex-col group ${plan.isPopular ? 'border-blue-500 scale-105 z-10' : 'border-gray-100 dark:border-gray-700'}`}>
                    {plan.isPopular && (
                        <div className="absolute top-0 right-0 left-0 flex justify-center -mt-4">
                            <span className="bg-blue-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">Most Popular</span>
                        </div>
                    )}
                    
                    <div className="mb-4">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white uppercase tracking-wider">{plan.name}</h3>
                        <div className="mt-2 flex items-baseline">
                            <span className="text-4xl font-extrabold text-gray-900 dark:text-white">৳{plan.price}</span>
                            <span className="ml-2 text-sm text-gray-500">/{plan.durationMonths} মাস</span>
                        </div>
                    </div>
                    
                    <div className="w-full h-px bg-gray-100 dark:bg-gray-700 my-4"></div>

                    <ul className="space-y-4 mb-8 flex-grow">
                        {plan.features.map((feature, i) => (
                            <li key={i} className="flex items-center text-gray-600 dark:text-gray-300 text-sm font-medium">
                                <CheckIcon className={plan.isPopular ? "text-blue-500" : "text-emerald-500"} />
                                {feature}
                            </li>
                        ))}
                    </ul>

                    <button 
                        onClick={() => onSelectPlan(plan.id)}
                        className={`w-full py-4 rounded-2xl font-bold text-base transition-all duration-300 ${plan.isPopular ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-white hover:bg-blue-600 hover:text-white'}`}
                    >
                        এই প্ল্যানটি নিন
                    </button>
                </div>
            ))}
        </div>
    );
};

export default PricingPlans;