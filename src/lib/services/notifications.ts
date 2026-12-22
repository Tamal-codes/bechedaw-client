"use client";

import { apiFetch } from "@/lib/api";

export type NotificationItem = {
  _id: string;
  type: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
};

export type NotificationsResult = {
  notifications: NotificationItem[];
  unreadCount: number;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function toText(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
}

function toBoolean(value: unknown): boolean {
  return value === true || value === "true" || value === 1;
}

function normalizeNotification(raw: unknown, index: number): NotificationItem {
  const record = asRecord(raw);
  return {
    _id:
      toText(record._id ?? record.id).trim() || `notification_${index}`,
    type: toText(record.type, "info").trim() || "info",
    title: toText(record.title, "Notification").trim() || "Notification",
    message: toText(record.message).trim(),
    link: toText(record.link).trim(),
    isRead: toBoolean(record.isRead ?? record.read),
    createdAt: toText(record.createdAt),
  };
}

export async function getNotifications(): Promise<NotificationsResult> {
  const raw = await apiFetch<unknown>("/notifications", {
    rawEnvelope: true,
  });
  const root = asRecord(raw);

  let list: unknown[] = [];
  let unreadRaw: unknown;

  if (Array.isArray(raw)) {
    list = raw;
  } else if (Array.isArray(root.data)) {
    list = root.data;
    unreadRaw = root.unreadCount;
  } else {
    const inner = asRecord(root.data);
    if (Array.isArray(inner.data)) {
      list = inner.data;
      unreadRaw = inner.unreadCount ?? root.unreadCount;
    } else if (Array.isArray(root.notifications)) {
      list = root.notifications;
      unreadRaw = root.unreadCount;
    }
  }

  const notifications = list.map(normalizeNotification);
  const computedUnread = notifications.filter((item) => !item.isRead).length;
  const parsedUnread = Number(unreadRaw);

  return {
    notifications,
    unreadCount: Number.isFinite(parsedUnread)
      ? Math.max(0, parsedUnread)
      : computedUnread,
  };
}

export async function markNotificationRead(id: string): Promise<void> {
  await apiFetch<unknown>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: "PATCH" },
  );
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiFetch<unknown>("/notifications/read-all", {
    method: "PATCH",
  });
}
