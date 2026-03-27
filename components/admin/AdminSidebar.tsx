
import React from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';

interface AdminSidebarProps {
    activeTab: string;
    setActiveTab: (tab: any) => void;
    pendingCount: number;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeTab, setActiveTab, pendingCount }) => {
    const menuItems = [
        { id: 'overview', label: 'Dashboard', icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 01-1 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z' },
        { id: 'subscriptions', label: 'Payments', icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z', count: pendingCount },
        { id: 'users', label: 'Entities', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
        { id: 'services', label: 'Modules', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
        { id: 'support', label: 'Comms Uplink', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
        { id: 'notifications', label: 'Signals', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' },
        { id: 'settings', label: 'Kernel Config', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
    ];

    return (
        <div className="w-full md:w-64 bg-slate-950 border-r border-slate-900 flex flex-col shrink-0 shadow-2xl relative overflow-hidden">
            {/* Subtle Background Effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 pointer-events-none"></div>
            
            <div className="p-6 relative z-10">
                {/* Admin Card Design */}
                <div className="relative group cursor-default">
                    {/* Glowing effect behind the card */}
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                    
                    <div className="relative bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col items-center text-center backdrop-blur-xl">
                        
                        {/* Status Dot */}
                        <div className="absolute top-3 right-3 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </div>

                        {/* Icon */}
                        <div className="w-12 h-12 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center mb-3 shadow-inner relative overflow-hidden group-hover:border-cyan-500/50 transition-colors">
                            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-transparent"></div>
                            <svg className="w-6 h-6 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                        </div>

                        {/* Titles */}
                        <h2 className="text-white font-black uppercase text-[10px] tracking-[0.2em] mb-1">Super Admin Panel</h2>
                        <div className="bg-slate-950 px-3 py-1 rounded border border-slate-800">
                            <p className="text-[9px] font-mono text-cyan-500 uppercase tracking-widest font-bold">Control Terminal</p>
                        </div>
                    </div>
                </div>
            </div>

            <nav className="flex-1 px-3 space-y-1.5 relative z-10 overflow-y-auto">
                {menuItems.map(item => (
                    <button 
                        key={item.id}
                        onClick={() => setActiveTab(item.id)} 
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 group ${activeTab === item.id ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-lg shadow-cyan-900/20' : 'text-slate-500 hover:bg-slate-900 hover:text-slate-300 border border-transparent'}`}
                    >
                        <div className="flex items-center gap-3.5">
                            <svg className={`w-5 h-5 transition-transform duration-500 ${activeTab === item.id ? 'scale-110 drop-shadow-[0_0_3px_rgba(34,211,238,0.5)]' : 'group-hover:translate-x-1'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} /></svg>
                            <span className="font-black text-[11px] uppercase tracking-widest">{item.label}</span>
                        </div>
                        {item.count && item.count > 0 ? (
                            <span className="bg-rose-600 text-white text-[9px] px-2 py-0.5 rounded-md font-black shadow-lg shadow-rose-900/40 animate-pulse">{item.count}</span>
                        ) : null}
                    </button>
                ))}
            </nav>

            <div className="p-6 border-t border-slate-900/60 relative z-10">
                <button 
                    onClick={() => signOut(auth)} 
                    className="w-full flex items-center justify-center gap-3 p-4 bg-slate-900 text-slate-400 hover:bg-rose-600 hover:text-white rounded-2xl transition-all duration-300 font-black uppercase text-[10px] tracking-[0.2em] border border-slate-800 hover:border-rose-500 group"
                >
                    <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    Logout System
                </button>
            </div>
        </div>
    );
};

export default AdminSidebar;
