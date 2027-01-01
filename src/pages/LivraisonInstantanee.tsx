import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Zap, Clock, MapPin, Package, CheckCircle2, Truck, PackageCheck } from "lucide-react";
import { toast } from "sonner";

interface Livreur { id: string; nom: string; pos: [number, number]; }
const livreurs: Livreur[] = [
  { id: "l1", nom: "Aliou", pos: [14.692, -17.442] },
  { id: "l2", nom: "Bineta", pos: [14.702, -17.435] },
  { id: "l3", nom: "Cheikh", pos: [14.682, -17.452] },
];

type Status = "preparation" | "collecte" | "en_route" | "livre";
const steps: { key: Status; label: string; icon: typeof Package }[] = [
  { key: "preparation", label: "Préparation", icon: Package },
  { key: "collecte", label: "Collecté", icon: PackageCheck },
  { key: "en_route", label: "En route", icon: Truck },
  { key: "livre", label: "Livré", icon: CheckCircle2 },
];

// dest = Dakar centre par défaut
const destFromAddress = (): [number, number] => [14.70 + (Math.random() - 0.5) * 0.03, -17.45 + (Math.random() - 0.5) * 0.03];

export default function LivraisonInstantanee() {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const driverMarkerRef = useRef<L.CircleMarker | null>(null);
  const destMarkerRef = useRef<L.Marker | null>(null);

  const [adresse, setAdresse] = useState("");
  const [poids, setPoids] = useState("2");
  const [commande, setCommande] = useState<{ livreur: Livreur; etaMin: number; distKm: number; dest: [number, number] } | null>(null);
  const [status, setStatus] = useState<Status>("preparation");
  const [coords, setCoords] = useState<[number, number][]>([]);
  const [coordIdx, setCoordIdx] = useState(0);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current).setView([14.69, -17.44], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OSM" }).addTo(map);
    mapRef.current = map;
    livreurs.forEach(l => {
      L.circleMarker(l.pos, { radius: 9, color: "#0ea5e9", fillOpacity: 0.6 }).addTo(map).bindPopup(`${l.nom}`);
    });
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  // animation driver along route
  useEffect(() => {
    if (status !== "en_route" || coords.length === 0) return;
    const t = setInterval(() => {
      setCoordIdx(i => {
        const ni = i + 1;
        if (ni >= coords.length) {
          setStatus("livre");
          toast.success("Colis livré 🎉");
          return i;
        }
        driverMarkerRef.current?.setLatLng(coords[ni]);
        return ni;
      });
    }, 400);
    return () => clearInterval(t);
  }, [status, coords]);

  const commander = async () => {
    if (!adresse) { toast.error("Adresse requise"); return; }
    if (!mapRef.current) return;
    const best = livreurs[Math.floor(Math.random() * livreurs.length)];
    const dest = destFromAddress();
    toast.info("Calcul d'itinéraire...");
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${best.pos[1]},${best.pos[0]};${dest[1]},${dest[0]}?overview=full&geometries=geojson`;
      const r = await fetch(url);
      const j = await r.json();
      const route = j.routes?.[0];
      if (!route) throw new Error("no route");
      const distKm = +(route.distance / 1000).toFixed(1);
      const etaMin = Math.max(1, Math.round(route.duration / 60));
      const pts: [number, number][] = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);

      // clear old
      if (routeLayerRef.current) routeLayerRef.current.remove();
      if (driverMarkerRef.current) driverMarkerRef.current.remove();
      if (destMarkerRef.current) destMarkerRef.current.remove();

      routeLayerRef.current = L.polyline(pts, { color: "#0ea5e9", weight: 4, opacity: 0.7 }).addTo(mapRef.current);
      destMarkerRef.current = L.marker(dest).addTo(mapRef.current).bindPopup(`Destination: ${adresse}`);
      driverMarkerRef.current = L.circleMarker(best.pos, { radius: 10, color: "#10b981", fillColor: "#10b981", fillOpacity: 0.9 }).addTo(mapRef.current);
      mapRef.current.fitBounds(L.latLngBounds(pts), { padding: [40, 40] });

      setCoords(pts);
      setCoordIdx(0);
      setCommande({ livreur: best, etaMin, distKm, dest });
      setStatus("preparation");
      toast.success(`${best.nom} assigné · ETA ${etaMin}min · ${distKm}km`);
    } catch {
      toast.error("Routing indisponible, fallback estimé");
      setCommande({ livreur: best, etaMin: 15, distKm: 5, dest });
    }
  };

  const nextStep = () => {
    setStatus(s => {
      if (s === "preparation") return "collecte";
      if (s === "collecte") return "en_route";
      if (s === "en_route") return "livre";
      return s;
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Zap className="h-6 w-6 text-primary" /> Livraison Instantanée</h1>
        <p className="text-sm text-muted-foreground">ETA via OSRM · suivi temps réel</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          <div ref={ref} style={{ height: 450 }} className="rounded-lg border" />
          {commande && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Suivi commande</CardTitle></CardHeader>
              <CardContent>
                <div className="flex justify-between gap-2">
                  {steps.map((s, i) => {
                    const currentIdx = steps.findIndex(x => x.key === status);
                    const done = i <= currentIdx;
                    const Ico = s.icon;
                    return (
                      <div key={s.key} className="flex-1 flex flex-col items-center text-center">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                          <Ico className="h-4 w-4" />
                        </div>
                        <p className={`text-[11px] mt-1 ${done ? "font-semibold" : "text-muted-foreground"}`}>{s.label}</p>
                        {i < steps.length - 1 && <div className={`absolute h-0.5 ${done ? "bg-primary" : "bg-muted"}`} />}
                      </div>
                    );
                  })}
                </div>
                {status !== "livre" && <Button size="sm" className="w-full mt-3" onClick={nextStep}>Étape suivante →</Button>}
              </CardContent>
            </Card>
          )}
        </div>
        <Card>
          <CardContent className="p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold">Adresse de livraison</label>
              <Input value={adresse} onChange={e => setAdresse(e.target.value)} placeholder="Quartier, rue…" />
            </div>
            <div>
              <label className="text-xs font-semibold">Poids estimé (kg)</label>
              <Input type="number" value={poids} onChange={e => setPoids(e.target.value)} />
            </div>
            <Button onClick={commander} className="w-full"><Package className="h-3 w-3 mr-1" />Commander</Button>
            {commande && (
              <Card className="bg-primary/5 border-primary">
                <CardContent className="p-3 text-xs space-y-1">
                  <p className="font-semibold flex items-center gap-1"><Clock className="h-3 w-3" />Livreur: {commande.livreur.nom}</p>
                  <p>ETA: <b>{commande.etaMin} min</b> · {commande.distKm} km</p>
                  <Badge>{status}</Badge>
                </CardContent>
              </Card>
            )}
            <div className="border-t pt-2">
              <p className="text-xs font-semibold mb-1">Livreurs disponibles</p>
              {livreurs.map(l => (
                <div key={l.id} className="flex justify-between text-xs py-1">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{l.nom}</span>
                  <Badge variant="outline">Libre</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
