
import React, { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { toBengaliNumber } from '../utils/formatters';
import { useLanguage } from '../contexts/LanguageContext';

const DashboardCalendar: React.FC = () => {
    const { workRecords, dailyRecords } = useData();
    const { language } = useLanguage();
    const [currentDate, setCurrentDate] = useState(new Date());

    const getDaysInMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    // Aggregate data for the current month view
    const monthData = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const prefix = `${year}-${month}`;

        const data: { [key: string]: { hasWork: boolean; hasIncome: boolean; hasExpense: boolean } } = {};

        // Check Work Records
        workRecords.forEach(rec => {
            if (rec.date.startsWith(prefix)) {
                if (!data[rec.date]) data[rec.date] = { hasWork: false, hasIncome: false, hasExpense: false };
                data[rec.date].hasWork = true;
            }
        });

        // Check Daily Records
        dailyRecords.forEach(rec => {
            if (rec.date.startsWith(prefix)) {
                if (!data[rec.date]) data[rec.date] = { hasWork: false, hasIncome: false, hasExpense: false };
                if (rec.type === 'income') data[rec.date].hasIncome = true;
                if (rec.type === 'expense') data[rec.date].hasExpense = true;
            }
        });

        return data;
    }, [currentDate, workRecords, dailyRecords]);

    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    
    // Create empty slots for days before the 1st of the month
    const blanks = Array(firstDay).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const monthNames = [
        "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
        "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"
    ];
    
    const monthNamesEn = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const weekDays = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
    const weekDaysEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const currentMonthName = language === 'bn' ? monthNames[currentDate.getMonth()] : monthNamesEn[currentDate.getMonth()];
    const currentYear = language === 'bn' ? toBengaliNumber(currentDate.getFullYear()) : currentDate.getFullYear();
    const displayWeekDays = language === 'bn' ? weekDays : weekDaysEn;

    const formatDateStr = (day: number) => {
        const y = currentDate.getFullYear();
        const m = String(currentDate.getMonth() + 1).padStart(2, '0');
        const d = String(day).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
            {/* Calendar Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                        {language === 'bn' ? 'অ্যাক্টিভিটি ক্যালেন্ডার' : 'Activity Calendar'}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {currentMonthName} {currentYear}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={prevMonth} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                        <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <button onClick={nextMonth} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                        <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
            </div>

            {/* Legend */}
            <div className="flex gap-4 mb-4 text-xs justify-center flex-wrap">
                <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                    <span className="text-gray-600 dark:text-gray-300">{language === 'bn' ? 'কাজ' : 'Work'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                    <span className="text-gray-600 dark:text-gray-300">{language === 'bn' ? 'আয়' : 'Income'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                    <span className="text-gray-600 dark:text-gray-300">{language === 'bn' ? 'ব্যয়' : 'Expense'}</span>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 gap-2 mb-2">
                {displayWeekDays.map((day, i) => (
                    <div key={i} className="text-center text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide py-1">
                        {day}
                    </div>
                ))}
            </div>
            
            <div className="grid grid-cols-7 gap-2">
                {blanks.map((_, i) => <div key={`blank-${i}`} className="h-10 sm:h-12"></div>)}
                
                {days.map(day => {
                    const dateStr = formatDateStr(day);
                    const status = monthData[dateStr];
                    const isToday = new Date().toISOString().split('T')[0] === dateStr;

                    return (
                        <div key={day} className={`h-10 sm:h-12 flex flex-col items-center justify-center rounded-xl relative border transition-all ${isToday ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800' : 'bg-gray-50 border-transparent dark:bg-gray-700/30 hover:border-gray-200 dark:hover:border-gray-600'}`}>
                            <span className={`text-sm font-medium z-10 ${isToday ? 'text-blue-600 dark:text-blue-300 font-bold' : 'text-gray-700 dark:text-gray-300'}`}>
                                {language === 'bn' ? toBengaliNumber(day) : day}
                            </span>
                            
                            {/* Indicators */}
                            <div className="flex gap-1 mt-1">
                                {status?.hasWork && <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>}
                                {status?.hasIncome && <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>}
                                {status?.hasExpense && <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DashboardCalendar;
