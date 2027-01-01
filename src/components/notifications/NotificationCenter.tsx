import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, X, AlertTriangle, ShoppingCart, Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/contexts/NotificationsContext";

const kindIcons = { success: Check, warning: AlertTriangle, info: ShoppingCart, rh: Info, diamniadio: Info, heritage: Info };

function relativeTime(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "À l’instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  return new Date(value).toLocaleDateString("fr-FR");
}

export function NotificationCenter({ className }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unread, markRead, markAllRead, remove } = useNotifications();

  return <div className={cn("relative", className)}>
    <Button aria-label={`Notifications, ${unread} non lues`} variant="ghost" size="icon" className="relative" onClick={() => setIsOpen(!isOpen)}>
      <Bell className="h-5 w-5" />
      {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{unread}</span>}
    </Button>
    {isOpen && <>
      <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
      <div className="absolute right-0 top-full z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-xl border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b p-4">
          <div><h3 className="font-semibold">Notifications</h3><p className="text-xs text-muted-foreground">Activité de vos commandes et partenaires</p></div>
          {unread > 0 && <Button variant="ghost" size="sm" className="text-xs" onClick={markAllRead}>Tout marquer lu</Button>}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {!notifications.length && <div className="p-8 text-center text-sm text-muted-foreground"><Bell className="mx-auto mb-2 h-8 w-8 opacity-30" />Aucune notification pour votre profil</div>}
          {notifications.map(n => {
            const Icon = kindIcons[n.kind] ?? Bell;
            return <div key={n.id} className={cn("group flex gap-3 border-b p-4 hover:bg-muted/50", !n.read && "bg-primary/5")} onClick={() => markRead(n.id)}>
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", n.urgent ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary")}><Icon className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{n.title}{n.urgent && <AlertTriangle className="ml-1 inline h-3 w-3 text-destructive" />}</p>
                  <button aria-label={`Masquer ${n.title}`} onClick={e => { e.stopPropagation(); remove(n.id); }} className="opacity-60 hover:opacity-100"><X className="h-4 w-4" /></button>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{n.message}</p>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{relativeTime(n.createdAt)}</span>
                  {n.link && <Link to={n.link} onClick={() => setIsOpen(false)} className="font-medium text-primary hover:underline">Ouvrir →</Link>}
                </div>
              </div>
              {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />}
            </div>;
          })}
        </div>
        <div className="border-t p-3"><Button asChild variant="ghost" className="w-full text-sm"><Link to="/alertes" onClick={() => setIsOpen(false)}>Voir toutes les notifications</Link></Button></div>
      </div>
    </>}
  </div>;
}
