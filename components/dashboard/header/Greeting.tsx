
import React from 'react';

interface GreetingProps {
    factoryName: string;
    hour: number;
}

export const Greeting: React.FC<GreetingProps> = ({ factoryName, hour }) => {
    const getGreeting = () => {
        if (hour >= 5 && hour < 12) return 'শুভ সকাল';
        if (hour >= 12 && hour < 16) return 'শুভ দুপুর';
        if (hour >= 16 && hour < 19) return 'শুভ বিকেল';
        if (hour >= 19 && hour < 24) return 'শুভ সন্ধ্যা';
        return 'শুভ রাত্রি';
    };

    return (
        <div>
            <div className="flex items-center gap-2 mb-1">
                <span className="text-xl md:text-2xl animate-pulse">👋</span>
                <span className="text-xs md:text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest transition-all duration-500">
                    {getGreeting()}
                </span>
            </div>
            <h1 className="text-xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
                {factoryName || 'ডিজিটাল খাতা'}
            </h1>
        </div>
    );
};
