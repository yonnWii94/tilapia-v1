import { useState, useEffect, useRef, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Truck, MapPin, Thermometer, Navigation, AlertTriangle, CheckCircle,
  Fuel, Clock, BarChart3, Eye, RefreshCw, Route,
} from "lucide-react";

const vehicules = [
  { id: "V-001", type: "Camion Frigo", plaque: "DK-2044-AA", conducteur: "Mamadou Diop", position: { lat: 14.72, lng: -17.24 }, vitesse: 65, carburant: 78, temp: -22.4, mission: "Dakar → Saint-Louis", statut: "en_route", eta: "14:30", tonnage: 8.5 },
  { id: "V-002", type: "Camion Frigo", plaque: "SL-8921-X", conducteur: "Ibrahima Sall", position: { lat: 14.42, lng: -16.97 }, vitesse: 45, carburant: 52, temp: 5.8, mission: "Mbour → Dakar", statut: "en_route", eta: "12:15", tonnage: 6.2 },
  { id: "V-003", type: "Chariot", plaque: "CH-001", conducteur: "Ousmane Wade", position: { lat: 14.69, lng: -17.44 }, vitesse: 0, carburant: 95, temp: -18.0, mission: "Entrepôt Zone A", statut: "chargement", eta: "—", tonnage: 2.0 },
  { id: "V-004", type: "Camion Frigo", plaque: "DK-102-LM", conducteur: "Cheikh Ndiaye", position: { lat: 15.12, lng: -16.45 }, vitesse: 72, carburant: 34, temp: -18.2, mission: "Dakar → Saint-Louis", statut: "en_route", eta: "15:45", tonnage: 5.8 },
  { id: "V-005", type: "Chariot", plaque: "CH-002", conducteur: "Abdou Sarr", position: { lat: 14.69, lng: -17.43 }, vitesse: 8, carburant: 60, temp: -20.1, mission: "Entrepôt Zone B", statut: "actif", eta: "—", tonnage: 1.5 },
];

const alertes = [
  { time: "14:22", vehicule: "V-002", type: "Température", message: "Temp. 5.8°C — Seuil dépassé (+2°C max)", severity: "high" },
  { time: "13:50", vehicule: "V-004", type: "Carburant", message: "Niveau carburant < 35% — Ravitaillement recommandé", severity: "medium" },
  { time: "12:30", vehicule: "V-003", type: "Info", message: "Chargement terminé — Prêt pour départ", severity: "low" },
];

export default function JumeauFlotte() {
  const [selectedVehicle, setSelectedVehicle] = useState("V-001");
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);

  const selected = vehicules.find((v) => v.id === selectedVehicle)!;

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
    import("leaflet").then((L) => {
      const map = L.default.map(mapRef.current!, { center: [14.7, -17.0], zoom: 8 });
      L.default.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OSM" }).addTo(map);

      vehicules.forEach((v) => {
        const color = v.statut === "en_route" ? "#3b82f6" : v.statut === "chargement" ? "#f59e0b" : "#22c55e";
        const icon = L.default.divIcon({
          className: "",
          html: `<div style="background:${color};color:white;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:bold;white-space:nowrap;">${v.id} ${v.type === "Chariot" ? "🏗️" : "🚛"}</div>`,
        });
        L.default.marker([v.position.lat, v.position.lng], { icon }).addTo(map).bindPopup(`<b>${v.id}</b><br/>${v.conducteur}<br/>${v.mission}`);
      });

      mapInstance.current = map;
    });
    return () => { mapInstance.current?.remove(); mapInstance.current = null; };
  }, []);

  const statutColor: Record<string, string> = { en_route: "bg-blue-100 text-blue-700", chargement: "bg-amber-100 text-amber-700", actif: "bg-emerald-100 text-emerald-700" };

  return (
    <div className="min-h-screen bg-white">
      <div className="p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Navigation className="h-7 w-7 text-primary" /> Jumeau Numérique — Suivi Flotte & Chariots
          </h1>
          <p className="text-sm text-muted-foreground">Tour de contrôle cartographique — Localisation et optimisation des trajets</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Véhicules actifs", value: "5/6", icon: Truck },
            { label: "En route", value: "3", icon: Route },
            { label: "Alertes", value: "2", icon: AlertTriangle },
            { label: "Tonnage total", value: "24 T", icon: BarChart3 },
            { label: "Temp. moy.", value: "-14.6°C", icon: Thermometer },
          ].map((kpi) => (
            <Card key={kpi.label} className="bg-white border">
              <CardContent className="p-3 flex items-center gap-3">
                <kpi.icon className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-lg font-bold text-foreground">{kpi.value}</p>
                  <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Liste véhicules */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm text-foreground">Flotte</h3>
            {vehicules.map((v) => (
              <button key={v.id} onClick={() => setSelectedVehicle(v.id)}
                className={`w-full text-left rounded-lg p-3 border transition-colors ${selectedVehicle === v.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-foreground">{v.id}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statutColor[v.statut]}`}>{v.statut}</span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">{v.conducteur} · {v.type}</p>
                <p className="text-[10px] text-muted-foreground">{v.mission}</p>
                <div className="flex items-center gap-3 mt-1 text-[10px]">
                  <span className="flex items-center gap-1"><Thermometer className="h-3 w-3" />{v.temp}°C</span>
                  <span className="flex items-center gap-1"><Fuel className="h-3 w-3" />{v.carburant}%</span>
                  <span className="flex items-center gap-1"><Navigation className="h-3 w-3" />{v.vitesse} km/h</span>
                </div>
              </button>
            ))}
          </div>

          {/* Carte */}
          <div className="lg:col-span-2">
            <div ref={mapRef} className="h-[400px] rounded-lg border" />

            {/* Détails véhicule sélectionné */}
            <Card className="mt-3 bg-white border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-foreground">{selected.id} — {selected.type}</h4>
                  <Badge variant="outline">{selected.plaque}</Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div><p className="text-[10px] text-muted-foreground">Conducteur</p><p className="font-medium">{selected.conducteur}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Mission</p><p className="font-medium">{selected.mission}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">ETA</p><p className="font-medium">{selected.eta}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Tonnage</p><p className="font-medium">{selected.tonnage} T</p></div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-3">
                  <div>
                    <p className="text-[10px] text-muted-foreground">Température</p>
                    <p className={`font-bold ${selected.temp > 0 ? "text-red-600" : "text-blue-600"}`}>{selected.temp}°C</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Carburant</p>
                    <Progress value={selected.carburant} className="h-2 mt-1" />
                    <p className="text-[10px] mt-0.5">{selected.carburant}%</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Vitesse</p>
                    <p className="font-bold text-foreground">{selected.vitesse} km/h</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Alertes */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-foreground">Alertes en cours</h3>
            {alertes.map((a, i) => (
              <Card key={i} className={`border ${a.severity === "high" ? "border-red-200 bg-red-50" : a.severity === "medium" ? "border-amber-200 bg-amber-50" : "border-border bg-white"}`}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className={`h-4 w-4 ${a.severity === "high" ? "text-red-600" : "text-amber-600"}`} />
                    <span className="text-xs font-semibold text-foreground">{a.vehicule}</span>
                    <span className="text-[10px] text-muted-foreground">{a.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{a.message}</p>
                </CardContent>
              </Card>
            ))}

            <h3 className="font-semibold text-sm text-foreground mt-4">Optimisation IA</h3>
            <Card className="border bg-blue-50">
              <CardContent className="p-3">
                <p className="text-xs text-foreground font-medium">💡 Route optimisée détectée</p>
                <p className="text-[10px] text-muted-foreground mt-1">V-001 peut économiser 12L de carburant en passant par Thiès au lieu de la N1 directe.</p>
                <Button size="sm" className="mt-2 w-full text-xs">Appliquer suggestion</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
