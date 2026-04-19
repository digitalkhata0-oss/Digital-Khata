
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { db } from '../firebase';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where, serverTimestamp, writeBatch } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { sendLocalNotification } from '../services/notificationService';
import { UserData, Employee, Category, WorkRecord, DailyRecord, MemoTemplate, SubscriptionRequest, SavedMemo, DailyCategory } from '../types';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

interface DataContextType {
    userData: UserData | null;
    dataLoaded: boolean;
    employees: Employee[];
    categories: Category[];
    dailyCategories: DailyCategory[];
    workRecords: WorkRecord[];
    dailyRecords: DailyRecord[];
    memoTemplates: MemoTemplate[];
    savedMemos: SavedMemo[];
    loading: boolean;
    addEmployee: (data: Omit<Employee, 'id' | 'uid' | 'imageUrl'>) => Promise<void>;
    updateEmployee: (id: string, data: Partial<Employee>) => Promise<void>;
    deleteEmployee: (id: string) => Promise<void>;
    addCategory: (data: { name: string; rate: number; fittingRate: number; designation?: string }) => Promise<void>;
    updateCategory: (id: string, data: { name: string; rate: number; fittingRate: number; designation?: string }) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;
    addDailyCategory: (data: { name: string; type: 'income' | 'expense' }) => Promise<void>;
    deleteDailyCategory: (id: string) => Promise<void>;
    addWorkRecord: (data: Omit<WorkRecord, 'id' | 'uid' | 'createdAt'>) => Promise<void>;
    updateWorkRecord: (id: string, data: Partial<WorkRecord>) => Promise<void>;
    deleteWorkRecord: (id: string) => Promise<void>;
    addDailyRecordsBatch: (records: Omit<DailyRecord, 'id' | 'uid' | 'createdAt'>[]) => Promise<void>;
    deleteDailyRecord: (id: string) => Promise<void>;
    updateUserSettings: (data: Partial<UserData>) => Promise<void>;
    submitSubscriptionRequest: (data: Omit<SubscriptionRequest, 'uid' | 'status' | 'createdAt' | 'factoryName' | 'mobile'>) => Promise<void>;
    handleSubscription: (plan: 'monthly' | 'yearly') => Promise<void>;
    activateVoucher: (code: string) => Promise<{ success: boolean; message: string }>;
    addMemoTemplate: (data: Omit<MemoTemplate, 'id' | 'uid'>) => Promise<void>;
    deleteMemoTemplate: (id: string) => Promise<void>;
    startTrial: () => Promise<void>;
    incrementMemoNo: () => Promise<void>;
    saveCashMemo: (data: Omit<SavedMemo, 'id' | 'uid' | 'createdAt'>) => Promise<void>;
    deleteSavedMemo: (id: string) => Promise<void>;
    refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error('useData must be used within a DataProvider');
    return context;
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { currentUser } = useAuth();
    const { notify } = useNotification();
    const [userData, setUserData] = useState<UserData | null>(null);
    const [dataLoaded, setDataLoaded] = useState(false);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [dailyCategories, setDailyCategories] = useState<DailyCategory[]>([]);
    const [workRecords, setWorkRecords] = useState<WorkRecord[]>([]);
    const [dailyRecords, setDailyRecords] = useState<DailyRecord[]>([]);
    const [memoTemplates, setMemoTemplates] = useState<MemoTemplate[]>([]);
    const [savedMemos, setSavedMemos] = useState<SavedMemo[]>([]);
    const [loading, setLoading] = useState(true);

    const refreshData = useCallback(async () => {
        if (!currentUser) return;
        try {
            const uid = currentUser.uid;
            
            // Fetch User Data
            let userDoc;
            try {
                userDoc = await getDoc(doc(db, 'users', uid));
                if (userDoc.exists()) {
                    setUserData(userDoc.data() as UserData);
                }
            } catch (error) {
                try {
                    handleFirestoreError(error, OperationType.GET, 'users');
                } catch (e) {
                    console.warn('User fetch error handled');
                }
            }

            // Fetch Collections
            const fetchCollection = async (colName: string) => {
                try {
                    const q = query(collection(db, colName), where("uid", "==", uid));
                    const snapshot = await getDocs(q);
                    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                } catch (error) {
                    try {
                        handleFirestoreError(error, OperationType.GET, colName);
                    } catch (e) {
                        console.warn(`Collection ${colName} fetch error handled`);
                    }
                    return [];
                }
            };

            const [emps, cats, dCats, wRecs, dRecs, mTemps, sMemos] = await Promise.all([
                fetchCollection('employees'),
                fetchCollection('categories'),
                fetchCollection('dailyCategories'),
                fetchCollection('workRecords'),
                fetchCollection('dailyRecords'),
                fetchCollection('memoTemplates'),
                fetchCollection('savedMemos')
            ]);

            // Check for valid referral rewards (2 valid = 1 month free)
            try {
                const rewardsQ = query(collection(db, 'referralRewards'), where("referrerUid", "==", uid), where("status", "==", "valid"));
                const rewardsSnapshot = await getDocs(rewardsQ);
                
                if (rewardsSnapshot.size >= 2) {
                    const batch = writeBatch(db);
                    
                    // Take the first 2 valid rewards
                    const rewardsToClaim = rewardsSnapshot.docs.slice(0, 2);
                    
                    rewardsToClaim.forEach(rewardDoc => {
                        batch.update(doc(db, 'referralRewards', rewardDoc.id), { status: 'claimed' });
                    });
                    
                    const daysToAdd = 30; // 30 days for 2 referrals
                    
                    let currentEndsAt = new Date();
                    if (userDoc?.exists() && userDoc.data().subscriptionEndsAt) {
                        const existingDate = new Date(userDoc.data().subscriptionEndsAt);
                        if (existingDate > currentEndsAt) {
                            currentEndsAt = existingDate;
                        }
                    }
                    currentEndsAt.setDate(currentEndsAt.getDate() + daysToAdd);
                    
                    batch.update(doc(db, 'users', uid), {
                        subscriptionEndsAt: currentEndsAt.toISOString(),
                        subscriptionStatus: 'active'
                    });
                    
                    await batch.commit();
                    
                    // Update local state immediately
                    if (userDoc?.exists()) {
                        setUserData({
                            ...userDoc.data(),
                            subscriptionEndsAt: currentEndsAt.toISOString(),
                            subscriptionStatus: 'active'
                        } as UserData);
                    }
                    
                    notify(`অভিনন্দন! আপনার ২ জন রেফারেল সাবস্ক্রাইব করায় আপনি ১ মাস ফ্রি সাবস্ক্রিপশন পেয়েছেন!`, 'success');
                }
            } catch (rewardErr) {
                console.error("Error processing rewards:", rewardErr);
            }

            setEmployees(emps as Employee[]);
            setCategories(cats as Category[]);
            setDailyCategories(dCats as DailyCategory[]);
            setWorkRecords(wRecs as WorkRecord[]);
            setDailyRecords(dRecs as DailyRecord[]);
            setMemoTemplates(mTemps as MemoTemplate[]);
            setSavedMemos(sMemos as SavedMemo[]);
            
            setDataLoaded(true);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    }, [currentUser]);

    useEffect(() => {
        if (!currentUser) {
            setLoading(false);
            setDataLoaded(false);
            setUserData(null);
            setEmployees([]);
            setCategories([]);
            setDailyCategories([]);
            setWorkRecords([]);
            setDailyRecords([]);
            setMemoTemplates([]);
            setSavedMemos([]);
            return;
        }

        setLoading(true);
        refreshData();
        
        // Polling every 30 seconds to simulate real-time updates
        const interval = setInterval(refreshData, 30000);
        return () => clearInterval(interval);
    }, [currentUser, refreshData]);
    
    const updateUserSettings = useCallback(async (data: any) => {
        if (currentUser) {
            await updateDoc(doc(db, 'users', currentUser.uid), data);
            await refreshData();
        }
    }, [currentUser, refreshData]);

    const addEmployee = useCallback(async (data: any) => {
      const imageUrl = `https://placehold.co/200x200/EBF4FF/7F9CF5?text=${data.name.charAt(0).toUpperCase()}`;
      if (currentUser) {
          const newDocRef = doc(collection(db, 'employees'));
          await setDoc(newDocRef, { ...data, id: newDocRef.id, uid: currentUser.uid, imageUrl, createdAt: serverTimestamp() });
          await refreshData();
      }
    }, [currentUser, refreshData]);

    const updateEmployee = useCallback(async (id: string, data: any) => {
        await updateDoc(doc(db, 'employees', id), data);
        await refreshData();
    }, [refreshData]);

    const deleteEmployee = useCallback(async (id: string) => {
        await deleteDoc(doc(db, 'employees', id));
        await refreshData();
    }, [refreshData]);

    const addCategory = useCallback(async (data: any) => {
      if (currentUser) {
          const newDocRef = doc(collection(db, 'categories'));
          await setDoc(newDocRef, { ...data, id: newDocRef.id, uid: currentUser.uid, createdAt: serverTimestamp() });
          await refreshData();
      }
    }, [currentUser, refreshData]);

    const updateCategory = useCallback(async (id: string, data: any) => {
        await updateDoc(doc(db, 'categories', id), data);
        await refreshData();
    }, [refreshData]);

    const deleteCategory = useCallback(async (id: string) => {
        await deleteDoc(doc(db, 'categories', id));
        await refreshData();
    }, [refreshData]);

    const addDailyCategory = useCallback(async (data: { name: string; type: 'income' | 'expense' }) => {
        if (currentUser) {
            const newDocRef = doc(collection(db, 'dailyCategories'));
            await setDoc(newDocRef, { ...data, id: newDocRef.id, uid: currentUser.uid, createdAt: serverTimestamp() });
            await refreshData();
        }
    }, [currentUser, refreshData]);

    const deleteDailyCategory = useCallback(async (id: string) => {
        await deleteDoc(doc(db, 'dailyCategories', id));
        await refreshData();
    }, [refreshData]);

    const addWorkRecord = useCallback(async (data: any) => {
      if (currentUser) {
          const newDocRef = doc(collection(db, 'workRecords'));
          await setDoc(newDocRef, { ...data, id: newDocRef.id, uid: currentUser.uid, createdAt: serverTimestamp() });
          await refreshData();
          
          // Trigger Notification
          const msg = `New Work: ${data.employeeName} (${data.workCategoryName})`;
          notify(msg, 'success');
          sendLocalNotification('New Task Recorded', msg);
      }
    }, [currentUser, notify, refreshData]);

    const updateWorkRecord = useCallback(async (id: string, data: any) => {
        await updateDoc(doc(db, 'workRecords', id), data);
        await refreshData();
    }, [refreshData]);

    const deleteWorkRecord = useCallback(async (id: string) => {
        await deleteDoc(doc(db, 'workRecords', id));
        await refreshData();
    }, [refreshData]);

    const addDailyRecordsBatch = useCallback(async (records: any[]) => {
      if (!currentUser) return;
      const batch = writeBatch(db);
      records.forEach(record => {
          const newDocRef = doc(collection(db, 'dailyRecords'));
          batch.set(newDocRef, { ...record, id: newDocRef.id, uid: currentUser.uid, createdAt: serverTimestamp() });
      });
      await batch.commit();
      await refreshData();
    }, [currentUser, refreshData]);

    const deleteDailyRecord = useCallback(async (id: string) => {
        await deleteDoc(doc(db, 'dailyRecords', id));
        await refreshData();
    }, [refreshData]);

    const submitSubscriptionRequest = useCallback(async (data: any) => {
        if (!currentUser || !userData) return;
        const newDocRef = doc(collection(db, 'subscriptionRequests'));
        await setDoc(newDocRef, { 
            ...data, 
            id: newDocRef.id, 
            uid: currentUser.uid, 
            factoryName: userData.factoryName, 
            mobile: userData.proprietorMobile || '', 
            status: 'pending', 
            createdAt: serverTimestamp(),
            customPlanDetails: data.customPlanDetails || null
        });
        await refreshData();
    }, [currentUser, userData, refreshData]);

    const handleSubscription = useCallback(async (plan: 'monthly' | 'yearly') => {
        if (!currentUser) return;
        // Mock for now
    }, [currentUser]);

    const startTrial = useCallback(async () => {
        if (!currentUser) return;
        // Mock for now
    }, [currentUser]);

    const activateVoucher = async (code: string) => {
        return { success: false, message: 'সিস্টেম পরিবর্তন করা হয়েছে।' };
    };

    const addMemoTemplate = useCallback(async (data: any) => {
        if (currentUser) {
            const newDocRef = doc(collection(db, 'memoTemplates'));
            await setDoc(newDocRef, { ...data, id: newDocRef.id, uid: currentUser.uid, createdAt: serverTimestamp() });
            await refreshData();
        }
    }, [currentUser, refreshData]);

    const deleteMemoTemplate = useCallback(async (id: string) => {
        await deleteDoc(doc(db, 'memoTemplates', id));
        await refreshData();
    }, [refreshData]);

    const incrementMemoNo = useCallback(async () => {
        if (currentUser) {
            // Handled on server
        }
    }, [currentUser]);

    const saveCashMemo = useCallback(async (data: Omit<SavedMemo, 'id' | 'uid' | 'createdAt'>) => {
        if (!currentUser || !userData) return;
        
        const newDocRef = doc(collection(db, 'savedMemos'));
        await setDoc(newDocRef, { ...data, id: newDocRef.id, uid: currentUser.uid, createdAt: serverTimestamp() });
        await refreshData();

        // Payment Reminder Notification
        if (data.due > 0) {
            const msg = `Payment Reminder: ${data.customerName} has due ৳${data.due}`;
            notify(msg, 'warning');
            sendLocalNotification('Payment Reminder', msg);
        } else {
            notify(`Cash Memo #${data.memoNo} saved successfully`, 'success');
        }

    }, [currentUser, userData, notify, refreshData]);

    const deleteSavedMemo = useCallback(async (id: string) => {
        await deleteDoc(doc(db, 'savedMemos', id));
        await refreshData();
    }, [refreshData]);

    const value = {
        userData, dataLoaded, employees, categories, dailyCategories, workRecords, dailyRecords, memoTemplates, savedMemos, loading,
        addEmployee, updateEmployee, deleteEmployee, addCategory, updateCategory, deleteCategory, addDailyCategory, deleteDailyCategory,
        addWorkRecord, updateWorkRecord, deleteWorkRecord, addDailyRecordsBatch, deleteDailyRecord,
        updateUserSettings, submitSubscriptionRequest, handleSubscription, activateVoucher, addMemoTemplate, deleteMemoTemplate,
        startTrial, incrementMemoNo, saveCashMemo, deleteSavedMemo, refreshData
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
