import prisma from "./prisma";
import { NotificationType, NotificationPriority } from "@prisma/client";

// Create a single notification
export async function createNotification({
    userId,
    title,
    message,
    type = "info" as NotificationType,
    priority = "medium" as NotificationPriority,
    actionUrl,
    data,
}: {
    userId: string;
    title: string;
    message: string;
    type?: NotificationType;
    priority?: NotificationPriority;
    actionUrl?: string;
    data?: any;
}) {
    try {
        await prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type,
                priority,
                actionUrl,
                data: data ? JSON.stringify(data) : undefined,
            },
        });
    } catch (error) {
        console.error("Error creating notification:", error);
    }
}

// Create multiple notifications at once
export async function createBulkNotifications(
    notifications: Array<{
        userId: string;
        title: string;
        message: string;
        type?: NotificationType;
        priority?: NotificationPriority;
        actionUrl?: string;
        data?: any;
    }>
) {
    try {
        await prisma.notification.createMany({
            data: notifications.map((notif) => ({
                userId: notif.userId,
                title: notif.title,
                message: notif.message,
                type: notif.type || "info",
                priority: notif.priority || "medium",
                actionUrl: notif.actionUrl,
                data: notif.data ? JSON.stringify(notif.data) : undefined,
            })),
        });
    } catch (error) {
        console.error("Error creating bulk notifications:", error);
    }
}

// Notify all students in a class and their parents
export async function notifyClassStudents({
    classId,
    title,
    message,
    type = "info" as NotificationType,
    priority = "medium" as NotificationPriority,
    actionUrl,
}: {
    classId: number;
    title: string;
    message: string;
    type?: NotificationType;
    priority?: NotificationPriority;
    actionUrl?: string;
}) {
    try {
        const students = await prisma.student.findMany({
            where: { classId },
            select: { id: true, parentId: true },
        });

        const notifications: Array<{
            userId: string;
            title: string;
            message: string;
            type: NotificationType;
            priority: NotificationPriority;
            actionUrl?: string;
        }> = [];

        students.forEach((student) => {
            // Notify student
            notifications.push({
                userId: student.id,
                title,
                message,
                type,
                priority,
                actionUrl,
            });

            // Notify parent
            notifications.push({
                userId: student.parentId,
                title,
                message,
                type,
                priority,
                actionUrl,
            });
        });

        if (notifications.length > 0) {
            await createBulkNotifications(notifications);
        }
    } catch (error) {
        console.error("Error notifying class students:", error);
    }
}

// Notify a specific student and their parent
export async function notifyStudentAndParent({
    studentId,
    title,
    message,
    type = "info" as NotificationType,
    priority = "medium" as NotificationPriority,
    actionUrl,
}: {
    studentId: string;
    title: string;
    message: string;
    type?: NotificationType;
    priority?: NotificationPriority;
    actionUrl?: string;
}) {
    try {
        const student = await prisma.student.findUnique({
            where: { id: studentId },
            select: { parentId: true },
        });

        if (!student) return;

        const notifications = [
            {
                userId: studentId,
                title,
                message,
                type,
                priority,
                actionUrl,
            },
            {
                userId: student.parentId,
                title,
                message,
                type,
                priority,
                actionUrl,
            },
        ];

        await createBulkNotifications(notifications);
    } catch (error) {
        console.error("Error notifying student and parent:", error);
    }
}

// Notify all admins
export async function notifyAdmins({
    title,
    message,
    type = "info" as NotificationType,
    priority = "high" as NotificationPriority,
    actionUrl,
}: {
    title: string;
    message: string;
    type?: NotificationType;
    priority?: NotificationPriority;
    actionUrl?: string;
}) {
    try {
        const admins = await prisma.admin.findMany({
            select: { id: true },
        });

        const notifications = admins.map((admin) => ({
            userId: admin.id,
            title,
            message,
            type,
            priority,
            actionUrl,
        }));

        if (notifications.length > 0) {
            await createBulkNotifications(notifications);
        }
    } catch (error) {
        console.error("Error notifying admins:", error);
    }
}

// Mark notification as read
export async function markAsRead(notificationId: number, userId: string) {
    try {
        await prisma.notification.update({
            where: { id: notificationId, userId },
            data: { isRead: true, readAt: new Date() },
        });
    } catch (error) {
        console.error("Error marking notification as read:", error);
    }
}

// Mark all notifications as read for a user
export async function markAllAsRead(userId: string) {
    try {
        await prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true, readAt: new Date() },
        });
    } catch (error) {
        console.error("Error marking all notifications as read:", error);
    }
}

// Get unread count for a user
export async function getUnreadCount(userId: string): Promise<number> {
    try {
        return await prisma.notification.count({
            where: { userId, isRead: false },
        });
    } catch (error) {
        console.error("Error getting unread count:", error);
        return 0;
    }
}

// Get recent notifications for a user
export async function getRecentNotifications(userId: string, limit = 5) {
    try {
        return await prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            take: limit,
        });
    } catch (error) {
        console.error("Error getting recent notifications:", error);
        return [];
    }
}

// Delete a notification
export async function deleteNotification(notificationId: number, userId: string) {
    try {
        await prisma.notification.delete({
            where: { id: notificationId, userId },
        });
    } catch (error) {
        console.error("Error deleting notification:", error);
    }
}
