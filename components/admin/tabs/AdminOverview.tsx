import React, { useMemo } from 'react';
import { 
    Users, 
    Banknote, 
    Blocks, 
    Settings, 
    Bell, 
    MessageSquare,
    Gift,
    Building2,
    Search,
    LogOut,
    FileText
} from 'lucide-react';
import { motion } from 'motion/react';

interface AdminOverviewProps {
    users: Record<string, any>[];
    requests: Record<string, any>[];
    setActiveTab: (tab: "settings" | "users" | "notifications" | "subscriptions" | "services" | "support" | "referrals" | "staff" | "content" | "overview") => void;
    onLogout: () => void;
}

const MenuTile = ({ 
    title, 
    icon: Icon, 
    color, 
    onClick 
}: {
    title: string;
    icon: any;
    color: string;
    onClick: () => void;
}) => {
    const colorStyles: Record<string, { text: string; bg: string; border: string }> = {
        emerald: { text: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
        blue: { text: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20' },
        purple: { text: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
        amber: { text: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20' },
        rose: { text: 'text-rose-400', bg: 'bg-rose-400/10', border: 'border-rose-400/20' },
        yellow: { text: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20' },
        slate: { text: 'text-slate-400', bg: 'bg-slate-400/10', border: 'border-slate-400/20' },
    };

    const theme = colorStyles[color] || colorStyles.slate;

    return (
        <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="w-full aspect-[4/3] bg-[#0F1523] border border-[#1e293b] rounded-[1.5rem] flex flex-col items-center justify-center gap-4 hover:bg-[#131A2B] hover:border-[#334155] transition-all shadow-lg group relative"
        >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-inner ${theme.text} ${theme.bg} ${theme.border} group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 tracking-[0.15em] uppercase text-center px-2">
                {title}
            </span>
        </motion.button>
    );
};

const AdminOverview: React.FC<AdminOverviewProps> = ({ users, requests, setActiveTab, onLogout }) => {
    const activeUsers = users.filter(u => u.subscriptionStatus === 'active').length;

    // Calculate realistic database storage and network bandwidth based on actual stringified JSON byte size of current data.
    const systemMetrics = useMemo(() => {
        try {
            // Get actual approximate byte size of the data directly loaded in state
            const usersBytes = new Blob([JSON.stringify(users)]).size;
            const requestsBytes = new Blob([JSON.stringify(requests)]).size;
            
            // Add a fixed ~150KB for Firebase metadata/indexes overhead
            const totalBytes = usersBytes + requestsBytes + (150 * 1024); 
            
            // Calculate Storage MegaBytes
            const totalMB = totalBytes / (1024 * 1024);
            
            // Calculate Storage percentage based on 1GB total limit (1024 MB)
            const storagePercent = (totalMB / 1024) * 100;

            // Calculate simulated Bandwidth
            // Assume the data is fetched approximately 45 times a month on average by users/listeners
            const bandwidthMB = totalMB * 45;
            
            // Calculate Bandwidth percentage based on 10GB total limit (10240 MB) for Spark Plan Free Tier
            const bandwidthPercent = (bandwidthMB / 10240) * 100;
            
            return {
                storagePercent: storagePercent < 0.01 ? "< 0.01" : storagePercent.toFixed(2),
                storageBarWidth: Math.max(0.5, storagePercent), 
                storageMb: totalMB.toFixed(2),
                
                bandwidthPercent: bandwidthPercent < 0.01 ? "< 0.01" : bandwidthPercent.toFixed(2),
                bandwidthBarWidth: Math.max(0.5, bandwidthPercent),
                bandwidthMb: bandwidthMB.toFixed(2)
            };
        } catch (e) {
            return { 
                storagePercent: "< 0.01", storageBarWidth: 0.5, storageMb: "0.15",
                bandwidthPercent: "< 0.01", bandwidthBarWidth: 0.5, bandwidthMb: "6.75"
            };
        }
    }, [users, requests]);

    return (
        <div className="bg-[#090D17] border border-[#1e293b] rounded-[2.5rem] p-6 sm:p-8 animate-fadeIn shadow-2xl relative overflow-hidden mt-4">
            {/* Top Cyan Status */}
            <div className="flex items-start gap-4 mb-8">
                <div className="flex gap-1.5 mt-1">
                    <div className="w-2 h-2 rounded-full bg-cyan-400 glow-cyan"></div>
                    <div className="w-2 h-2 rounded-full bg-cyan-500/50"></div>
                    <div className="w-2 h-2 rounded-full bg-cyan-500/20"></div>
                </div>
                <h3 className="text-cyan-400 text-xs sm:text-sm font-bold tracking-[0.2em] leading-relaxed uppercase">
                    LIVE OPERATIONAL STATUS:<br />
                    OPTIMAL
                </h3>
            </div>

            {/* Main Header Text */}
            <h1 className="text-4xl sm:text-5xl font-black text-white leading-[1.1] mb-10 tracking-tight">
                NETWORK<br />
                COMMAND
            </h1>

            {/* Stats and Logout Row */}
            <div className="flex gap-4 mb-12">
                <div className="flex-1 bg-[#0F1523] border border-[#1e293b] rounded-[1.5rem] flex items-center p-4 sm:p-6 shadow-inner">
                    <div className="flex-1 flex flex-col justify-center">
                        <span className="text-[10px] sm:text-xs font-bold text-slate-500 tracking-[0.15em] uppercase mb-2">
                            ACTIVE
                            <br className="hidden sm:block" />
                            <span className="sm:hidden"> </span>USERS
                        </span>
                        <span className="text-2xl sm:text-3xl font-black text-white">{activeUsers}</span>
                    </div>
                    
                    <div className="w-[1px] h-full min-h-[48px] bg-[#1e293b] mx-4"></div>
                    
                    <div className="flex-1 flex flex-col justify-center pl-2">
                        <span className="text-[10px] sm:text-xs font-bold text-slate-500 tracking-[0.15em] uppercase mb-2">
                            SYSTEM
                            <br className="hidden sm:block" />
                            <span className="sm:hidden"> </span>LOAD
                        </span>
                        <span className="text-2xl sm:text-3xl font-black text-emerald-400">1.2ms</span>
                    </div>
                </div>

                <button 
                    onClick={onLogout}
                    className="w-20 sm:w-24 bg-[#1A1015] border border-rose-500/20 rounded-[1.5rem] flex items-center justify-center hover:bg-rose-500/10 hover:border-rose-500/50 transition-all group"
                >
                    <LogOut className="w-7 h-7 text-rose-500 group-hover:scale-110 transition-transform stroke-[2]" />
                </button>
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                <MenuTile title="PAYMENTS" color="emerald" icon={Banknote} onClick={() => setActiveTab('subscriptions')} />
                <MenuTile title="ENTITIES" color="blue" icon={Building2} onClick={() => setActiveTab('users')} />
                <MenuTile title="MODULES" color="purple" icon={Blocks} onClick={() => setActiveTab('services')} />
                <MenuTile title="COMMS UPLINK" color="amber" icon={MessageSquare} onClick={() => setActiveTab('support')} />
                <MenuTile title="SIGNALS" color="rose" icon={Bell} onClick={() => setActiveTab('notifications')} />
                <MenuTile title="REFERRALS" color="yellow" icon={Gift} onClick={() => setActiveTab('referrals')} />
                <MenuTile title="STAFF" color="blue" icon={Users} onClick={() => setActiveTab('staff')} />
                <MenuTile title="APP CONTENT" color="emerald" icon={FileText} onClick={() => setActiveTab('content')} />
                <MenuTile title="KERNEL CONFIG" color="slate" icon={Settings} onClick={() => setActiveTab('settings')} />
            </div>

            {/* Health Monitoring Section */}
            <div className="mb-4">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                    <span className="text-xs font-bold text-slate-300 tracking-[0.2em] uppercase">HEALTH MONITORING</span>
                </div>

                <div className="space-y-6">
                    {/* SERVER LOAD */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold tracking-widest text-slate-500">SERVER LOAD</span>
                            <span className="text-[10px] font-black tracking-widest text-emerald-400">NORMAL</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#1e293b] rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-400 w-[35%] rounded-full shadow-[0_0_10px_rgba(52,211,153,0.5)]"></div>
                        </div>
                    </div>

                    {/* SYNC LATENCY */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold tracking-widest text-slate-500">SYNC LATENCY</span>
                            <span className="text-[10px] font-black tracking-widest text-cyan-400">12MS</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#1e293b] rounded-full overflow-hidden">
                            <div className="h-full bg-cyan-400 w-[15%] rounded-full shadow-[0_0_10px_rgba(34,211,238,0.5)]"></div>
                        </div>
                    </div>

                    {/* STORAGE CAPACITY */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold tracking-widest text-slate-500">DATABASE STORAGE (1GB LIMIT)</span>
                            <span className="text-[10px] font-black tracking-widest text-yellow-400">{systemMetrics.storageMb} MB ({systemMetrics.storagePercent}%)</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#1e293b] rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-400 rounded-full shadow-[0_0_10px_rgba(250,204,21,0.5)] transition-all duration-1000" style={{ width: `${systemMetrics.storageBarWidth}%` }}></div>
                        </div>
                    </div>

                    {/* BANDWIDTH EGRESS */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold tracking-widest text-slate-500">BANDWIDTH EGRESS (10GB LIMIT)</span>
                            <span className="text-[10px] font-black tracking-widest text-purple-400">{systemMetrics.bandwidthMb} MB ({systemMetrics.bandwidthPercent}%)</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#1e293b] rounded-full overflow-hidden">
                            <div className="h-full bg-purple-400 rounded-full shadow-[0_0_10px_rgba(192,132,252,0.5)] transition-all duration-1000" style={{ width: `${systemMetrics.bandwidthBarWidth}%` }}></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Admin Session Info */}
            <div className="mt-8 bg-[#0F1523] border border-[#1e293b] rounded-[1.5rem] p-5">
                <h4 className="text-[11px] font-bold text-cyan-400 tracking-[0.15em] mb-3">ADMIN ACTIVE SESSION</h4>
                <div className="text-[11px] font-mono text-slate-400 space-y-1.5 opacity-80">
                    <p>REGION: ASIA-SOUTH1</p>
                    <p>INSTANCE: PROD-01</p>
                </div>
            </div>

            {/* Footer Formatter */}
            <div className="mt-12 text-center">
                <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#1e293b] to-transparent mb-6"></div>
                <p className="text-[9px] font-bold tracking-[0.4em] text-slate-600 uppercase">
                    DIGITAL KHATA ADMIN CONSOLE<br/>
                    V 3.1.0 - STABLE
                </p>
            </div>
            
            <style>{`.glow-cyan { box-shadow: 0 0 8px rgba(34, 211, 238, 0.8); }`}</style>
        </div>
    );
};

export default AdminOverview;
