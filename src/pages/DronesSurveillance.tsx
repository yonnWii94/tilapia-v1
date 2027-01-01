import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, Eye, Camera, Sparkles, AlertTriangle, MapPin, Radio, Zap } from "lucide-react";

const patrouilles = [
  { id: "PAT-01", drone: "Sentinelle-1", zone: "ZEE Sud Saint-Louis", duree: "2h 15", detections: 3, statut: "actif", img: "ir" },
  { id: "PAT-02", drone: "Sentinelle-2", zone: "Aire Marine Joal", duree: "1h 40", detections: 1, statut: "actif", img: "visible" },
  { id: "PAT-03", drone: "Aigle-3", zone: "Casamance frontière", duree: "3h 50", detections: 5, statut: "alerte", img: "ir" },
];

const alertes = [
  { id: "AL-2401", type: "Pêche illégale", zone: "AMP Joal", gravite: "critique", description: "Chalutier non identifié dans zone protégée — caméra IR confirme filets actifs", time: "il y a 4 min" },
  { id: "AL-2402", type: "Frontière violée", zone: "ZEE Sud", gravite: "élevée", description: "Pirogue étrangère détectée à 2,3 NM de la frontière", time: "il y a 22 min" },
  { id: "AL-2403", type: "Filets fantômes", zone: "Yoff", gravite: "moyenne", description: "Filets dérivants repérés — risque pour cétacés", time: "il y a 1h" },
];

const gravColor = (g: string) => g === "critique" ? "bg-red-600" : g === "élevée" ? "bg-orange-500" : "bg-amber-500";

export default function DronesSurveillance() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-red-800 to-orange-800 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1579829366248-204fe8413f31?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Vision IR + LORA</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Shield className="h-8 w-8" /> Drones de Surveillance</h1>
            <p className="text-white/90 max-w-2xl">Patrouilles automatisées, caméras visibles/IR, détection IA des activités illégales et zones protégées.</p>
            <div className="grid grid-cols-4 gap-3 mt-5">
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">8</p><p className="text-xs text-white/80">Drones patrouille</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">142</p><p className="text-xs text-white/80">Heures vol/mois</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">37</p><p className="text-xs text-white/80">Infractions/mois</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">94%</p><p className="text-xs text-white/80">Taux confirm.</p></div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <Card className="bg-white">
            <CardHeader><CardTitle className="flex items-center gap-2"><Eye className="h-5 w-5" /> Patrouilles actives</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {patrouilles.map((p) => (
                <div key={p.id} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm flex items-center gap-2"><Camera className="h-4 w-4" />{p.drone}</p>
                    <Badge variant={p.statut === "alerte" ? "destructive" : "default"}>{p.statut}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.zone}</p>
                    <div className="flex justify-between">
                      <span>Durée: {p.duree}</span>
                      <span>Mode: {p.img.toUpperCase()}</span>
                      <span>{p.detections} détections</span>
                    </div>
                  </div>
                </div>
              ))}
              <Button className="w-full bg-slate-800 hover:bg-slate-900"><Radio className="h-4 w-4 mr-2" />Lancer une patrouille</Button>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-red-600" /> Alertes en cours</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {alertes.map((a) => (
                <div key={a.id} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm">{a.type}</p>
                    <Badge className={`${gravColor(a.gravite)} text-white`}>{a.gravite}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">📍 {a.zone} • {a.time}</p>
                  <p className="text-xs">{a.description}</p>
                  <div className="flex gap-2 mt-2">
                    <Button size="sm" variant="outline" className="text-xs h-7"><Eye className="h-3 w-3 mr-1" />Voir live</Button>
                    <Button size="sm" className="text-xs h-7 bg-red-600 hover:bg-red-700"><Zap className="h-3 w-3 mr-1" />Alerter garde-côtes</Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
