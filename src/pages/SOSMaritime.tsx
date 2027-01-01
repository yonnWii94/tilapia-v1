import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  LifeBuoy, Phone, MapPin, AlertTriangle, Radio, Clock, Users, Shield,
  Navigation, Waves, Send, Bell, Eye, CheckCircle, XCircle
} from "lucide-react";

interface SOSAlert {
  id: string;
  pirogueId: string;
  pirogueName: string;
  captain: string;
  crew: number;
  position: { lat: number; lng: number };
  type: "detresse" | "medical" | "panne" | "collision" | "homme_mer";
  status: "active" | "en_cours" | "resolue";
  timestamp: string;
  description: string;
  nearbyBoats: number;
}

const initialAlerts: SOSAlert[] = [
  {
    id: "1", pirogueId: "PIR-042", pirogueName: "Ndeye Fatou", captain: "Moussa Diop",
    crew: 6, position: { lat: 14.72, lng: -17.52 }, type: "detresse", status: "active",
    timestamp: "Il y a 3 min", description: "Moteur en panne, dérive vers le large. Vagues de 2m.",
    nearbyBoats: 4
  },
  {
    id: "2", pirogueId: "PIR-118", pirogueName: "Thiossane", captain: "Abdoulaye Fall",
    crew: 4, position: { lat: 14.45, lng: -17.35 }, type: "medical", status: "en_cours",
    timestamp: "Il y a 12 min", description: "Membre d'équipage blessé au bras par un hameçon. Besoin d'évacuation.",
    nearbyBoats: 2
  },
  {
    id: "3", pirogueId: "PIR-205", pirogueName: "Baraka", captain: "Ibrahima Sarr",
    crew: 8, position: { lat: 15.05, lng: -17.15 }, type: "homme_mer", status: "active",
    timestamp: "Il y a 1 min", description: "Un pêcheur est tombé à l'eau. Recherche en cours.",
    nearbyBoats: 3
  },
];

const SOSMaritime = () => {
  const [alerts, setAlerts] = useState<SOSAlert[]>(initialAlerts);
  const [selectedAlert, setSelectedAlert] = useState<SOSAlert | null>(null);
  const [showNewSOS, setShowNewSOS] = useState(false);
  const [newSOS, setNewSOS] = useState({ description: "", type: "detresse" as SOSAlert["type"] });
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current, { center: [14.7, -17.3], zoom: 9 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    map.eachLayer(l => { if (l instanceof L.Marker || l instanceof L.Circle) l.remove(); });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

    alerts.forEach(alert => {
      const color = alert.status === "active" ? "#EF4444" : alert.status === "en_cours" ? "#F59E0B" : "#10B981";
      const icon = L.divIcon({
        html: `<div style="background:${color};width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);animation:${alert.status === 'active' ? 'pulse 1.5s infinite' : 'none'}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2"><path d="M12 2L2 22h20L12 2z"/></svg>
        </div>`,
        className: "", iconSize: [32, 32], iconAnchor: [16, 16]
      });
      L.marker([alert.position.lat, alert.position.lng], { icon })
        .addTo(map)
        .bindPopup(`<b>${alert.pirogueName}</b><br/>${alert.captain}<br/>${alert.description}`)
        .on("click", () => setSelectedAlert(alert));

      if (alert.status === "active") {
        L.circle([alert.position.lat, alert.position.lng], {
          color, fillColor: color, fillOpacity: 0.1, radius: 5000, dashArray: "5,10"
        }).addTo(map);
      }
    });
  }, [alerts]);

  const handleResolve = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: "resolue" as const } : a));
  };

  const handleIntervene = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: "en_cours" as const } : a));
  };

  const handleNewSOS = () => {
    const newAlert: SOSAlert = {
      id: Date.now().toString(), pirogueId: `PIR-${Math.floor(Math.random()*999)}`,
      pirogueName: "Ma Pirogue", captain: "Utilisateur", crew: 4,
      position: { lat: 14.6 + Math.random()*0.5, lng: -17.5 + Math.random()*0.5 },
      type: newSOS.type, status: "active", timestamp: "À l'instant",
      description: newSOS.description || "Alerte SOS envoyée", nearbyBoats: Math.floor(Math.random()*5)+1
    };
    setAlerts(prev => [newAlert, ...prev]);
    setShowNewSOS(false);
    setNewSOS({ description: "", type: "detresse" });
  };

  const getTypeBadge = (type: string) => {
    const map: Record<string, { label: string; color: string }> = {
      detresse: { label: "🆘 Détresse", color: "destructive" },
      medical: { label: "🏥 Médical", color: "secondary" },
      panne: { label: "🔧 Panne moteur", color: "outline" },
      collision: { label: "💥 Collision", color: "destructive" },
      homme_mer: { label: "🌊 Homme à la mer", color: "destructive" },
    };
    const c = map[type] || { label: type, color: "default" };
    return <Badge variant={c.color as any}>{c.label}</Badge>;
  };

  const activeCount = alerts.filter(a => a.status === "active").length;
  const enCoursCount = alerts.filter(a => a.status === "en_cours").length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <LifeBuoy className="h-8 w-8 text-red-500" />
              SOS Maritime & Géolocalisation
            </h1>
            <p className="text-muted-foreground">Système d'alerte d'urgence pour pirogues en détresse</p>
          </div>
          <div className="flex gap-3">
            <Dialog open={showNewSOS} onOpenChange={setShowNewSOS}>
              <DialogTrigger asChild>
                <Button variant="destructive" size="lg" className="animate-pulse">
                  <AlertTriangle className="mr-2 h-5 w-5" />
                  🆘 ENVOYER SOS
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-red-500">
                    <AlertTriangle className="h-5 w-5" />
                    Envoyer une alerte SOS
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Type d'urgence</label>
                    <select className="mt-1 w-full rounded-md border p-2" value={newSOS.type}
                      onChange={e => setNewSOS(p => ({ ...p, type: e.target.value as any }))}>
                      <option value="detresse">Détresse générale</option>
                      <option value="medical">Urgence médicale</option>
                      <option value="panne">Panne moteur</option>
                      <option value="collision">Collision</option>
                      <option value="homme_mer">Homme à la mer</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea placeholder="Décrivez la situation..." value={newSOS.description}
                      onChange={e => setNewSOS(p => ({ ...p, description: e.target.value }))} />
                  </div>
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertTriangle className="inline h-4 w-4 mr-1" />
                    Votre position GPS sera automatiquement transmise aux garde-côtes et pêcheurs proches.
                  </div>
                  <Button onClick={handleNewSOS} variant="destructive" className="w-full">
                    <Send className="mr-2 h-4 w-4" /> Envoyer l'alerte SOS
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Alertes actives</p>
                  <p className="text-3xl font-bold text-red-500">{activeCount}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-500 animate-pulse" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Interventions</p>
                  <p className="text-3xl font-bold text-amber-500">{enCoursCount}</p>
                </div>
                <Navigation className="h-8 w-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Résolues (24h)</p>
                  <p className="text-3xl font-bold text-emerald-500">{alerts.filter(a => a.status === "resolue").length}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pirogues suivies</p>
                  <p className="text-3xl font-bold">247</p>
                </div>
                <Radio className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map + Alerts */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-red-500" />
                  Carte des alertes en temps réel
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div ref={mapRef} className="h-[500px] rounded-xl" />
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Alertes récentes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
                {alerts.map(alert => (
                  <div key={alert.id}
                    className={`cursor-pointer rounded-lg border p-3 transition-all hover:shadow-md ${
                      alert.status === "active" ? "border-red-300 bg-red-50/50" :
                      alert.status === "en_cours" ? "border-amber-300 bg-amber-50/50" : "border-emerald-300 bg-emerald-50/50"
                    } ${selectedAlert?.id === alert.id ? "ring-2 ring-primary" : ""}`}
                    onClick={() => {
                      setSelectedAlert(alert);
                      mapInstanceRef.current?.setView([alert.position.lat, alert.position.lng], 12, { animate: true });
                    }}>
                    <div className="flex items-center justify-between mb-2">
                      {getTypeBadge(alert.type)}
                      <span className="text-xs text-muted-foreground">{alert.timestamp}</span>
                    </div>
                    <p className="font-semibold text-sm">{alert.pirogueName}</p>
                    <p className="text-xs text-muted-foreground">Capitaine: {alert.captain} • {alert.crew} personnes</p>
                    <p className="text-xs mt-1">{alert.description}</p>
                    <div className="mt-2 flex gap-2">
                      {alert.status === "active" && (
                        <>
                          <Button size="sm" variant="destructive" onClick={e => { e.stopPropagation(); handleIntervene(alert.id); }}>
                            <Navigation className="mr-1 h-3 w-3" /> Intervenir
                          </Button>
                          <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); handleResolve(alert.id); }}>
                            <CheckCircle className="mr-1 h-3 w-3" /> Résolu
                          </Button>
                        </>
                      )}
                      {alert.status === "en_cours" && (
                        <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); handleResolve(alert.id); }}>
                          <CheckCircle className="mr-1 h-3 w-3" /> Marquer résolu
                        </Button>
                      )}
                      {alert.status === "resolue" && (
                        <Badge variant="outline" className="text-emerald-600">✓ Résolu</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
};

export default SOSMaritime;
