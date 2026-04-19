import React, { useState, useEffect } from 'react';
import { db } from '../../../firebase';
import { collection, query, getDocs, updateDoc, doc, orderBy } from 'firebase/firestore';
import { useAppSettings } from '../../../hooks/useAppSettings';

interface AdminReferralsProps {
    users: any[];
}

const AdminReferrals: React.FC<AdminReferralsProps> = ({ users }) => {
    const { settings, updateSettings, loading: settingsLoading } = useAppSettings();
    const [referrals, setReferrals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [rulesText, setRulesText] = useState("");
    const [isSavingRules, setIsSavingRules] = useState(false);

    useEffect(() => {
        if (!settingsLoading && settings.referralConfig?.rulesText) {
            setRulesText(settings.referralConfig.rulesText);
        }
    }, [settingsLoading, settings.referralConfig]);

    useEffect(() => {
        const fetchReferrals = async () => {
            try {
                const q = query(collection(db, 'referralRewards'), orderBy('createdAt', 'desc'));
                const snapshot = await getDocs(q);
                const refs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setReferrals(refs);
            } catch (error) {
                console.error("Error fetching referrals:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReferrals();
    }, []);

    const handleToggleSystem = async (isEnabled: boolean) => {
        try {
            await updateSettings({
                ...settings,
                referralConfig: {
                    ...settings.referralConfig,
                    isEnabled,
                    rulesText: settings.referralConfig?.rulesText || ''
                }
            });
        } catch (error) {
            console.error("Error toggling referral system:", error);
            alert("সিস্টেম আপডেট করতে সমস্যা হয়েছে।");
        }
    };

    const handleSaveRules = async () => {
        setIsSavingRules(true);
        try {
            await updateSettings({
                ...settings,
                referralConfig: {
                    ...settings.referralConfig,
                    isEnabled: settings.referralConfig?.isEnabled ?? true,
                    rulesText
                }
            });
            alert('নিয়ম নীতি সেভ হয়েছে!');
        } catch (error) {
            console.error("Error saving rules:", error);
            alert("নিয়ম নীতি সেভ করতে সমস্যা হয়েছে।");
        } finally {
            setIsSavingRules(false);
        }
    };

    const handleReject = async (id: string) => {
        if (!window.confirm('আপনি কি এই রেফারেলটি বাতিল করতে চান?')) return;
        setProcessingId(id);
        try {
            await updateDoc(doc(db, 'referralRewards', id), { status: 'rejected' });
            setReferrals(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
        } catch (error) {
            console.error("Error rejecting referral:", error);
            alert("বাতিল করতে সমস্যা হয়েছে।");
        } finally {
            setProcessingId(null);
        }
    };

    const handleApprove = async (id: string) => {
        if (!window.confirm('আপনি কি এই রেফারেলটি ম্যানুয়ালি ভ্যালিড করতে চান?')) return;
        setProcessingId(id);
        try {
            await updateDoc(doc(db, 'referralRewards', id), { status: 'valid', activatedAt: new Date().toISOString() });
            setReferrals(prev => prev.map(r => r.id === id ? { ...r, status: 'valid' } : r));
        } catch (error) {
            console.error("Error approving referral:", error);
            alert("অ্যাপ্রুভ করতে সমস্যা হয়েছে।");
        } finally {
            setProcessingId(null);
        }
    };

    const getReferrerName = (uid: string) => {
        const user = users.find(u => u.uid === uid);
        return user ? user.factoryName : 'Unknown';
    };

    if (loading || settingsLoading) return <div className="text-center py-10 text-cyan-500 font-mono animate-pulse">Loading Referrals...</div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Referral System Configuration */}
            <div className="bg-[#0F1523] border border-[#1e293b] rounded-[1.5rem] p-6 shadow-xl mb-8">
                <h2 className="text-xl font-bold text-white mb-6 tracking-wide flex items-center gap-3">
                    <span>REFERRAL SYSTEM CONFIGURATION</span>
                </h2>
                <div className="space-y-6">
                    <div className="flex items-center justify-between bg-[#131A2B] p-4 rounded-xl border border-[#1e293b]">
                        <div>
                            <p className="text-white font-bold text-lg">System Status</p>
                            <p className="text-slate-400 text-xs">Enable or disable the referral system globally</p>
                        </div>
                        <button 
                            onClick={() => handleToggleSystem(!settings.referralConfig?.isEnabled)}
                            className={`w-16 h-8 rounded-full transition-colors relative flex items-center px-1 ${settings.referralConfig?.isEnabled ? 'bg-cyan-500' : 'bg-slate-700'}`}
                        >
                            <div className={`w-6 h-6 rounded-full bg-white transition-transform duration-300 ${settings.referralConfig?.isEnabled ? 'translate-x-8' : 'translate-x-0'}`}></div>
                        </button>
                    </div>
                    <div>
                        <p className="text-white font-bold text-lg mb-2">Rules & Policies</p>
                        <p className="text-slate-400 text-xs mb-3">Define the rules that users see in the Referrals module</p>
                        <textarea
                            value={rulesText}
                            onChange={(e) => setRulesText(e.target.value)}
                            className="w-full bg-[#1A2234] border border-[#2A3441] rounded-xl p-4 text-white font-mono text-sm min-h-[150px] focus:outline-none focus:border-cyan-500"
                            placeholder="Enter policies here..."
                        />
                        <div className="flex justify-end mt-4">
                            <button 
                                onClick={handleSaveRules}
                                disabled={isSavingRules}
                                className="bg-cyan-500 text-slate-900 font-bold px-6 py-2 rounded-xl hover:bg-cyan-400 transition-colors disabled:opacity-50"
                            >
                                {isSavingRules ? 'Saving...' : 'Save Rules'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pending Referrals / Reward Requests */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold text-white mb-6 tracking-wide">REWARD REQUESTS</h2>
                {referrals.length === 0 ? (
                <div className="py-24 text-center border-2 border-dashed border-slate-800 rounded-[3rem] text-slate-600 font-black uppercase">
                    কোন রেফারেল রেকর্ড নেই
                </div>
            ) : (
                referrals.map((ref) => (
                    <div key={ref.id} className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] flex flex-col lg:flex-row justify-between items-center gap-6 group hover:border-cyan-500/40 transition-all shadow-xl">
                        <div className="flex-1 w-full lg:w-auto">
                            <h3 className="text-xl font-black text-white leading-tight">Referred: {ref.referredName || 'Unknown'}</h3>
                            <p className="text-[12px] text-slate-400 font-mono mt-1">Referrer: <span className="text-cyan-400">{getReferrerName(ref.referrerUid)}</span></p>
                            <p className="text-[10px] text-slate-500 font-mono mt-1">Date: {ref.createdAt?.toDate ? ref.createdAt.toDate().toLocaleDateString() : 'N/A'}</p>
                        </div>

                        <div className="bg-black/40 px-6 py-3 rounded-2xl border border-slate-800 text-center min-w-[150px]">
                            <p className="text-[9px] font-black text-cyan-500 uppercase mb-1 tracking-widest">Status</p>
                            <p className={`text-lg font-mono font-black uppercase ${
                                ref.status === 'valid' ? 'text-emerald-500' : 
                                ref.status === 'claimed' ? 'text-blue-500' : 
                                ref.status === 'rejected' ? 'text-rose-500' : 'text-yellow-500'
                            }`}>
                                {ref.status}
                            </p>
                        </div>

                        <div className="flex gap-3 w-full lg:w-auto">
                            {ref.status === 'pending' && (
                                <>
                                    <button 
                                        onClick={() => handleReject(ref.id)}
                                        disabled={processingId === ref.id}
                                        className="flex-1 lg:flex-none px-6 py-3 bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white font-black rounded-xl transition-all uppercase text-xs disabled:opacity-50"
                                    >
                                        Reject
                                    </button>
                                    <button 
                                        onClick={() => handleApprove(ref.id)}
                                        disabled={processingId === ref.id}
                                        className="flex-1 lg:flex-none px-6 py-3 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white font-black rounded-xl transition-all uppercase text-xs disabled:opacity-50"
                                    >
                                        Make Valid
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))
            )}
            </div>
        </div>
    );
};

export default AdminReferrals;
