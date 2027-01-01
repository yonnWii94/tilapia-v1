import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, MapPin, ShoppingCart, Gavel, CreditCard, CheckCheck, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { readAlerts, ackAlert, clearAlerts, type GeofenceAlert } from "@/lib/geofenceAlerts";
import { useNotifications } from "@/contexts/NotificationsContext";
import { NAV_MODULES } from "@/data/navModules";
import { clearModuleBadge, useNavBadges } from "@/hooks/useNavBadges";
import { toast } from "sonner";

type UnifiedAlert = {
  id: string;
  kind: "geofence" | "notif" | "module";
  title: string;
  message: string;
  ts: number;
  read: boolean;
  link?: string;
  icon: typeof Bell;
  color: string;
  raw?: GeofenceAlert;
};

const KIND_META: Record<string, { icon: typeof Bell; color: string; label: string }> = {
  geofence: { icon: MapPin, color: "text-orange-500", label: "Géorepérage" },
  sale: { icon: ShoppingCart, color: "text-emerald-500", label: "Vente" },
  auction: { icon: Gavel, color: "text-amber-500", label: "Enchère" },
  payment: { icon: CreditCard, color: "text-blue-500", label: "Paiement" },
  default: { icon: Bell, color: "text-primary", label: "Alerte" },
};

export default function AlertsCenter() {
  const navigate = useNavigate();
  const { notifications, markRead, markAllRead, remove } = useNotifications();
  const badges = useNavBadges();

  const unified: UnifiedAlert[] = useMemo(() => {
    const geo: UnifiedAlert[] = readAlerts().map((a) => ({
      id: a.id,
      kind: "geofence",
      title: `${a.source === "camion" ? "🚛" : "🧺"} ${a.subject} — ${a.kind.toUpperCase()}`,
      message: a.message || "",
      ts: a.ts,
      read: !!a.acknowledged,
      link: "/geofence-alerts",
      icon: MapPin,
      color: KIND_META.geofence.color,
      raw: a,
    }));
    const notif: UnifiedAlert[] = notifications.map((n) => {
      const meta = KIND_META[n.kind] || KIND_META.default;
      return {
        id: n.id,
        kind: "notif",
        title: n.title,
        message: n.message,
        ts: new Date(n.createdAt).getTime(),
        read: n.read,
        link: n.link,
        icon: meta.icon,
        color: meta.color,
      };
    });
    const modu: UnifiedAlert[] = NAV_MODULES.filter((m) => badges[m.id] > 0).map((m) => ({
      id: `mod-${m.id}`,
      kind: "module",
      title: `${m.emoji} ${m.label}`,
      message: `${badges[m.id]} nouvel(le)(s) alerte(s) sur ${m.label}`,
      ts: Date.now(),
      read: false,
      link: m.to,
      icon: Bell,
      color: "text-primary",
    }));
    return [...geo, ...notif, ...modu].sort((a, b) => b.ts - a.ts);
  }, [notifications, badges]);

  const unread = unified.filter((a) => !a.read).length;

  const handleOpen = (a: UnifiedAlert) => {
    if (a.kind === "geofence" && a.raw) ackAlert(a.raw.id);
    if (a.kind === "notif") markRead(a.id);
    if (a.kind === "module") {
      const modId = a.id.replace("mod-", "");
      clearModuleBadge(modId);
    }
    if (a.link) navigate(a.link);
  };

  const markAll = () => {
    readAlerts().forEach((a) => !a.acknowledged && ackAlert(a.id));
    markAllRead();
    NAV_MODULES.forEach((m) => badges[m.id] > 0 && clearModuleBadge(m.id));
    toast.success("Toutes les alertes marquées comme lues");
  };

  const clearAll = () => {
    clearAlerts();
    notifications.forEach((n) => remove(n.id));
    NAV_MODULES.forEach((m) => badges[m.id] > 0 && clearModuleBadge(m.id));
    toast.success("Historique vidé");
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Bell className="h-7 w-7 text-primary" /> Centre d'alertes
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {unread} non lues · {unified.length} au total (géorepérage, ventes, enchères, paiements).
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={markAll} className="gap-2">
            <CheckCheck className="h-4 w-4" /> Tout marquer lu
          </Button>
          <Button variant="destructive" onClick={clearAll} className="gap-2">
            <Trash2 className="h-4 w-4" /> Vider
          </Button>
        </div>
      </div>

      {unified.length === 0 ? (
        <Card className="p-10 text-center text-muted-foreground">
          <Bell className="h-10 w-10 mx-auto mb-3 opacity-30" />
          Aucune alerte pour le moment.
        </Card>
      ) : (
        <div className="space-y-2">
          {unified.map((a) => {
            const Icon = a.icon;
            return (
              <Card
                key={a.id}
                onClick={() => handleOpen(a)}
                className={`p-4 flex items-start gap-3 cursor-pointer hover:bg-muted/40 transition-colors ${!a.read ? "border-primary/40 bg-primary/5" : ""}`}
              >
                <div className={`h-10 w-10 rounded-xl bg-muted flex items-center justify-center shrink-0 ${a.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-foreground text-sm">{a.title}</div>
                    {!a.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{a.message}</div>
                  <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">
                    {new Date(a.ts).toLocaleString("fr-FR")}
                  </div>
                </div>
                {a.link && <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
