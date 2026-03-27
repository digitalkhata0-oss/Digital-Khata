import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db, auth } from '../services/firebase';

export const useAdminData = (isAdmin: boolean) => {
    const [users, setUsers] = useState<any[]>([]);
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // If not explicitly an admin view context, stop here
        if (!isAdmin) {
            setLoading(false);
            return;
        }

        let unsubUsers: (() => void) | null = null;
        let unsubReqs: (() => void) | null = null;

        const unsubscribeAuth = auth.onAuthStateChanged(async (user) => {
            // Reset state on auth change
            setLoading(true);
            setError(null);

            if (!user || user.email?.toLowerCase() !== 'digitalkhata0@gmail.com') {
                setLoading(false);
                setError("আপনার অ্যাডমিন এক্সেস নেই অথবা আপনি লগইন করেননি।");
                return;
            }

            try {
                // Try to refresh the token to ensure custom claims or email verification status is up to date
                // We wrap this in a try-catch to not block the UI if network fails, as existing token might still be valid
                await user.getIdToken(true);
            } catch (e) {
                console.warn("Token refresh failed, using existing token", e);
            }

            // Fetch Users List
            try {
                unsubUsers = onSnapshot(
                    collection(db, "users"),
                    (snapshot) => {
                        setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
                        setError(null);
                        setLoading(false);
                    },
                    (err) => {
                        if (err.code === 'permission-denied') {
                            // Suppress console error for expected permission denial when switching users/auth states
                            setError("ডাটাবেস পারমিশন এরর। ফায়ারবেস রুলস পাবলিশ করা হয়েছে কিনা এবং ইমেইল ঠিক আছে কিনা চেক করুন।");
                        } else {
                            console.error("Admin User Fetch Error:", err);
                            setError("ডাটা লোড করতে সমস্যা হয়েছে: " + err.message);
                        }
                        setLoading(false);
                    }
                );

                // Fetch Subscription Requests (Only pending)
                unsubReqs = onSnapshot(
                    query(collection(db, "subscriptionRequests"), where("status", "==", "pending")),
                    (snapshot) => {
                        setRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
                    },
                    (err) => {
                        if (err.code !== 'permission-denied') {
                            console.error("Admin Req Fetch Error:", err);
                        }
                    }
                );
            } catch (e: any) {
                setError("ইনিশিয়ালাইজেশন এরর: " + e.message);
                setLoading(false);
            }
        });

        return () => {
            unsubscribeAuth();
            if (unsubUsers) unsubUsers();
            if (unsubReqs) unsubReqs();
        };
    }, [isAdmin]);

    return { users, requests, loading, error };
};