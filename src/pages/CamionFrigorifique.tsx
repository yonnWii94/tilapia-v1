import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Truck, Snowflake, Thermometer, MapPin, Calendar, Radio, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { useAuditLog } from "@/contexts/AuditLogContext";
import { pushAlert } from "@/lib/geofenceAlerts";
import { Link } from "react-router-dom";

interface Camion {
  id: string; immat: string; chauffeur: string; tempC: number; tempMax: number;
  capaciteKg: number; chargeKg: number; pos: [number, number]; status: "dispo" | "en_route" | "maintenance";
  geofence: { center: [number, number]; radiusM: number };
}

const initial: Camion[] = [
  { id: "c1", immat: "DK-2024-AB", chauffeur: "Babacar Sy", tempC: -2, tempMax: 0, capaciteKg: 2000, chargeKg: 1200, pos: [14.69, -17.44], status: "en_route", geofence: { center: [14.69, -17.44], radiusM: 15000 } },
  { id: "c2", immat: "TH-4521-MB", chauffeur: "Omar Ndiaye", tempC: -4, tempMax: -2, capaciteKg: 1500, chargeKg: 0, pos: [14.41, -16.97], status: "dispo", geofence: { center: [14.41, -16.97], radiusM: 20000 } },
  { id: "c3", immat: "SL-9982-CD", chauffeur: "Pape Diouf", tempC: 1, tempMax: 0, capaciteKg: 3000, chargeKg: 800, pos: [16.01, -16.49], status: "en_route", geofence: { center: [16.01, -16.49], radiusM: 25000 } },
];

function distM(a: [number, number], b: [number, number]) {
  const R = 6371000;
  const dLat = (b[0] - a[0]) * Math.PI / 180;
  const dLon = (b[1] - a[1]) * Math.PI / 180;
  const lat1 = a[0] * Math.PI / 180, lat2 = b[0] * Math.PI / 180;
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export default function CamionFrigorifique() {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.CircleMarker>>({});
  const [camions, setCamions] = useState<Camion[]>(initial);
  const [sel, setSel] = useState<Camion | null>(initial[0]);
  const [live, setLive] = useState(true);
  const [alerts, setAlerts] = useState<{ id: string; immat: string; msg: string; kind: "geo" | "temp"; ts: number }[]>([]);
  const { log } = useAuditLog();

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current).setView([14.7, -16.8], 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OSM" }).addTo(map);
    mapRef.current = map;
    initial.forEach(c => {
      const color = c.status === "dispo" ? "#10b981" : c.status === "en_route" ? "#0ea5e9" : "#ef4444";
      const m = L.circleMarker(c.pos, { radius: 12, color, fillColor: color, fillOpacity: 0.6, weight: 2 }).addTo(map);
      L.circle(c.geofence.center, { radius: c.geofence.radiusM, color: "#0ea5e9", fillOpacity: 0.04, weight: 1, dashArray: "4 4" }).addTo(map);
      m.bindPopup(`<b>${c.immat}</b><br/>${c.chauffeur}<br/>${c.tempC}°C · ${c.chargeKg}/${c.capaciteKg}kg`);
      m.on("click", () => setSel(c));
      markersRef.current[c.id] = m;
    });
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => {
      setCamions(prev => prev.map(c => {
        if (c.status !== "en_route") return c;
        const dLat = (Math.random() - 0.4) * 0.01;
        const dLng = (Math.random() - 0.4) * 0.01;
        const newPos: [number, number] = [c.pos[0] + dLat, c.pos[1] + dLng];
        const newTemp = +(c.tempC + (Math.random() - 0.5) * 0.6).toFixed(1);
        const d = distM(newPos, c.geofence.center);
        if (d > c.geofence.radiusM) {
          setAlerts(a => [{ id: crypto.randomUUID(), immat: c.immat, kind: "geo" as const, msg: `Hors zone (${Math.round(d/1000)}km)`, ts: Date.now() }, ...a].slice(0, 30));
          log({ actor: "system", domain: "gps", action: "geofence_breach_camion", target: c.immat, comment: `dist=${Math.round(d)}m` });
          pushAlert({ source: "camion", kind: "geo", subject: c.immat, severity: "warning", message: `Hors zone géorepérage (${Math.round(d/1000)}km)`, lat: newPos[0], lng: newPos[1] });
          toast.warning(`${c.immat}: hors zone`);
        }
        if (newTemp > c.tempMax) {
          setAlerts(a => [{ id: crypto.randomUUID(), immat: c.immat, kind: "temp" as const, msg: `Température critique ${newTemp}°C (max ${c.tempMax}°C)`, ts: Date.now() }, ...a].slice(0, 30));
          log({ actor: "system", domain: "gps", action: "temp_critical", target: c.immat, comment: `temp=${newTemp}` });
          pushAlert({ source: "camion", kind: "temp", subject: c.immat, severity: "critical", message: `Température ${newTemp}°C > max ${c.tempMax}°C`, lat: newPos[0], lng: newPos[1] });
        }
        const mk = markersRef.current[c.id];
        if (mk) mk.setLatLng(newPos);
        return { ...c, pos: newPos, tempC: newTemp };
      }));
    }, 3500);
    return () => clearInterval(t);
  }, [live, log]);

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Truck className="h-6 w-6 text-primary" /> Camions Frigorifiques Mobiles</h1>
          <p className="text-sm text-muted-foreground">GPS live · alertes température & géorepérage</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/geofence-alerts" className="text-xs text-primary underline">Historique alertes →</Link>
          <Radio className={`h-4 w-4 ${live ? "text-emerald-500 animate-pulse" : "text-muted-foreground"}`} />
          <Switch checked={live} onCheckedChange={setLive} />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          <div ref={ref} style={{ height: 500 }} className="rounded-lg border" />
          {alerts.length > 0 && (
            <Card className="border-amber-300 bg-amber-50">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-amber-900"><ShieldAlert className="h-4 w-4" />Alertes ({alerts.length})</CardTitle></CardHeader>
              <CardContent className="space-y-1 max-h-[150px] overflow-auto text-xs">
                {alerts.map(a => (
                  <div key={a.id} className="flex justify-between border-b border-amber-200 pb-1">
                    <span><Badge variant="outline" className="mr-1 text-[9px]">{a.kind}</Badge><b>{a.immat}</b> · {a.msg}</span>
                    <span className="text-muted-foreground">{new Date(a.ts).toLocaleTimeString("fr-FR")}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
        <div className="space-y-3">
          {sel && (
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{sel.immat}</p>
                  <Badge>{sel.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">Chauffeur: {sel.chauffeur}</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1"><Thermometer className={`h-3 w-3 ${sel.tempC > sel.tempMax ? "text-red-500" : "text-sky-500"}`} /> {sel.tempC}°C / max {sel.tempMax}°C</div>
                  <div className="flex items-center gap-1"><Snowflake className="h-3 w-3 text-sky-500" /> {sel.tempC <= sel.tempMax ? "Froid OK" : "Critique"}</div>
                  <div className="col-span-2">Charge: {sel.chargeKg}/{sel.capaciteKg} kg</div>
                </div>
                <Button size="sm" className="w-full" onClick={() => toast.success("Réservation envoyée")}>
                  <Calendar className="h-3 w-3 mr-1" />Réserver un créneau
                </Button>
              </CardContent>
            </Card>
          )}
          {camions.map(c => (
            <Card key={c.id} className={`cursor-pointer ${sel?.id === c.id ? "border-primary" : ""}`} onClick={() => setSel(c)}>
              <CardContent className="p-3 text-xs">
                <div className="flex justify-between"><span className="font-semibold">{c.immat}</span><Badge variant="outline" className={c.tempC > c.tempMax ? "text-red-600" : ""}>{c.tempC}°C</Badge></div>
                <p className="text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="h-3 w-3" />{c.chauffeur}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
