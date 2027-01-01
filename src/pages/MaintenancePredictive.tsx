import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, Activity, Wrench, AlertTriangle, Sparkles, TrendingDown, Cog } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const equipements = [
  { nom: "Moteur Yamaha 40CV — Pirogue Aïssatou", usure: 78, prochain: "12 jours", risque: "élevé", heures: 2840 },
  { nom: "Filet maillant — Lot A12", usure: 45, prochain: "60 jours", risque: "modéré", heures: 1240 },
  { nom: "Groupe frigo — Camion DK-2044", usure: 92, prochain: "3 jours", risque: "critique", heures: 5680 },
  { nom: "Treuil hydraulique — Chalutier Sopal", usure: 32, prochain: "180 jours", risque: "faible", heures: 850 },
];

const usureData = Array.from({ length: 12 }, (_, i) => ({
  mois: `M${i + 1}`,
  usure: 30 + i * 5 + Math.random() * 5,
  pred: 30 + i * 5,
}));

export default function MaintenancePredictive() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-slate-800 via-slate-700 to-blue-700 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />IoT + Machine Learning</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Brain className="h-8 w-8" /> Maintenance Prédictive</h1>
            <p className="text-white/90 max-w-2xl">
              Capteurs IoT sur moteurs et équipements, modélisation de l'usure dans le jumeau 3D, prédiction ML des pannes avant qu'elles n'arrivent.
            </p>
            <div className="grid grid-cols-3 gap-3 mt-5">
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">-67%</p><p className="text-xs text-white/80">Pannes évitées</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">2.4M</p><p className="text-xs text-white/80">FCFA économisés</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">94%</p><p className="text-xs text-white/80">Précision ML</p></div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="bg-white">
            <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-blue-600" />État des équipements</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {equipements.map((e) => (
                <div key={e.nom} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm flex items-center gap-1"><Cog className="h-4 w-4" />{e.nom}</p>
                    <Badge variant={e.risque === "critique" ? "destructive" : e.risque === "élevé" ? "secondary" : "outline"}>
                      {e.risque === "critique" ? "🔴" : e.risque === "élevé" ? "🟡" : "🟢"} {e.risque}
                    </Badge>
                  </div>
                  <Progress value={e.usure} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>{e.heures}h utilisées</span>
                    <span>Maintenance dans {e.prochain}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader><CardTitle className="flex items-center gap-2"><TrendingDown className="h-5 w-5 text-purple-600" />Modèle ML — Usure prédite</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={usureData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mois" /><YAxis /><Tooltip />
                  <Line type="monotone" dataKey="usure" stroke="#3b82f6" name="Usure réelle" strokeWidth={2} />
                  <Line type="monotone" dataKey="pred" stroke="#a855f7" name="Prédiction ML" strokeDasharray="5 5" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 mt-3 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                <p className="text-xs text-amber-900">Le moteur Yamaha 40CV nécessitera une révision dans <strong>12 jours</strong>. Coût estimé : 75 000 FCFA. Économie vs panne : ~250 000 FCFA.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
