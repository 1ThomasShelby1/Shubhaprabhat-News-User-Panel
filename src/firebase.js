// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyA7lot9riqfblKbPiTFasti4wXKeKxnOG4",
  authDomain: "todos-17e70.firebaseapp.com",
  projectId: "todos-17e70",
  storageBucket: "todos-17e70.appspot.com",
  messagingSenderId: "536815419991",
  appId: "1:536815419991:web:993691bcbc017083601912",
  measurementId: "G-JMX5RGY5HH"
};

const firebaseApp = initializeApp(firebaseConfig);
const messaging = getMessaging(firebaseApp);

export const requestFirebaseNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error('Permission not granted');
    }

    const token = await getToken(messaging, {
      vapidKey: 'BK2UG7utWq0k9QfbKzwnCCzPhoTj_MCnXdAJ4wzX6a2wtTKoXb2p742U6DTF4stFjZwhUzyTNjRqNPiyxwVuv8Y' // Replace with your VAPID
    });

    console.log('✅ FCM Token:', token);

    await fetch('https://shubh-prabhat-news-backend.onrender.com/api/save-fcm-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
 
    return token;
  } catch (error) {
    console.error('FCM permission/token error', error);
    throw error;
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });