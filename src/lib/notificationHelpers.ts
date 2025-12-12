// Additional notification helper functions for attendance, payments, and teacher absences

import prisma from "./prisma";
import { notifyStudentAndParent, notifyAdmins, createNotification, notifyClassStudents } from "./notifications";

/**
 * Notify when a student is marked absent
 */
export async function notifyStudentAbsence(studentId: string, date: Date, lessonName?: string) {
    try {
        await notifyStudentAndParent({
            studentId,
            title: "Absence enregistrée",
            message: `Absence enregistrée le ${date.toLocaleDateString('fr-FR')}${lessonName ? ` pour ${lessonName}` : ''}`,
            type: "warning",
            priority: "high",
            actionUrl: `/list/attendance`,
        });
    } catch (error) {
        console.error("Error sending absence notification:", error);
    }
}

/**
 * Notify parent when payment is overdue
 */
export async function notifyPaymentOverdue(parentId: string, amount: number, studentName: string) {
    try {
        await createNotification({
            userId: parentId,
            title: "Paiement en retard",
            message: `Le paiement de ${amount}€ pour ${studentName} est en retard`,
            type: "error",
            priority: "urgent",
            actionUrl: `/list/payments`,
        });
    } catch (error) {
        console.error("Error sending payment overdue notification:", error);
    }
}

/**
 * Notify parent when payment is received
 */
export async function notifyPaymentReceived(parentId: string, amount: number, studentName: string) {
    try {
        await createNotification({
            userId: parentId,
            title: "Paiement reçu",
            message: `Paiement de ${amount}€ pour ${studentName} bien reçu. Merci!`,
            type: "success",
            priority: "medium",
            actionUrl: `/list/payments`,
        });
    } catch (error) {
        console.error("Error sending payment received notification:", error);
    }
}

/**
 * Notify admins when teacher requests absence
 */
export async function notifyTeacherAbsenceRequest(teacherName: string, date: Date, reason?: string) {
    try {
        await notifyAdmins({
            title: "Nouvelle demande d'absence",
            message: `${teacherName} a demandé une absence le ${date.toLocaleDateString('fr-FR')}${reason ? ` - ${reason}` : ''}`,
            type: "info",
            priority: "high",
            actionUrl: `/admin/validation`,
        });
    } catch (error) {
        console.error("Error sending teacher absence request notification:", error);
    }
}

/**
 * Notify teacher when absence is approved
 */
export async function notifyTeacherAbsenceApproved(teacherId: string, date: Date) {
    try {
        await createNotification({
            userId: teacherId,
            title: "Absence approuvée",
            message: `Votre demande d'absence du ${date.toLocaleDateString('fr-FR')} a été approuvée`,
            type: "success",
            priority: "high",
            actionUrl: `/list/absences`,
        });
    } catch (error) {
        console.error("Error sending absence approved notification:", error);
    }
}

/**
 * Notify teacher when absence is rejected
 */
export async function notifyTeacherAbsenceRejected(teacherId: string, date: Date) {
    try {
        await createNotification({
            userId: teacherId,
            title: "Absence rejetée",
            message: `Votre demande d'absence du ${date.toLocaleDateString('fr-FR')} a été rejetée`,
            type: "error",
            priority: "high",
            actionUrl: `/list/absences`,
        });
    } catch (error) {
        console.error("Error sending absence rejected notification:", error);
    }
}

/**
 * Notify students and parents when teacher absence is approved
 */
export async function notifyStudentsOfTeacherAbsence(teacherId: string, teacherName: string, date: Date) {
    try {
        // Get all classes taught by this teacher
        const classes = await prisma.class.findMany({
            where: {
                lessons: {
                    some: {
                        teacherId: teacherId,
                    },
                },
            },
            select: { id: true, name: true },
        });

        // Notify each class
        for (const classItem of classes) {
            await notifyClassStudents({
                classId: classItem.id,
                title: "Absence enseignant",
                message: `${teacherName} sera absent(e) le ${date.toLocaleDateString('fr-FR')}`,
                type: "warning",
                priority: "high",
                actionUrl: `/list/lessons`,
            });
        }
    } catch (error) {
        console.error("Error notifying students of teacher absence:", error);
    }
}
