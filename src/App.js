import React, { useEffect, useState } from 'react';
import {
  requestFirebaseNotificationPermission,
  onMessageListener
} from './firebase';

function App({ children }) {
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    // Ask notification permission only once globally
    requestFirebaseNotificationPermission()
      .then(token => {
        console.log("✅ FCM Token sent to backend.");
      })
      .catch(err => {
        console.log("❌ Permission denied or error occurred.");
      });

    // Foreground notification listener
    onMessageListener()
      .then(payload => {
        console.log('📩 Foreground notification:', payload);
        setNotification({
          title: payload.notification.title,
          body: payload.notification.body
        });
      })
      .catch(err => console.log('Notification listener error:', err));
  }, []);

  return (
    <>
      {children}
      {notification && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            right: 20,
            background: "#eef",
            padding: 10,
            boxShadow: "0px 0px 8px rgba(0,0,0,0.2)"
          }}
        >
          <h4>{notification.title}</h4>
          <p>{notification.body}</p>
        </div>
      )}
    </>
  );
}

export default App;
