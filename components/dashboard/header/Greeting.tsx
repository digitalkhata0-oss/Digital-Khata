
import React from 'react';
import { motion } from 'motion/react';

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
        <div className="space-y-2">
            <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2"
            >
                <span className="text-2xl animate-bounce">👋</span>
                <span className="text-[10px] md:text-xs font-black text-white uppercase tracking-[0.2em] bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                    {getGreeting()}
                </span>
            </motion.div>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight font-display leading-tight drop-shadow-sm">
                {factoryName || 'ডিজিটাল খাতা'}
            </h1>
        </div>
    );
};
