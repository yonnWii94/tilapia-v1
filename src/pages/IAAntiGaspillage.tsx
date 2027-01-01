import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Brain, ShoppingCart, Snowflake, Factory, Sparkles, TrendingUp, AlertCircle } from "lucide-react";

const lots = [
  { id: "L-101", espece: "Sardinelle", qte: 480, frais: 92, demandeMarche: "forte", reco: "vendre", gain: 720000, color: "emerald" },
  { id: "L-102", espece: "Maquereau", qte: 320, frais: 71, demandeMarche: "faible", reco: "transformer", gain: 540000, color: "amber" },
  { id: "L-103", espece: "Thiof", qte: 145, frais: 88, demandeMarche: "moyenne", reco: "stocker", gain: 380000, color: "blue" },
  { id: "L-104", espece: "Crevettes", qte: 95, frais: 65, demandeMarche: "faible", reco: "transformer", gain: 290000, color: "amber" },
];

const icons = { vendre: ShoppingCart, transformer: Factory, stocker: Snowflake };

export default function IAAntiGaspillage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-700 to-amber-700 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />IA Décisionnelle</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Brain className="h-8 w-8" /> IA Anti-Gaspillage</h1>
            <p className="text-white/90 max-w-2xl">Recommandations intelligentes pour chaque lot : vendre frais, transformer, ou stocker — selon prix, demande, fraîcheur.</p>
            <div className="grid grid-cols-3 gap-3 mt-5">
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">-72%</p><p className="text-xs text-white/80">Pertes évitées</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">1.93M</p><p className="text-xs text-white/80">FCFA récupérés</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">96%</p><p className="text-xs text-white/80">Précision IA</p></div>
            </div>
          </div>
        </div>

        <Card className="bg-white">
          <CardHeader><CardTitle>Recommandations en temps réel par lot</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {lots.map((l) => {
              const Icon = icons[l.reco as keyof typeof icons];
              return (
                <div key={l.id} className="rounded-xl border p-4 grid md:grid-cols-5 gap-4 items-center hover:shadow-md transition">
                  <div>
                    <p className="text-xs text-muted-foreground">{l.id}</p>
                    <p className="font-bold">{l.espece}</p>
                    <p className="text-xs">{l.qte} kg</p>
                  </div>
                  <div className="text-sm">
                    <p className="text-muted-foreground text-xs">Fraîcheur</p>
                    <p className="font-semibold">{l.frais}%</p>
                  </div>
                  <div className="text-sm">
                    <p className="text-muted-foreground text-xs">Demande marché</p>
                    <Badge variant="outline">{l.demandeMarche}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-full bg-${l.color}-100`}><Icon className={`h-5 w-5 text-${l.color}-700`} /></div>
                    <div>
                      <p className="text-xs text-muted-foreground">Reco IA</p>
                      <p className="font-bold capitalize">{l.reco}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground flex items-center justify-end gap-1"><TrendingUp className="h-3 w-3" />Gain estimé</p>
                    <p className="font-bold text-emerald-700">{l.gain.toLocaleString()} F</p>
                    <Button size="sm" className="mt-1">Appliquer</Button>
                  </div>
                </div>
              );
            })}
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
              <p className="text-xs text-amber-900">Lot L-104 (Crevettes) : fraîcheur en baisse. Transformer dans les 6h pour conserver 92% de la valeur marchande.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
