import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trucks as initialTrucks, pendingLots, logisticsStats, type Truck as TruckType } from "@/data/logistics";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Truck, Thermometer, MapPin, AlertTriangle, Calendar, Package, Search,
  Plus, Download, MoreVertical, Snowflake, TrendingUp, Edit, Trash2,
  CheckCircle, XCircle, Eye
} from "lucide-react";

interface Mission {
  id: string;
  plate: string;
  driver: string;
  origin: string;
  destination: string;
  originPos: { lat: number; lng: number };
  destPos: { lat: number; lng: number };
  product: string;
  tonnage: number;
  tempRequise: number;
  status: "planifiee" | "en_cours" | "terminee" | "annulee";
  createdAt: string;
}

const initialMissions: Mission[] = [
  { id: "M1", plate: "DK-2044-AA", driver: "Mamadou Diop", origin: "Port Dakar", destination: "Saint-Louis", originPos: { lat: 14.69, lng: -17.44 }, destPos: { lat: 16.02, lng: -16.49 }, product: "Poisson Congelé", tonnage: 8.5, tempRequise: -25, status: "en_cours", createdAt: "2024-01-15 08:00" },
  { id: "M2", plate: "SL-8921-X", driver: "Ibrahima Sall", origin: "Mbour", destination: "Dakar", originPos: { lat: 14.42, lng: -16.97 }, destPos: { lat: 14.72, lng: -17.46 }, product: "Poisson Frais", tonnage: 6.2, tempRequise: 2, status: "planifiee", createdAt: "2024-01-15 09:30" },
];

const senegalCities = [
  { name: "Dakar", lat: 14.72, lng: -17.46 },
  { name: "Saint-Louis", lat: 16.02, lng: -16.49 },
  { name: "Mbour", lat: 14.42, lng: -16.97 },
  { name: "Ziguinchor", lat: 12.57, lng: -16.27 },
  { name: "Joal", lat: 14.17, lng: -16.83 },
  { name: "Kayar", lat: 14.92, lng: -17.12 },
  { name: "Thiaroye", lat: 14.74, lng: -17.38 },
  { name: "Kaolack", lat: 14.15, lng: -16.07 },
];

const Logistique = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [missions, setMissions] = useState<Mission[]>(initialMissions);
  const [showNewMission, setShowNewMission] = useState(false);
  const [editMission, setEditMission] = useState<Mission | null>(null);
  const [newMission, setNewMission] = useState({ driver: "", plate: "", origin: "Dakar", destination: "Saint-Louis", product: "", tonnage: 0, tempRequise: -18 });
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current, { center: [14.5, -16.8], zoom: 7 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: '&copy; OpenStreetMap' }).addTo(map);
    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  // Update map markers when missions change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    map.eachLayer(l => { if (l instanceof L.Marker || l instanceof L.Polyline) l.remove(); });

    // Re-add tile layer markers
    missions.filter(m => m.status !== "annulee").forEach(m => {
      const statusColor = m.status === "en_cours" ? "#3B82F6" : m.status === "planifiee" ? "#F59E0B" : "#10B981";

      const originIcon = L.divIcon({
        html: `<div style="background:#10B981;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3)"></div>`,
        className: "", iconSize: [14, 14], iconAnchor: [7, 7]
      });
      const destIcon = L.divIcon({
        html: `<div style="background:#EF4444;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3)"></div>`,
        className: "", iconSize: [14, 14], iconAnchor: [7, 7]
      });
      const truckIcon = L.divIcon({
        html: `<div style="background:${statusColor};width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
        </div>`,
        className: "", iconSize: [28, 28], iconAnchor: [14, 14]
      });

      L.marker([m.originPos.lat, m.originPos.lng], { icon: originIcon }).addTo(map)
        .bindPopup(`<b>Départ:</b> ${m.origin}<br/><b>Mission:</b> ${m.id}`);
      L.marker([m.destPos.lat, m.destPos.lng], { icon: destIcon }).addTo(map)
        .bindPopup(`<b>Arrivée:</b> ${m.destination}<br/><b>Produit:</b> ${m.product}`);

      // Truck position (midpoint for en_cours)
      if (m.status === "en_cours") {
        const midLat = (m.originPos.lat + m.destPos.lat) / 2;
        const midLng = (m.originPos.lng + m.destPos.lng) / 2;
        L.marker([midLat, midLng], { icon: truckIcon }).addTo(map)
          .bindPopup(`<b>${m.plate}</b><br/>${m.driver}<br/>${m.product} (${m.tonnage}T)<br/>Temp: ${m.tempRequise}°C`);
      }

      L.polyline([[m.originPos.lat, m.originPos.lng], [m.destPos.lat, m.destPos.lng]], {
        color: statusColor, weight: 3, dashArray: m.status === "planifiee" ? "10,5" : undefined, opacity: 0.7
      }).addTo(map);
    });
  }, [missions]);

  const handleCreateMission = () => {
    const originCity = senegalCities.find(c => c.name === newMission.origin)!;
    const destCity = senegalCities.find(c => c.name === newMission.destination)!;
    const mission: Mission = {
      id: `M${Date.now()}`, plate: newMission.plate, driver: newMission.driver,
      origin: newMission.origin, destination: newMission.destination,
      originPos: { lat: originCity.lat, lng: originCity.lng },
      destPos: { lat: destCity.lat, lng: destCity.lng },
      product: newMission.product, tonnage: newMission.tonnage, tempRequise: newMission.tempRequise,
      status: "planifiee", createdAt: new Date().toLocaleString("fr-FR")
    };
    setMissions(prev => [...prev, mission]);
    setShowNewMission(false);
    setNewMission({ driver: "", plate: "", origin: "Dakar", destination: "Saint-Louis", product: "", tonnage: 0, tempRequise: -18 });
  };

  const handleUpdateMission = () => {
    if (!editMission) return;
    setMissions(prev => prev.map(m => m.id === editMission.id ? editMission : m));
    setEditMission(null);
  };

  const handleDeleteMission = (id: string) => {
    setMissions(prev => prev.filter(m => m.id !== id));
  };

  const handleCancelMission = (id: string) => {
    setMissions(prev => prev.map(m => m.id === id ? { ...m, status: "annulee" as const } : m));
  };

  const handleStartMission = (id: string) => {
    setMissions(prev => prev.map(m => m.id === id ? { ...m, status: "en_cours" as const } : m));
  };

  const handleCompleteMission = (id: string) => {
    setMissions(prev => prev.map(m => m.id === id ? { ...m, status: "terminee" as const } : m));
  };

  const filteredTrucks = initialTrucks.filter((truck) => {
    const matchesSearch = truck.plate.toLowerCase().includes(searchTerm.toLowerCase()) || truck.driver.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === "all" || (activeFilter === "alerts" && truck.alertTemp) || (activeFilter === "completed" && truck.status === "livraison");
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      planifiee: { label: "📋 Planifiée", variant: "secondary" },
      en_cours: { label: "🚛 En cours", variant: "default" },
      terminee: { label: "✅ Terminée", variant: "outline" },
      annulee: { label: "❌ Annulée", variant: "destructive" },
      en_route: { label: "En transit", variant: "default" },
      chargement: { label: "Chargement", variant: "secondary" },
      livraison: { label: "Livré", variant: "outline" },
      maintenance: { label: "Maintenance", variant: "destructive" },
    };
    const config = statusMap[status] || { label: status, variant: "default" as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTempColor = (temp: number, target: number, alert: boolean) => {
    if (alert) return "text-red-500";
    if (Math.abs(temp - target) <= 3) return "text-emerald-500";
    return "text-amber-500";
  };

  const MissionForm = ({ values, onChange, onSubmit, title }: { values: any; onChange: (v: any) => void; onSubmit: () => void; title: string }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Chauffeur</label>
          <Input value={values.driver} onChange={e => onChange({ ...values, driver: e.target.value })} placeholder="Nom du chauffeur" />
        </div>
        <div>
          <label className="text-sm font-medium">Immatriculation</label>
          <Input value={values.plate} onChange={e => onChange({ ...values, plate: e.target.value })} placeholder="DK-XXXX-XX" />
        </div>
        <div>
          <label className="text-sm font-medium">Origine</label>
          <select className="w-full rounded-md border p-2" value={values.origin} onChange={e => onChange({ ...values, origin: e.target.value })}>
            {senegalCities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Destination</label>
          <select className="w-full rounded-md border p-2" value={values.destination} onChange={e => onChange({ ...values, destination: e.target.value })}>
            {senegalCities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Produit</label>
          <Input value={values.product} onChange={e => onChange({ ...values, product: e.target.value })} placeholder="Type de produit" />
        </div>
        <div>
          <label className="text-sm font-medium">Tonnage</label>
          <Input type="number" value={values.tonnage} onChange={e => onChange({ ...values, tonnage: parseFloat(e.target.value) || 0 })} />
        </div>
        <div>
          <label className="text-sm font-medium">Temp. requise (°C)</label>
          <Input type="number" value={values.tempRequise} onChange={e => onChange({ ...values, tempRequise: parseFloat(e.target.value) || 0 })} />
        </div>
      </div>
      <Button onClick={onSubmit} className="w-full">{title}</Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gestion du Transport Frigorifique</h1>
            <p className="text-muted-foreground">Supervision en temps réel de la chaîne du froid</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline"><Download className="mr-2 h-4 w-4" />Exporter</Button>
            <Button onClick={() => setShowNewMission(true)}><Plus className="mr-2 h-4 w-4" />Nouvelle Mission</Button>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Camions en route</p>
                  <p className="text-3xl font-bold">{logisticsStats.trucksOnRoute}</p>
                </div>
                <div className="rounded-full bg-primary/10 p-3"><Truck className="h-6 w-6 text-primary" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Alertes Température</p>
                  <p className="text-3xl font-bold">{logisticsStats.tempAlerts}</p>
                </div>
                <div className="rounded-full bg-red-100 p-3"><AlertTriangle className="h-6 w-6 text-red-500" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Missions actives</p>
                  <p className="text-3xl font-bold">{missions.filter(m => m.status === "en_cours" || m.status === "planifiee").length}</p>
                </div>
                <div className="rounded-full bg-emerald-100 p-3"><Calendar className="h-6 w-6 text-emerald-500" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-accent">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Volume total (T)</p>
                  <p className="text-3xl font-bold">{logisticsStats.totalVolume}</p>
                </div>
                <div className="rounded-full bg-accent/10 p-3"><Package className="h-6 w-6 text-accent" /></div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map + Lots */}
        <div className="mb-8 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Carte GPS & Itinéraires en direct
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div ref={mapRef} className="h-[400px] rounded-xl" />
                <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full bg-emerald-500" /> Départ</span>
                  <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full bg-red-500" /> Arrivée</span>
                  <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full bg-blue-500" /> Camion en route</span>
                  <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full bg-amber-500" /> Planifié</span>
                </div>
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Lots en attente ({pendingLots.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pendingLots.map(lot => (
                  <div key={lot.id} className="rounded-lg border border-dashed p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <Badge variant={lot.type === "Poisson Frais" ? "default" : "secondary"}>{lot.type}</Badge>
                      <span className="font-semibold">{lot.weight} T</span>
                    </div>
                    <p className="font-medium">{lot.origin}</p>
                    <p className="text-sm text-muted-foreground">→ {lot.destination}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Missions CRUD Table */}
        <Card className="mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Gestion des Missions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Chauffeur</TableHead>
                  <TableHead>Itinéraire</TableHead>
                  <TableHead>Produit</TableHead>
                  <TableHead>Tonnage</TableHead>
                  <TableHead>Temp.</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {missions.map(m => (
                  <TableRow key={m.id}>
                    <TableCell className="font-mono text-sm">{m.id}</TableCell>
                    <TableCell>
                      <p className="font-medium">{m.driver}</p>
                      <p className="text-xs text-muted-foreground">{m.plate}</p>
                    </TableCell>
                    <TableCell>{m.origin} → {m.destination}</TableCell>
                    <TableCell>{m.product}</TableCell>
                    <TableCell>{m.tonnage}T</TableCell>
                    <TableCell className="font-mono">{m.tempRequise}°C</TableCell>
                    <TableCell>{getStatusBadge(m.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {m.status === "planifiee" && (
                          <Button size="sm" variant="outline" onClick={() => handleStartMission(m.id)} title="Démarrer">
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                          </Button>
                        )}
                        {m.status === "en_cours" && (
                          <Button size="sm" variant="outline" onClick={() => handleCompleteMission(m.id)} title="Terminer">
                            <CheckCircle className="h-4 w-4 text-primary" />
                          </Button>
                        )}
                        {(m.status === "planifiee" || m.status === "en_cours") && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => setEditMission(m)} title="Modifier">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleCancelMission(m.id)} title="Annuler">
                              <XCircle className="h-4 w-4 text-red-500" />
                            </Button>
                          </>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => handleDeleteMission(m.id)} title="Supprimer">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Telemetry Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Télémétrie en temps réel</CardTitle>
            <Tabs value={activeFilter} onValueChange={setActiveFilter}>
              <TabsList>
                <TabsTrigger value="all">Toutes</TabsTrigger>
                <TabsTrigger value="alerts">Alertes</TabsTrigger>
                <TabsTrigger value="completed">Complétées</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Rechercher véhicule..." className="pl-9" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Véhicule & Chauffeur</TableHead>
                  <TableHead>Produit</TableHead>
                  <TableHead>Itinéraire</TableHead>
                  <TableHead>Température</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTrucks.map(truck => (
                  <TableRow key={truck.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className={`rounded-full p-2 ${truck.alertTemp ? "bg-red-100" : "bg-primary/10"}`}>
                          <Truck className={`h-4 w-4 ${truck.alertTemp ? "text-red-500" : "text-primary"}`} />
                        </div>
                        <div>
                          <p className="font-medium">{truck.plate}</p>
                          <p className="text-sm text-muted-foreground">{truck.driver}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><div className="flex items-center gap-2"><Snowflake className="h-4 w-4 text-cyan-500" />{truck.product}</div></TableCell>
                    <TableCell>
                      <p className="font-medium">{truck.origin} → {truck.destination}</p>
                      <p className="text-xs text-muted-foreground">ETA: {truck.eta}</p>
                    </TableCell>
                    <TableCell>
                      <span className={`flex items-center gap-1 font-mono text-lg ${getTempColor(truck.temperature, truck.targetTemp, truck.alertTemp)}`}>
                        <Thermometer className="h-4 w-4" />
                        {truck.temperature > 0 ? "+" : ""}{truck.temperature}°C
                      </span>
                    </TableCell>
                    <TableCell>
                      {truck.alertTemp ? <Badge variant="destructive">Alerte Temp</Badge> : getStatusBadge(truck.status)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {truck.alertTemp && <Button size="sm" variant="destructive">Intervenir</Button>}
                        <Button size="icon" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Create Mission Dialog */}
        <Dialog open={showNewMission} onOpenChange={setShowNewMission}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Créer une nouvelle mission</DialogTitle></DialogHeader>
            <MissionForm values={newMission} onChange={setNewMission} onSubmit={handleCreateMission} title="Créer la mission" />
          </DialogContent>
        </Dialog>

        {/* Edit Mission Dialog */}
        <Dialog open={!!editMission} onOpenChange={open => { if (!open) setEditMission(null); }}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Modifier la mission {editMission?.id}</DialogTitle></DialogHeader>
            {editMission && (
              <MissionForm
                values={editMission}
                onChange={v => setEditMission(v)}
                onSubmit={handleUpdateMission}
                title="Enregistrer les modifications"
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Logistique;
