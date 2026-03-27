
import React, { useState } from 'react';
import { auth } from '../../services/firebase';
import AdminSidebar from './AdminSidebar';
import AdminOverview from './tabs/AdminOverview';
import AdminSubscriptionList from './tabs/AdminSubscriptionList';
import AdminUserDirectory from './tabs/AdminUserDirectory';
import AdminSettings from './tabs/AdminSettings';
import AdminNotifications from './tabs/AdminNotifications';
import AdminServiceManager from './tabs/AdminServiceManager';
import AdminSupportInbox from './tabs/AdminSupportInbox';
import { useAdminData } from '../../hooks/useAdminData';

const AdminControlApp: React.FC = () => {
    const isAdmin = auth.currentUser?.email?.toLowerCase() === 'digitalkhata0@gmail.com';
    const { users, requests, loading, error } = useAdminData(isAdmin);
    const [activeTab, setActiveTab] = useState<'overview' | 'subscriptions' | 'users' | 'services' | 'support' | 'settings' | 'notifications'>('overview');

    if (loading) return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
            <div className="relative w-20 h-20 mb-8">
                <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="mt-4 text-cyan-500 font-mono animate-pulse uppercase text-xs tracking-[0.3em]">System Handshake...</p>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mb-6 border border-rose-500/50">
                <svg className="w-10 h-10 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Access Denied</h2>
            <p className="text-slate-400 max-w-md font-hind">{error}</p>
            <button onClick={() => window.location.reload()} className="mt-8 px-8 py-3 bg-cyan-600 text-white rounded-xl font-bold hover:bg-cyan-500 transition-all">Reconnect</button>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col md:flex-row font-hind selection:bg-cyan-500/30">
            <AdminSidebar 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                pendingCount={requests.length} 
            />

            <main className="flex-1 p-4 md:p-10 overflow-y-auto bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
                <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-slate-900/40 p-6 rounded-[2rem] border border-slate-800 backdrop-blur-sm">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="flex gap-1">
                                <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"></span>
                                <span className="w-1.5 h-1.5 bg-cyan-500/50 rounded-full animate-pulse delay-75"></span>
                                <span className="w-1.5 h-1.5 bg-cyan-500/20 rounded-full animate-pulse delay-150"></span>
                            </div>
                            <p className="text-cyan-500 font-mono text-[10px] uppercase tracking-[0.2em] font-black">Live Operational Status: Optimal</p>
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tighter uppercase">
                            {activeTab === 'overview' ? 'Network Command' : 
                             activeTab === 'subscriptions' ? 'Billing Terminal' : 
                             activeTab === 'users' ? 'Entity Registry' : 
                             activeTab === 'services' ? 'Service Grid' : 
                             activeTab === 'support' ? 'Comms Uplink' : 
                             activeTab === 'notifications' ? 'Signal Broadcast' : 'Kernel Config'}
                        </h1>
                    </div>
                    
                    <div className="flex gap-3 bg-black/40 p-2 rounded-2xl border border-slate-800">
                        <div className="px-4 py-2 text-center">
                            <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Active Users</p>
                            <p className="text-xl font-black text-white">{users.filter(u => u.subscriptionStatus === 'active').length}</p>
                        </div>
                        <div className="w-px h-10 bg-slate-800 my-auto"></div>
                        <div className="px-4 py-2 text-center">
                            <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">System Load</p>
                            <p className="text-xl font-black text-emerald-500">1.2ms</p>
                        </div>
                    </div>
                </header>

                <div className="animate-fadeIn transition-all duration-500">
                    {activeTab === 'overview' && <AdminOverview users={users} requests={requests} />}
                    {activeTab === 'subscriptions' && <AdminSubscriptionList requests={requests} />}
                    {activeTab === 'users' && <AdminUserDirectory users={users} />}
                    {activeTab === 'services' && <AdminServiceManager />}
                    {activeTab === 'support' && <AdminSupportInbox />}
                    {activeTab === 'notifications' && <AdminNotifications />}
                    {activeTab === 'settings' && <AdminSettings />}
                </div>
                
                <div className="mt-20 py-10 border-t border-slate-900 text-center">
                    <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.5em]">Digital Khata Admin Console v3.1.0-Stable</p>
                </div>
            </main>
        </div>
    );
};

export default AdminControlApp;
