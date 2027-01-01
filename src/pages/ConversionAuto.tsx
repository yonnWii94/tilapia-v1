import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Flame, Wind, Snowflake, Factory, ArrowRight, Sparkles, Package } from "lucide-react";

const procedes = [
  { type: "Fumage", icon: Flame, color: "from-orange-500 to-red-600", bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", duree: "8h", rendement: 78, valorisation: "+220%", invendu: 145, transforme: 113 },
  { type: "Séchage", icon: Wind, color: "from-amber-400 to-yellow-600", bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", duree: "48h", rendement: 35, valorisation: "+340%", invendu: 230, transforme: 80 },
  { type: "Congélation", icon: Snowflake, color: "from-sky-500 to-blue-700", bg: "bg-sky-50", border: "border-sky-200", text: "text-sky-700", duree: "2h", rendement: 95, valorisation: "+45%", invendu: 380, transforme: 361 },
];

const productions = [
  { lot: "L-2044", produit: "Sardinelle fumée 500g", qte: 226, statut: 85, eta: "1h 20" },
  { lot: "L-2045", produit: "Maquereau séché", qte: 160, statut: 42, eta: "26h" },
  { lot: "L-2046", produit: "Filet thiof congelé", qte: 720, statut: 100, eta: "Prêt" },
];

export default function ConversionAuto() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-sky-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-orange-700 via-amber-700 to-sky-700 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1565195532-0bc15a4f0f5d?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Automation Industrielle</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Factory className="h-8 w-8" /> Conversion Automatique</h1>
            <p className="text-white/90 max-w-2xl">Invendu → transformé automatiquement. Chaînes de fumage, séchage et congélation pilotées par IA pour zéro gaspillage.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 mb-6">
          {procedes.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.type} className={`bg-white border-2 ${p.border}`}>
                <CardHeader className={`bg-gradient-to-r ${p.color} text-white rounded-t-lg`}>
                  <CardTitle className="flex items-center gap-2"><Icon className="h-5 w-5" /> {p.type}</CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><p className="text-muted-foreground text-xs">Durée</p><p className="font-bold">{p.duree}</p></div>
                    <div><p className="text-muted-foreground text-xs">Rendement</p><p className="font-bold">{p.rendement}%</p></div>
                  </div>
                  <div className={`rounded-lg ${p.bg} p-3`}>
                    <p className={`text-xs ${p.text}`}>Valorisation</p>
                    <p className="text-2xl font-bold">{p.valorisation}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>{p.invendu} kg</span>
                    <ArrowRight className="h-4 w-4" />
                    <span className="font-bold">{p.transforme} kg</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="bg-white">
          <CardHeader><CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" />Productions en cours</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {productions.map((p) => (
              <div key={p.lot} className="rounded-lg border p-3">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-xs text-muted-foreground">{p.lot}</p>
                    <p className="font-semibold text-sm">{p.produit} — {p.qte} unités</p>
                  </div>
                  <Badge variant={p.statut === 100 ? "default" : "outline"}>{p.eta}</Badge>
                </div>
                <Progress value={p.statut} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
