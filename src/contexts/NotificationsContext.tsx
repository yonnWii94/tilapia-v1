import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { commerceSellerId, useAuth } from "@/contexts/AuthContext";
import {
  NOTIFICATIONS_KEY,
  notificationLinkFor,
  notificationVisibleFor,
  type NotifKind,
  type StoredNotification,
} from "@/lib/commerceActivity";

export type { NotifKind } from "@/lib/commerceActivity";
export type AppNotification = StoredNotification;

interface Ctx {
  notifications: AppNotification[];
  unread: number;
  push: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  remove: (id: string) => void;
  clear: () => void;
}

const NotificationsContext = createContext<Ctx | null>(null);

function readStored(): StoredNotification[] {
  try { return JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || "[]"); } catch { return []; }
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [stored, setStored] = useState<StoredNotification[]>(readStored);

  useEffect(() => {
    const sync = (event: Event) => {
      if (event instanceof StorageEvent && event.key !== NOTIFICATIONS_KEY) return;
      setStored(readStored());
    };
    window.addEventListener("storage", sync);
    window.addEventListener("notifications-sync", sync);
    window.addEventListener("commerce-sync", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("notifications-sync", sync);
      window.removeEventListener("commerce-sync", sync);
    };
  }, []);

  const update = (next: (rows: StoredNotification[]) => StoredNotification[]) => {
    const result = next(readStored());
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(result));
    setStored(result);
    window.dispatchEvent(new CustomEvent("notifications-sync"));
  };

  let carrierId: string | undefined;
  if (user?.role === "transporteur") {
    const savedOperator = localStorage.getItem(`driver_operator_${user.id}`);
    try { carrierId = savedOperator ? JSON.parse(savedOperator) : undefined; } catch { carrierId = savedOperator ?? undefined; }
  }
  const sellerId = commerceSellerId(user);
  const notifications = useMemo(() => {
    if (!user) return [];
    return stored
      .filter(n => notificationVisibleFor(n, user, sellerId, carrierId))
      .map(n => ({
        ...n,
        read: n.readBy ? n.readBy.includes(user.id) : n.read,
        link: notificationLinkFor(n, user.role),
      }));
  }, [stored, user, sellerId, carrierId]);

  const push: Ctx["push"] = n => update(prev => [{
    ...n,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    read: false,
    readBy: [],
    dismissedBy: [],
  }, ...prev].slice(0, 150));
  const markRead = (id: string) => {
    if (!user) return;
    update(rows => rows.map(n => n.id === id ? { ...n, readBy: Array.from(new Set([...(n.readBy ?? []), user.id])) } : n));
  };
  const markAllRead = () => {
    if (!user) return;
    update(rows => rows.map(n => notificationVisibleFor(n, user, sellerId, carrierId)
      ? { ...n, readBy: Array.from(new Set([...(n.readBy ?? []), user.id])) }
      : n));
  };
  const remove = (id: string) => {
    if (!user) return;
    update(rows => rows.map(n => n.id === id ? { ...n, dismissedBy: Array.from(new Set([...(n.dismissedBy ?? []), user.id])) } : n));
  };
  const clear = () => {
    if (!user) return;
    update(rows => rows.map(n => notificationVisibleFor(n, user, sellerId, carrierId)
      ? { ...n, dismissedBy: Array.from(new Set([...(n.dismissedBy ?? []), user.id])) }
      : n));
  };

  return <NotificationsContext.Provider value={{ notifications, unread: notifications.filter(n => !n.read).length, push, markRead, markAllRead, remove, clear }}>
    {children}
  </NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
