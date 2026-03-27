import React, { useState, useEffect, Suspense, lazy, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import MainLayout from './MainLayout';
import AuthPage from './AuthPage';
// ToastContainer removed to disable auto-popup
import EmployeePortal from './employee/EmployeePortal'; 
import { db } from '../services/firebase';
import { onMessageListener } from '../services/notificationService';
import AdminControlApp from './admin/AdminControlApp';
import { doc, onSnapshot } from 'firebase/firestore';
import { useSubscription } from '../hooks/useSubscription';

// Lazy loaded pages
const ServiceHub = lazy(() => import('./ServiceHub'));
const EmployeeLayout = lazy(() => import('./employee/EmployeeLayout'));
const CashMemoPage = lazy(() => import('./CashMemoPage'));
const MemoHistoryPage = lazy(() => import('./MemoHistoryPage'));
const DailyAccountsPage = lazy(() => import('./DailyAccountsPage'));
const SettingsPage = lazy(() => import('./SettingsPage'));
const SubscriptionPage = lazy(() => import('./SubscriptionPage'));
const CategoriesPage = lazy(() => import('./employee/CategoriesPage'));
const ProfilePage = lazy(() => import('./ProfilePage'));
const AboutUsPage = lazy(() => import('./AboutUsPage'));

const SUPER_ADMIN_EMAIL = "digitalkhata0@gmail.com"; 

const GlobalLoading = ({ message = "সিস্টেম চালু হচ্ছে..." }) => (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-white uppercase tracking-tighter">Digital Khata</h3>
        <p className="text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest animate-pulse">{message}</p>
    </div>
);

export const AppContent: React.FC = () => {
    const { currentUser, loading: authLoading, logout } = useAuth();
    const { notify } = useNotification();
    const [currentPage, setCurrentPage] = useState('employee-management');
    const [pageParam, setPageParam] = useState<string | null>(null);
    const [employeePortalId, setEmployeePortalId] = useState<string | null>(localStorage.getItem('employeePortalId'));

    // Clear employee portal ID if logged in as admin
    useEffect(() => {
        if (currentUser && !currentUser.isAnonymous && employeePortalId) {
            localStorage.removeItem('employeePortalId');
            setEmployeePortalId(null);
        }
    }, [currentUser, employeePortalId]);

    // useSubscription uses useData internally. Since AppContent is wrapped by DataProvider in App.tsx, this is safe.
    const subscription = useSubscription();
    const prevSubscriptionStatusRef = useRef(subscription.status);

    const navigate = (page: string, param: string | null = null) => {
        setCurrentPage(page);
        setPageParam(param);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        onMessageListener().then((payload: any) => {
            const title = payload?.notification?.title || 'নতুন আপডেট';
            const body = payload?.notification?.body || '';
            notify(`${title}\n${body}`, 'info');
        }).catch(err => console.debug('FCM listener failed:', err));
    }, [notify]);

    useEffect(() => {
        if (!currentUser) return;
        const unsubGlobal = onSnapshot(doc(db, "systemConfig", "global"), (snap) => {
            if (snap.exists()) {
                const data = snap.data();
                const lastBroadcast = data.lastBroadcast;
                
                if (lastBroadcast && lastBroadcast.id) {
                    // Load seen IDs from local storage (Array)
                    const seenIds = JSON.parse(localStorage.getItem('seen_broadcast_ids') || '[]');
                    
                    // Check if this specific broadcast ID has been seen before
                    if (!seenIds.includes(lastBroadcast.id)) {
                        const title = lastBroadcast.title || 'এডমিন নোটিফিকেশন';
                        const body = lastBroadcast.body || '';
                        
                        notify(`${title}\n${body}`, 'info');
                        
                        // Add new ID to seen list and save
                        const newSeenIds = [...seenIds, lastBroadcast.id];
                        // Optional: Limit array size to prevent storage bloat (keep last 50 messages)
                        if (newSeenIds.length > 50) newSeenIds.shift();
                        
                        localStorage.setItem('seen_broadcast_ids', JSON.stringify(newSeenIds));
                    }
                }
            }
        }, (err) => console.warn("Global config sync error:", err));
        return () => unsubGlobal();
    }, [currentUser, notify]);

    useEffect(() => {
        const prevStatus = prevSubscriptionStatusRef.current;
        const currentStatus = subscription.status;

        if (prevStatus !== 'loading' && currentStatus !== 'loading' && prevStatus !== currentStatus) {
            let message = '';
            let type: 'success' | 'info' | 'error' = 'info';

            if (prevStatus === 'pending' && currentStatus === 'active') {
                message = 'আপনার সাবস্ক্রিপশন সফলভাবে সক্রিয় করা হয়েছে!';
                type = 'success';
            } else if (currentStatus === 'expired' && (prevStatus === 'trial' || prevStatus === 'active')) {
                message = 'আপনার সাবস্ক্রিপশনের মেয়াদ শেষ হয়েছে।';
                type = 'error';
            } else if ((prevStatus === 'expired' || prevStatus === 'pending') && currentStatus === 'active') {
                message = 'আপনার সাবস্ক্রিপশন রিনিউ করা হয়েছে!';
                type = 'success';
            } else if (currentStatus === 'trial' && prevStatus !== 'trial') {
                 message = 'আপনার ৭ দিনের ফ্রি ট্রায়াল শুরু হয়েছে!';
                 type = 'info';
            }
            
            if (message) notify(message, type);
        }
        prevSubscriptionStatusRef.current = currentStatus;
    }, [subscription.status, notify]);

    const handleEmployeeLogout = async () => {
        localStorage.removeItem('employeePortalId');
        setEmployeePortalId(null);
        await logout();
    };

    const handleEmployeeLogin = (id: string) => {
        localStorage.setItem('employeePortalId', id);
        setEmployeePortalId(id);
    };

    if (authLoading) return <GlobalLoading message="প্রবেশাধিকার যাচাই করা হচ্ছে..." />;
    
    if (currentUser?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
        return <AdminControlApp />;
    }
    
    if (currentUser?.isAnonymous && employeePortalId) {
        return (
            <Suspense fallback={<GlobalLoading message="পোর্টাল লোড হচ্ছে..." />}>
                <EmployeePortal employeeId={employeePortalId} onLogout={handleEmployeeLogout} />
            </Suspense>
        );
    }
    
    if (currentUser && !currentUser.isAnonymous) {
        return (
            <MainLayout navigate={navigate} currentPage={currentPage}>
                <Suspense fallback={<GlobalLoading message="পেজ লোড হচ্ছে..." />}>
                    <div className="animate-fadeIn">
                        {currentPage === 'service-hub' && <ServiceHub navigate={navigate} />}
                        {currentPage === 'employee-management' && <EmployeeLayout navigate={navigate} initialPage="employees" />}
                        {currentPage === 'employee-profile' && <EmployeeLayout navigate={navigate} initialPage="user-profile" employeeId={pageParam} />}
                        {currentPage === 'categories' && <CategoriesPage />}
                        {currentPage === 'cash-memo' && <CashMemoPage navigate={navigate} />}
                        {currentPage === 'memo-history' && <MemoHistoryPage />}
                        {currentPage === 'daily-accounts' && <DailyAccountsPage />}
                        {currentPage === 'settings' && <SettingsPage />}
                        {currentPage === 'subscription' && <SubscriptionPage />}
                        {currentPage === 'profile' && <ProfilePage navigate={navigate} />}
                        {currentPage === 'about-us' && <AboutUsPage />}
                    </div>
                </Suspense>
            </MainLayout>
        );
    }

    return (
        <AuthPage onEmployeeLogin={handleEmployeeLogin} />
    );
};