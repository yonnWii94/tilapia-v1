import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Truck, MapPin, Thermometer, Navigation, Clock, Package, Star,
  CheckCircle, XCircle, Phone, MessageSquare, AlertTriangle,
  Fuel, Route, Shield, Award, Bell, Eye
} from "lucide-react";

interface MissionDisponible {
  id: string;
  type: string;
  origin: string;
  destination: string;
  originPos: { lat: number; lng: number };
  destPos: { lat: number; lng: number };
  produit: string;
  tonnage: number;
  tempRequise: number;
  prixFCFA: number;
  distance: number;
  urgence: "normale" | "urgente" | "critique";
  demandeur: string;
  demandeurType: string;
}

const missionsDisponibles: MissionDisponible[] = [
  { id: "1", type: "Livraison glace", origin: "Usine Glace Dakar", destination: "Quai Soumbédioune", originPos: { lat: 14.72, lng: -17.46 }, destPos: { lat: 14.68, lng: -17.47 }, produit: "Glace en blocs", tonnage: 3, tempRequise: -5, prixFCFA: 45000, distance: 8, urgence: "urgente", demandeur: "Moussa Diop", demandeurType: "Pêcheur" },
  { id: "2", type: "Transport poisson", origin: "Quai Mbour", destination: "Usine IKAGEL Dakar", originPos: { lat: 14.42, lng: -16.97 }, destPos: { lat: 14.75, lng: -17.42 }, produit: "Sardinelle fraîche", tonnage: 8, tempRequise: 2, prixFCFA: 125000, distance: 85, urgence: "normale", demandeur: "Coop. Mbour", demandeurType: "Coopérative" },
  { id: "3", type: "Export conteneur", origin: "Entrepôt Thiaroye", destination: "Port Dakar Terminal", originPos: { lat: 14.74, lng: -17.38 }, destPos: { lat: 14.68, lng: -17.43 }, produit: "Crevettes congelées", tonnage: 12, tempRequise: -25, prixFCFA: 280000, distance: 12, urgence: "critique", demandeur: "Export Senegal SA", demandeurType: "Entreprise" },
  { id: "4", type: "Approvisionnement", origin: "Joal", destination: "Hôtel Teranga Dakar", originPos: { lat: 14.17, lng: -16.83 }, destPos: { lat: 14.69, lng: -17.44 }, produit: "Thiof frais", tonnage: 0.5, tempRequise: 2, prixFCFA: 35000, distance: 110, urgence: "normale", demandeur: "Hôtel Teranga", demandeurType: "Hôtel" },
];

interface MissionAcceptee {
  mission: MissionDisponible;
  status: "acceptee" | "en_route_pickup" | "chargement" | "en_route_livraison" | "livree";
  tempActuelle: number;
  progression: number;
}

const Conducteur = () => {
  const [activeTab, setActiveTab] = useState("disponibles");
  const [missionsAcceptees, setMissionsAcceptees] = useState<MissionAcceptee[]>([]);
  const [selectedMission, setSelectedMission] = useState<MissionDisponible | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [disponibles, setDisponibles] = useState(missionsDisponibles);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const truckMarkerRef = useRef<L.Marker | null>(null);
  const [reputation, setReputation] = useState({ score: 4.7, missions: 142, tauxAccept: 94 });
  const [disponibilite, setDisponibilite] = useState<"disponible" | "occupe" | "pause">("disponible");
  const [position, setPosition] = useState({ lat: 14.69, lng: -17.44 });
  const [vehicleStatus, setVehicleStatus] = useState({ fuel: 75, temp: 4, speed: 0, battery: 92 });

  // Simulation du déplacement du camion
  useEffect(() => {
    const interval = setInterval(() => {
      setPosition((prev) => ({
        lat: prev.lat + (Math.random() - 0.5) * 0.005,
        lng: prev.lng + (Math.random() - 0.5) * 0.005,
      }));
      setVehicleStatus((v) => ({
        ...v,
        speed: disponibilite === "disponible" ? Math.floor(20 + Math.random() * 40) : 0,
        fuel: Math.max(10, v.fuel - 0.05),
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, [disponibilite]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current, { center: [14.6, -17.2], zoom: 9 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: '&copy; OpenStreetMap' }).addTo(map);
    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  // Marker camion temps réel
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const truckIcon = L.divIcon({
      html: `<div style="background:hsl(217,91%,60%);width:32px;height:32px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:18px;">🚛</div>`,
      className: "", iconSize: [32, 32], iconAnchor: [16, 16],
    });
    if (truckMarkerRef.current) {
      truckMarkerRef.current.setLatLng([position.lat, position.lng]);
    } else {
      truckMarkerRef.current = L.marker([position.lat, position.lng], { icon: truckIcon, zIndexOffset: 1000 })
        .addTo(mapInstanceRef.current)
        .bindPopup(`<b>Mon camion</b><br/>DK-2044-AA<br/>${vehicleStatus.speed} km/h · ${vehicleStatus.fuel.toFixed(0)}% carburant`);
    }
  }, [position, vehicleStatus]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    map.eachLayer(l => { if (l instanceof L.Marker || l instanceof L.Polyline) { if (!(l instanceof L.TileLayer)) l.remove(); }});

    const missions = activeTab === "disponibles" ? disponibles : missionsAcceptees.map(m => m.mission);
    missions.forEach(m => {
      const greenIcon = L.divIcon({ html: `<div style="background:#10B981;width:12px;height:12px;border-radius:50%;border:2px solid white"></div>`, className: "", iconSize: [12, 12] });
      const redIcon = L.divIcon({ html: `<div style="background:#EF4444;width:12px;height:12px;border-radius:50%;border:2px solid white"></div>`, className: "", iconSize: [12, 12] });
      L.marker([m.originPos.lat, m.originPos.lng], { icon: greenIcon }).addTo(map).bindPopup(`<b>Départ:</b> ${m.origin}`);
      L.marker([m.destPos.lat, m.destPos.lng], { icon: redIcon }).addTo(map).bindPopup(`<b>Arrivée:</b> ${m.destination}`);
      L.polyline([[m.originPos.lat, m.originPos.lng], [m.destPos.lat, m.destPos.lng]], { color: "hsl(217, 91%, 60%)", weight: 3, dashArray: "5,10" }).addTo(map);
    });
  }, [disponibles, missionsAcceptees, activeTab]);

  const accepterMission = (mission: MissionDisponible) => {
    setMissionsAcceptees(prev => [...prev, { mission, status: "acceptee", tempActuelle: mission.tempRequise + 1, progression: 0 }]);
    setDisponibles(prev => prev.filter(m => m.id !== mission.id));
    setShowDetail(false);
    setActiveTab("actives");
  };

  const updateMissionStatus = (id: string, newStatus: MissionAcceptee["status"]) => {
    setMissionsAcceptees(prev => prev.map(m =>
      m.mission.id === id ? { ...m, status: newStatus, progression: newStatus === "livree" ? 100 : m.progression + 25 } : m
    ));
  };

  const getUrgenceBadge = (u: string) => {
    const map: Record<string, { label: string; variant: any }> = {
      normale: { label: "Normale", variant: "outline" },
      urgente: { label: "⚡ Urgente", variant: "secondary" },
      critique: { label: "🔴 Critique", variant: "destructive" },
    };
    const c = map[u] || { label: u, variant: "default" };
    return <Badge variant={c.variant}>{c.label}</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Truck className="h-8 w-8 text-primary" />
              Espace Conducteur / Missionnaire
            </h1>
            <p className="text-muted-foreground">Gérez vos missions de transport frigorifique</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-lg border p-3">
              <Star className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-lg font-bold">{reputation.score}/5</p>
                <p className="text-xs text-muted-foreground">{reputation.missions} missions</p>
              </div>
            </div>
            <Badge variant="default" className="text-sm py-2 px-3">
              <Shield className="mr-1 h-4 w-4" /> Taux: {reputation.tauxAccept}%
            </Badge>
          </div>
        </div>

        {/* Stats conducteur */}
        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Missions disponibles</p>
              <p className="text-3xl font-bold">{disponibles.length}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">En cours</p>
              <p className="text-3xl font-bold text-amber-500">{missionsAcceptees.filter(m => m.status !== "livree").length}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Revenus (semaine)</p>
              <p className="text-3xl font-bold text-emerald-500">485K</p>
              <p className="text-xs">FCFA</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-cyan-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Km parcourus</p>
              <p className="text-3xl font-bold">1,247</p>
              <p className="text-xs">cette semaine</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="disponibles">📋 Missions disponibles ({disponibles.length})</TabsTrigger>
            <TabsTrigger value="actives">🚛 Mes missions ({missionsAcceptees.length})</TabsTrigger>
            <TabsTrigger value="carte">🗺️ Carte GPS</TabsTrigger>
            <TabsTrigger value="profil">👤 Mon profil</TabsTrigger>
          </TabsList>

          <TabsContent value="disponibles">
            <div className="space-y-4">
              {disponibles.map(m => (
                <Card key={m.id} className={`border-l-4 ${m.urgence === "critique" ? "border-l-red-500" : m.urgence === "urgente" ? "border-l-amber-500" : "border-l-primary"}`}>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-bold text-lg">{m.type}</span>
                          {getUrgenceBadge(m.urgence)}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <p className="flex items-center gap-1"><MapPin className="h-3 w-3 text-emerald-500" /> {m.origin}</p>
                          <p className="flex items-center gap-1"><MapPin className="h-3 w-3 text-red-500" /> {m.destination}</p>
                          <p className="flex items-center gap-1"><Package className="h-3 w-3" /> {m.produit} ({m.tonnage}T)</p>
                          <p className="flex items-center gap-1"><Thermometer className="h-3 w-3 text-cyan-500" /> {m.tempRequise}°C requis</p>
                          <p className="flex items-center gap-1"><Route className="h-3 w-3" /> {m.distance} km</p>
                          <p className="text-muted-foreground">Demandeur: {m.demandeur} ({m.demandeurType})</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-emerald-600">{m.prixFCFA.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">FCFA</p>
                        <div className="mt-2 flex gap-2">
                          <Button size="sm" onClick={() => accepterMission(m)}>
                            <CheckCircle className="mr-1 h-4 w-4" /> Accepter
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => { setSelectedMission(m); setShowDetail(true); }}>
                            <Eye className="mr-1 h-4 w-4" /> Détails
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {disponibles.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Truck className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p>Aucune mission disponible pour le moment</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="actives">
            <div className="space-y-4">
              {missionsAcceptees.map(ma => (
                <Card key={ma.mission.id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{ma.mission.type} — {ma.mission.produit}</span>
                        <Badge variant={ma.status === "livree" ? "outline" : "default"}>
                          {ma.status === "acceptee" ? "✅ Acceptée" : ma.status === "en_route_pickup" ? "🚛 En route pickup" :
                           ma.status === "chargement" ? "📦 Chargement" : ma.status === "en_route_livraison" ? "🚛 En livraison" : "✓ Livrée"}
                        </Badge>
                      </div>
                      <Progress value={ma.progression} className="h-3" />
                      <div className="flex items-center gap-2 text-sm">
                        <Thermometer className="h-4 w-4 text-cyan-500" />
                        <span>Temp: {ma.tempActuelle}°C / Requis: {ma.mission.tempRequise}°C</span>
                        {Math.abs(ma.tempActuelle - ma.mission.tempRequise) > 3 && (
                          <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />Alerte</Badge>
                        )}
                      </div>
                      <p className="text-sm">{ma.mission.origin} → {ma.mission.destination}</p>
                      {ma.status !== "livree" && (
                        <div className="flex gap-2">
                          {ma.status === "acceptee" && <Button size="sm" onClick={() => updateMissionStatus(ma.mission.id, "en_route_pickup")}>Démarrer</Button>}
                          {ma.status === "en_route_pickup" && <Button size="sm" onClick={() => updateMissionStatus(ma.mission.id, "chargement")}>Arrivé au point</Button>}
                          {ma.status === "chargement" && <Button size="sm" onClick={() => updateMissionStatus(ma.mission.id, "en_route_livraison")}>Chargement terminé</Button>}
                          {ma.status === "en_route_livraison" && <Button size="sm" variant="default" onClick={() => updateMissionStatus(ma.mission.id, "livree")}>Confirmer livraison</Button>}
                          <Button size="sm" variant="outline"><Phone className="mr-1 h-3 w-3" /> Contacter</Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {missionsAcceptees.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <p>Aucune mission active. Consultez les missions disponibles.</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="carte">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Navigation className="h-5 w-5 text-primary" /> Carte GPS en temps réel</CardTitle></CardHeader>
              <CardContent>
                <div ref={mapRef} className="h-[500px] rounded-xl" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profil">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Image véhicule + Statut temps réel */}
              <Card className="overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                  <img
                    src="https://images.unsplash.com/photo-1586191582151-f73872dfd183?w=800&q=80"
                    alt="Camion frigorifique"
                    className="h-full w-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3 text-white">
                    <p className="text-xs opacity-80">Mon véhicule</p>
                    <p className="text-lg font-bold">Camion Frigo 12T</p>
                    <p className="text-xs">DK-2044-AA</p>
                  </div>
                  <Badge className="absolute top-3 right-3" variant={disponibilite === "disponible" ? "default" : "secondary"}>
                    {disponibilite === "disponible" ? "🟢 En ligne" : disponibilite === "occupe" ? "🟡 Occupé" : "⏸️ Pause"}
                  </Badge>
                </div>
                <CardContent className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-muted/50 p-2">
                      <p className="text-muted-foreground">Vitesse</p>
                      <p className="font-bold text-base">{vehicleStatus.speed} km/h</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-2">
                      <p className="text-muted-foreground">Température</p>
                      <p className="font-bold text-base">{vehicleStatus.temp}°C</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-2">
                      <p className="text-muted-foreground">Carburant</p>
                      <Progress value={vehicleStatus.fuel} className="h-2 mt-1" />
                      <p className="text-[10px] mt-1">{vehicleStatus.fuel.toFixed(0)}%</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-2">
                      <p className="text-muted-foreground">GPS</p>
                      <p className="font-mono text-[10px]">{position.lat.toFixed(4)}, {position.lng.toFixed(4)}</p>
                    </div>
                  </div>
                  <div className="text-xs space-y-1.5">
                    <div className="flex justify-between"><span className="text-muted-foreground">Capacité frigo</span><span className="font-medium">-30°C à +5°C</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Prochain entretien</span><span className="font-medium">Dans 2 300 km</span></div>
                  </div>
                </CardContent>
              </Card>

              {/* Disponibilité & Facteurs */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bell className="h-4 w-4 text-primary" /> Ma disponibilité
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { id: "disponible", label: "Disponible", emoji: "🟢", color: "bg-emerald-500" },
                      { id: "occupe", label: "Occupé", emoji: "🟡", color: "bg-amber-500" },
                      { id: "pause", label: "Pause", emoji: "⏸️", color: "bg-slate-500" },
                    ] as const).map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setDisponibilite(s.id)}
                        className={`rounded-lg border-2 p-3 text-center transition-all ${
                          disponibilite === s.id ? "border-primary bg-primary/5 shadow-md" : "border-border hover:border-muted-foreground/30"
                        }`}
                      >
                        <div className="text-2xl mb-1">{s.emoji}</div>
                        <p className="text-xs font-medium">{s.label}</p>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2 pt-2 border-t">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Préférences mission</p>
                    <div className="space-y-2 text-xs">
                      {[
                        { label: "Distance max", value: "200 km" },
                        { label: "Tonnage max", value: "12 T" },
                        { label: "Température min", value: "-30°C" },
                        { label: "Zones préférées", value: "Dakar · Mbour · Joal" },
                        { label: "Tarif/km", value: "850 FCFA" },
                      ].map((p) => (
                        <div key={p.label} className="flex justify-between rounded bg-muted/40 px-2 py-1.5">
                          <span className="text-muted-foreground">{p.label}</span>
                          <span className="font-medium">{p.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t text-center">
                    <div>
                      <p className="text-2xl font-bold flex items-center justify-center gap-1"><Star className="h-5 w-5 text-amber-500" />{reputation.score}</p>
                      <p className="text-[10px] text-muted-foreground">Note · {reputation.missions} missions</p>
                    </div>
                    <div>
                      <Badge className="text-sm"><Award className="mr-1 h-3 w-3" />Gold</Badge>
                      <p className="text-[10px] text-muted-foreground mt-1">12.8M FCFA total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

        </Tabs>

        {/* Mission Detail Dialog */}
        <Dialog open={showDetail} onOpenChange={setShowDetail}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Détails de la mission</DialogTitle></DialogHeader>
            {selectedMission && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><p className="text-muted-foreground">Type</p><p className="font-medium">{selectedMission.type}</p></div>
                  <div><p className="text-muted-foreground">Produit</p><p className="font-medium">{selectedMission.produit}</p></div>
                  <div><p className="text-muted-foreground">Départ</p><p className="font-medium">{selectedMission.origin}</p></div>
                  <div><p className="text-muted-foreground">Arrivée</p><p className="font-medium">{selectedMission.destination}</p></div>
                  <div><p className="text-muted-foreground">Tonnage</p><p className="font-medium">{selectedMission.tonnage}T</p></div>
                  <div><p className="text-muted-foreground">Temp. requise</p><p className="font-medium">{selectedMission.tempRequise}°C</p></div>
                  <div><p className="text-muted-foreground">Distance</p><p className="font-medium">{selectedMission.distance} km</p></div>
                  <div><p className="text-muted-foreground">Rémunération</p><p className="font-medium text-emerald-600">{selectedMission.prixFCFA.toLocaleString()} FCFA</p></div>
                </div>
                <Button className="w-full" onClick={() => accepterMission(selectedMission)}>
                  <CheckCircle className="mr-2 h-4 w-4" /> Accepter cette mission
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Conducteur;
