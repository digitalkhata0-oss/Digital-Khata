import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export const useAdminData = (isAdmin: boolean) => {
    const [users, setUsers] = useState<any[]>([]);
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { currentUser } = useAuth();

    useEffect(() => {
        if (!isAdmin || !currentUser) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        const unsubscribeUsers = onSnapshot(collection(db, 'users'), 
            (snapshot) => {
                const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setUsers(usersData);
                setLoading(false);
            },
            (err) => {
                console.error("Admin Fetch Users Error:", err);
                setError("ডাটা লোড করতে সমস্যা হয়েছে: " + err.message);
                setLoading(false);
                handleFirestoreError(err, OperationType.LIST, 'users');
            }
        );

        const unsubscribeRequests = onSnapshot(collection(db, 'subscriptionRequests'),
            (snapshot) => {
                const reqsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setRequests(reqsData);
            },
            (err) => {
                console.error("Admin Fetch Requests Error:", err);
                handleFirestoreError(err, OperationType.LIST, 'subscriptionRequests');
            }
        );

        return () => {
            unsubscribeUsers();
            unsubscribeRequests();
        };

    }, [isAdmin, currentUser]);

    return { users, requests, loading, error };
};