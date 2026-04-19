
import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

export interface Plan {
    id: string;
    name: string;
    price: number;
    durationMonths: number;
    features: string[];
    isPopular?: boolean;
    category?: string; // e.g., 'shoe-factory', 'grocery', 'village', 'general'
}

export const BUSINESS_CATEGORIES = [
    { id: 'general', name: 'সাধারণ ব্যবসা', icon: 'Store' },
    { id: 'shoe-factory', name: 'জুতা কারখানা', icon: 'Factory' },
    { id: 'grocery', name: 'মুদির দোকান', icon: 'ShoppingCart' },
    { id: 'village', name: 'গ্রামের ব্যবসা', icon: 'Home' },
];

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
    customPlanConfig?: {
        isEnabled: boolean;
        basePrice: number;
        pricePerEmployee: number;
        pricePerModule: number;
    };
    referralConfig?: {
        isEnabled: boolean;
        rulesText: string;
    };
    customLabels?: {
        bn: Record<string, string>;
        en: Record<string, string>;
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
        { id: 'monthly', name: 'মাসিক প্যাকেজ', price: 100, durationMonths: 1, features: ['আনলিমিটেড এন্ট্রি', 'অনলাইন ব্যাকআপ', 'পিডিএফ রিপোর্ট'], isPopular: false, category: 'general' },
        { id: 'yearly', name: 'বাৎসরিক প্যাকেজ', price: 1000, durationMonths: 12, features: ['২ মাস ফ্রি', 'অফলাইন সাপোর্ট', 'প্রায়োরিটি সার্ভিস'], isPopular: true, category: 'general' }
    ],
    gatewayConfig: {
        isEnabled: false,
        storeId: '',
        signatureKey: '',
        provider: 'aamarpay',
        isSandbox: true
    },
    customPlanConfig: {
        isEnabled: true,
        basePrice: 100,
        pricePerEmployee: 20,
        pricePerModule: 50
    },
    referralConfig: {
        isEnabled: true,
        rulesText: '১. প্রতিটি রেফারেলের জন্য আপনি পাবেন বোনাস পয়েন্ট।\n২. পয়েন্টগুলো সাবস্ক্রিপশন ফি হিসেবে ব্যবহার করা যাবে।'
    },
    customLabels: { bn: {}, en: {} }
};

export const useAppSettings = () => {
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const docRef = doc(db, 'settings', 'global');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setSettings({
                        ...DEFAULT_SETTINGS,
                        ...data,
                        paymentNumbers: { ...DEFAULT_SETTINGS.paymentNumbers, ...(data.paymentNumbers || {}) },
                        gatewayConfig: { ...DEFAULT_SETTINGS.gatewayConfig, ...(data.gatewayConfig || {}) },
                        customPlanConfig: { ...DEFAULT_SETTINGS.customPlanConfig, ...(data.customPlanConfig || {}) },
                        plans: data.plans || DEFAULT_SETTINGS.plans
                    } as AppSettings);
                }
                // We don't call setDoc here because non-admin users don't have write permissions.
                // DEFAULT_SETTINGS is already set as the initial state.
            } catch (err) {
                console.error("Settings error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const updateSettings = async (newSettings: AppSettings) => {
        try {
            const docRef = doc(db, 'settings', 'global');
            await setDoc(docRef, newSettings as any, { merge: true });
            setSettings(newSettings);
        } catch (error) {
            console.error("Failed to update settings", error);
        }
    };

    const addPlan = async (plan: Plan) => {
        const newPlans = [...settings.plans, plan];
        const newSettings = { ...settings, plans: newPlans };
        await updateSettings(newSettings);
    };

    const removePlan = async (plan: Plan) => {
        const newPlans = settings.plans.filter(p => p.id !== plan.id);
        const newSettings = { ...settings, plans: newPlans };
        await updateSettings(newSettings);
    };

    return { settings, loading, updateSettings, addPlan, removePlan };
};