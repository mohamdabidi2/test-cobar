// Push Notification Manager
// Handles service worker registration and push subscriptions

export class PushNotificationManager {
    private registration: ServiceWorkerRegistration | null = null;
    private subscription: PushSubscription | null = null;

    // VAPID public key - Generate this using web-push library
    // Run: npx web-push generate-vapid-keys
    private readonly VAPID_PUBLIC_KEY = 'BHJ1rZVn9rGqziawVhBSaX3EbKOVzvLIOESx7ZTnnc0ViyHyJ1S4h2jvPBwWPFNERvyRn_lcWpghI-3jfHoMCm8';

    async initialize() {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
            console.warn('Push notifications not supported');
            return false;
        }

        try {
            // Register service worker
            this.registration = await navigator.serviceWorker.register('/sw.js');
            console.log('Service Worker registered:', this.registration);

            // Wait for service worker to be ready
            await navigator.serviceWorker.ready;

            // Request notification permission
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
                console.log('Notification permission denied');
                return false;
            }

            // Subscribe to push notifications
            await this.subscribeToPush();
            return true;
        } catch (error) {
            console.error('Error initializing push notifications:', error);
            return false;
        }
    }

    private async subscribeToPush() {
        if (!this.registration) {
            throw new Error('Service worker not registered');
        }

        try {
            // Check if already subscribed
            this.subscription = await this.registration.pushManager.getSubscription();

            if (!this.subscription) {
                // Create new subscription
                const convertedVapidKey = this.urlBase64ToUint8Array(this.VAPID_PUBLIC_KEY);

                this.subscription = await this.registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: convertedVapidKey,
                });

                console.log('Push subscription created:', this.subscription);

                // Send subscription to server
                await this.sendSubscriptionToServer(this.subscription);
            } else {
                console.log('Already subscribed to push notifications');
            }
        } catch (error) {
            console.error('Error subscribing to push:', error);
            throw error;
        }
    }

    private async sendSubscriptionToServer(subscription: PushSubscription) {
        try {
            const response = await fetch('/api/push/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(subscription),
            });

            if (!response.ok) {
                throw new Error('Failed to send subscription to server');
            }

            console.log('Subscription sent to server');
        } catch (error) {
            console.error('Error sending subscription to server:', error);
            throw error;
        }
    }

    async unsubscribe() {
        if (this.subscription) {
            try {
                await this.subscription.unsubscribe();

                // Notify server
                await fetch('/api/push/unsubscribe', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ endpoint: this.subscription.endpoint }),
                });

                this.subscription = null;
                console.log('Unsubscribed from push notifications');
            } catch (error) {
                console.error('Error unsubscribing:', error);
            }
        }
    }

    private urlBase64ToUint8Array(base64String: string): Uint8Array {
        const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding)
            .replace(/\-/g, '+')
            .replace(/_/g, '/');

        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);

        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    isSupported(): boolean {
        return 'serviceWorker' in navigator && 'PushManager' in window;
    }

    async getPermissionStatus(): Promise<NotificationPermission> {
        if ('Notification' in window) {
            return Notification.permission;
        }
        return 'denied';
    }
}

// Export singleton instance
export const pushManager = new PushNotificationManager();
