
import React, { useState, useMemo } from 'react';
import { doc, deleteDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../../services/firebase';

interface AdminUserDirectoryProps {
    users: any[];
}

const AdminUserDirectory: React.FC<AdminUserDirectoryProps> = ({ users }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isProcessing, setIsProcessing] = useState<string | null>(null);

    const filteredUsers = useMemo(() => {
        return users.filter(u => 
            u.factoryName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.factoryCode?.includes(searchTerm) ||
            u.email?.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    }, [users, searchTerm]);

    const handleAction = async (type: 'delete' | 'reset_trial' | 'active_now', user: any) => {
        setIsProcessing(user.id);
        try {
            if (type === 'delete') {
                if (window.confirm(`আপনি কি নিশ্চিতভাবে ${user.factoryName} ডিলিট করতে চান?`)) {
                    await deleteDoc(doc(db, "users", user.id));
                }
            } else if (type === 'reset_trial') {
                const end = new Date();
                end.setDate(end.getDate() + 7);
                await updateDoc(doc(db, "users", user.id), {
                    subscriptionStatus: 'trial',
                    trialEndsAt: Timestamp.fromDate(end),
                    subscriptionEndsAt: null
                });
                alert("ট্রায়াল ৭ দিন বাড়ানো হয়েছে।");
            } else if (type === 'active_now') {
                const end = new Date();
                end.setMonth(end.getMonth() + 1);
                await updateDoc(doc(db, "users", user.id), {
                    subscriptionStatus: 'active',
                    subscriptionEndsAt: Timestamp.fromDate(end)
                });
                alert("সফলভাবে এক্টিভেট করা হয়েছে।");
            }
        } catch (e) {
            alert("অ্যাকশন সফল হয়নি।");
        } finally {
            setIsProcessing(null);
        }
    };

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Advanced Search Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="relative w-full md:w-96 group">
                    <input 
                        type="text" 
                        placeholder="Search node identity..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-900/50 border-2 border-slate-800 p-4 pl-12 rounded-2xl focus:border-cyan-500 focus:outline-none text-white font-medium transition-all backdrop-blur-md"
                    />
                    <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <div className="px-6 py-2 bg-slate-900 border border-slate-800 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Network Capacity: <span className="text-cyan-500">{users.length} Nodes</span>
                </div>
            </div>

            {/* Entity Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredUsers.map((u) => (
                    <div key={u.id} className="group relative bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-6 hover:border-cyan-500/40 transition-all duration-500 shadow-2xl backdrop-blur-xl">
                        {/* Status Light */}
                        <div className={`absolute top-6 right-6 w-2.5 h-2.5 rounded-full animate-pulse ${
                            u.subscriptionStatus === 'active' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' :
                            u.subscriptionStatus === 'trial' ? 'bg-blue-500 shadow-[0_0_10px_#3b82f6]' : 'bg-rose-500 shadow-[0_0_10px_#f43f5e]'
                        }`}></div>

                        <div className="flex items-start gap-4 mb-8">
                            <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700 shadow-inner group-hover:rotate-6 transition-transform overflow-hidden">
                                {u.logoUrl ? (
                                    <img src={u.logoUrl} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-2xl font-black text-cyan-500">{u.factoryName?.charAt(0) || 'U'}</span>
                                )}
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-xl font-black text-white truncate leading-none uppercase tracking-tighter">{u.factoryName || 'Unnamed Entity'}</h3>
                                <p className="text-[10px] text-slate-500 font-mono mt-2 truncate">{u.email}</p>
                                <div className="mt-2 inline-flex items-center px-2 py-0.5 bg-black/40 border border-slate-800 rounded-md text-[9px] font-mono text-cyan-400">
                                    SYS_ID: {u.factoryCode || 'VOID'}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="bg-black/30 p-3 rounded-2xl border border-slate-800/50">
                                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Status</p>
                                <p className={`text-[10px] font-black uppercase ${
                                    u.subscriptionStatus === 'active' ? 'text-emerald-500' : 'text-slate-400'
                                }`}>{u.subscriptionStatus}</p>
                            </div>
                            <div className="bg-black/30 p-3 rounded-2xl border border-slate-800/50">
                                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Reg Date</p>
                                <p className="text-[10px] font-bold text-slate-400">
                                    {u.createdAt?.seconds ? new Date(u.createdAt.seconds * 1000).toLocaleDateString('bn-BD') : 'N/A'}
                                </p>
                            </div>
                        </div>

                        {/* Allowed Actions Container */}
                        <div className="flex gap-2 pt-4 border-t border-slate-800/50">
                            <button 
                                onClick={() => handleAction('active_now', u)}
                                disabled={isProcessing === u.id}
                                className="flex-1 py-3 bg-cyan-600/10 text-cyan-500 hover:bg-cyan-600 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                {isProcessing === u.id ? '...' : 'Activate'}
                            </button>
                            <button 
                                onClick={() => handleAction('reset_trial', u)}
                                disabled={isProcessing === u.id}
                                className="flex-1 py-3 bg-blue-600/10 text-blue-500 hover:bg-blue-600 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                {isProcessing === u.id ? '...' : '+7 Days'}
                            </button>
                            <button 
                                onClick={() => handleAction('delete', u)}
                                disabled={isProcessing === u.id}
                                className="p-3 bg-rose-600/10 text-rose-500 hover:bg-rose-600 hover:text-white rounded-xl transition-all"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminUserDirectory;
