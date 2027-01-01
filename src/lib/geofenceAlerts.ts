// Lightweight cross-page alerts store (localStorage + event bus)
export interface GeofenceAlert {
  id: string;
  source: "vendeur" | "camion";
  kind: "geo" | "temp" | "speed";
  subject: string; // vendor name or plate
  message: string;
  lat?: number;
  lng?: number;
  severity: "info" | "warning" | "critical";
  ts: number;
  acknowledged?: boolean;
}

const KEY = "geofence_alerts_v1";
const EVT = "geofence_alerts_changed";

export function readAlerts(): GeofenceAlert[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function pushAlert(a: Omit<GeofenceAlert, "id" | "ts">) {
  const list = readAlerts();
  const entry: GeofenceAlert = { ...a, id: crypto.randomUUID(), ts: Date.now() };
  const next = [entry, ...list].slice(0, 500);
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(EVT));
  return entry;
}

export function ackAlert(id: string) {
  const list = readAlerts().map((a) => (a.id === id ? { ...a, acknowledged: true } : a));
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent(EVT));
}

export function clearAlerts() {
  localStorage.setItem(KEY, "[]");
  window.dispatchEvent(new CustomEvent(EVT));
}

export function subscribeAlerts(cb: () => void) {
  const h = () => cb();
  window.addEventListener(EVT, h);
  window.addEventListener("storage", h);
  return () => {
    window.removeEventListener(EVT, h);
    window.removeEventListener("storage", h);
  };
}
