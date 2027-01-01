import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Users, Phone, Star, MapPin, Radio, ShieldAlert, Bell } from "lucide-react";
import { toast } from "sonner";
import { useAuditLog } from "@/contexts/AuditLogContext";
import { pushAlert } from "@/lib/geofenceAlerts";
import { Link } from "react-router-dom";

interface Vendeur {
  id: string; nom: string; tel: string; specialite: string; note: number; pos: [number, number]; enLigne: boolean; rayon: string;
  geofence: { center: [number, number]; radiusM: number };
}

const initial: Vendeur[] = [
  { id: "v1", nom: "Modou - Thiof Frais", tel: "+221 77 100 10 10", specialite: "Thiof, Mérou", note: 4.7, pos: [14.69, -17.44], enLigne: true, rayon: "Plateau", geofence: { center: [14.69, -17.44], radiusM: 800 } },
  { id: "v2", nom: "Aïda - Sardines", tel: "+221 77 200 20 20", specialite: "Sardines, Yaboy", note: 4.5, pos: [14.70, -17.45], enLigne: true, rayon: "Médina", geofence: { center: [14.70, -17.45], radiusM: 600 } },
  { id: "v3", nom: "Lamine - Crevettes", tel: "+221 77 300 30 30", specialite: "Crevettes, Crabes", note: 4.8, pos: [14.71, -17.46], enLigne: false, rayon: "Almadies", geofence: { center: [14.71, -17.46], radiusM: 900 } },
  { id: "v4", nom: "Khady - Capitaine", tel: "+221 77 400 40 40", specialite: "Capitaine, Sole", note: 4.6, pos: [14.68, -17.43], enLigne: true, rayon: "Liberté 6", geofence: { center: [14.68, -17.43], radiusM: 700 } },
];

// haversine meters
function distM(a: [number, number], b: [number, number]) {
  const R = 6371000;
  const dLat = (b[0] - a[0]) * Math.PI / 180;
  const dLon = (b[1] - a[1]) * Math.PI / 180;
  const lat1 = a[0] * Math.PI / 180, lat2 = b[0] * Math.PI / 180;
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export default function VendeursAmbulants() {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, { m: L.CircleMarker; g: L.Circle }>>({});
  const [vendeurs, setVendeurs] = useState<Vendeur[]>(initial);
  const [sel, setSel] = useState<Vendeur | null>(initial[0]);
  const [live, setLive] = useState(true);
  const [alerts, setAlerts] = useState<{ id: string; vendeur: string; msg: string; ts: number }[]>([]);
  const { log } = useAuditLog();

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current).setView([14.69, -17.44], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OSM" }).addTo(map);
    mapRef.current = map;
    initial.forEach(v => {
      const color = v.enLigne ? "#10b981" : "#94a3b8";
      const m = L.circleMarker(v.pos, { radius: 11, color, fillColor: color, fillOpacity: 0.7, weight: 2 }).addTo(map);
      const g = L.circle(v.geofence.center, { radius: v.geofence.radiusM, color: "#0ea5e9", fillOpacity: 0.05, weight: 1, dashArray: "4 4" }).addTo(map);
      m.bindPopup(`<b>${v.nom}</b><br/>${v.specialite}<br/>${v.tel}`);
      m.on("click", () => setSel(v));
      markersRef.current[v.id] = { m, g };
    });
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => {
      setVendeurs(prev => prev.map(v => {
        if (!v.enLigne) return v;
        const dLat = (Math.random() - 0.5) * 0.002;
        const dLng = (Math.random() - 0.5) * 0.002;
        const newPos: [number, number] = [v.pos[0] + dLat, v.pos[1] + dLng];
        const d = distM(newPos, v.geofence.center);
        if (d > v.geofence.radiusM) {
          setAlerts(a => [{ id: crypto.randomUUID(), vendeur: v.nom, msg: `Hors zone (${Math.round(d)}m)`, ts: Date.now() }, ...a].slice(0, 20));
          log({ actor: "system", domain: "gps", action: "geofence_breach", target: v.nom, comment: `dist=${Math.round(d)}m` });
          pushAlert({ source: "vendeur", kind: "geo", subject: v.nom, severity: "warning", message: `Hors zone géorepérage (${Math.round(d)}m)`, lat: newPos[0], lng: newPos[1] });
          toast.warning(`${v.nom}: hors zone géorepérage`);
        }
        const mk = markersRef.current[v.id];
        if (mk) mk.m.setLatLng(newPos);
        return { ...v, pos: newPos };
      }));
    }, 3000);
    return () => clearInterval(t);
  }, [live, log]);

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="h-6 w-6 text-primary" /> Vendeurs Ambulants Géolocalisés</h1>
          <p className="text-sm text-muted-foreground">GPS temps réel · alertes géorepérage</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/geofence-alerts" className="text-xs text-primary underline">Historique alertes →</Link>
          <Radio className={`h-4 w-4 ${live ? "text-emerald-500 animate-pulse" : "text-muted-foreground"}`} />
          <span className="text-xs">Suivi live</span>
          <Switch checked={live} onCheckedChange={setLive} />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          <div ref={ref} style={{ height: 500 }} className="rounded-lg border" />
          {alerts.length > 0 && (
            <Card className="border-amber-300 bg-amber-50">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-amber-900"><ShieldAlert className="h-4 w-4" />Alertes géorepérage ({alerts.length})</CardTitle></CardHeader>
              <CardContent className="space-y-1 max-h-[150px] overflow-auto text-xs">
                {alerts.map(a => (
                  <div key={a.id} className="flex justify-between border-b border-amber-200 pb-1">
                    <span><Bell className="h-3 w-3 inline mr-1" /><b>{a.vendeur}</b> · {a.msg}</span>
                    <span className="text-muted-foreground">{new Date(a.ts).toLocaleTimeString("fr-FR")}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
        <div className="space-y-2">
          {vendeurs.map(v => (
            <Card key={v.id} className={`cursor-pointer ${sel?.id === v.id ? "border-primary" : ""}`} onClick={() => setSel(v)}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-sm">{v.nom}</p>
                    <p className="text-xs text-muted-foreground">{v.specialite}</p>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{v.rayon} · zone {v.geofence.radiusM}m</p>
                  </div>
                  <Badge variant={v.enLigne ? "default" : "secondary"} className="text-[9px]">{v.enLigne ? "En ligne" : "Hors ligne"}</Badge>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="flex items-center gap-1 text-xs"><Star className="h-3 w-3 fill-amber-500 text-amber-500" />{v.note}</span>
                  <Button size="sm" variant="outline" className="h-7 text-xs"><Phone className="h-3 w-3 mr-1" />Appeler</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
