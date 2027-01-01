import type { UserRole } from "@/contexts/AuthContext";

export const NOTIFICATIONS_KEY = "halieutique_notifications_v1";

export type NotifKind = "info" | "success" | "warning" | "rh" | "diamniadio" | "heritage";

export interface NotificationAudience {
  roles?: UserRole[];
  userIds?: string[];
  sellerId?: string;
  carrierId?: string;
}

export interface StoredNotification {
  id: string;
  title: string;
  message: string;
  kind: NotifKind;
  createdAt: string;
  read: boolean;
  readBy?: string[];
  dismissedBy?: string[];
  link?: string;
  links?: Partial<Record<UserRole, string>>;
  audience?: NotificationAudience;
  category?: "commerce" | "system";
  actorId?: string;
  actorName?: string;
  actorRole?: UserRole;
  orderId?: string;
  missionId?: string;
  urgent?: boolean;
}

export interface Actor {
  id: string;
  name: string;
  role: UserRole;
}

export const SELLER_ROLES: UserRole[] = ["vendeur", "mareyeur", "pecheur"];

export function notificationVisibleFor(
  notification: Pick<StoredNotification, "audience" | "dismissedBy">,
  user: { id: string; role: UserRole },
  sellerId: string,
  carrierId?: string,
) {
  if (notification.dismissedBy?.includes(user.id)) return false;
  const audience = notification.audience;
  if (!audience) return true;
  if (audience.userIds?.includes(user.id)) return true;
  if (!audience.roles?.includes(user.role)) return false;
  if (user.role === "admin_central") return true;
  if (user.role === "client" && audience.userIds?.length) return false;
  if (SELLER_ROLES.includes(user.role)) return !audience.sellerId || audience.sellerId === sellerId;
  if (user.role === "transporteur") return !audience.carrierId || audience.carrierId === carrierId;
  return true;
}

export function notificationLinkFor(notification: StoredNotification, role: UserRole) {
  return notification.links?.[role] ?? notification.link;
}

export function notifyCommerce(input: {
  actor: Actor;
  title: string;
  message: string;
  audience: NotificationAudience;
  kind?: NotifKind;
  urgent?: boolean;
  orderId?: string;
  missionId?: string;
  links?: Partial<Record<UserRole, string>>;
}) {
  const notification: StoredNotification = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    read: false,
    readBy: [],
    dismissedBy: [],
    category: "commerce",
    kind: input.kind ?? "info",
    title: input.title,
    message: input.message,
    audience: input.audience,
    actorId: input.actor.id,
    actorName: input.actor.name,
    actorRole: input.actor.role,
    orderId: input.orderId,
    missionId: input.missionId,
    urgent: input.urgent,
    links: input.links,
  };
  try {
    const current = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || "[]") as StoredNotification[];
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([notification, ...current].slice(0, 150)));
    window.dispatchEvent(new CustomEvent("notifications-sync"));
  } catch {
    // Le parcours reste utilisable si le stockage du navigateur est indisponible.
  }
}

export function orderLinks(orderId?: string): Partial<Record<UserRole, string>> {
  return {
    client: "/ecom/mes-commandes",
    vendeur: "/ecom/vendeur?tab=orders",
    mareyeur: "/ecom/vendeur?tab=orders",
    pecheur: "/ecom/vendeur?tab=orders",
    transporteur: "/espace-transporteur/missions",
    admin_central: "/administration-centrale/transactions",
  };
}
