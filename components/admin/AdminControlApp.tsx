import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import AdminOverview from './tabs/AdminOverview';
import AdminSubscriptionList from './tabs/AdminSubscriptionList';
import AdminUserDirectory from './tabs/AdminUserDirectory';
import AdminSettings from './tabs/AdminSettings';
import AdminNotifications from './tabs/AdminNotifications';
import AdminModuleBuilder from './tabs/AdminModuleBuilder';
import AdminSupportInbox from './tabs/AdminSupportInbox';
import AdminReferrals from './tabs/AdminReferrals';
import { AdminStaff } from './tabs/AdminStaff';
import AdminContentManager from './tabs/AdminContentManager';
import { useAdminData } from '../../hooks/useAdminData';
import { ArrowLeft, LogOut } from 'lucide-react';

const AdminControlApp: React.FC = () => {
    const { currentUser, logout } = useAuth();
    const isAdmin = currentUser?.email?.toLowerCase() === 'digitalkhata0@gmail.com';
    const { users, requests, loading, error } = useAdminData(isAdmin);
    const [activeTab, setActiveTab] = useState<'overview' | 'subscriptions' | 'users' | 'services' | 'support' | 'settings' | 'notifications' | 'referrals' | 'staff' | 'content'>('overview');

    // Force dark theme on body when this component mounts to match screenshot exactly
    useEffect(() => {
        document.documentElement.classList.add('dark');
        return () => {
            // Cleanup not strictly necessary if app handles it, but good practice
        };
    }, []);

    if (loading) return <div className="min-h-screen bg-[#090D17] flex items-center justify-center text-[#21E0B3] font-mono animate-pulse">INITIATING KERNEL...</div>;
    if (error) return <div className="min-h-screen bg-[#090D17] flex items-center justify-center text-rose-500 font-mono text-xl">SYSTEM_ERR: {error}</div>;

    const navItems = {
        'overview': 'DASHBOARD',
        'subscriptions': 'PAYMENTS',
        'users': 'ENTITIES',
        'services': 'MODULES',
        'support': 'COMMS UPLINK',
        'notifications': 'SIGNALS',
        'referrals': 'REFERRALS',
        'settings': 'KERNEL CONFIG',
        'staff': 'STAFF',
        'content': 'APP CONTENT'
    };

    const activeUsers = users.filter(u => u.subscriptionStatus === 'active').length;

    return (
        <div className="min-h-screen bg-[#090D17] font-sans pb-24 selection:bg-[#21E0B3]/30">
            <div className="max-w-2xl mx-auto px-4 md:px-0">
                {/* Top Header */}
                {activeTab !== 'overview' && (
                    <div className="flex items-center gap-4 mt-6 mb-8 pt-4">
                        <button 
                            onClick={() => setActiveTab('overview')}
                            className="w-12 h-12 bg-[#0F1523] border border-[#1e293b] rounded-2xl flex items-center justify-center text-slate-400 hover:text-[#21E0B3] transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-white tracking-widest">{navItems[activeTab]}</h1>
                            <p className="text-xs font-mono text-[#21E0B3]">SYS_STATUS: NOMINAL</p>
                        </div>
                    </div>
                )}

                {/* Dashboard Area */}
                <div className="relative z-10 w-full animate-fadeIn pb-10">
                    {activeTab === 'overview' && <AdminOverview users={users} requests={requests} setActiveTab={setActiveTab} onLogout={logout} />}
                    {activeTab === 'subscriptions' && <AdminSubscriptionList requests={requests} />}
                    {activeTab === 'users' && <AdminUserDirectory users={users} />}
                    {activeTab === 'services' && <AdminModuleBuilder />}
                    {activeTab === 'support' && <AdminSupportInbox />}
                    {activeTab === 'notifications' && <AdminNotifications users={users} />}
                    {activeTab === 'referrals' && <AdminReferrals users={users} />}
                    {activeTab === 'settings' && <AdminSettings />}
                    {activeTab === 'staff' && <AdminStaff />}
                    {activeTab === 'content' && <AdminContentManager />}
                </div>
            </div>
        </div>
    );
};

export default AdminControlApp;
