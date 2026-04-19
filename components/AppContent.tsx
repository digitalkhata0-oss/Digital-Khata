import React, { useState, useEffect, Suspense, lazy, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import MainLayout from './MainLayout';
import AuthPage from './AuthPage';
import EmployeePortal from './employee/EmployeePortal'; 
import { onMessageListener } from '../services/notificationService';
import AdminControlApp from './admin/AdminControlApp';
import { useSubscription } from '../hooks/useSubscription';
import { useDynamicModules } from '../hooks/useDynamicModules';
import DynamicModulePage from './dynamic/DynamicModulePage';

// Lazy loaded pages
const Dashboard = lazy(() => import('./Dashboard'));
const EmployeeLayout = lazy(() => import('./employee/EmployeeLayout'));
const CashMemoPage = lazy(() => import('./CashMemoPage'));
const MemoHistoryPage = lazy(() => import('./MemoHistoryPage'));
const DailyAccountsPage = lazy(() => import('./DailyAccountsPage'));
const SettingsPage = lazy(() => import('./SettingsPage'));
const SubscriptionPage = lazy(() => import('./SubscriptionPage'));
const CategoriesPage = lazy(() => import('./employee/CategoriesPage'));
const ProfilePage = lazy(() => import('./ProfilePage'));
const AboutUsPage = lazy(() => import('./AboutUsPage'));
const BakiKhata = lazy(() => import('./BakiKhata'));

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
    const [currentPage, setCurrentPage] = useState('service-hub');
    const [pageParam, setPageParam] = useState<string | null>(null);
    const [employeePortalId, setEmployeePortalId] = useState<string | null>(localStorage.getItem('employeePortalId'));
    const lastNotifiedAt = useRef<number>(Date.now());

    // Clear employee portal ID if logged in as admin
    useEffect(() => {
        if (currentUser && !currentUser.isAnonymous && employeePortalId) {
            localStorage.removeItem('employeePortalId');
            // Use setTimeout to avoid synchronous setState inside useEffect
            setTimeout(() => setEmployeePortalId(null), 0);
        }
    }, [currentUser, employeePortalId]);

    // Firestore Notifications Listener
    useEffect(() => {
        if (!currentUser) return;

        // Skip listening for super admin to prevent endless loop or clutter
        if (currentUser.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) return;

        // Create a time threshold to avoid fetching old notifications. We only want new ones.
        const oneHourAgo = new Date();
        oneHourAgo.setHours(oneHourAgo.getHours() - 1);
        
        const qGlobals = query(collection(db, 'notifications'), where('targetUid', '==', null));
        const qTargeted = query(collection(db, 'notifications'), where('targetUid', '==', currentUser.uid));

        const handleSnapshot = (snapshot: any) => {
            snapshot.docChanges().forEach((change: any) => {
                if (change.type === 'added') {
                    const data = change.doc.data();
                    
                    // Only show notifications created after the app loaded or specifically new ones
                    const createdAt = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
                    if (createdAt > lastNotifiedAt.current) {
                        notify(`${data.title}\n${data.body}`, 'info');
                    }
                }
            });
        };

        const unsubscribeGlobals = onSnapshot(qGlobals, handleSnapshot, (err) => console.log('Notification Error', err));
        const unsubscribeTargeted = onSnapshot(qTargeted, handleSnapshot, (err) => console.log('Notification Error', err));

        return () => {
            unsubscribeGlobals();
            unsubscribeTargeted();
        };
    }, [currentUser, notify]);

    const { modules } = useDynamicModules();

    // useSubscription uses useData internally. Since AppContent is wrapped by DataProvider in App.tsx, this is safe.
    const subscription = useSubscription();
    const prevSubscriptionStatusRef = useRef(subscription.status);

    const navigate = React.useCallback((page: string, param: string | null = null) => {
        setCurrentPage(page);
        setPageParam(param);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    useEffect(() => {
        // Continuous listener
        const unsubscribe = onMessageListener((payload: unknown) => {
            const data = payload as { notification?: { title?: string; body?: string } };
            const title = data?.notification?.title || 'নতুন আপডেট';
            const body = data?.notification?.body || '';
            notify(`${title}\n${body}`, 'info');
        });
        
        return () => {
            if (unsubscribe && typeof unsubscribe === 'function') {
                unsubscribe();
            }
        };
    }, [notify]);

    // Request notification permission / token when user logs in
    useEffect(() => {
        if (currentUser && !currentUser.isAnonymous) {
            // We wait a brief moment for messaging instance to initialize
            setTimeout(() => {
               import('../services/notificationService').then(({ requestForToken }) => {
                   requestForToken(currentUser.uid);
               });
            }, 2000);
        }
    }, [currentUser]);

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
        
        // Allowed pages when subscription is expired or pending
        const allowedPagesWithoutSub = ['subscription', 'profile', 'settings', 'about-us'];
        
        let displayPage = currentPage;
        
        // Force redirect to subscription page if they try to access restricted areas without a valid subscription
        if (!subscription.canAccessFeatures && !allowedPagesWithoutSub.includes(currentPage)) {
            displayPage = 'subscription';
        }

        return (
            <MainLayout navigate={navigate} currentPage={displayPage}>
                <Suspense fallback={<GlobalLoading message="পেজ লোড হচ্ছে..." />}>
                    <div className="animate-fadeIn">
                        {displayPage === 'service-hub' && <Dashboard navigate={navigate} />}
                        {displayPage === 'employee-management' && <EmployeeLayout navigate={navigate} initialPage="dashboard" />}
                        {displayPage === 'employee-profile' && <EmployeeLayout navigate={navigate} initialPage="user-profile" employeeId={pageParam} />}
                        {displayPage === 'categories' && <CategoriesPage />}
                        {displayPage === 'cash-memo' && <CashMemoPage navigate={navigate} />}
                        {displayPage === 'baki-khata' && <BakiKhata navigate={navigate} />}
                        {displayPage === 'memo-history' && <MemoHistoryPage />}
                        {displayPage === 'daily-accounts' && <DailyAccountsPage />}
                        {displayPage === 'settings' && <SettingsPage navigate={navigate} />}
                        {displayPage === 'subscription' && <SubscriptionPage />}
                        {displayPage === 'profile' && <ProfilePage navigate={navigate} />}
                        {displayPage === 'about-us' && <AboutUsPage />}
                        {displayPage.startsWith('dynamic-') && modules.find(m => m.id === displayPage.replace('dynamic-', '')) && (
                            <DynamicModulePage module={modules.find(m => m.id === displayPage.replace('dynamic-', ''))!} />
                        )}
                    </div>
                </Suspense>
            </MainLayout>
        );
    }

    return (
        <AuthPage onEmployeeLogin={handleEmployeeLogin} />
    );
};