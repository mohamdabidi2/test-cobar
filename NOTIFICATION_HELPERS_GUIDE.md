# Notification Integration Guide - Attendance, Payments, Teacher Absences

## 🎯 How to Integrate These Notifications

I've created helper functions in `src/lib/notificationHelpers.ts` for the three requested areas. Here's how to use them:

### 1. Student Attendance (Absences)

**When to call:** When marking a student as absent in attendance system

**Function:** `notifyStudentAbsence(studentId, date, lessonName?)`

**Example integration:**
```typescript
import { notifyStudentAbsence } from "@/lib/notificationHelpers";

// In your attendance create/update function
if (!attendanceData.present) {
  await notifyStudentAbsence(
    attendanceData.studentId,
    attendanceData.date,
    lesson?.name
  );
}
```

---

### 2. Payment Notifications

#### Overdue Payments
**When to call:** When checking for overdue payments (cron job or manual check)

**Function:** `notifyPaymentOverdue(parentId, amount, studentName)`

**Example integration:**
```typescript
import { notifyPaymentOverdue } from "@/lib/notificationHelpers";

// In payment check function
if (payment.isOverdue && !payment.paid) {
  const student = await prisma.student.findUnique({
    where: { id: payment.studentId },
    select: { name: true, surname: true, parentId: true }
  });
  
  await notifyPaymentOverdue(
    student.parentId,
    payment.amount,
    `${student.name} ${student.surname}`
  );
}
```

#### Payment Received
**When to call:** When a payment is marked as paid

**Function:** `notifyPaymentReceived(parentId, amount, studentName)`

**Example integration:**
```typescript
import { notifyPaymentReceived } from "@/lib/notificationHelpers";

// In payment update function
if (paymentData.paid) {
  const student = await prisma.student.findUnique({
    where: { id: payment.studentId },
    select: { name: true, surname: true, parentId: true }
  });
  
  await notifyPaymentReceived(
    student.parentId,
    payment.amount,
    `${student.name} ${student.surname}`
  );
}
```

---

### 3. Teacher Absence Workflow

#### Absence Request Created
**When to call:** When teacher submits absence request

**Function:** `notifyTeacherAbsenceRequest(teacherName, date, reason?)`

**Example integration:**
```typescript
import { notifyTeacherAbsenceRequest } from "@/lib/notificationHelpers";

// In teacher absence create function
const absence = await prisma.teacherAbsence.create({...});

await notifyTeacherAbsenceRequest(
  `${teacher.name} ${teacher.surname}`,
  absence.date,
  absence.reason
);
```

#### Absence Approved
**When to call:** When admin/director approves absence

**Function:** `notifyTeacherAbsenceApproved(teacherId, date)` + `notifyStudentsOfTeacherAbsence(teacherId, teacherName, date)`

**Example integration:**
```typescript
import { 
  notifyTeacherAbsenceApproved, 
  notifyStudentsOfTeacherAbsence 
} from "@/lib/notificationHelpers";

// In updateTeacherAbsenceStatus function (when status = APPROVED)
if (status === 'APPROVED') {
  // Notify the teacher
  await notifyTeacherAbsenceApproved(absence.teacherId, absence.date);
  
  // Notify affected students and parents
  await notifyStudentsOfTeacherAbsence(
    absence.teacherId,
    `${teacher.name} ${teacher.surname}`,
    absence.date
  );
}
```

#### Absence Rejected
**When to call:** When admin/director rejects absence

**Function:** `notifyTeacherAbsenceRejected(teacherId, date)`

**Example integration:**
```typescript
import { notifyTeacherAbsenceRejected } from "@/lib/notificationHelpers";

// In updateTeacherAbsenceStatus function (when status = REJECTED)
if (status === 'REJECTED') {
  await notifyTeacherAbsenceRejected(absence.teacherId, absence.date);
}
```

---

## 📝 Integration Checklist

- [ ] Import helper functions in actions.ts
- [ ] Add to attendance create/update
- [ ] Add to payment status checks
- [ ] Add to teacher absence create
- [ ] Add to teacher absence status update (approve/reject)

## ✅ All Functions Ready to Use

All helper functions are created and ready. Just import and call them at the appropriate places in your code!
