"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "@/stores/auth-store";

export interface DashboardNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  channel: string;
  sent: boolean;
  read: boolean;
  createdAt: string;
  sentAt?: string;
  user?: {
    id: string;
    name: string;
    customId: string;
    email: string;
  };
}

interface UseNotificationsReturn {
  notifications: DashboardNotification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

export function useDashboardNotifications(): UseNotificationsReturn {
  const { user, isAuthenticated } = useAuthStore();
  const [notifications, setNotifications] = useState<DashboardNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated || !user) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/notifications?userId=${user.id}&limit=20`, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Error al obtener notificaciones");
      }

      const data = await response.json();
      if (data.success && data.data?.notifications) {
        setNotifications(data.data.notifications);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setIsLoading(false);
    }
  }, [user, isAuthenticated]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: "PATCH",
        credentials: "include",
      });

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === notificationId ? { ...n, read: true, sent: true } : n))
        );
      }
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!user) return;

    try {
      // Mark all unread notifications as read
      const unreadNotifications = notifications.filter((n) => !n.sent);
      await Promise.all(
        unreadNotifications.map((n) =>
          fetch(`/api/notifications/${n.id}/read`, {
            method: "PATCH",
            credentials: "include",
          })
        )
      );

      setNotifications((prev) => prev.map((n) => ({ ...n, read: true, sent: true })));
    } catch (err) {
      console.error("Error marking all notifications as read:", err);
    }
  }, [user, notifications]);

  useEffect(() => {
    fetchNotifications();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.sent).length;

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    refetch: fetchNotifications,
    markAsRead,
    markAllAsRead,
  };
}
