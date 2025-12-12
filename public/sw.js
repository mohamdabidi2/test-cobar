// Service Worker for GEOX School Management System
const CACHE_NAME = 'geox-school-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/logo.png',
  '/home.png',
  '/message.png',
  '/student.png',
  '/teacher.png',
  '/parent.png',
  '/class.png',
  '/attendance.png',
  '/exam.png',
  '/assignment.png',
  '/result.png',
  '/announcement.png',
  '/event.png',
  '/payment.png',
  '/finance.png'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
      )
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Push notification handling
self.addEventListener('push', (event) => {
  console.log('Push notification received:', event);

  let data = {
    title: 'GEOX School',
    body: 'Nouvelle notification',
    icon: '/logo.png',
    badge: '/logo.png',
    tag: 'notification',
    requireInteraction: false,
    url: '/',
    notificationId: null,
  };

  if (event.data) {
    try {
      const pushData = event.data.json();
      data = { ...data, ...pushData };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon,
    badge: data.badge,
    tag: data.tag,
    requireInteraction: data.requireInteraction,
    vibrate: [200, 100, 200],
    data: {
      url: data.url,
      notificationId: data.notificationId,
    },
    actions: [
      {
        action: 'open',
        title: 'Voir',
        icon: '/logo.png'
      },
      {
        action: 'close',
        title: 'Fermer',
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);

  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/';
  const notificationId = event.notification.data?.notificationId;

  // Handle different actions
  if (event.action === 'close') {
    return;
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if there's already a window open
      for (const client of clientList) {
        if (client.url.includes(urlToOpen.split('?')[0]) && 'focus' in client) {
          return client.focus().then(() => {
            // Navigate to the URL
            return client.navigate(urlToOpen);
          });
        }
      }

      // Open new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    }).then(() => {
      // Mark notification as read
      if (notificationId) {
        return fetch(`/api/notifications/${notificationId}`, {
          method: 'PATCH',
        }).catch(err => console.error('Error marking notification as read:', err));
      }
    })
  );
});

// Notification close handling
self.addEventListener('notificationclose', (event) => {
  console.log('Notification closed:', event);
});
