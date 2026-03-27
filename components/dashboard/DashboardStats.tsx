import React, { useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { StatCard } from '../StatCard';

const DashboardStats: React.FC = () => {
    const { dailyRecords, workRecords } = useData();

    // Calculate Current Month Stats
    const stats = useMemo(() => {
        const now = new Date();
        const currentMonthPrefix = now.toISOString().slice(0, 7); // YYYY-MM

        const monthDaily = dailyRecords.filter(r => r.date.startsWith(currentMonthPrefix));
        const monthWork = workRecords.filter(r => r.date.startsWith(currentMonthPrefix));

        const dailyIncome = monthDaily.filter(r => r.type === 'income').reduce((sum, r) => sum + r.amount, 0);
        const dailyExpense = monthDaily.filter(r => r.type === 'expense').reduce((sum, r) => sum + r.amount, 0);
        
        const workBill = monthWork.reduce((sum, r) => sum + ((r.quantity * (r.ratePerPair || 0)) + ((r.fittingQuantity || 0) * (r.fittingRate || 0))), 0);

        return {
            income: dailyIncome,
            expense: dailyExpense,
            profit: dailyIncome - dailyExpense,
            totalWorkBill: workBill
        };
    }, [dailyRecords, workRecords]);

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard 
                title="চলতি আয়" 
                value={stats.income} 
                color="emerald"
                icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            <StatCard 
                title="চলতি ব্যয়" 
                value={stats.expense} 
                color="rose"
                icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
            />
            <StatCard 
                title="নীট লাভ" 
                value={stats.profit} 
                subValue={stats.profit >= 0 ? 'লাভ' : 'ক্ষতি'}
                color={stats.profit >= 0 ? "blue" : "amber"}
                icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
            />
            <StatCard 
                title="প্রোডাকশন বিল" 
                value={stats.totalWorkBill} 
                color="purple"
                subValue="বিল"
                icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>}
            />
        </div>
    );
};

export default DashboardStats;