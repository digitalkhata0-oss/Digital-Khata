
import React, { useMemo } from 'react';
import { toBengaliNumber } from '../../../utils/formatters';

interface AdminOverviewProps {
    users: any[];
    requests: any[];
}

const AdminOverview: React.FC<AdminOverviewProps> = ({ users, requests }) => {
    const stats = useMemo(() => {
        const total = users.length;
        const active = users.filter(u => u.subscriptionStatus === 'active').length;
        const trial = users.filter(u => u.subscriptionStatus === 'trial').length;
        const expired = users.filter(u => u.subscriptionStatus === 'expired').length;
        const pendingAmount = requests.reduce((sum, req) => sum + (Number(req.amount) || 0), 0);
        const conversionRate = total > 0 ? ((active / total) * 100).toFixed(1) : '0';

        return { total, active, trial, expired, pendingAmount, conversionRate };
    }, [users, requests]);

    const recentUsers = useMemo(() => {
        return [...users]
            .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
            .slice(0, 8);
    }, [users]);

    const MetricBox = ({ title, value, sub, icon, color }: any) => (
        <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-[2.5rem] hover:border-cyan-500/30 transition-all relative overflow-hidden group backdrop-blur-md">
            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full blur-3xl opacity-20 ${color}`}></div>
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-2xl bg-slate-800/50 text-xl shadow-inner border border-slate-700/50 group-hover:scale-110 transition-transform`}>
                        {icon}
                    </div>
                </div>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{title}</p>
                <div className="flex items-baseline gap-2">
                    <p className="text-4xl font-black text-white tracking-tighter">{value}</p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{sub}</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Real-time Status Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricBox 
                    title="Total Factories" 
                    value={toBengaliNumber(stats.total)} 
                    sub="Registered Nodes"
                    color="bg-cyan-500"
                    icon="🏢"
                />
                <MetricBox 
                    title="Active Premium" 
                    value={toBengaliNumber(stats.active)} 
                    sub={`${stats.conversionRate}% Conversion`}
                    color="bg-emerald-500"
                    icon="⭐"
                />
                <MetricBox 
                    title="Awaiting Revenue" 
                    value={`৳${toBengaliNumber(stats.pendingAmount)}`} 
                    sub={`${requests.length} Requests`}
                    color="bg-yellow-500"
                    icon="💰"
                />
                <MetricBox 
                    title="Active Trials" 
                    value={toBengaliNumber(stats.trial)} 
                    sub="New Entities"
                    color="bg-blue-500"
                    icon="🕒"
                />
            </div>

            {/* Growth & Activity Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Registration Activity */}
                <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-[3rem] p-8 backdrop-blur-sm shadow-2xl">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-black text-white tracking-tighter uppercase flex items-center gap-3">
                            <span className="w-2 h-6 bg-cyan-500 rounded-full"></span>
                            Latest Node Registrations
                        </h3>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-[10px] text-slate-600 font-black uppercase tracking-[0.2em] border-b border-slate-800/50">
                                    <th className="pb-4">Entity Identity</th>
                                    <th className="pb-4">System ID</th>
                                    <th className="pb-4 text-right">Operational Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/30">
                                {recentUsers.map((u) => (
                                    <tr key={u.id} className="group hover:bg-cyan-500/[0.03] transition-colors">
                                        <td className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center font-black text-cyan-500 border border-slate-700 shadow-inner group-hover:bg-cyan-600 group-hover:text-white transition-all">
                                                    {u.factoryName?.charAt(0) || 'U'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-200 text-sm group-hover:text-cyan-400 transition-colors">{u.factoryName}</p>
                                                    <p className="text-[9px] text-slate-500 font-mono">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <span className="font-mono text-[11px] text-slate-400 bg-black/40 px-2 py-1 rounded-md border border-slate-800">
                                                {u.factoryCode || 'VOID'}
                                            </span>
                                        </td>
                                        <td className="py-4 text-right">
                                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                                u.subscriptionStatus === 'active' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                                                u.subscriptionStatus === 'trial' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' : 
                                                'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                            }`}>
                                                {u.subscriptionStatus}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* System Insights */}
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl flex flex-col justify-between overflow-hidden relative group">
                    <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    <div>
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.25em] mb-8 flex items-center justify-between">
                            Network Health
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                            </span>
                        </h3>
                        
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500">
                                    <span>Server Load</span>
                                    <span className="text-emerald-500">Normal</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-cyan-600 w-[42%] animate-pulse"></div>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500">
                                    <span>Sync Latency</span>
                                    <span className="text-cyan-500">12ms</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-indigo-600 w-[15%]"></div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500">
                                    <span>Cloud Storage</span>
                                    <span className="text-yellow-500">Low Risk</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-yellow-600 w-[30%]"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 p-4 bg-black/40 rounded-2xl border border-slate-800 font-mono text-[9px] text-slate-500 uppercase tracking-widest leading-relaxed">
                        <p className="text-cyan-500/70">Authenticated SuperUser Session</p>
                        <p className="mt-1">Region: Asia-South1</p>
                        <p className="mt-1">Node: DK-Core-3.0</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
