
import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { useSubscription } from '../hooks/useSubscription';
import PricingPlans from './subscription/PricingPlans';
import CustomPlanBuilder from './subscription/CustomPlanBuilder';
import PaymentGateway from './subscription/PaymentGateway';
import SubscriptionStatus from './subscription/SubscriptionStatus';
import { useAppSettings } from '../hooks/useAppSettings';

const SubscriptionPage: React.FC = () => {
    const { userData, startTrial } = useData();
    const { status, trialDaysLeft, subscriptionDaysLeft, isLoading } = useSubscription();
    const { settings } = useAppSettings();
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const [selectedCustomPlan, setSelectedCustomPlan] = useState<any | null>(null);
    const [isActivatingTrial, setIsActivatingTrial] = useState(false);
    
    // State to toggle plans view manually (e.g. when user clicks "Upgrade" or "Renew")
    const [viewPlans, setViewPlans] = useState(false);
    
    if (isLoading) return <div className="flex justify-center p-20"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>;

    const hasActiveAccess = status === 'active' || status === 'trial' || status === 'pending';

    const handleStartTrial = async () => {
        setIsActivatingTrial(true);
        try {
            await startTrial();
            alert('আপনার ৭ দিনের ফ্রি ট্রায়াল সফলভাবে শুরু হয়েছে!');
        } catch (e) {
            alert('সমস্যা হয়েছে, আবার চেষ্টা করুন।');
        } finally {
            setIsActivatingTrial(false);
        }
    };

    const handleRenewClick = () => {
        setViewPlans(true);
        // Smooth scroll to plans
        setTimeout(() => {
            document.getElementById('pricing-plans')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    return (
        <div className="space-y-8 pb-20 animate-fadeIn bg-gray-50 dark:bg-gray-900 min-h-screen p-4">
            <div className="text-center space-y-4 max-w-4xl mx-auto pt-4">
                <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tighter uppercase mb-8">
                    মেম্বারশিপ ড্যাশবোর্ড
                </h1>
                
                <SubscriptionStatus 
                    status={status === 'loading' ? 'expired' : status as any} 
                    trialDaysLeft={trialDaysLeft}
                    subscriptionDaysLeft={subscriptionDaysLeft}
                    userData={userData}
                    onRenew={handleRenewClick}
                />

                {!hasActiveAccess && !selectedPlanId && !viewPlans && (
                    <div className="mt-12 bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-gray-700 max-w-2xl mx-auto relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-purple-600"></div>
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">ফ্রি ট্রায়াল দিয়ে শুরু করুন</h3>
                        <p className="text-gray-500 text-sm mb-6">আমাদের প্রিমিয়াম ফিচারগুলো যাচাই করতে ৭ দিনের ফ্রি ট্রায়াল নিন। কোনো পেমেন্ট প্রয়োজন নেই।</p>
                        {!userData?.trialEndsAt && (
                             <button 
                                onClick={handleStartTrial}
                                disabled={isActivatingTrial}
                                className="px-10 py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-black rounded-2xl shadow-lg hover:scale-105 transition-transform disabled:opacity-50 flex items-center justify-center gap-3 mx-auto"
                            >
                                {isActivatingTrial ? 'ব্যাবস্থা নেওয়া হচ্ছে...' : '৭ দিনের ফ্রি ট্রায়াল শুরু করুন'}
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Show Plans if: Not Active OR User requested to view plans OR Plans not selected yet */}
            {(!hasActiveAccess || viewPlans) && !selectedPlanId && !selectedCustomPlan && (
                <div className="mt-10" id="pricing-plans">
                    {settings.customPlanConfig?.isEnabled ? (
                        <CustomPlanBuilder onSelectPlan={setSelectedCustomPlan} />
                    ) : (
                        <>
                            <div className="text-center mb-8">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">প্যাকেজসমূহ</h2>
                                <p className="text-gray-500 text-sm">আপনার সুবিধামতো প্ল্যান বেছে নিন</p>
                            </div>
                            <PricingPlans onSelectPlan={setSelectedPlanId} />
                        </>
                    )}
                </div>
            )}

            {/* Payment Gateway View */}
            {(selectedPlanId || selectedCustomPlan) && (
                <PaymentGateway 
                    planId={selectedPlanId || 'custom'} 
                    customPlanDetails={selectedCustomPlan}
                    onBack={() => {
                        setSelectedPlanId(null);
                        setSelectedCustomPlan(null);
                    }}
                    onSuccess={() => {
                        setSelectedPlanId(null);
                        setSelectedCustomPlan(null);
                        setViewPlans(false);
                    }}
                />
            )}
        </div>
    );
};

export default SubscriptionPage;
