
import React from 'react';
import { toBengaliNumber } from '../../../utils/formatters';

interface DateTimeCardProps {
    currentTime: Date;
}

export const DateTimeCard: React.FC<DateTimeCardProps> = ({ currentTime }) => {
    // Time Formatter - Digital Style with Seconds
    const timeString = currentTime.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: 'numeric', 
        second: 'numeric', 
        hour12: true 
    });
    const formattedTime = toBengaliNumber(timeString);

    // Standard Date Formatter (Gregorian)
    const dateString = currentTime.toLocaleDateString('bn-BD', { 
        weekday: 'long',
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
    });

    return (
        <div className="flex items-center gap-4 bg-gray-50 dark:bg-gray-700/50 px-4 py-3 md:px-6 md:py-4 rounded-2xl border border-gray-100 dark:border-gray-600 shadow-sm w-full md:w-auto min-w-[200px] md:min-w-[250px] justify-between group hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
            <div className="hidden sm:flex p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-xl items-center justify-center group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <div className="text-right flex-1">
                <p className="text-3xl md:text-4xl font-black text-gray-800 dark:text-white leading-none mb-1 tracking-wider tabular-nums">
                    {formattedTime}
                </p>
                <p className="text-xs md:text-base font-black bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent uppercase tracking-wider mt-1">
                    {dateString}
                </p>
            </div>
        </div>
    );
};
