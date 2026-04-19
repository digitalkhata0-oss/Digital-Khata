import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export interface CustomUser {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    isAnonymous: boolean;
    role?: string;
}

interface AuthContextType {
    currentUser: CustomUser | null;
    loading: boolean;
    logout: () => Promise<void>;
    setCurrentUser: (user: CustomUser | null) => void;
}

const AuthContext = createContext<AuthContextType>({ 
    currentUser: null, 
    loading: true, 
    logout: async () => {},
    setCurrentUser: () => {}
});

export const useAuth = () => {
    return useContext(AuthContext);
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<CustomUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // Set user immediately for fast login
                setCurrentUser({
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName,
                    photoURL: user.photoURL,
                    isAnonymous: user.isAnonymous,
                    role: 'user' // Default role, will update if needed
                });
                setLoading(false);

                // Fetch additional user data from Firestore in background
                try {
                    const userDoc = await getDoc(doc(db, 'users', user.uid));
                    if (userDoc.exists()) {
                        const role = userDoc.data().role || 'user';
                        const isBanned = userDoc.data().isBanned || false;

                        if (isBanned) {
                            await signOut(auth);
                            setCurrentUser(null);
                            alert("আপনার অ্যাকাউন্টটি ব্যান করা হয়েছে। সাপোর্ট টিমের সাথে যোগাযোগ করুন।");
                        } else if (role !== 'user') {
                            // Update role if it's different
                            setCurrentUser(prev => prev ? { ...prev, role } : null);
                        }
                    }
                } catch (e) {
                    console.error("Error fetching user role:", e);
                }
            } else {
                setCurrentUser(null);
                setLoading(false);
            }
        });

        return unsubscribe;
    }, []);

    const logout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('employeeToken');
            localStorage.removeItem('employeeId');
            setCurrentUser(null);
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    const value = {
        currentUser,
        loading,
        logout,
        setCurrentUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};