
import React from 'react';
import { ServiceCard } from './ServiceCard';
import DashboardHeader from './dashboard/DashboardHeader';
import { TrendingUp, ShoppingBag, ArrowUpRight, Users, Zap } from 'lucide-react';
import { useDynamicModules } from '../hooks/useDynamicModules';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import * as Icons from 'lucide-react';

interface DashboardProps {
    navigate: (page: string, param?: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ navigate }) => {
    const { modules } = useDynamicModules();
    const { userData } = useData();
    const { t } = useLanguage();

    const allowedModules = modules.filter(m => {
        if (userData?.allowedModules) {
            return userData.allowedModules.includes(m.id);
        }
        return false; // Only show if explicitly allowed
    });

    return (
        <div className="space-y-6 md:space-y-8 pb-24 max-w-7xl mx-auto">
            {/* Header Section */}
            <div>
                <DashboardHeader />
            </div>

            {/* Bento Grid Layout */}
            <div className="grid grid-cols-1 gap-6">
                
                {/* Quick Actions Bento Box - Spans full width */}
                <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-4 md:p-6 rounded-2xl shadow-sm border border-white/20 dark:border-slate-800/50 relative overflow-hidden group">
                    <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-colors duration-700 pointer-events-none"></div>
                    
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 font-display">
                            <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                <Zap className="w-4 h-4" />
                            </div>
                            {t('quick_actions')}
                        </h3>
                    </div>
                    
                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 relative z-10">
                        <ServiceCard 
                            title={t('memo')} 
                            color="bg-blue-500"
                            icon={<ShoppingBag />}
                            onClick={() => navigate('cash-memo')}
                        />
                        <ServiceCard 
                            title={t('accounts')} 
                            color="bg-emerald-500"
                            icon={<TrendingUp />}
                            onClick={() => navigate('daily-accounts')}
                        />
                        <ServiceCard 
                            title={t('employee')} 
                            color="bg-purple-500"
                            icon={<Users />}
                            onClick={() => navigate('employee-management')}
                        />
                        <ServiceCard 
                            title={t('baki_khata')} 
                            color="bg-orange-500"
                            icon={<Icons.BookOpen />}
                            onClick={() => navigate('baki-khata')}
                        />
                        <ServiceCard 
                            title={t('settings')} 
                            color="bg-slate-500"
                            icon={<ArrowUpRight />}
                            onClick={() => navigate('settings')}
                        />
                    </div>
                </div>

                {/* Dynamic Modules Bento Box */}
                {allowedModules.length > 0 && (
                    <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-4 md:p-6 rounded-2xl shadow-sm border border-white/20 dark:border-slate-800/50 relative overflow-hidden group">
                        <div className="absolute -right-20 -top-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-colors duration-700 pointer-events-none"></div>
                        
                        <div className="flex items-center justify-between mb-4 relative z-10">
                            <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 font-display">
                                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                                    <Icons.Box className="w-4 h-4" />
                                </div>
                                {t('other_services')}
                            </h3>
                        </div>
                        
                        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 relative z-10">
                            {allowedModules.map(module => {
                                const IconComp = (Icons as any)[module.icon] || Icons.Box;
                                return (
                                    <ServiceCard 
                                        key={module.id}
                                        title={module.name} 
                                        color="bg-cyan-500"
                                        icon={<IconComp />}
                                        onClick={() => navigate(`dynamic-${module.id}`)}
                                    />
                                );
                            })}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default Dashboard;
