importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');

const firebaseConfig = {
  apiKey: "AIzaSyBHFqnBW5v09NVsVhQwXrb9ui_Ql-gApgQ",
  authDomain: "talk-35ce1.firebaseapp.com",
  databaseURL: "https://talk-35ce1-default-rtdb.firebaseio.com",
  projectId: "talk-35ce1",
  storageBucket: "talk-35ce1.firebasestorage.app",
  messagingSenderId: "1031628821738",
  appId: "1:1031628821738:web:5bcb3288017a2829d9b393",
  measurementId: "G-6YDVMYVHKZ"
};

firebase.initializeApp(firebaseConfig);

let messaging;
try {
  if (firebase.messaging.isSupported()) {
    messaging = firebase.messaging();
    
    messaging.onBackgroundMessage((payload) => {
      console.log('[firebase-messaging-sw.js] Received background message ', payload);
      
      const notificationTitle = payload.notification?.title || payload.data?.title || 'New Message';
      const notificationOptions = {
        body: payload.notification?.body || payload.data?.body || '',
        icon: payload.data?.icon || payload.notification?.icon || '/assets/logo.png',
        data: {
          threadId: payload.data?.threadId,
          senderId: payload.data?.senderId
        },
        tag: payload.data?.threadId || 'new-message',
        renotify: true,
        vibrate: [200, 100, 200]
      };

      self.registration.showNotification(notificationTitle, notificationOptions);
    });
  }
} catch (err) {
  console.warn("FCM background messaging initialization skipped or failed: ", err);
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const threadId = event.notification.data?.threadId;
  const senderId = event.notification.data?.senderId;
  
  // Navigate/open app URL
  const appUrl = '/index.html' + (threadId ? '?threadId=' + encodeURIComponent(threadId) : '');
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Look for already open instances
      for (const client of clientList) {
        if (client.url.includes('/index.html') && 'focus' in client) {
          // Send message to the window to open this specific chat thread
          client.postMessage({ type: 'OPEN_CHAT', threadId: threadId, senderId: senderId });
          return client.focus();
        }
      }
      // If no window is active, open a new one
      if (clients.openWindow) {
        return clients.openWindow(appUrl);
      }
    })
  );
});
