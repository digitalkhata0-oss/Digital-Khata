
import React from 'react';
import { toBengaliNumber } from '../../../utils/formatters';
import { motion } from 'motion/react';
import { Clock } from 'lucide-react';

interface DateTimeCardProps {
    currentTime: Date;
}

export const DateTimeCard: React.FC<DateTimeCardProps> = ({ currentTime }) => {
    const timeString = currentTime.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: 'numeric', 
        second: 'numeric', 
        hour12: true 
    });
    const formattedTime = toBengaliNumber(timeString);

    const dateString = currentTime.toLocaleDateString('bn-BD', { 
        weekday: 'long',
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
    });

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center gap-1 sm:gap-2 bg-white/10 backdrop-blur-xl px-4 sm:px-8 py-4 sm:py-6 rounded-[1.5rem] sm:rounded-[2rem] border border-white/20 shadow-xl w-full sm:w-auto sm:min-w-[320px] group hover:bg-white/20 transition-all duration-500 overflow-hidden"
        >
            <div className="text-center flex-1 w-full">
                <p className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-none mb-1 sm:mb-2 tracking-tighter tabular-nums font-display drop-shadow-md break-words whitespace-normal">
                    {formattedTime}
                </p>
                <p className="text-[10px] sm:text-sm md:text-base font-black text-white/90 uppercase tracking-[0.1em] sm:tracking-[0.2em] mt-2 sm:mt-3 break-words whitespace-normal">
                    {dateString}
                </p>
            </div>
        </motion.div>
    );
};
