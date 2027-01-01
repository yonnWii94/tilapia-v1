import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldAlert, BellRing, MapPin, Truck, Users, Trash2, CheckCircle2, Download, Search } from "lucide-react";
import { readAlerts, subscribeAlerts, ackAlert, clearAlerts, type GeofenceAlert } from "@/lib/geofenceAlerts";
import { toast } from "sonner";

export default function GeofenceAlerts() {
  const [alerts, setAlerts] = useState<GeofenceAlert[]>([]);
  const [q, setQ] = useState("");
  const [src, setSrc] = useState<string>("all");
  const [sev, setSev] = useState<string>("all");
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    setAlerts(readAlerts());
    return subscribeAlerts(() => setAlerts(readAlerts()));
  }, []);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
    const m = L.map(mapRef.current, { center: [14.7, -16.8], zoom: 7 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OSM" }).addTo(m);
    layerRef.current = L.layerGroup().addTo(m);
    mapInstance.current = m;
    return () => { m.remove(); mapInstance.current = null; };
  }, []);

  useEffect(() => {
    if (!layerRef.current) return;
    layerRef.current.clearLayers();
    alerts.forEach((a) => {
      if (a.lat == null || a.lng == null) return;
      const color = a.severity === "critical" ? "#dc2626" : a.severity === "warning" ? "#f59e0b" : "#0ea5e9";
      const mk = L.circleMarker([a.lat, a.lng], { radius: 8, color, fillColor: color, fillOpacity: 0.7 });
      mk.bindPopup(`<b>${a.subject}</b><br/>${a.message}<br/><small>${new Date(a.ts).toLocaleString("fr-FR")}</small>`);
      layerRef.current!.addLayer(mk);
    });
  }, [alerts]);

  const filtered = alerts.filter(
    (a) =>
      (src === "all" || a.source === src) &&
      (sev === "all" || a.severity === sev) &&
      (q === "" || a.subject.toLowerCase().includes(q.toLowerCase()) || a.message.toLowerCase().includes(q.toLowerCase()))
  );

  const exportCsv = () => {
    const rows = [["id", "source", "kind", "subject", "severity", "message", "ts"]];
    filtered.forEach((a) => rows.push([a.id, a.source, a.kind, a.subject, a.severity, a.message, new Date(a.ts).toISOString()]));
    const blob = new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `alertes-georeperage-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Export CSV téléchargé");
  };

  const counts = {
    total: alerts.length,
    critical: alerts.filter((a) => a.severity === "critical").length,
    warning: alerts.filter((a) => a.severity === "warning").length,
    open: alerts.filter((a) => !a.acknowledged).length,
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-primary" /> Alertes de Géorepérage
          </h1>
          <p className="text-sm text-muted-foreground">Temps réel · historique consultable · vendeurs & camions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCsv} className="gap-1.5"><Download className="h-3 w-3" /> Export CSV</Button>
          <Button variant="outline" size="sm" onClick={() => { clearAlerts(); toast.success("Historique vidé"); }} className="gap-1.5 text-destructive"><Trash2 className="h-3 w-3" /> Vider</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total alertes", value: counts.total, icon: BellRing, c: "text-primary" },
          { label: "Critiques", value: counts.critical, icon: ShieldAlert, c: "text-destructive" },
          { label: "Avertissements", value: counts.warning, icon: ShieldAlert, c: "text-amber-500" },
          { label: "Non traitées", value: counts.open, icon: CheckCircle2, c: "text-emerald-600" },
        ].map((k) => (
          <Card key={k.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <k.icon className={`h-7 w-7 ${k.c}`} />
              <div><p className="text-xl font-bold">{k.value}</p><p className="text-xs text-muted-foreground">{k.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="map">
        <TabsList>
          <TabsTrigger value="map"><MapPin className="h-3 w-3 mr-1" /> Carte live</TabsTrigger>
          <TabsTrigger value="list"><BellRing className="h-3 w-3 mr-1" /> Historique</TabsTrigger>
        </TabsList>

        <TabsContent value="map">
          <Card><CardContent className="p-3"><div ref={mapRef} style={{ height: 500 }} className="rounded-lg border" /></CardContent></Card>
        </TabsContent>

        <TabsContent value="list" className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Rechercher..." className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Select value={src} onValueChange={setSrc}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Source" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes sources</SelectItem>
                <SelectItem value="vendeur">Vendeurs</SelectItem>
                <SelectItem value="camion">Camions</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sev} onValueChange={setSev}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Sévérité" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes</SelectItem>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="warning">Avertissement</SelectItem>
                <SelectItem value="critical">Critique</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filtered.length === 0 && (
            <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">Aucune alerte. Activez le suivi sur les pages Vendeurs ou Camions.</CardContent></Card>
          )}

          {filtered.map((a) => (
            <Card key={a.id} className={a.acknowledged ? "opacity-60" : ""}>
              <CardContent className="p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {a.source === "vendeur" ? <Users className="h-5 w-5 text-primary" /> : <Truck className="h-5 w-5 text-primary" />}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{a.subject}</p>
                    <p className="text-xs text-muted-foreground truncate">{a.message}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(a.ts).toLocaleString("fr-FR")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={a.severity === "critical" ? "destructive" : a.severity === "warning" ? "secondary" : "outline"} className="text-[10px]">{a.severity}</Badge>
                  <Badge variant="outline" className="text-[10px]">{a.kind}</Badge>
                  {!a.acknowledged && (
                    <Button size="sm" variant="ghost" className="h-7" onClick={() => ackAlert(a.id)}>
                      <CheckCircle2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
