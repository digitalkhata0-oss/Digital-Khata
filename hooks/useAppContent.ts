import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export interface AppContent {
    aboutHeroTitle: string;
    aboutHeroDesc: string;
    missionTitle: string;
    missionDesc: string;
    contactTitle: string;
    contactEmail: string;
    contactPhone1: string;
    contactName2: string;
    contactPhone2: string;
}

const defaultContent: AppContent = {
    aboutHeroTitle: 'DIGITAL KHATA',
    aboutHeroDesc: 'ক্ষুদ্র ও মাঝারি ব্যবসায়ীদের জন্য একটি পূর্ণাঙ্গ ডিজিটাল সমাধান। আপনার ব্যবসার হিসাব হোক আরও সহজ ও আধুনিক।',
    missionTitle: 'আমাদের লক্ষ্য',
    missionDesc: 'ডিজিটাল খাতা-এর মূল উদ্দেশ্য হলো সনাতন পদ্ধতির হিসাব ব্যবস্থাকে ডিজিটালাইজ করা। বিশেষ করে জুতা উৎপাদনকারী কারখানা বা এই ধরণের প্রোডাকশন ভিত্তিক ব্যবসার সকল হিসাব (কর্মচারীর কাজ, দৈনিক খরচ, ক্যাশ মেমো) এক জায়গায় নিখুঁতভাবে সংরক্ষণ করা।',
    contactTitle: 'যোগাযোগ',
    contactEmail: 'digitalkhata0@gmail.com',
    contactPhone1: '+880 1911-904067',
    contactName2: 'রাশেদুল ইসলাম',
    contactPhone2: '+880 1xxxx-xxxxxx'
};

export const useAppContent = () => {
    const [content, setContent] = useState<AppContent>(defaultContent);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const docRef = doc(db, 'systemConfig', 'appContent');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setContent({ ...defaultContent, ...docSnap.data() } as AppContent);
                } else {
                    // Create default contents if doesn't exist
                    await setDoc(docRef, defaultContent);
                }
            } catch (error) {
                console.error("Error fetching app content:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchContent();
    }, []);

    return { content, loading };
};
