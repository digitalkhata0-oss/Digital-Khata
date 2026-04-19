import React, { useState } from 'react';
import { db } from '../../../firebase';
import { doc, updateDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { useAppSettings } from '../../../hooks/useAppSettings';

interface AdminSubscriptionListProps {
    requests: any[];
}

const AdminSubscriptionList: React.FC<AdminSubscriptionListProps> = ({ requests }) => {
    const { settings } = useAppSettings();
    const [processingId, setProcessingId] = useState<string | null>(null);
    
    const approveSubscription = async (req: any) => {
        console.log("Approval process started for:", req);

        if (!req.uid) {
            alert("ত্রুটি: এই রিকোয়েস্টে ইউজারের UID পাওয়া যায়নি। ডাটাবেস থেকে রিকোয়েস্টটি চেক করুন।");
            return;
        }

        const confirmMsg = `${req.factoryName}-এর জন্য ${req.plan} সাবস্ক্রিপশন কি অ্যাপ্রুভ করতে চান?`;
        if (!window.confirm(confirmMsg)) return;

        setProcessingId(req.id);
        try {
            // ১. মেয়াদ গণনা (Case-insensitive matching)
            const planIdRaw = req.plan?.toLowerCase() || '';
            const selectedPlan = settings.plans.find(p => p.id.toLowerCase() === planIdRaw);
            
            let durationMonths = 1; 
            if (selectedPlan) {
                durationMonths = selectedPlan.durationMonths;
            } else if (planIdRaw.includes('monthly')) {
                durationMonths = 1;
            } else if (planIdRaw.includes('yearly')) {
                durationMonths = 12;
            } else if (req.customPlanDetails && req.customPlanDetails.durationMonths) {
                durationMonths = req.customPlanDetails.durationMonths;
            }

            const newEndDate = new Date();
            newEndDate.setMonth(newEndDate.getMonth() + durationMonths);

            console.log(`Calculating end date: ${newEndDate} for ${durationMonths} months`);

            // ২. ইউজারের সাবস্ক্রিপশন আপডেট
            const updateData: any = {
                subscriptionStatus: 'active',
                subscriptionEndsAt: newEndDate.toISOString().slice(0, 19).replace('T', ' ')
            };

            if (req.customPlanDetails) {
                updateData.maxEmployees = req.customPlanDetails.employeeCount;
                updateData.allowedModules = req.customPlanDetails.selectedModules;
            }

            await updateDoc(doc(db, 'users', req.uid), updateData);
            
            console.log("User document updated successfully.");

            // ৩. রিকোয়েস্টের স্ট্যাটাস আপডেট
            await updateDoc(doc(db, 'subscriptionRequests', req.id), {
                status: 'approved',
                approvedAt: new Date().toISOString().slice(0, 19).replace('T', ' ')
            });

            // ৪. Check and update referral rewards
            try {
                const rewardsQ = query(collection(db, 'referralRewards'), where("referredUid", "==", req.uid), where("status", "==", "pending"));
                const rewardsSnapshot = await getDocs(rewardsQ);
                
                if (!rewardsSnapshot.empty) {
                    const batch = writeBatch(db);
                    rewardsSnapshot.docs.forEach(rewardDoc => {
                        batch.update(doc(db, 'referralRewards', rewardDoc.id), { 
                            status: 'valid',
                            activatedAt: new Date().toISOString()
                        });
                    });
                    await batch.commit();
                    console.log("Referral reward status updated to valid.");
                }
            } catch (refErr) {
                console.error("Error updating referral reward:", refErr);
            }

            console.log("Subscription request status updated.");
            alert(`সফলভাবে ${durationMonths} মাসের সাবস্ক্রিপশন সক্রিয় করা হয়েছে!`);
        } catch (e: any) {
            console.error("Approval detailed error:", e);
            alert(`অ্যাপ্রুভ করা যায়নি।\nসমস্যা: ${e.message}`);
        } finally {
            setProcessingId(null);
        }
    };

    const rejectSubscription = async (req: any) => {
        if (!window.confirm(`${req.factoryName}-এর পেমেন্ট কি বাতিল করতে চান?`)) return;
        
        setProcessingId(req.id);
        try {
            await updateDoc(doc(db, 'subscriptionRequests', req.id), {
                status: 'rejected'
            });
            
            if (req.uid) {
                await updateDoc(doc(db, 'users', req.uid), {
                    subscriptionStatus: 'expired'
                });
            }

            alert("রিকোয়েস্ট বাতিল করা হয়েছে।");
        } catch (e: any) {
            alert("বাতিল করতে সমস্যা হয়েছে: " + e.message);
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="space-y-4">
            {requests.length === 0 ? (
                <div className="py-24 text-center border-2 border-dashed border-slate-800 rounded-[3rem] text-slate-600 font-black uppercase">
                    কোন পেন্ডিং পেমেন্ট রিকোয়েস্ট নেই
                </div>
            ) : (
                requests.map((req) => (
                    <div key={req.id} className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] flex flex-col lg:flex-row justify-between items-center gap-6 group hover:border-cyan-500/40 transition-all shadow-xl">
                        <div className="flex items-center gap-5 w-full lg:w-auto">
                            <div className="w-14 h-14 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center text-2xl font-black text-cyan-500 shadow-inner">
                                {req.method?.[0]?.toUpperCase() || 'P'}
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white leading-tight">{req.factoryName || 'Unknown Factory'}</h3>
                                <p className="text-[10px] text-slate-500 font-mono mt-1">SENDER: {req.senderNumber} | METHOD: {req.method?.toUpperCase()}</p>
                            </div>
                        </div>

                        <div className="bg-black/40 px-6 py-3 rounded-2xl border border-slate-800 text-center min-w-[180px]">
                            <p className="text-[9px] font-black text-cyan-500 uppercase mb-1 tracking-widest">Transaction ID</p>
                            <p className="text-lg font-mono font-black text-white">{req.trxId}</p>
                            <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold">Amount: ৳{req.amount} ({req.plan})</p>
                            {req.customPlanDetails && (
                                <div className="mt-2 text-[9px] text-emerald-400 font-mono text-left bg-emerald-900/20 p-2 rounded-lg">
                                    <p>Employees: {req.customPlanDetails.employeeCount}</p>
                                    <p>Modules: {req.customPlanDetails.selectedModules?.length || 0}</p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 w-full lg:w-auto">
                            <button 
                                onClick={() => rejectSubscription(req)}
                                disabled={processingId === req.id}
                                className="flex-1 lg:flex-none px-6 py-3 bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white font-black rounded-xl transition-all uppercase text-xs disabled:opacity-50"
                            >
                                {processingId === req.id ? '...' : 'Reject'}
                            </button>
                            <button 
                                onClick={() => approveSubscription(req)}
                                disabled={processingId === req.id}
                                className="flex-1 lg:flex-none px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl shadow-lg transition-all uppercase text-xs disabled:opacity-50"
                            >
                                {processingId === req.id ? 'Processing...' : 'Approve'}
                            </button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default AdminSubscriptionList;
