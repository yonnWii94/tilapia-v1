import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, CloudRain, Wind, Sparkles, CheckCircle2, AlertTriangle, Heart } from "lucide-react";

const offres = [
  { nom: "Tempête & Cyclones", prime: 4500, indemnite: 500000, declench: "Vent > 80 km/h", icon: Wind, color: "from-blue-500 to-indigo-500" },
  { nom: "Marée Rouge", prime: 6000, indemnite: 750000, declench: "Détection algues toxiques", icon: AlertTriangle, color: "from-red-500 to-rose-500" },
  { nom: "Pluies extrêmes", prime: 3500, indemnite: 350000, declench: "> 100 mm/24h", icon: CloudRain, color: "from-cyan-500 to-blue-500" },
  { nom: "Vie & Accidents en mer", prime: 8000, indemnite: 5000000, declench: "Décès/invalidité", icon: Heart, color: "from-pink-500 to-rose-500" },
  { nom: "Panne moteur", prime: 5500, indemnite: 800000, declench: "Casse mécanique", icon: Shield, color: "from-amber-500 to-orange-500" },
  { nom: "Pack complet (-15%)", prime: 23000, indemnite: 7400000, declench: "Tous les risques", icon: CheckCircle2, color: "from-emerald-500 to-green-500" },
];

export default function AssuranceClimat() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-500 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1527482797697-8795b05a13fe?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Indemnisation paramétrique automatique</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Shield className="h-8 w-8" /> Assurance Climat & Pêche</h1>
            <p className="text-white/90 max-w-2xl">
              Micro-assurances paramétriques basées sur les données météo agrégées. Quand un seuil est dépassé,
              l'indemnité est versée automatiquement sans expertise.
            </p>
          </div>
        </div>

        <Tabs defaultValue="offres">
          <TabsList className="mb-6">
            <TabsTrigger value="offres">🛡️ Mes offres</TabsTrigger>
            <TabsTrigger value="contrats">📋 Mes contrats</TabsTrigger>
            <TabsTrigger value="sinistres">📞 Sinistres</TabsTrigger>
          </TabsList>

          <TabsContent value="offres">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {offres.map((o) => (
                <Card key={o.nom} className="bg-white overflow-hidden hover:shadow-xl transition-shadow">
                  <div className={`h-2 bg-gradient-to-r ${o.color}`} />
                  <CardContent className="p-5 space-y-3">
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${o.color} flex items-center justify-center text-white`}>
                      <o.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-lg">{o.nom}</h3>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Prime/an</span><span className="font-semibold">{o.prime.toLocaleString()} FCFA</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Indemnité max</span><span className="font-bold text-emerald-600">{o.indemnite.toLocaleString()} FCFA</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Déclenchement</span><span className="text-xs font-medium text-right">{o.declench}</span></div>
                    </div>
                    <Button className={`w-full bg-gradient-to-r ${o.color} text-white border-0 hover:opacity-90`}>Souscrire</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="contrats" className="space-y-3">
            {[
              { nom: "Tempête & Cyclones", expir: "31/12/2024", statut: "actif" },
              { nom: "Vie & Accidents", expir: "30/06/2025", statut: "actif" },
            ].map((c) => (
              <Card key={c.nom} className="bg-white">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{c.nom}</p>
                    <p className="text-xs text-muted-foreground">Expire le {c.expir}</p>
                  </div>
                  <Badge>✓ Actif</Badge>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="sinistres">
            <Card className="bg-white">
              <CardContent className="p-6 text-center">
                <Shield className="h-12 w-12 text-primary mx-auto mb-3" />
                <p className="font-semibold">Aucun sinistre en cours</p>
                <p className="text-sm text-muted-foreground mt-1">L'indemnisation est automatique en cas d'événement déclencheur.</p>
                <Button variant="outline" className="mt-4">Déclarer un sinistre</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
