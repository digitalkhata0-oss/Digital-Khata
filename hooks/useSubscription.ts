import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { Timestamp } from 'firebase/firestore';
import { useEffect, useState } from 'react';

const SUPER_ADMIN_EMAIL = "digitalkhata0@gmail.com";

export const useSubscription = () => {
    const { userData, dataLoaded } = useData();
    const { currentUser } = useAuth();
    
    const [status, setStatus] = useState<'loading' | 'active' | 'trial' | 'expired' | 'pending'>('loading');
    const [trialDaysLeft, setTrialDaysLeft] = useState(0);
    const [subscriptionDaysLeft, setSubscriptionDaysLeft] = useState(0);

    useEffect(() => {
        // ১. লোডিং চেক
        if (!currentUser) {
            setStatus('expired');
            return;
        }

        // ২. সুপার অ্যাডমিন সবসময় একটিভ
        if (currentUser.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
            setStatus('active');
            setSubscriptionDaysLeft(36500); // Unlimited days visually
            return;
        }

        // ৩. ডাটা লোড হওয়ার অপেক্ষা (লগইন করা মাত্রই যেন Expired না দেখায়)
        if (!dataLoaded) {
            setStatus('loading');
            return;
        }

        // ৪. যদি ইউজার Firebase Auth এ আছে কিন্তু Firestore এ ডাটা নেই (নতুন ইউজার এজ কেস)
        if (!userData) {
            // একে ট্রায়াল পিরিয়ডে পাঠিয়ে দেই যাতে সে প্রোফাইল সেটআপ করতে পারে
            setStatus('trial');
            setTrialDaysLeft(7);
            return;
        }

        const now = Timestamp.now().toMillis();
        const currentSubStatus = userData.subscriptionStatus;
        const trialEnds = userData.trialEndsAt;
        const subEnds = userData.subscriptionEndsAt;

        // ৫. স্ট্যাটাস রিকগনিশন
        
        // ক) পেন্ডিং পেমেন্ট
        if (currentSubStatus === 'pending') {
            setStatus('pending');
            return;
        }

        // খ) একটিভ প্রিমিয়াম
        if (currentSubStatus === 'active' && subEnds) {
            const endMillis = typeof subEnds === 'number' ? subEnds : 
                              (typeof subEnds.toMillis === 'function' ? subEnds.toMillis() : 
                              (typeof subEnds === 'string' ? new Date(subEnds).getTime() : 0));
            const diff = endMillis - now;
            if (diff > 0) {
                setStatus('active');
                setSubscriptionDaysLeft(Math.ceil(diff / (1000 * 60 * 60 * 24)));
                return;
            }
        }

        // গ) ট্রায়াল পিরিয়ড
        if (currentSubStatus === 'trial' || (!currentSubStatus && userData.uid)) {
            if (trialEnds) {
                const endMillis = typeof trialEnds === 'number' ? trialEnds : 
                                  (typeof trialEnds.toMillis === 'function' ? trialEnds.toMillis() : 
                                  (typeof trialEnds === 'string' ? new Date(trialEnds).getTime() : 0));
                const diff = endMillis - now;
                if (diff > 0) {
                    setStatus('trial');
                    setTrialDaysLeft(Math.ceil(diff / (1000 * 60 * 60 * 24)));
                    return;
                }
            } else {
                // যদি ট্রায়াল টাইমস্ট্যাম্প মিসিং থাকে তবে ডিফল্ট ৭ দিন
                setStatus('trial');
                setTrialDaysLeft(7);
                return;
            }
        }

        // ঘ) মেয়াদ শেষ
        setStatus('expired');

    }, [userData, dataLoaded, currentUser]);

    return { 
        status, 
        trialDaysLeft, 
        subscriptionDaysLeft,
        isActive: status === 'active',
        isTrial: status === 'trial',
        isExpired: status === 'expired',
        isPending: status === 'pending',
        isLoading: status === 'loading',
        canAccessFeatures: status === 'active' || status === 'trial' || status === 'loading'
    };
};