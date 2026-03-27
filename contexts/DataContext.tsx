
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { collection, onSnapshot, query, where, doc, addDoc, updateDoc, setDoc, deleteDoc, writeBatch, Timestamp, increment, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { sendLocalNotification } from '../services/notificationService';
import { UserData, Employee, Category, WorkRecord, DailyRecord, MemoTemplate, SubscriptionRequest, SavedMemo, DailyCategory } from '../types';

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

        const unsubUser = onSnapshot(doc(db, "users", currentUser.uid), (snap) => {
            if (snap.exists()) {
                setUserData({ ...snap.data() } as UserData);
            }
            setDataLoaded(true);
            setLoading(false);
        }, (err) => {
            console.error("User data sync error", err);
            setDataLoaded(true);
            setLoading(false);
        });

        const unsubscribers: (() => void)[] = [unsubUser];
        const colls = ['employees', 'categories', 'dailyCategories', 'workRecords', 'dailyAccounts', 'memoTemplates', 'savedMemos'];
        const setters = [setEmployees, setCategories, setDailyCategories, setWorkRecords, setDailyRecords, setMemoTemplates, setSavedMemos];

        colls.forEach((name, idx) => {
            const q = query(collection(db, name), where("uid", "==", currentUser.uid));
            
            unsubscribers.push(onSnapshot(q, (snap) => {
                let data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
                
                // Client-side sorting for savedMemos (Memo No descending)
                if (name === 'savedMemos') {
                    data.sort((a, b) => (b.memoNo || 0) - (a.memoNo || 0));
                }
                
                setters[idx](data);
            }, (err) => {
                console.error(`Error in snapshot listener for ${name}:`, err);
            }));
        });
        
        return () => unsubscribers.forEach(unsub => unsub());
    }, [currentUser]);
    
    const updateUserSettings = useCallback(async (data: any) => {
        if (currentUser) {
            await setDoc(doc(db, "users", currentUser.uid), data, { merge: true });
        }
    }, [currentUser]);

    const addEmployee = useCallback(async (data: any) => {
      const imageUrl = `https://placehold.co/200x200/EBF4FF/7F9CF5?text=${data.name.charAt(0).toUpperCase()}`;
      if (currentUser) await addDoc(collection(db, 'employees'), { ...data, imageUrl, uid: currentUser.uid });
    }, [currentUser]);

    const updateEmployee = useCallback(async (id: string, data: any) => await updateDoc(doc(db, "employees", id), data), []);

    const deleteEmployee = useCallback(async (id: string) => {
      const batch = writeBatch(db);
      batch.delete(doc(db, "employees", id));
      workRecords.filter(r => r.employeeId === id).forEach(w => batch.delete(doc(db, "workRecords", w.id)));
      await batch.commit();
    }, [workRecords]);

    const addCategory = useCallback(async (data: any) => {
      if (currentUser) await addDoc(collection(db, 'categories'), { ...data, uid: currentUser.uid });
    }, [currentUser]);

    const updateCategory = useCallback(async (id: string, data: any) => await updateDoc(doc(db, "categories", id), data), []);

    const deleteCategory = useCallback(async (id: string) => {
      const batch = writeBatch(db);
      batch.delete(doc(db, "categories", id));
      workRecords.filter(w => w.workCategoryId === id).forEach(w => batch.delete(doc(db, "workRecords", w.id)));
      await batch.commit();
    }, [workRecords]);

    const addDailyCategory = useCallback(async (data: { name: string; type: 'income' | 'expense' }) => {
        if (currentUser) await addDoc(collection(db, 'dailyCategories'), { ...data, uid: currentUser.uid });
    }, [currentUser]);

    const deleteDailyCategory = useCallback(async (id: string) => await deleteDoc(doc(db, "dailyCategories", id)), []);

    const addWorkRecord = useCallback(async (data: any) => {
      if (currentUser) {
          await addDoc(collection(db, 'workRecords'), { ...data, uid: currentUser.uid, createdAt: Timestamp.now() });
          
          // Trigger Notification
          const msg = `New Work: ${data.employeeName} (${data.workCategoryName})`;
          notify(msg, 'success');
          sendLocalNotification('New Task Recorded', msg);
      }
    }, [currentUser, notify]);

    const updateWorkRecord = useCallback(async (id: string, data: any) => await updateDoc(doc(db, "workRecords", id), data), []);

    const deleteWorkRecord = useCallback(async (id: string) => await deleteDoc(doc(db, "workRecords", id)), []);

    const addDailyRecordsBatch = useCallback(async (records: any[]) => {
      if (!currentUser) return;
      const batch = writeBatch(db);
      records.forEach(r => batch.set(doc(collection(db, "dailyAccounts")), { ...r, uid: currentUser.uid, createdAt: Timestamp.now() }));
      await batch.commit();
    }, [currentUser]);

    const deleteDailyRecord = useCallback(async (id: string) => await deleteDoc(doc(db, "dailyAccounts", id)), []);

    const submitSubscriptionRequest = useCallback(async (data: any) => {
        if (!currentUser || !userData) return;
        const batch = writeBatch(db);
        batch.set(doc(collection(db, "subscriptionRequests")), { ...data, uid: currentUser.uid, factoryName: userData.factoryName, mobile: userData.proprietorMobile || '', status: 'pending', createdAt: Timestamp.now() });
        batch.update(doc(db, "users", currentUser.uid), { subscriptionStatus: 'pending' });
        await batch.commit();
    }, [currentUser, userData]);

    const handleSubscription = useCallback(async (plan: 'monthly' | 'yearly') => {
        if (!currentUser) return;
        const end = new Date();
        if (plan === 'monthly') end.setMonth(end.getMonth() + 1);
        else end.setFullYear(end.getFullYear() + 1);
        await updateDoc(doc(db, "users", currentUser.uid), { subscriptionStatus: 'active', subscriptionEndsAt: Timestamp.fromDate(end) });
    }, [currentUser]);

    const startTrial = useCallback(async () => {
        if (!currentUser) return;
        const trialEndDate = new Date();
        trialEndDate.setDate(trialEndDate.getDate() + 7);
        await updateDoc(doc(db, "users", currentUser.uid), {
            subscriptionStatus: 'trial',
            trialEndsAt: Timestamp.fromDate(trialEndDate)
        });
    }, [currentUser]);

    const activateVoucher = async (code: string) => {
        return { success: false, message: 'সিস্টেম পরিবর্তন করা হয়েছে।' };
    };

    const addMemoTemplate = useCallback(async (data: any) => {
        if (currentUser) await addDoc(collection(db, 'memoTemplates'), { ...data, uid: currentUser.uid });
    }, [currentUser]);

    const deleteMemoTemplate = useCallback(async (id: string) => await deleteDoc(doc(db, "memoTemplates", id)), []);

    const incrementMemoNo = useCallback(async () => {
        if (currentUser) {
            await updateDoc(doc(db, "users", currentUser.uid), {
                nextMemoNo: increment(1)
            });
        }
    }, [currentUser]);

    const saveCashMemo = useCallback(async (data: Omit<SavedMemo, 'id' | 'uid' | 'createdAt'>) => {
        if (!currentUser || !userData) return;
        const batch = writeBatch(db);
        const memoRef = doc(collection(db, "savedMemos"));
        batch.set(memoRef, {
            ...data,
            uid: currentUser.uid,
            createdAt: Timestamp.now()
        });
        const userRef = doc(db, "users", currentUser.uid);
        batch.update(userRef, {
            nextMemoNo: increment(1)
        });
        await batch.commit();

        // Payment Reminder Notification
        if (data.due > 0) {
            const msg = `Payment Reminder: ${data.customerName} has due ৳${data.due}`;
            notify(msg, 'warning');
            sendLocalNotification('Payment Reminder', msg);
        } else {
            notify(`Cash Memo #${data.memoNo} saved successfully`, 'success');
        }

    }, [currentUser, userData, notify]);

    const deleteSavedMemo = useCallback(async (id: string) => await deleteDoc(doc(db, "savedMemos", id)), []);

    const value = {
        userData, dataLoaded, employees, categories, dailyCategories, workRecords, dailyRecords, memoTemplates, savedMemos, loading,
        addEmployee, updateEmployee, deleteEmployee, addCategory, updateCategory, deleteCategory, addDailyCategory, deleteDailyCategory,
        addWorkRecord, updateWorkRecord, deleteWorkRecord, addDailyRecordsBatch, deleteDailyRecord,
        updateUserSettings, submitSubscriptionRequest, handleSubscription, activateVoucher, addMemoTemplate, deleteMemoTemplate,
        startTrial, incrementMemoNo, saveCashMemo, deleteSavedMemo
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
