import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Shield, Eye, AlertTriangle, MapPin, Clock, Camera, Send,
  FileText, Users, Radio, Target, Ship, CheckCircle
} from "lucide-react";

interface Intrusion {
  id: string;
  type: "chalutier" | "filet_illegal" | "zone_interdite" | "non_identifie";
  position: { lat: number; lng: number };
  description: string;
  signalePar: string;
  timestamp: string;
  status: "signale" | "verifie" | "intervention" | "resolu";
  preuves: number;
}

const intrusions: Intrusion[] = [
  { id: "1", type: "chalutier", position: { lat: 14.65, lng: -17.55 }, description: "Chalutier étranger observé dans la zone artisanale de Kayar. Pêche au chalut à moins de 6 milles.", signalePar: "Coopérative Kayar", timestamp: "Il y a 15 min", status: "signale", preuves: 3 },
  { id: "2", type: "zone_interdite", position: { lat: 14.4, lng: -17.48 }, description: "Pirogue motorisée pêchant dans la réserve de Bamboung pendant le repos biologique.", signalePar: "Garde-côte Patrol 7", timestamp: "Il y a 45 min", status: "verifie", preuves: 5 },
  { id: "3", type: "filet_illegal", position: { lat: 15.1, lng: -16.95 }, description: "Filets monofilaments dérivants repérés près de Saint-Louis. Mailles < 40mm.", signalePar: "Pêcheur anonyme", timestamp: "Il y a 2h", status: "intervention", preuves: 2 },
  { id: "4", type: "chalutier", position: { lat: 14.2, lng: -17.3 }, description: "2 chalutiers asiatiques repérés dans les eaux sénégalaises sans licence visible.", signalePar: "VMS Automatique", timestamp: "Il y a 3h", status: "verifie", preuves: 8 },
];

const DetectionINN = () => {
  const [data, setData] = useState(intrusions);
  const [showSignaler, setShowSignaler] = useState(false);
  const [newReport, setNewReport] = useState({ type: "chalutier" as Intrusion["type"], description: "" });
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current, { center: [14.6, -17.3], zoom: 8 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: '&copy; OpenStreetMap' }).addTo(map);

    // Zone artisanale protégée
    L.polygon([
      [15.2, -17.8], [15.2, -16.8], [14.0, -16.8], [14.0, -17.8]
    ], { color: "#10B981", fillOpacity: 0.05, dashArray: "10,5" }).addTo(map).bindPopup("Zone de pêche artisanale protégée");

    // Zone interdite
    L.circle([14.4, -17.48], { color: "#EF4444", fillColor: "#EF4444", fillOpacity: 0.15, radius: 15000 }).addTo(map).bindPopup("Réserve marine de Bamboung");

    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    // Clear existing markers only
    map.eachLayer(l => { if (l instanceof L.Marker) l.remove(); });

    data.forEach(intr => {
      const colors: Record<string, string> = { signale: "#F59E0B", verifie: "#EF4444", intervention: "#8B5CF6", resolu: "#10B981" };
      const color = colors[intr.status];
      const icon = L.divIcon({
        html: `<div style="background:${color};width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 22h20L12 2z"/></svg>
        </div>`,
        className: "", iconSize: [28, 28], iconAnchor: [14, 14]
      });
      L.marker([intr.position.lat, intr.position.lng], { icon }).addTo(map)
        .bindPopup(`<b>${intr.type.replace("_", " ").toUpperCase()}</b><br/>${intr.description}<br/><small>${intr.signalePar}</small>`);
    });
  }, [data]);

  const handleSignaler = () => {
    const newIntr: Intrusion = {
      id: Date.now().toString(), type: newReport.type,
      position: { lat: 14.5 + Math.random() * 0.5, lng: -17.5 + Math.random() * 0.5 },
      description: newReport.description || "Signalement anonyme", signalePar: "Signalement anonyme",
      timestamp: "À l'instant", status: "signale", preuves: 0
    };
    setData(prev => [newIntr, ...prev]);
    setShowSignaler(false);
    setNewReport({ type: "chalutier", description: "" });
  };

  const getTypeBadge = (type: string) => {
    const map: Record<string, string> = { chalutier: "🚢 Chalutier illégal", filet_illegal: "🥅 Filet interdit", zone_interdite: "⛔ Zone interdite", non_identifie: "❓ Non identifié" };
    return <Badge variant="outline">{map[type] || type}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; variant: any }> = {
      signale: { label: "📢 Signalé", variant: "secondary" },
      verifie: { label: "✅ Vérifié", variant: "default" },
      intervention: { label: "🚨 Intervention", variant: "destructive" },
      resolu: { label: "✓ Résolu", variant: "outline" },
    };
    const c = map[status] || { label: status, variant: "default" };
    return <Badge variant={c.variant}>{c.label}</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Shield className="h-8 w-8 text-red-500" />
              Détection Pêche Illégale (INN)
            </h1>
            <p className="text-muted-foreground">Surveillance collaborative & signalement anonyme des intrusions</p>
          </div>
          <Dialog open={showSignaler} onOpenChange={setShowSignaler}>
            <DialogTrigger asChild>
              <Button variant="destructive">
                <AlertTriangle className="mr-2 h-4 w-4" /> Signaler une intrusion
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Signalement anonyme</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Type d'infraction</label>
                  <select className="mt-1 w-full rounded-md border p-2" value={newReport.type}
                    onChange={e => setNewReport(p => ({ ...p, type: e.target.value as any }))}>
                    <option value="chalutier">Chalutier illégal</option>
                    <option value="filet_illegal">Filet interdit</option>
                    <option value="zone_interdite">Pêche en zone interdite</option>
                    <option value="non_identifie">Non identifié</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea placeholder="Décrivez ce que vous observez..." value={newReport.description}
                    onChange={e => setNewReport(p => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                  <Shield className="inline h-4 w-4 mr-1" /> Votre identité restera strictement confidentielle. Position GPS horodatée automatiquement.
                </div>
                <Button onClick={handleSignaler} className="w-full">
                  <Send className="mr-2 h-4 w-4" /> Envoyer le signalement
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Intrusions (30j)</p>
              <p className="text-3xl font-bold text-red-500">23</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">En cours de vérification</p>
              <p className="text-3xl font-bold text-amber-500">{data.filter(d => d.status === "signale").length}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Interventions actives</p>
              <p className="text-3xl font-bold text-purple-500">{data.filter(d => d.status === "intervention").length}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Signalements communautaires</p>
              <p className="text-3xl font-bold text-emerald-500">156</p>
            </CardContent>
          </Card>
        </div>

        {/* Map + List */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-red-500" />
                  Cartographie des intrusions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div ref={mapRef} className="h-[500px] rounded-xl" />
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className="h-full">
              <CardHeader><CardTitle>Signalements récents</CardTitle></CardHeader>
              <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
                {data.map(intr => (
                  <div key={intr.id} className="rounded-lg border p-3">
                    <div className="flex items-center justify-between mb-1">
                      {getTypeBadge(intr.type)}
                      {getStatusBadge(intr.status)}
                    </div>
                    <p className="text-sm mt-1">{intr.description}</p>
                    <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{intr.signalePar}</span>
                      <span className="flex items-center gap-1"><Camera className="h-3 w-3" />{intr.preuves} preuves</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{intr.timestamp}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetectionINN;
