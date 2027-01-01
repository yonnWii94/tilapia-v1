import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plane, Package, Battery, Sparkles, MapPin, Clock, Wind } from "lucide-react";

const missions = [
  { id: "MS-501", type: "Livraison appâts", drone: "Cargo-A1", origine: "Quai Soumbédioune", dest: "Pirogue Aïssatou (15km)", charge: "3.2 kg", eta: "12 min", batterie: 78, statut: "en_vol" },
  { id: "MS-502", type: "Pièce moteur urgente", drone: "Cargo-A2", origine: "Atelier Hann", dest: "Chalutier Sopal (28km)", charge: "1.8 kg", eta: "22 min", batterie: 65, statut: "en_vol" },
  { id: "MS-503", type: "Livraison île", drone: "Cargo-B1", origine: "Dakar port", dest: "Île de Gorée", charge: "5.5 kg", eta: "Livré", batterie: 42, statut: "termine" },
  { id: "MS-504", type: "Largage palangres", drone: "Pêcheur-X1", origine: "Yoff", dest: "Zone 14°N 17°W", charge: "8 kg", eta: "Préparation", batterie: 100, statut: "attente" },
];

const statuts = {
  en_vol: { label: "En vol", color: "bg-sky-600" },
  termine: { label: "Livré", color: "bg-emerald-600" },
  attente: { label: "En attente", color: "bg-amber-500" },
};

export default function DronesLogistique() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-700 via-sky-700 to-cyan-700 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1508444845599-5c89863b1c44?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Cargo Aérien Autonome</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Plane className="h-8 w-8" /> Drones Logistiques</h1>
            <p className="text-white/90 max-w-2xl">Livraison d'appâts, de pièces et de matériel aux pirogues éloignées. Drones cargo léger pour îles et zones difficiles d'accès.</p>
            <div className="grid grid-cols-4 gap-3 mt-5">
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">12</p><p className="text-xs text-white/80">Drones flotte</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">340</p><p className="text-xs text-white/80">Livraisons/mois</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">35 km</p><p className="text-xs text-white/80">Portée max</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">10 kg</p><p className="text-xs text-white/80">Charge max</p></div>
            </div>
          </div>
        </div>

        <Card className="bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" /> Missions actives</CardTitle>
              <Button className="bg-indigo-600 hover:bg-indigo-700"><Plane className="h-4 w-4 mr-2" />Nouvelle mission</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {missions.map((m) => {
              const st = statuts[m.statut as keyof typeof statuts];
              return (
                <div key={m.id} className="rounded-xl border p-4 hover:shadow-md transition">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs text-muted-foreground">{m.id} • {m.drone}</p>
                      <p className="font-bold">{m.type}</p>
                    </div>
                    <Badge className={`${st.color} text-white`}>{st.label}</Badge>
                  </div>
                  <div className="grid md:grid-cols-4 gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-emerald-600 mt-0.5" />
                      <div><p className="text-xs text-muted-foreground">Origine</p><p className="font-medium text-xs">{m.origine}</p></div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-red-600 mt-0.5" />
                      <div><p className="text-xs text-muted-foreground">Destination</p><p className="font-medium text-xs">{m.dest}</p></div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Package className="h-4 w-4 text-amber-600 mt-0.5" />
                      <div><p className="text-xs text-muted-foreground">Charge</p><p className="font-medium">{m.charge}</p></div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="h-4 w-4 text-sky-600 mt-0.5" />
                      <div><p className="text-xs text-muted-foreground">ETA</p><p className="font-medium">{m.eta}</p></div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <Battery className="h-3 w-3" /> {m.batterie}%
                    <Wind className="h-3 w-3 ml-2" /> Vent 12 nds
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
