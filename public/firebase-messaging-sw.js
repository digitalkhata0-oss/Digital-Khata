importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyC9SeIxV2LwKKFRa9wW8OBVJsulRnJyzB8",
  authDomain: "digitalkhata-520fd.firebaseapp.com",
  projectId: "digitalkhata-520fd",
  storageBucket: "digitalkhata-520fd.firebasestorage.app",
  messagingSenderId: "159384237658",
  appId: "1:159384237658:web:00fe471281d5e2ca4a8a63"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification?.title || 'নতুন আপডেট';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: '/vite.svg',
    vibrate: [200, 100, 200]
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
