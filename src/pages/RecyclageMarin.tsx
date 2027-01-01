import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Recycle, MapPin, Trash2, Award, TrendingUp, Sparkles, AlertTriangle, Leaf } from "lucide-react";

const collectes = [
  { id: 1, lieu: "Quai Soumbédioune", type: "Filets nylon", quantite: 1.2, status: "collecté", date: "Aujourd'hui" },
  { id: 2, lieu: "Plage de Yoff", type: "Plastique HDPE", quantite: 3.5, status: "en cours", date: "En cours" },
  { id: 3, lieu: "Mbour", type: "Surgelés périmés", quantite: 0.8, status: "valorisé", date: "Hier" },
  { id: 4, lieu: "Embouchure Saloum", type: "Mixte", quantite: 5.2, status: "à collecter", date: "Demain" },
];

const zones = [
  { nom: "Embouchure du Saloum", pollution: 78, niveau: "Critique" },
  { nom: "Hann Bay", pollution: 65, niveau: "Élevé" },
  { nom: "Côte de Yoff", pollution: 42, niveau: "Modéré" },
  { nom: "Joal-Fadiouth", pollution: 28, niveau: "Faible" },
];

export default function RecyclageMarin() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-emerald-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-500 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Économie circulaire</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Recycle className="h-8 w-8" /> Recyclage des Déchets Marins</h1>
            <p className="text-white/90 max-w-2xl">
              Module circulaire pour la collecte et la valorisation des filets, plastiques et surgelés périmés.
              Cartographie des zones polluées et incitations économiques.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
              {[
                { val: "12.4 T", lbl: "Collecté ce mois" },
                { val: "847", lbl: "Pêcheurs engagés" },
                { val: "23", lbl: "Points de collecte" },
                { val: "85%", lbl: "Taux valorisation" },
              ].map((s) => (
                <div key={s.lbl} className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  <p className="text-xl font-bold">{s.val}</p>
                  <p className="text-xs text-white/80">{s.lbl}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Tabs defaultValue="collectes">
          <TabsList className="mb-6">
            <TabsTrigger value="collectes">♻️ Collectes</TabsTrigger>
            <TabsTrigger value="zones">🗺️ Zones Polluées</TabsTrigger>
            <TabsTrigger value="recompenses">🏆 Récompenses</TabsTrigger>
          </TabsList>

          <TabsContent value="collectes" className="space-y-3">
            {collectes.map((c) => (
              <Card key={c.id} className="bg-white">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center text-white">
                      <Trash2 className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold">{c.type} — {c.quantite} T</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{c.lieu} · {c.date}</p>
                    </div>
                  </div>
                  <Badge variant={c.status === "valorisé" ? "default" : c.status === "à collecter" ? "destructive" : "secondary"}>{c.status}</Badge>
                </CardContent>
              </Card>
            ))}
            <Button className="w-full bg-gradient-to-r from-cyan-600 to-teal-500" size="lg">
              <Trash2 className="mr-2 h-4 w-4" /> Signaler une zone à collecter
            </Button>
          </TabsContent>

          <TabsContent value="zones" className="space-y-3">
            {zones.map((z) => (
              <Card key={z.nom} className="bg-white">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold flex items-center gap-1"><AlertTriangle className="h-4 w-4 text-amber-500" />{z.nom}</p>
                    <Badge variant={z.pollution > 70 ? "destructive" : z.pollution > 50 ? "secondary" : "outline"}>{z.niveau}</Badge>
                  </div>
                  <Progress value={z.pollution} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">Indice de pollution : {z.pollution}/100</p>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="recompenses">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { kg: "1 kg de plastique", reward: "50 FCFA + 10 XP", icon: "🥉" },
                { kg: "10 kg collectés", reward: "Badge Éco-Pêcheur", icon: "🥈" },
                { kg: "100 kg cumulés", reward: "1 an gratuit + Crédits Carbone", icon: "🥇" },
              ].map((r) => (
                <Card key={r.kg} className="bg-white text-center hover:shadow-xl transition-shadow">
                  <CardContent className="p-6">
                    <div className="text-5xl mb-3">{r.icon}</div>
                    <p className="font-bold">{r.kg}</p>
                    <p className="text-sm text-muted-foreground mt-2">{r.reward}</p>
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
