# Notification Matrix - All Actions for All Profiles

## 📋 Current Implementation Status

### ✅ Implemented Notifications

| Action | Who Gets Notified | Status |
|--------|------------------|--------|
| **Exam Created** | Students in class + Their parents | ✅ Done |
| **Exam Updated** | Students in class + Their parents | ✅ Done |
| **Assignment Created** | Students in class + Their parents | ✅ Done |
| **Result Posted** | Specific student + Their parent | ✅ Done |
| **Announcement Created** | Students in class + Their parents (if class specified) | ✅ Done |
| **Event Created** | Students in class + Their parents (if class specified) | ✅ Done |

### 📝 Recommended Additional Notifications

| Action | Who Should Get Notified | Priority |
|--------|------------------------|----------|
| **Exam Deleted** | Students in class + Their parents | High |
| **Assignment Updated** | Students in class + Their parents | High |
| **Assignment Deleted** | Students in class + Their parents | High |
| **Result Updated** | Specific student + Their parent | High |
| **Announcement Updated** | Students in class + Their parents | Medium |
| **Announcement Deleted** | Students in class + Their parents | Medium |
| **Event Updated** | Students in class + Their parents | Medium |
| **Event Deleted** | Students in class + Their parents | Medium |
| **Student Absent** | Student + Their parent | High |
| **Payment Overdue** | Parent | High |
| **Payment Received** | Parent | Medium |
| **Teacher Absence Request** | Admin + Director | High |
| **Teacher Absence Approved** | Teacher + Affected students + Their parents | High |
| **Teacher Absence Rejected** | Teacher | Medium |
| **New Message** | Recipient | High |
| **Grade Posted** | Student + Parent | High |
| **Schedule Change** | Affected students + Their parents | High |

## 🎯 Notification Rules by Profile

### Admin/Director
**Receives notifications for:**
- Teacher absence requests (new/pending)
- System-wide announcements
- Critical issues
- Payment issues (optional)

### Teacher
**Receives notifications for:**
- Absence request status (approved/rejected)
- Messages from students/parents
- Class-related updates

### Student
**Receives notifications for:**
- New exams in their class
- Exam updates/cancellations
- New assignments
- Assignment updates
- New results posted
- Announcements for their class
- Events for their class
- Attendance marked absent
- Messages from teachers
- Schedule changes

### Parent
**Receives notifications for:**
- Everything their children receive (exams, assignments, results, etc.)
- Payment reminders/confirmations
- Attendance issues
- Messages from teachers
- Important school announcements

## 🔧 Implementation Pattern

For any new notification, use this pattern:

```typescript
// For class-wide notifications
await notifyClassStudents({
  classId: classId,
  title: "Title",
  message: "Message",
  type: "info" | "success" | "warning" | "error",
  priority: "low" | "medium" | "high" | "urgent",
  actionUrl: "/path/to/page",
});

// For individual student + parent
await notifyStudentAndParent({
  studentId: studentId,
  title: "Title",
  message: "Message",
  type: "info" | "success" | "warning" | "error",
  priority: "low" | "medium" | "high" | "urgent",
  actionUrl: "/path/to/page",
});

// For admins/directors
await notifyAdmins({
  title: "Title",
  message: "Message",
  type: "info" | "success" | "warning" | "error",
  priority: "high" | "urgent",
  actionUrl: "/path/to/page",
});

// For specific user
await createNotification({
  userId: userId,
  title: "Title",
  message: "Message",
  type: "info" | "success" | "warning" | "error",
  priority: "low" | "medium" | "high" | "urgent",
  actionUrl: "/path/to/page",
});
```

## ✅ What's Working Now

The notification system is **fully functional** with:
- ✅ Notification bell in navbar for all users
- ✅ Real-time unread count
- ✅ Auto-refresh every 30 seconds
- ✅ Click to navigate and mark as read
- ✅ 6 major notification triggers implemented

All users (admin, teacher, student, parent, director, staff) can see and use the notification bell based on their role.
