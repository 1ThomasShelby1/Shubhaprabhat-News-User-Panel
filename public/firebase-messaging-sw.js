// public/firebase-messaging-sw.js

importScripts('https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js');

firebase.initializeApp({
 apiKey: "AIzaSyA7lot9riqfblKbPiTFasti4wXKeKxnOG4",
  authDomain: "todos-17e70.firebaseapp.com",
  projectId: "todos-17e70",
  storageBucket: "todos-17e70.appspot.com",
  messagingSenderId: "536815419991",
  appId: "1:536815419991:web:993691bcbc017083601912",
  measurementId: "G-JMX5RGY5HH"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});