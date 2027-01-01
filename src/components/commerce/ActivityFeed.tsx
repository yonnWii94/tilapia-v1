import { Link } from "react-router-dom";
import { Activity, ArrowRight, UserRound } from "lucide-react";
import { useNotifications } from "@/contexts/NotificationsContext";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ROLE_LABEL: Record<string, string> = {
  client: "Client",
  vendeur: "Vendeur",
  mareyeur: "Mareyeur",
  pecheur: "Pêcheur",
  transporteur: "Transporteur",
  admin_central: "Administration",
};

export default function ActivityFeed({ limit = 6, title = "Activité partagée" }: { limit?: number; title?: string }) {
  const { notifications } = useNotifications();
  const activities = notifications.filter(n => n.category === "commerce").slice(0, limit);
  return <Card className="overflow-hidden">
    <CardHeader className="border-b bg-muted/30 py-4">
      <CardTitle className="flex items-center gap-2 text-base"><Activity className="h-5 w-5 text-primary" />{title}</CardTitle>
      <p className="text-xs text-muted-foreground">Les actions des autres profils apparaissent ici dès qu’elles vous concernent.</p>
    </CardHeader>
    <CardContent className="p-0">
      {!activities.length && <p className="p-6 text-sm text-muted-foreground">Aucune activité commerciale pour le moment.</p>}
      {activities.map(n => <div key={n.id} className="flex gap-3 border-b p-4 last:border-0 hover:bg-muted/30">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><UserRound className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold">{n.title}</p>
            {n.actorRole && <Badge variant="outline" className="text-[10px]">{ROLE_LABEL[n.actorRole] ?? n.actorRole}</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">{n.message}</p>
          <p className="text-xs text-muted-foreground">{n.actorName} · {new Date(n.createdAt).toLocaleString("fr-FR")}</p>
        </div>
        {n.link && <Link to={n.link} aria-label={`Ouvrir ${n.title}`} className="self-center text-primary"><ArrowRight className="h-4 w-4" /></Link>}
      </div>)}
    </CardContent>
  </Card>;
}
