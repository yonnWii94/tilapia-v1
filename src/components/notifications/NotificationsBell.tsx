import { Bell, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotifications } from "@/contexts/NotificationsContext";
import { Link } from "react-router-dom";

export function NotificationsBell() {
  const { notifications, unread, markRead, markAllRead, clear } = useNotifications();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unread > 0 && <Badge className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[9px]">{unread}</Badge>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-3 border-b">
          <p className="font-semibold text-sm">Notifications</p>
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={markAllRead}><Check className="h-3 w-3" /></Button>
            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={clear}><Trash2 className="h-3 w-3" /></Button>
          </div>
        </div>
        <ScrollArea className="max-h-80">
          {notifications.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground text-center">Aucune notification</p>
          ) : notifications.map(n => (
            <div key={n.id} className={`p-3 border-b text-xs ${!n.read ? "bg-primary/5" : ""}`} onClick={() => markRead(n.id)}>
              <div className="flex justify-between gap-2">
                <p className="font-semibold">{n.title}</p>
                <Badge variant="outline" className="text-[9px]">{n.kind}</Badge>
              </div>
              <p className="text-muted-foreground mt-1">{n.message}</p>
              <div className="flex justify-between items-center mt-1">
                <span className="text-[9px] text-muted-foreground">{new Date(n.createdAt).toLocaleString("fr-FR")}</span>
                {n.link && <Link to={n.link} className="text-[10px] text-primary hover:underline">Voir →</Link>}
              </div>
            </div>
          ))}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
