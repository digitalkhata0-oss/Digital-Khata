
import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { useCurrentTime } from '../../hooks/useCurrentTime';
import { DateTimeCard } from './header/DateTimeCard';
// 
import { useAuth } from '../../contexts/AuthContext';

const SUPER_ADMIN_EMAIL = "digitalkhata0@gmail.com";

export default function DashboardHeader() {
    const { userData } = useData();
    const { currentUser } = useAuth();
    const currentTime = useCurrentTime();
    const [greeting, setGreeting] = useState('');

    const isAdmin = currentUser?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
    const displayName = isAdmin ? 'ডিজিটাল খাতা' : (userData?.factoryName || 'ডিজিটাল খাতা');

    useEffect(() => {
        const hour = currentTime.getHours();
        if (hour >= 5 && hour < 12) {
            setGreeting('শুভ সকাল');
        } else if (hour >= 12 && hour < 16) {
            setGreeting('শুভ দুপুর');
        } else if (hour >= 16 && hour < 18) {
            setGreeting('শুভ বিকেল');
        } else if (hour >= 18 && hour < 20) {
            setGreeting('শুভ সন্ধ্যা');
        } else {
            setGreeting('শুভ রাত্রি');
        }
    }, [currentTime]);
    
    return (
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-900 dark:via-indigo-900 dark:to-purple-900 p-5 sm:p-6 md:p-10 rounded-3xl md:rounded-[2.5rem] shadow-xl border border-white/10">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
            <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-purple-400/20 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col items-center justify-center text-center gap-6 sm:gap-8">
                <div className="flex-1 w-full">
                        <div
                            key={greeting}
                            className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-white/90 text-xs sm:text-sm font-bold tracking-widest mb-4 border border-white/10 shadow-sm"
                        >
                            {greeting}
                        </div>
                    <h1 
                        className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md break-words whitespace-normal"
                    >
                        স্বাগতম, <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400">{displayName}</span>
                    </h1>
                </div>

                <DateTimeCard currentTime={currentTime} />
            </div>
        </div>
    );
}
