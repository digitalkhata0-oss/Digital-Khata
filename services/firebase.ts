
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyD7eya_odp488i3lVsiOEKJdrYuYnq89sA",
  authDomain: "digitalkhata9.firebaseapp.com",
  projectId: "digitalkhata9",
  storageBucket: "digitalkhata9.firebasestorage.app",
  messagingSenderId: "487795770236",
  appId: "1:487795770236:web:3c69a27049df604c59daf9"
};

// Initialize Firebase App
// We check if an app is already initialized to avoid "Duplicate App" errors in dev mode (HMR)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Auth
// Direct export prevents issues with component registration timing
export const auth = getAuth(app);

// Initialize Firestore
// We try to initialize with persistence settings first. If that fails (e.g. app already has default firestore), we fallback to getFirestore.
let firestoreInstance;
try {
    firestoreInstance = initializeFirestore(app, {
        localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager()
        })
    });
} catch (e) {
    // If initializeFirestore fails (likely because Firestore was already initialized on this app instance), use existing instance
    firestoreInstance = getFirestore(app);
}
export const db = firestoreInstance;

// Initialize Storage
export const storage = getStorage(app);

// Initialize Messaging (Safe for environments without window/sw support)
let messagingInstance = null;
if (typeof window !== 'undefined') {
    try {
        messagingInstance = getMessaging(app);
    } catch (error) {
        console.warn("Firebase Messaging not supported in this environment or browser.");
    }
}
export const messaging = messagingInstance;
