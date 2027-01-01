import { useEffect, useState } from "react";
import { readAlerts, subscribeAlerts } from "@/lib/geofenceAlerts";
import { NAV_MODULES } from "@/data/navModules";

const NOTIF_KEY = "halieutique_notifications_v1";

interface AppNotif {
  id: string;
  read?: boolean;
  link?: string;
  kind?: string;
}

function readNotifs(): AppNotif[] {
  try { return JSON.parse(localStorage.getItem(NOTIF_KEY) || "[]"); } catch { return []; }
}

/**
 * Live counts per module id. Sources:
 *  - geofence alerts (unacked) → logistique, carte, stocks
 *  - notifications matched by link prefix → module by `to` match
 *  - simple counters in localStorage: `badge_<moduleId>` (integer)
 */
export function useNavBadges(): Record<string, number> {
  const compute = (): Record<string, number> => {
    const out: Record<string, number> = {};
    // Geofence
    const unackedAlerts = readAlerts().filter((a) => !a.acknowledged).length;
    if (unackedAlerts > 0) {
      out["logistique"] = (out["logistique"] || 0) + unackedAlerts;
      out["carte"] = (out["carte"] || 0) + unackedAlerts;
      out["stocks"] = (out["stocks"] || 0) + Math.min(unackedAlerts, 5);
    }
    // Notifications by link
    const notifs = readNotifs().filter((n) => !n.read);
    for (const n of notifs) {
      if (!n.link) continue;
      const mod = NAV_MODULES.find((m) => n.link?.startsWith(m.to));
      if (mod) out[mod.id] = (out[mod.id] || 0) + 1;
    }
    // Custom per-module counters
    for (const m of NAV_MODULES) {
      const v = Number(localStorage.getItem(`badge_${m.id}`) || 0);
      if (v > 0) out[m.id] = (out[m.id] || 0) + v;
    }
    return out;
  };

  const [badges, setBadges] = useState<Record<string, number>>(compute);

  useEffect(() => {
    const refresh = () => setBadges(compute());
    const unsubGeo = subscribeAlerts(refresh);
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === NOTIF_KEY || e.key.startsWith("badge_")) refresh();
    };
    window.addEventListener("storage", onStorage);
    const id = window.setInterval(refresh, 5000);
    return () => {
      unsubGeo();
      window.removeEventListener("storage", onStorage);
      window.clearInterval(id);
    };
  }, []);

  return badges;
}

/** Helper to bump a custom module counter from anywhere. */
export function bumpModuleBadge(moduleId: string, by = 1) {
  const cur = Number(localStorage.getItem(`badge_${moduleId}`) || 0);
  localStorage.setItem(`badge_${moduleId}`, String(Math.max(0, cur + by)));
  window.dispatchEvent(new StorageEvent("storage", { key: `badge_${moduleId}` }));
}

export function clearModuleBadge(moduleId: string) {
  localStorage.removeItem(`badge_${moduleId}`);
  window.dispatchEvent(new StorageEvent("storage", { key: `badge_${moduleId}` }));
}
