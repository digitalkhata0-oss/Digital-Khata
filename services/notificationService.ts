
import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from '../firebase';

export const requestForToken = async (userId: string) => {
  try {
    const msg = messaging();
    if (!msg) {
        console.warn('Messaging not supported or initialized');
        return null;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const currentToken = await getToken(msg);
      if (currentToken) {
        // You could save this token to Firestore under the user's profile here
        console.log('FCM Token:', currentToken);
        return currentToken;
      } else {
        console.log('No registration token available. Request permission to generate one.');
      }
    } else {
      console.log('Notification permission not granted.');
    }
  } catch (err) {
    console.error('An error occurred while retrieving token: ', err);
  }
  return null;
};

export const deleteTokenFromProfile = async (userId: string) => {
    // In a full implementation, delete the token from the user profile in Firestore
    return true;
};

export const onMessageListener = (callback: (payload: any) => void) => {
  const msg = messaging();
  if (!msg) return () => {}; // return empty unsubscribe
  return onMessage(msg, (payload) => {
    callback(payload);
  });
};

export const sendLocalNotification = (title: string, body: string) => {
    if (!("Notification" in window)) return;
    
    if (Notification.permission === "granted") {
        new Notification(title, {
            body: body,
            icon: '/vite.svg',
            vibrate: [200, 100, 200]
        } as any);
    }
};
