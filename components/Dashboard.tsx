
import React, { useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { toBengaliNumber } from '../utils/formatters';
import { StatCard } from './StatCard';
import { ServiceCard } from './ServiceCard';
import DashboardHeader from './dashboard/DashboardHeader';

interface DashboardProps {
    navigate: (page: string, param?: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ navigate }) => {
    const { dailyRecords, workRecords, employees, savedMemos } = useData();

    // Calculate Current Month Stats
    const stats = useMemo(() => {
        const now = new Date();
        const currentMonthPrefix = now.toISOString().slice(0, 7); // YYYY-MM

        // 1. Daily Accounts (Cash Flow)
        const monthDaily = dailyRecords.filter(r => r.date.startsWith(currentMonthPrefix));
        const dailyIncome = monthDaily.filter(r => r.type === 'income').reduce((sum, r) => sum + r.amount, 0);
        const dailyExpense = monthDaily.filter(r => r.type === 'expense').reduce((sum, r) => sum + r.amount, 0);
        
        // 2. Production (Work Records)
        const monthWork = workRecords.filter(r => r.date.startsWith(currentMonthPrefix));
        const totalProductionBill = monthWork.reduce((sum, r) => sum + ((r.quantity * (r.ratePerPair || 0)) + ((r.fittingQuantity || 0) * (r.fittingRate || 0))), 0);
        // Calculate Unpaid/Pending Production Bill
        const pendingProductionBill = monthWork
            .filter(r => r.status !== 'paid')
            .reduce((sum, r) => sum + ((r.quantity * (r.ratePerPair || 0)) + ((r.fittingQuantity || 0) * (r.fittingRate || 0))), 0);

        // 3. Sales (Saved Memos)
        const monthMemos = savedMemos.filter(m => m.date.startsWith(currentMonthPrefix));
        const totalMemoSales = monthMemos.reduce((sum, m) => sum + m.total, 0);

        return {
            income: dailyIncome,
            expense: dailyExpense,
            balance: dailyIncome - dailyExpense,
            production: totalProductionBill,
            pendingProduction: pendingProductionBill,
            sales: totalMemoSales
        };
    }, [dailyRecords, workRecords, savedMemos]);

    // Recent Transactions (Combined)
    const recentActivity = useMemo(() => {
        const combined = [
            ...dailyRecords.map(r => ({
                id: r.id,
                type: r.type === 'income' ? 'income' : 'expense',
                title: r.description,
                amount: r.amount,
                date: r.date,
                meta: 'Daily'
            })),
            ...savedMemos.map(m => ({
                id: m.id,
                type: 'sale',
                title: `Memo #${m.memoNo} - ${m.customerName}`,
                amount: m.total,
                date: m.date,
                meta: 'Sales'
            })),
            ...workRecords.slice(0, 20).map(w => ({
                id: w.id,
                type: 'work',
                title: `${w.employeeName} - ${w.workCategoryName}`,
                amount: ((w.quantity * w.ratePerPair) + (w.fittingQuantity * w.fittingRate)),
                date: w.date,
                meta: 'Production'
            }))
        ];
        
        // Sort by date desc, then by id roughly (for stability)
        return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);
    }, [dailyRecords, savedMemos, workRecords]);

    return (
        <div className="space-y-8 pb-24">
            
            {/* Header */}
            <DashboardHeader />

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard 
                    title="বর্তমান ক্যাশ (Balance)" 
                    value={stats.balance} 
                    subValue={stats.balance >= 0 ? 'Surplus' : 'Deficit'}
                    color={stats.balance >= 0 ? "emerald" : "rose"}
                    icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                    onClick={() => navigate('daily-accounts')}
                />
                <StatCard 
                    title="মেমো বিক্রয় (Sales)" 
                    value={stats.sales} 
                    subValue="চলতি মাস"
                    color="blue"
                    icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                    onClick={() => navigate('memo-history')}
                />
                <StatCard 
                    title="খরচ (Expense)" 
                    value={stats.expense} 
                    subValue="দৈনিক হিসাব"
                    color="amber"
                    icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
                    onClick={() => navigate('daily-accounts')}
                />
                <StatCard 
                    title="বাকি প্রোডাকশন বিল" 
                    value={stats.pendingProduction} 
                    color="purple"
                    subValue="পরিশোধ বাকি"
                    icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>}
                    onClick={() => navigate('all-records')}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Services Grid */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-5 flex items-center gap-2">
                            <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                            কুইক অ্যাকশন
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <ServiceCard 
                                title="ক্যাশ মেমো" 
                                color="bg-blue-500"
                                icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                                onClick={() => navigate('cash-memo')}
                            />
                            <ServiceCard 
                                title="দৈনিক হিসাব" 
                                color="bg-emerald-500"
                                icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
                                onClick={() => navigate('daily-accounts')}
                            />
                            <ServiceCard 
                                title="কর্মচারী" 
                                color="bg-purple-500"
                                icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                                onClick={() => navigate('employee-management')}
                            />
                            <ServiceCard 
                                title="সেটিংস" 
                                color="bg-gray-500"
                                icon={<svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                                onClick={() => navigate('settings')}
                            />
                        </div>
                    </div>

                    {/* Employee Strip */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-purple-500 rounded-full"></span>
                                টিম মেম্বার ({toBengaliNumber(employees.length)})
                            </h3>
                            <button onClick={() => navigate('employee-management')} className="text-xs font-bold text-purple-600 bg-purple-50 dark:bg-purple-900/30 px-3 py-1.5 rounded-xl hover:bg-purple-100 transition-colors">সব দেখুন</button>
                        </div>
                        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                            {employees.length > 0 ? employees.map(emp => (
                                <div key={emp.id} onClick={() => navigate('employee-profile', emp.id)} className="flex flex-col items-center min-w-[70px] cursor-pointer group">
                                    <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-blue-400 to-purple-500 group-hover:scale-105 transition-transform shadow-sm">
                                        <img src={emp.imageUrl} alt={emp.name} className="w-full h-full rounded-full object-cover border-2 border-white dark:border-gray-800" loading="lazy" />
                                    </div>
                                    <p className="text-xs font-bold mt-2 text-center truncate w-full text-gray-700 dark:text-gray-300">{emp.name.split(' ')[0]}</p>
                                </div>
                            )) : (
                                <div className="w-full py-8 text-center text-gray-400 text-sm bg-gray-50 dark:bg-gray-900 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                                    কোন কর্মচারী নেই। যোগ করতে 'কর্মচারী' মেনুতে যান।
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Recent Activity List */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 h-fit">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-5 flex items-center gap-2">
                        <span className="w-1.5 h-6 bg-amber-500 rounded-full"></span>
                        সাম্প্রতিক লেনদেন
                    </h3>
                    <div className="space-y-4">
                        {recentActivity.length > 0 ? recentActivity.map((item, idx) => (
                            <div key={`${item.id}-${idx}`} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-600 transition-all hover:shadow-md">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-sm shrink-0 ${
                                    item.type === 'income' ? 'bg-emerald-100 text-emerald-600' :
                                    item.type === 'expense' ? 'bg-rose-100 text-rose-600' :
                                    item.type === 'sale' ? 'bg-blue-100 text-blue-600' :
                                    'bg-purple-100 text-purple-600'
                                }`}>
                                    {item.type === 'income' ? '↗' : item.type === 'expense' ? '↘' : item.type === 'sale' ? '📄' : '🔨'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-gray-800 dark:text-gray-100 truncate">{item.title}</p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                                        {item.meta} • {toBengaliNumber(new Date(item.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' }))}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className={`font-black text-sm ${
                                        item.type === 'income' || item.type === 'sale' ? 'text-emerald-600' : 'text-rose-500'
                                    }`}>
                                        {item.type === 'income' || item.type === 'sale' ? '+' : '-'}৳{toBengaliNumber(item.amount.toFixed(0))}
                                    </p>
                                </div>
                            </div>
                        )) : (
                            <p className="text-center text-gray-400 text-sm py-10">কোন তথ্য নেই</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
