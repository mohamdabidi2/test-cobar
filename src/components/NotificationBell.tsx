"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Notification {
    id: number;
    title: string;
    message: string;
    type: string;
    priority: string;
    isRead: boolean;
    actionUrl: string | null;
    createdAt: Date;
}

export default function NotificationBell() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [permissionGranted, setPermissionGranted] = useState(false);
    const router = useRouter();

    // Request notification permission
    useEffect(() => {
        if ("Notification" in window) {
            if (Notification.permission === "granted") {
                setPermissionGranted(true);
            } else if (Notification.permission !== "denied") {
                Notification.requestPermission().then((permission) => {
                    setPermissionGranted(permission === "granted");
                });
            }
        }
    }, []);

    // Fetch notifications
    const fetchNotifications = async () => {
        try {
            const res = await fetch("/api/notifications?limit=5");
            if (res.ok) {
                const data = await res.json();

                // Check for new notifications and show browser notification
                if (permissionGranted && data.notifications.length > 0) {
                    const newUnread = data.notifications.filter((n: Notification) => !n.isRead);

                    // Show browser notification for the most recent unread notification
                    if (newUnread.length > 0 && data.unreadCount > unreadCount) {
                        const latestNotif = newUnread[0];
                        showBrowserNotification(latestNotif);
                    }
                }

                setNotifications(data.notifications);
                setUnreadCount(data.unreadCount);
            }
        } catch (error) {
            console.error("Error fetching notifications:", error);
        }
    };

    // Show browser/desktop notification
    const showBrowserNotification = (notification: Notification) => {
        if (!permissionGranted || !("Notification" in window)) return;

        const notif = new Notification(notification.title, {
            body: notification.message,
            icon: "/logo.png", // Add your app logo
            badge: "/logo.png",
            tag: `notification-${notification.id}`,
            requireInteraction: notification.priority === "urgent",
            silent: false,
        });

        // Handle notification click
        notif.onclick = () => {
            window.focus();
            if (notification.actionUrl) {
                router.push(notification.actionUrl);
            }
            notif.close();
        };

        // Auto-close after 10 seconds for non-urgent notifications
        if (notification.priority !== "urgent") {
            setTimeout(() => notif.close(), 10000);
        }
    };

    // Fetch on mount and set up polling
    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
        return () => clearInterval(interval);
    }, [unreadCount, permissionGranted]);

    // Mark as read and navigate
    const handleNotificationClick = async (notification: Notification) => {
        if (!notification.isRead) {
            try {
                await fetch(`/api/notifications/${notification.id}`, {
                    method: "PATCH",
                });
                fetchNotifications(); // Refresh
            } catch (error) {
                console.error("Error marking as read:", error);
            }
        }

        setIsOpen(false);
        if (notification.actionUrl) {
            router.push(notification.actionUrl);
        }
    };

    // Mark all as read
    const markAllAsRead = async () => {
        setLoading(true);
        try {
            await fetch("/api/notifications/mark-all-read", {
                method: "POST",
            });
            fetchNotifications();
        } catch (error) {
            console.error("Error marking all as read:", error);
        }
        setLoading(false);
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case "success":
                return "✅";
            case "warning":
                return "⚠️";
            case "error":
                return "❌";
            default:
                return "ℹ️";
        }
    };

    const getTimeAgo = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - new Date(date).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return "À l'instant";
        if (minutes < 60) return `Il y a ${minutes} min`;
        if (hours < 24) return `Il y a ${hours}h`;
        return `Il y a ${days}j`;
    };

    return (
        <div className="relative">
            {/* Bell Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
                <svg
                    className="w-6 h-6 text-slate-700"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 max-h-[600px] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="font-bold text-lg text-slate-900">Notifications</h3>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    disabled={loading}
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    {loading ? "..." : "Tout marquer comme lu"}
                                </button>
                            )}
                        </div>

                        {/* Notifications List */}
                        <div className="overflow-y-auto flex-1">
                            {notifications.length === 0 ? (
                                <div className="p-8 text-center text-slate-500">
                                    <svg
                                        className="w-16 h-16 mx-auto mb-3 text-slate-300"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                                        />
                                    </svg>
                                    <p className="font-medium">Aucune notification</p>
                                </div>
                            ) : (
                                notifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        onClick={() => handleNotificationClick(notification)}
                                        className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors ${!notification.isRead ? "bg-blue-50/50" : ""
                                            }`}
                                    >
                                        <div className="flex gap-3">
                                            <span className="text-2xl flex-shrink-0">
                                                {getNotificationIcon(notification.type)}
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2 mb-1">
                                                    <h4
                                                        className={`font-semibold text-sm ${!notification.isRead
                                                                ? "text-slate-900"
                                                                : "text-slate-700"
                                                            }`}
                                                    >
                                                        {notification.title}
                                                    </h4>
                                                    {!notification.isRead && (
                                                        <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1"></span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-slate-600 line-clamp-2 mb-1">
                                                    {notification.message}
                                                </p>
                                                <p className="text-xs text-slate-400">
                                                    {getTimeAgo(notification.createdAt)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Footer */}
                        {notifications.length > 0 && (
                            <div className="p-3 border-t border-slate-200">
                                <Link
                                    href="/list/notifications"
                                    onClick={() => setIsOpen(false)}
                                    className="block text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    Voir toutes les notifications
                                </Link>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
