import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wind, TrendingUp, Award, Sparkles, Leaf, BarChart3, ShoppingCart, FileCheck } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

const data = [
  { mois: "Jan", credits: 12, valeur: 480 },
  { mois: "Fév", credits: 18, valeur: 720 },
  { mois: "Mar", credits: 25, valeur: 1000 },
  { mois: "Avr", credits: 32, valeur: 1280 },
  { mois: "Mai", credits: 41, valeur: 1640 },
  { mois: "Jun", credits: 55, valeur: 2200 },
];

export default function CreditsCarbone() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-green-600 via-emerald-500 to-teal-500 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1473073898421-eaf3c1c9b04b?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Standards VERRA & CDM</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Wind className="h-8 w-8" /> Crédits Carbone Halieutiques</h1>
            <p className="text-white/90 max-w-2xl">
              Mesurez votre empreinte carbone, valorisez vos pratiques durables (espèces non menacées, gestion de stocks)
              et vendez des crédits carbone certifiés aux industriels.
            </p>
            <div className="grid grid-cols-3 gap-3 mt-5">
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">183</p><p className="text-xs text-white/80">Crédits accumulés</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">7 320 €</p><p className="text-xs text-white/80">Valeur portfolio</p></div>
              <div className="bg-white/10 rounded-xl p-3"><p className="text-2xl font-bold">-2.4 T</p><p className="text-xs text-white/80">CO₂ évité</p></div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="dashboard">
          <TabsList className="mb-6">
            <TabsTrigger value="dashboard">📊 Dashboard</TabsTrigger>
            <TabsTrigger value="marche">🛒 Marché Carbone</TabsTrigger>
            <TabsTrigger value="certifications">📜 Certifications</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <Card className="bg-white">
              <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-green-600" />Évolution de vos crédits</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorCred" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mois" /><YAxis /><Tooltip />
                    <Area type="monotone" dataKey="credits" stroke="#10b981" fillOpacity={1} fill="url(#colorCred)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="marche" className="space-y-3">
            {[
              { acheteur: "TotalEnergies Sénégal", volume: 50, prix: 45, total: 2250 },
              { acheteur: "Sococim Industries", volume: 30, prix: 42, total: 1260 },
              { acheteur: "BICIS", volume: 15, prix: 48, total: 720 },
            ].map((o) => (
              <Card key={o.acheteur} className="bg-white">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{o.acheteur}</p>
                    <p className="text-xs text-muted-foreground">Demande : {o.volume} crédits · {o.prix}€/crédit</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{o.total}€</p>
                    <Button size="sm" className="mt-1 bg-gradient-to-r from-green-600 to-emerald-500"><ShoppingCart className="h-3 w-3 mr-1" />Vendre</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="certifications">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { nom: "VERRA — VCS Standard", desc: "Standard international le plus reconnu pour la finance carbone volontaire", status: "Certifié", color: "from-emerald-500 to-green-500" },
                { nom: "Clean Development Mechanism", desc: "Mécanisme ONU pour les pays en développement (Protocole de Kyoto)", status: "Éligible", color: "from-blue-500 to-cyan-500" },
                { nom: "Gold Standard", desc: "Co-bénéfices sociaux + environnementaux", status: "En cours", color: "from-amber-500 to-orange-500" },
                { nom: "Plan Vivo", desc: "Communautés locales, pratiques durables", status: "À évaluer", color: "from-purple-500 to-pink-500" },
              ].map((c) => (
                <Card key={c.nom} className="bg-white">
                  <CardContent className="p-4">
                    <div className={`h-2 w-full rounded-full bg-gradient-to-r ${c.color} mb-3`} />
                    <p className="font-semibold flex items-center gap-2"><FileCheck className="h-4 w-4" />{c.nom}</p>
                    <p className="text-xs text-muted-foreground mt-1">{c.desc}</p>
                    <Badge className="mt-2" variant={c.status === "Certifié" ? "default" : "secondary"}>{c.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
