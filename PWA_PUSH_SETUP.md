# PWA Push Notifications Setup Guide

## 🔔 Mobile Push Notifications (Even When Browser Closed)

I've implemented a complete PWA push notification system that works even when the browser is closed on mobile devices.

## ✅ What's Been Implemented

### 1. Enhanced Service Worker (`public/sw.js`)
- Push notification handling
- Notification click actions
- Auto-mark as read when clicked
- Navigate to relevant page
- Vibration support

### 2. Push Notification Manager (`src/lib/pushNotificationManager.ts`)
- Service worker registration
- Push subscription management
- VAPID key handling
- Server communication

## 🚀 Setup Instructions

### Step 1: Generate VAPID Keys

Run this command to generate VAPID keys:
```bash
npx web-push generate-vapid-keys
```

You'll get output like:
```
Public Key: BNxxxxxxxxxxxxxxxxxxxxxxxxxxx
Private Key: yyyyyyyyyyyyyyyyyyyyyyyyyyy
```

### Step 2: Update VAPID Public Key

In `src/lib/pushNotificationManager.ts`, replace:
```typescript
private readonly VAPID_PUBLIC_KEY = 'YOUR_VAPID_PUBLIC_KEY_HERE';
```

With your actual public key.

### Step 3: Create API Routes

Create `/api/push/subscribe` endpoint:
```typescript
// src/app/api/push/subscribe/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const subscription = await req.json();

  // Save subscription to database
  await prisma.pushSubscription.create({
    data: {
      userId,
      endpoint: subscription.endpoint,
      keys: JSON.stringify(subscription.keys),
    },
  });

  return NextResponse.json({ success: true });
}
```

### Step 4: Add Database Model

Add to `prisma/schema.prisma`:
```prisma
model PushSubscription {
  id        Int      @id @default(autoincrement())
  userId    String
  endpoint  String   @unique
  keys      String   // JSON string
  createdAt DateTime @default(now())

  @@index([userId])
}
```

Run migration:
```bash
npx prisma migrate dev --name add_push_subscriptions
```

### Step 5: Initialize in App

In your main layout or app component:
```typescript
import { pushManager } from "@/lib/pushNotificationManager";

useEffect(() => {
  // Initialize push notifications
  pushManager.initialize().then((success) => {
    if (success) {
      console.log('Push notifications enabled');
    }
  });
}, []);
```

### Step 6: Send Push Notifications from Server

When creating notifications, also send push:
```typescript
import webpush from 'web-push';

// Configure web-push with your VAPID keys
webpush.setVapidDetails(
  'mailto:your-email@example.com',
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

// Send push notification
async function sendPushNotification(userId: string, notification: any) {
  // Get user's push subscriptions
  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId },
  });

  const payload = JSON.stringify({
    title: notification.title,
    body: notification.message,
    icon: '/logo.png',
    badge: '/logo.png',
    url: notification.actionUrl || '/',
    notificationId: notification.id,
    requireInteraction: notification.priority === 'urgent',
  });

  // Send to all user's devices
  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: JSON.parse(sub.keys),
          },
          payload
        );
      } catch (error) {
        console.error('Error sending push:', error);
        // Remove invalid subscription
        if (error.statusCode === 410) {
          await prisma.pushSubscription.delete({ where: { id: sub.id } });
        }
      }
    })
  );
}
```

## 📱 How It Works

1. **User visits site** → Service worker registers
2. **Permission requested** → User grants notification permission
3. **Push subscription created** → Sent to server and saved
4. **Notification created** → Server sends push to all user devices
5. **Push received** → Shows even if browser closed
6. **User clicks** → Opens app to relevant page

## ✅ Features

- ✅ Works on mobile even when browser closed
- ✅ Works on desktop
- ✅ Multiple device support
- ✅ Vibration on mobile
- ✅ Click to navigate
- ✅ Auto-mark as read
- ✅ Action buttons (View/Close)
- ✅ Offline support

## 🔧 Environment Variables

Add to `.env.local`:
```
VAPID_PUBLIC_KEY=your_public_key
VAPID_PRIVATE_KEY=your_private_key
```

## 📦 Install Dependencies

```bash
npm install web-push
```

## 🎯 Next Steps

1. Generate VAPID keys
2. Update public key in pushNotificationManager.ts
3. Create API routes
4. Add database model
5. Initialize in app
6. Test on mobile device!
