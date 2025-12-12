# Notification System Integration Guide

## ✅ Completed Components

### 1. Core Notification System (`src/lib/notifications.ts`)
All utility functions have been created:
- `createNotification()` - Create single notification
- `createBulkNotifications()` - Create multiple notifications
- `notifyClassStudents()` - Notify all students in a class + their parents
- `notifyStudentAndParent()` - Notify specific student + parent
- `notifyAdmins()` - Notify all admins
- `markAsRead()` - Mark notification as read
- `markAllAsRead()` - Mark all user notifications as read
- `getUnreadCount()` - Get unread count for user
- `getRecentNotifications()` - Get recent notifications
- `deleteNotification()` - Delete a notification

### 2. UI Components
- **NotificationBell** (`src/components/NotificationBell.tsx`)
  - Bell icon with unread count badge
  - Dropdown showing 5 most recent notifications
  - Auto-polling every 30 seconds
  - Click to mark as read and navigate
  - "Mark all as read" button
  - Link to full notifications page
  - Integrated into navbar

### 3. API Routes
- **GET `/api/notifications`** - Fetch notifications with limit parameter
- **POST `/api/notifications/mark-all-read`** - Mark all as read
- **PATCH `/api/notifications/[id]`** - Mark individual notification as read
- **DELETE `/api/notifications/[id]`** - Delete individual notification

## 📋 Integration Instructions

To integrate notifications into server actions, add notification calls after successful operations. Here's the pattern:

### Example: Exam Actions

```typescript
import { notifyClassStudents } from "./notifications";

// In createExam action (after successful creation):
const exam = await prisma.exam.create({...});

// Notify students and parents
await notifyClassStudents({
  classId: lesson.classId,
  title: "Nouvel examen",
  message: `Un nouvel examen "${data.title}" a été programmé pour ${lesson.subject.name}`,
  type: "info",
  priority: "high",
  actionUrl: `/list/exams`,
});

// In updateExam action:
await notifyClassStudents({
  classId: lesson.classId,
  title: "Examen modifié",
  message: `L'examen "${data.title}" a été modifié`,
  type: "warning",
  priority: "medium",
  actionUrl: `/list/exams`,
});

// In deleteExam action:
await notifyClassStudents({
  classId: lesson.classId,
  title: "Examen annulé",
  message: `L'examen "${exam.title}" a été annulé`,
  type: "error",
  priority: "high",
  actionUrl: `/list/exams`,
});
```

### Example: Assignment Actions

```typescript
import { notifyClassStudents } from "./notifications";

// In createAssignment:
await notifyClassStudents({
  classId: lesson.classId,
  title: "Nouveau devoir",
  message: `Un nouveau devoir "${data.title}" a été assigné. À rendre le ${new Date(data.dueDate).toLocaleDateString('fr-FR')}`,
  type: "info",
  priority: "high",
  actionUrl: `/list/assignments`,
});
```

### Example: Result Actions

```typescript
import { notifyStudentAndParent } from "./notifications";

// In createResult:
await notifyStudentAndParent({
  studentId: data.studentId,
  title: "Nouveau résultat",
  message: `Vous avez obtenu ${data.score}/20 ${examOrAssignment ? `pour "${examOrAssignment.title}"` : ''}`,
  type: data.score >= 10 ? "success" : "warning",
  priority: "high",
  actionUrl: `/list/results?studentId=${data.studentId}`,
});
```

### Example: Announcement Actions

```typescript
import { notifyClassStudents, notifyAdmins } from "./notifications";

// In createAnnouncement:
if (data.classId) {
  await notifyClassStudents({
    classId: data.classId,
    title: "Nouvelle annonce",
    message: data.title,
    type: "info",
    priority: "medium",
    actionUrl: `/list/announcements`,
  });
} else {
  // Notify all admins if no specific class
  await notifyAdmins({
    title: "Nouvelle annonce générale",
    message: data.title,
    type: "info",
    priority: "medium",
    actionUrl: `/list/announcements`,
  });
}
```

### Example: Event Actions

```typescript
// Similar to announcements
if (data.classId) {
  await notifyClassStudents({
    classId: data.classId,
    title: "Nouvel événement",
    message: `${data.title} - ${new Date(data.startTime).toLocaleDateString('fr-FR')}`,
    type: "info",
    priority: "medium",
    actionUrl: `/list/events`,
  });
}
```

### Example: Attendance (for absences)

```typescript
import { notifyStudentAndParent } from "./notifications";

// When marking student absent:
if (!data.present) {
  await notifyStudentAndParent({
    studentId: data.studentId,
    title: "Absence enregistrée",
    message: `Absence enregistrée le ${new Date(data.date).toLocaleDateString('fr-FR')}`,
    type: "warning",
    priority: "high",
    actionUrl: `/list/attendance`,
  });
}
```

### Example: Payment Actions

```typescript
import { createNotification } from "./notifications";

// When payment is overdue:
await createNotification({
  userId: student.parentId,
  title: "Paiement en retard",
  message: `Le paiement de ${amount}€ est en retard`,
  type: "error",
  priority: "urgent",
  actionUrl: `/list/payments`,
});
```

### Example: Teacher Absence Actions

```typescript
import { notifyAdmins, notifyClassStudents } from "./notifications";

// When teacher creates absence request:
await notifyAdmins({
  title: "Nouvelle demande d'absence",
  message: `${teacher.name} ${teacher.surname} a demandé une absence`,
  type: "info",
  priority: "high",
  actionUrl: `/admin/validation`,
});

// When absence is approved, notify affected students:
const affectedClasses = await prisma.class.findMany({
  where: { lessons: { some: { teacherId: data.teacherId } } }
});

for (const class of affectedClasses) {
  await notifyClassStudents({
    classId: class.id,
    title: "Absence enseignant",
    message: `${teacher.name} ${teacher.surname} sera absent le ${new Date(data.date).toLocaleDateString('fr-FR')}`,
    type: "warning",
    priority: "high",
    actionUrl: `/list/lessons`,
  });
}
```

## 🎯 Next Steps

1. Locate each server action in `src/lib/actions.ts`
2. Add appropriate notification calls after successful operations
3. Use try-catch to ensure notifications don't break main operations
4. Test each notification trigger

## 📝 Notification Types & Priorities

**Types:**
- `info` - General information (blue)
- `success` - Positive actions (green)
- `warning` - Important notices (yellow/orange)
- `error` - Critical issues (red)

**Priorities:**
- `low` - Can wait
- `medium` - Normal importance
- `high` - Important, should check soon
- `urgent` - Critical, immediate attention needed
