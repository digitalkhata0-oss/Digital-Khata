
import React, { useEffect, useState, useMemo } from 'react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { Employee, WorkRecord, UserData } from '../../types';
import { PortalHeader } from './portal/PortalHeader';
import { PortalHome } from './portal/PortalHome';
import { PortalHistory } from './portal/PortalHistory';
import { PortalProfile } from './portal/PortalProfile';
import { IdCardExport } from './id-card/IdCardExport';
import { EmployeeBiometricService } from '../../services/employeeBiometricService';

interface EmployeePortalProps {
    employeeId: string;
    onLogout: () => void;
}

const EmployeePortal: React.FC<EmployeePortalProps> = ({ employeeId, onLogout }) => {
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [workRecords, setWorkRecords] = useState<WorkRecord[]>([]);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'home' | 'history' | 'profile'>('home');
    const [isBioSupported, setIsBioSupported] = useState(false);

    useEffect(() => {
        EmployeeBiometricService.isSupported().then(setIsBioSupported);
        const fetchData = async () => {
            try {
                const empRef = doc(db, 'employees', employeeId);
                const empSnap = await getDoc(empRef);

                if (empSnap.exists()) {
                    const empData = { id: empSnap.id, ...empSnap.data() } as Employee;
                    setEmployee(empData);

                    if (empData.uid) {
                        const userRef = doc(db, 'users', empData.uid);
                        const userSnap = await getDoc(userRef);
                        if (userSnap.exists()) {
                            setUserData(userSnap.data() as UserData);
                        }
                    }

                    const q = query(collection(db, 'workRecords'), where('employeeId', '==', employeeId));
                    const querySnapshot = await getDocs(q);
                    const records = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WorkRecord));
                    // Sort Newest First
                    records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                    setWorkRecords(records);
                }
            } catch (err) {
                console.error("Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [employeeId]);

    // Stats Calculation
    const stats = useMemo(() => {
        const totalWork = workRecords.reduce((sum, r) => sum + (r.quantity || 0), 0);
        const totalFitting = workRecords.reduce((sum, r) => sum + (r.fittingQuantity || 0), 0);
        const totalExpense = workRecords.reduce((sum, r) => sum + (r.expense || 0), 0);
        
        const totalBill = workRecords.reduce((sum, r) => sum + ((r.quantity || 0) * (r.ratePerPair || 0)) + ((r.fittingQuantity || 0) * (r.fittingRate || 0)), 0);
        
        // Net Payable (Total Due)
        const totalDue = totalBill - totalExpense;
        
        return { totalWork, totalFitting, totalExpense, totalBill, totalDue };
    }, [workRecords]);

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 text-blue-600">লোড হচ্ছে...</div>;
    if (!employee) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 text-red-500">তথ্য পাওয়া যায়নি</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
            <PortalHeader employee={employee} onLogout={onLogout} />

            <div className="max-w-md mx-auto p-4 space-y-6">
                {/* Navigation Tabs */}
                <div className="flex bg-white dark:bg-gray-800 p-1 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    {(['home', 'history', 'profile'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                                activeTab === tab 
                                ? 'bg-blue-600 text-white shadow-md' 
                                : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                        >
                            {tab === 'home' ? 'ড্যাশবোর্ড' : tab === 'history' ? 'ইতিহাস' : 'প্রোফাইল'}
                        </button>
                    ))}
                </div>

                <div className="animate-fadeIn">
                    {activeTab === 'home' && (
                        <PortalHome stats={stats} workRecords={workRecords} />
                    )}

                    {activeTab === 'history' && (
                        <PortalHistory 
                            workRecords={workRecords} 
                            employee={employee} 
                            userData={userData} 
                        />
                    )}

                    {activeTab === 'profile' && (
                        <PortalProfile 
                            employee={employee} 
                            setEmployee={setEmployee}
                            userData={userData} 
                            isBioSupported={isBioSupported}
                        />
                    )}
                </div>
            </div>

            {/* Hidden export element for ID Card */}
            <div style={{ position: 'fixed', left: '-9999px', top: 0, visibility: 'hidden' }}>
                <IdCardExport 
                    elementId="portal-export-id-card" 
                    employee={employee} 
                    userData={userData} 
                />
            </div>
        </div>
    );
};

export default EmployeePortal;
