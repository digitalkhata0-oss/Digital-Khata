
import { getToken, deleteToken } from "firebase/messaging";
import { messaging, db } from "./firebase";
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";

// IMPORTANT: Replace this with your actual VAPID key from Firebase Console -> Project Settings -> Cloud Messaging
const VAPID_KEY = 'YOUR_VAPID_KEY_HERE'; 

export const requestForToken = async (userId: string) => {
  // Graceful exit if messaging is not initialized (e.g. unsupported browser)
  if (!messaging) {
    console.warn("Firebase Messaging not supported in this environment.");
    return null;
  }
  
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
        const currentToken = await getToken(messaging, { vapidKey: VAPID_KEY });
        if (currentToken) {
            console.log('FCM Token:', currentToken);
            // Save this token to the user's document in Firestore
            const userRef = doc(db, "users", userId);
            await updateDoc(userRef, {
                fcmTokens: arrayUnion(currentToken)
            });
            return currentToken;
        } else {
            console.warn('No registration token available. Request permission to generate one.');
            return null;
        }
    } else {
        console.warn('Notification permission denied.');
        return null;
    }
  } catch (err) {
    console.error('An error occurred while retrieving token: ', err);
    return null;
  }
};

export const deleteTokenFromProfile = async (userId: string) => {
    if (!messaging) return false;
    try {
        const currentToken = await getToken(messaging, { vapidKey: VAPID_KEY });
        if (currentToken) {
            const userRef = doc(db, "users", userId);
            await updateDoc(userRef, {
                fcmTokens: arrayRemove(currentToken)
            });
            // Optional: delete from FCM if needed, but removing from DB is sufficient to stop receiving
            // await deleteToken(messaging); 
            return true;
        }
        return false;
    } catch (err) {
        console.error('Error removing token', err);
        return false;
    }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    if (!messaging) return;
    // @ts-ignore
    messaging.onMessage((payload) => {
      resolve(payload);
    });
  });

export const sendLocalNotification = (title: string, body: string) => {
    if (!("Notification" in window)) return;
    
    if (Notification.permission === "granted") {
        new Notification(title, {
            body: body,
            icon: '/vite.svg', // Assuming vite.svg is available in public
            vibrate: [200, 100, 200]
        } as any);
    }
};
