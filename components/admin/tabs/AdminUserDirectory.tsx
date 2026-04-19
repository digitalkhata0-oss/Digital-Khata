import React, { useState, useMemo, useEffect } from 'react';
import { db } from '../../../firebase';
import { doc, updateDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';

interface AdminUserDirectoryProps {
    users: any[];
}

const AdminUserDirectory: React.FC<AdminUserDirectoryProps> = ({ users }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isProcessing, setIsProcessing] = useState<string | null>(null);
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [factoryEmployees, setFactoryEmployees] = useState<any[]>([]);
    const [loadingEmployees, setLoadingEmployees] = useState(false);
    const [selectedEmpDetail, setSelectedEmpDetail] = useState<any | null>(null);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        alert('কপি হয়েছে: ' + text);
    };

    const filteredUsers = useMemo(() => {
        return users.filter(u => 
            u.factoryName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.factoryCode?.includes(searchTerm) ||
            u.email?.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => {
            const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return timeB - timeA;
        });
    }, [users, searchTerm]);

    useEffect(() => {
        const fetchEmployees = async () => {
            if (!selectedUser) {
                setFactoryEmployees([]);
                return;
            }
            setLoadingEmployees(true);
            try {
                const q = query(collection(db, 'employees'), where('uid', '==', selectedUser.uid || selectedUser.id));
                const snapshot = await getDocs(q);
                const employeesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setFactoryEmployees(employeesData);
            } catch (error) {
                console.error("Error fetching employees:", error);
            } finally {
                setLoadingEmployees(false);
            }
        };

        fetchEmployees();
    }, [selectedUser]);

    const handleAction = async (type: 'delete' | 'reset_trial' | 'active_now' | 'ban' | 'unban', user: any) => {
        setIsProcessing(user.id);
        try {
            if (type === 'delete') {
                if (window.confirm(`আপনি কি নিশ্চিতভাবে ${user.factoryName} ডিলিট করতে চান?`)) {
                    await deleteDoc(doc(db, 'users', user.id));
                }
            } else if (type === 'reset_trial') {
                const end = new Date();
                end.setDate(end.getDate() + 7);
                await updateDoc(doc(db, 'users', user.id), {
                    subscriptionStatus: 'trial',
                    trialEndsAt: end.toISOString().slice(0, 19).replace('T', ' '),
                    subscriptionEndsAt: null
                });
                alert("ট্রায়াল ৭ দিন বাড়ানো হয়েছে।");
            } else if (type === 'active_now') {
                const end = new Date();
                end.setMonth(end.getMonth() + 1);
                await updateDoc(doc(db, 'users', user.id), {
                    subscriptionStatus: 'active',
                    subscriptionEndsAt: end.toISOString().slice(0, 19).replace('T', ' ')
                });
                alert("সফলভাবে এক্টিভেট করা হয়েছে।");
            } else if (type === 'ban') {
                if (window.confirm(`আপনি কি নিশ্চিতভাবে ${user.factoryName} কে ব্যান করতে চান?`)) {
                    await updateDoc(doc(db, 'users', user.id), { isBanned: true });
                    alert("ইউজারকে ব্যান করা হয়েছে।");
                }
            } else if (type === 'unban') {
                if (window.confirm(`আপনি কি নিশ্চিতভাবে ${user.factoryName} এর ব্যান তুলতে চান?`)) {
                    await updateDoc(doc(db, 'users', user.id), { isBanned: false });
                    alert("ইউজারের ব্যান তোলা হয়েছে।");
                }
            }
        } catch (e) {
            alert("অ্যাকশন সফল হয়নি।");
        } finally {
            setIsProcessing(null);
        }
    };

    return (
        <div className="space-y-6 animate-fadeIn pb-10">
            {/* Advanced Search Bar */}
            <div className="relative w-full group px-2 mb-6">
                <input 
                    type="text" 
                    placeholder="Search entities by name, ID, or emai" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-[#111827] border border-[#1e293b] p-4 pl-12 rounded-[2rem] focus:border-[#3b82f6] focus:outline-none text-slate-300 font-medium transition-all shadow-lg text-[15px]"
                />
                <svg className="w-5 h-5 absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#3b82f6]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>

            <div className="flex justify-center mb-10">
                <div className="px-5 py-2.5 bg-[#111827] border border-[#1e293b] rounded-[2rem] text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-slate-400 shadow-md flex items-center gap-4">
                    <span>NETWORK CAPACITY</span>
                    <span className="text-slate-200 bg-[#1e293b] px-3 py-1 rounded-full">{users.length} NODES</span>
                </div>
            </div>

            {/* Entity Card Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 px-2">
                {filteredUsers.map((u) => (
                    <div key={u.id} className="relative bg-[#111827] border border-[#1e293b] rounded-[1.5rem] p-6 hover:border-[#3b82f6]/50 transition-all duration-300 shadow-lg flex flex-col items-center text-center">
                        {/* Status Light */}
                        <div className={`absolute top-4 right-4 w-2.5 h-2.5 rounded-full ${
                            u.subscriptionStatus === 'active' ? 'bg-[#10b981] shadow-[0_0_8px_#10b981]' :
                            u.subscriptionStatus === 'trial' ? 'bg-[#3b82f6] shadow-[0_0_8px_#3b82f6]' : 'bg-[#f43f5e] shadow-[0_0_8px_#f43f5e]'
                        }`}></div>

                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#0F1523] border-2 border-[#0ea5e9] flex items-center justify-center overflow-hidden mb-4 shadow-[0_0_15px_rgba(14,165,233,0.3)]">
                            {u.logoUrl ? (
                                <img src={u.logoUrl} className="w-full h-full object-cover" alt="Logo" />
                            ) : (
                                <span className="text-3xl font-black text-[#0ea5e9]">{u.factoryName?.charAt(0) || 'U'}</span>
                            )}
                        </div>
                        
                        <h3 className="text-[15px] sm:text-base font-bold text-slate-200 truncate w-full mb-3">{u.factoryName || 'Unnamed Entity'}</h3>
                        
                        <div className="flex flex-col items-center gap-2">
                            <span className="px-3 py-1 bg-[#1e293b] rounded-full text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                                {u.employeeCount || 0} MEMBERS
                            </span>
                            <span className="px-3 py-1 bg-[#090D17] border border-[#1e293b] rounded-md text-[10px] font-mono text-[#0ea5e9] uppercase tracking-wider">
                                SYS_ID: {u.factoryCode || 'VOID'}
                            </span>
                        </div>

                        {/* Masked button to open details */}
                        <button 
                            onClick={() => setSelectedUser(u)}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer rounded-[1.5rem]"
                            aria-label="View Details"
                        />
                    </div>
                ))}
            </div>

            {/* Details Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="sticky top-0 bg-slate-900/90 backdrop-blur-md p-6 border-b border-slate-800 flex justify-between items-center z-10">
                            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Factory Details</h2>
                            <button onClick={() => setSelectedUser(null)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full text-slate-400 hover:text-white transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="flex items-center gap-6 mb-8">
                                <div className="w-24 h-24 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700 overflow-hidden">
                                    {selectedUser.logoUrl ? (
                                        <img src={selectedUser.logoUrl} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-4xl font-black text-cyan-500">{selectedUser.factoryName?.charAt(0) || 'U'}</span>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter">{selectedUser.factoryName || 'N/A'}</h3>
                                    <p className="text-cyan-500 font-mono mt-1">Code: {selectedUser.factoryCode || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Proprietor Name</p>
                                    <p className="text-white font-medium">{selectedUser.proprietorName || 'N/A'}</p>
                                </div>
                                <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50 flex justify-between items-center group">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Proprietor Mobile</p>
                                        <p className="text-white font-medium font-mono">{selectedUser.proprietorMobile || 'N/A'}</p>
                                    </div>
                                    {selectedUser.proprietorMobile && (
                                        <button onClick={() => handleCopy(selectedUser.proprietorMobile)} className="p-2 bg-slate-700/50 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-400 rounded-lg transition-colors" title="নাম্বার কপি">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                                        </button>
                                    )}
                                </div>
                                <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Email Address</p>
                                    <p className="text-white font-medium">{selectedUser.email || 'N/A'}</p>
                                </div>
                                <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Address</p>
                                    <p className="text-white font-medium">{selectedUser.address || 'N/A'}</p>
                                </div>
                                <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50 md:col-span-2">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Slogan</p>
                                    <p className="text-white font-medium italic">{selectedUser.slogan || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="border-t border-slate-800 pt-6 mt-6">
                                <h4 className="text-lg font-bold text-white mb-4 uppercase tracking-wider">System Settings</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-[#0F1523] p-4 rounded-2xl border border-[#1e293b]">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Subscription Status</p>
                                        <p className={`font-bold uppercase ${selectedUser.subscriptionStatus === 'active' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                            {selectedUser.subscriptionStatus || 'N/A'}
                                        </p>
                                    </div>
                                    <div className="bg-[#0F1523] p-4 rounded-2xl border border-[#1e293b]">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Subscription Ends At</p>
                                        <p className="text-white font-medium">
                                            {selectedUser.subscriptionEndsAt ? new Date(selectedUser.subscriptionEndsAt).toLocaleDateString('bn-BD') : 'N/A'}
                                        </p>
                                    </div>
                                    <div className="bg-[#0F1523] p-4 rounded-2xl border border-[#1e293b]">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Trial Ends At</p>
                                        <p className="text-white font-medium">
                                            {selectedUser.trialEndsAt ? new Date(selectedUser.trialEndsAt).toLocaleDateString('bn-BD') : 'N/A'}
                                        </p>
                                    </div>
                                    <div className="bg-[#0F1523] p-4 rounded-2xl border border-[#1e293b]">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Biometric Enabled</p>
                                        <p className="text-white font-medium">{selectedUser.biometricEnabled ? 'Yes' : 'No'}</p>
                                    </div>
                                </div>
                                
                                {/* Administrative Actions */}
                                <h4 className="text-lg font-bold text-white mb-4 mt-8 uppercase tracking-wider text-rose-500">Super Admin Actions</h4>
                                <div className="flex flex-wrap gap-3">
                                    <button 
                                        onClick={() => handleAction('active_now', selectedUser)}
                                        disabled={isProcessing === selectedUser.id}
                                        className="py-3 px-4 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md"
                                    >
                                        {isProcessing === selectedUser.id ? '...' : 'Activate Monthly'}
                                    </button>
                                    <button 
                                        onClick={() => handleAction('reset_trial', selectedUser)}
                                        disabled={isProcessing === selectedUser.id}
                                        className="py-3 px-4 bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white border border-blue-500/30 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md"
                                    >
                                        {isProcessing === selectedUser.id ? '...' : '+7 Days Trial'}
                                    </button>
                                    {selectedUser.isBanned ? (
                                        <button 
                                            onClick={() => handleAction('unban', selectedUser)}
                                            disabled={isProcessing === selectedUser.id}
                                            className="py-3 px-4 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-white border border-cyan-500/30 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md"
                                        >
                                            Unban Factory
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => handleAction('ban', selectedUser)}
                                            disabled={isProcessing === selectedUser.id}
                                            className="py-3 px-4 bg-orange-500/10 text-orange-400 hover:bg-orange-500 hover:text-white border border-orange-500/30 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md"
                                        >
                                            Ban Factory
                                        </button>
                                    )}
                                    <button 
                                        onClick={() => {
                                            handleAction('delete', selectedUser);
                                            setSelectedUser(null);
                                        }}
                                        disabled={isProcessing === selectedUser.id}
                                        className="py-3 px-4 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md"
                                    >
                                        Delete Forever
                                    </button>
                                </div>
                            </div>

                            <div className="border-t border-slate-800 pt-6 mt-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-lg font-bold text-white uppercase tracking-wider">Employees</h4>
                                    <span className="px-3 py-1 bg-cyan-500/10 text-cyan-500 rounded-full text-xs font-bold">
                                        {factoryEmployees.length} Total
                                    </span>
                                </div>
                                
                                {loadingEmployees ? (
                                    <div className="flex justify-center py-8">
                                        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                ) : factoryEmployees.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {factoryEmployees.map(emp => (
                                            <div 
                                                key={emp.id} 
                                                onClick={() => setSelectedEmpDetail(emp)}
                                                className="bg-slate-800/30 p-4 rounded-2xl border border-slate-700/50 flex items-center gap-4 cursor-pointer hover:bg-slate-800 hover:border-cyan-500/30 transition-all shadow-md group"
                                            >
                                                <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden shrink-0 border border-slate-600 group-hover:border-cyan-500/50 transition-colors">
                                                    {emp.imageUrl ? (
                                                        <img src={emp.imageUrl} alt={emp.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-lg font-bold text-slate-400 group-hover:text-cyan-400">{emp.name?.charAt(0) || 'E'}</span>
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-white font-bold truncate group-hover:text-cyan-300 transition-colors">{emp.name}</p>
                                                    <p className="text-xs text-slate-400 truncate">{emp.designation || 'No Designation'}</p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <p className="text-xs text-cyan-500 font-mono">{emp.mobile || 'No Mobile'}</p>
                                                    </div>
                                                </div>
                                                <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-500">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 bg-slate-800/20 rounded-2xl border border-slate-700/30">
                                        <p className="text-slate-500">No employees found for this factory.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Employee Details Sub-Modal */}
            {selectedEmpDetail && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
                    <div className="bg-[#0F1523] border border-cyan-500/30 rounded-3xl w-full max-w-sm overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.15)] relative">
                        <div className="absolute top-4 right-4 z-10">
                            <button onClick={() => setSelectedEmpDetail(null)} className="p-2 bg-slate-800/50 hover:bg-rose-500/20 hover:text-rose-400 rounded-full text-slate-400 transition-colors backdrop-blur-md">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        
                        <div className="pt-10 pb-6 px-6 flex flex-col items-center border-b border-slate-800 relative">
                            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none"></div>
                            
                            <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-cyan-500/50 flex items-center justify-center overflow-hidden shadow-xl mb-4 relative z-10 p-1">
                                <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 flex items-center justify-center">
                                    {selectedEmpDetail.imageUrl ? (
                                        <img src={selectedEmpDetail.imageUrl} alt={selectedEmpDetail.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-4xl font-black text-cyan-500">{selectedEmpDetail.name?.charAt(0) || 'E'}</span>
                                    )}
                                </div>
                            </div>
                            
                            <h3 className="text-2xl font-black text-white text-center mb-1 relative z-10">{selectedEmpDetail.name}</h3>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest relative z-10">{selectedEmpDetail.designation || 'No Designation'}</p>
                            
                            {selectedEmpDetail.loginCode && (
                                <div className="mt-3 px-3 py-1 bg-slate-800/50 border border-slate-700 rounded-lg text-xs font-mono text-cyan-400 tracking-widest relative z-10">
                                    ID: {selectedEmpDetail.loginCode}
                                </div>
                            )}
                        </div>
                        
                        <div className="p-6 space-y-4 bg-slate-900/50">
                            <div className="flex justify-between items-center bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Mobile Number</p>
                                    <p className="text-white font-mono font-medium text-lg">{selectedEmpDetail.mobile || 'N/A'}</p>
                                </div>
                                {selectedEmpDetail.mobile && (
                                    <button 
                                        onClick={() => handleCopy(selectedEmpDetail.mobile)}
                                        className="h-12 px-4 bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-white border border-cyan-500/30 rounded-xl flex items-center gap-2 transition-all font-bold text-xs uppercase tracking-wider"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                                        কপি
                                    </button>
                                )}
                            </div>
                            
                            <div className="flex gap-3">
                                <button 
                                    onClick={() => alert('ড্যাশবোর্ড ফিচারের এক্সেস কেবল ফ্যাক্টরি মালিকের জন্য সংরক্ষিত।')}
                                    className="flex-1 py-3 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-xs uppercase tracking-wider"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                                    ড্যাশবোর্ড
                                </button>
                                <button 
                                    onClick={() => alert('অন্যান্য অপশনগুলো এখানে যুক্ত করা হবে।')}
                                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-xs uppercase tracking-wider"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                                    অন্য অপশন
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUserDirectory;
