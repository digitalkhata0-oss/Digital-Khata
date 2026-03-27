importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyD7eya_odp488i3lVsiOEKJdrYuYnq89sA",
  authDomain: "digitalkhata9.firebaseapp.com",
  projectId: "digitalkhata9",
  storageBucket: "digitalkhata9.firebasestorage.app",
  messagingSenderId: "487795770236",
  appId: "1:487795770236:web:3c69a27049df604c59daf9"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/vite.svg'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});