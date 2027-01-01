import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plane, Fish, Waves, Battery, Signal, Radar, MapPin, Activity, Sparkles, Zap } from "lucide-react";

const drones = [
  { id: "DR-01", nom: "Aigle Marin 1", batterie: 87, signal: "excellent", zone: "Yoff Nord", detection: 142, status: "actif" },
  { id: "DR-02", nom: "Aigle Marin 2", batterie: 64, signal: "bon", zone: "Soumbédioune", detection: 98, status: "actif" },
  { id: "DR-03", nom: "Faucon Pêcheur", batterie: 23, signal: "moyen", zone: "Hann Bay", detection: 56, status: "retour" },
  { id: "DR-04", nom: "Mouette IA", batterie: 95, signal: "excellent", zone: "Cap-Vert", detection: 211, status: "actif" },
];

const zonesDetectees = [
  { espece: "Sardinelle", quantite: "~ 2.4 t", profondeur: "12 m", temp: "22°C", o2: "7.1 mg/L", confiance: 94 },
  { espece: "Thiof", quantite: "~ 850 kg", profondeur: "28 m", temp: "21°C", o2: "6.8 mg/L", confiance: 88 },
  { espece: "Maquereau", quantite: "~ 1.7 t", profondeur: "8 m", temp: "23°C", o2: "7.3 mg/L", confiance: 91 },
];

export default function DronesPeche() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-sky-700 via-cyan-700 to-blue-800 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />IA + IoT aérien</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Plane className="h-8 w-8" /> Drones de Pêche Intelligents</h1>
            <p className="text-white/90 max-w-2xl">Repérage automatique des zones poissonneuses, analyse de la qualité de l'eau et transmission en temps réel aux pirogues.</p>
            <div className="grid grid-cols-4 gap-3 mt-5">
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">4</p><p className="text-xs text-white/80">Drones actifs</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">507</p><p className="text-xs text-white/80">Détections/jour</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">+45%</p><p className="text-xs text-white/80">Taux de capture</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">-30%</p><p className="text-xs text-white/80">Carburant</p></div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="bg-white">
            <CardHeader><CardTitle className="flex items-center gap-2"><Radar className="h-5 w-5 text-sky-600" /> Flotte de drones</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {drones.map((d) => (
                <div key={d.id} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm flex items-center gap-2"><Plane className="h-4 w-4" /> {d.nom} <span className="text-xs text-muted-foreground">({d.id})</span></p>
                    <Badge variant={d.status === "actif" ? "default" : "secondary"}>{d.status}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{d.zone}</span>
                    <span className="flex items-center gap-1"><Signal className="h-3 w-3" />{d.signal}</span>
                    <span className="flex items-center gap-1"><Fish className="h-3 w-3" />{d.detection} détections</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Battery className="h-3 w-3 text-muted-foreground" />
                    <Progress value={d.batterie} className="h-2 flex-1" />
                    <span className="text-xs font-medium">{d.batterie}%</span>
                  </div>
                </div>
              ))}
              <Button className="w-full bg-sky-600 hover:bg-sky-700"><Zap className="h-4 w-4 mr-2" />Lancer nouvelle mission</Button>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader><CardTitle className="flex items-center gap-2"><Waves className="h-5 w-5 text-cyan-600" /> Zones détectées en temps réel</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {zonesDetectees.map((z) => (
                <div key={z.espece} className="rounded-lg border p-3 bg-gradient-to-r from-sky-50 to-cyan-50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm flex items-center gap-1"><Fish className="h-4 w-4 text-sky-600" /> {z.espece}</p>
                    <Badge className="bg-emerald-600">{z.confiance}% confiance</Badge>
                  </div>
                  <p className="text-lg font-bold text-sky-700 mb-1">{z.quantite}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                    <span>Profondeur: {z.profondeur}</span>
                    <span>Eau: {z.temp}</span>
                    <span>O₂: {z.o2}</span>
                  </div>
                </div>
              ))}
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2">
                <Activity className="h-4 w-4 text-emerald-600 mt-0.5" />
                <p className="text-xs text-emerald-900"><strong>Recommandation IA :</strong> Concentrez les pirogues sur la zone Cap-Vert. Banc de sardinelle de ~2.4t détecté à 12m de profondeur.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
