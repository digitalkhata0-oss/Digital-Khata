
import { useState, useEffect } from 'react';
import { doc, onSnapshot, setDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db, auth } from '../services/firebase';

export interface Plan {
    id: string;
    name: string;
    price: number;
    durationMonths: number;
    features: string[];
    isPopular?: boolean;
}

export interface AppSettings {
    paymentNumbers: {
        bkash: string;
        nagad: string;
        rocket: string;
        bank: string;
    };
    plans: Plan[];
    gatewayConfig: {
        isEnabled: boolean;
        storeId: string;
        signatureKey: string;
        provider: 'aamarpay' | 'sslcommerz';
        isSandbox: boolean;
    };
}

const DEFAULT_SETTINGS: AppSettings = {
    paymentNumbers: { 
        bkash: '01911904067', 
        nagad: '01911904067', 
        rocket: '019119040671',
        bank: 'DBBL: 123.456.789'
    },
    plans: [
        { id: 'monthly', name: 'মাসিক প্যাকেজ', price: 100, durationMonths: 1, features: ['আনলিমিটেড এন্ট্রি', 'অনলাইন ব্যাকআপ', 'পিডিএফ রিপোর্ট'], isPopular: false },
        { id: 'yearly', name: 'বাৎসরিক প্যাকেজ', price: 1000, durationMonths: 12, features: ['২ মাস ফ্রি', 'অফলাইন সাপোর্ট', 'প্রায়োরিটি সার্ভিস'], isPopular: true }
    ],
    gatewayConfig: {
        isEnabled: false,
        storeId: '',
        signatureKey: '',
        provider: 'aamarpay',
        isSandbox: true
    }
};

export const useAppSettings = () => {
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribeAuth = auth.onAuthStateChanged((user) => {
            if (!user) {
                setLoading(false);
                return;
            }

            const unsubSnap = onSnapshot(doc(db, "systemConfig", "global"), (docSnap) => {
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setSettings({
                        ...DEFAULT_SETTINGS,
                        ...data,
                        paymentNumbers: { ...DEFAULT_SETTINGS.paymentNumbers, ...(data.paymentNumbers || {}) },
                        gatewayConfig: { ...DEFAULT_SETTINGS.gatewayConfig, ...(data.gatewayConfig || {}) },
                        plans: data.plans || DEFAULT_SETTINGS.plans
                    } as AppSettings);
                }
                setLoading(false);
            }, (err) => {
                if (err.code !== 'permission-denied') console.error("Settings error:", err);
                setLoading(false);
            });

            return () => unsubSnap();
        });

        return () => unsubscribeAuth();
    }, []);

    const updateSettings = async (newSettings: AppSettings) => {
        await setDoc(doc(db, "systemConfig", "global"), newSettings);
    };

    const addPlan = async (plan: Plan) => {
        await setDoc(doc(db, "systemConfig", "global"), {
            plans: arrayUnion(plan)
        }, { merge: true });
    };

    const removePlan = async (plan: Plan) => {
        await setDoc(doc(db, "systemConfig", "global"), {
            plans: arrayRemove(plan)
        }, { merge: true });
    };

    return { settings, loading, updateSettings, addPlan, removePlan };
};