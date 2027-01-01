import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, TrendingUp, Sparkles, CheckCircle2, Send, Brain, Star } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";

export default function Microcredit() {
  const [montant, setMontant] = useState([250000]);
  const [duree, setDuree] = useState([6]);
  const score = 87;
  const tauxMensuel = 1.2;
  const mensualite = Math.round((montant[0] * (1 + tauxMensuel * duree[0] / 100)) / duree[0]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Inclusion financière</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Wallet className="h-8 w-8" /> Microcrédit Halieutique</h1>
            <p className="text-white/90 max-w-2xl">
              Petits prêts express (jusqu'à 2 000 000 FCFA) pour équipement, carburant, glace.
              Scoring automatique basé sur votre historique de captures et votre notoriété.
            </p>
          </div>
        </div>

        <Tabs defaultValue="simulateur">
          <TabsList className="mb-6">
            <TabsTrigger value="simulateur">💰 Simulateur</TabsTrigger>
            <TabsTrigger value="historique">📜 Historique</TabsTrigger>
            <TabsTrigger value="portefeuille">💳 Portefeuille</TabsTrigger>
          </TabsList>

          <TabsContent value="simulateur">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-white">
                <CardHeader><CardTitle>Simulez votre prêt</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Montant : {montant[0].toLocaleString()} FCFA</Label>
                    <Slider value={montant} onValueChange={setMontant} min={50000} max={2000000} step={50000} className="mt-2" />
                  </div>
                  <div>
                    <Label>Durée : {duree[0]} mois</Label>
                    <Slider value={duree} onValueChange={setDuree} min={3} max={24} step={1} className="mt-2" />
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 p-4 space-y-2">
                    <div className="flex justify-between text-sm"><span>Taux mensuel</span><span className="font-semibold">{tauxMensuel}%</span></div>
                    <div className="flex justify-between text-sm"><span>Mensualité</span><span className="font-bold text-orange-600 text-lg">{mensualite.toLocaleString()} FCFA</span></div>
                    <div className="flex justify-between text-sm"><span>Total à rembourser</span><span className="font-semibold">{(mensualite * duree[0]).toLocaleString()} FCFA</span></div>
                  </div>
                  <Button onClick={() => toast.success("Demande envoyée — Décision sous 24h")} className="w-full bg-gradient-to-r from-amber-500 to-orange-500" size="lg">
                    <Send className="mr-2 h-4 w-4" /> Demander ce prêt
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white">
                <CardHeader><CardTitle className="flex items-center gap-2"><Brain className="h-5 w-5 text-purple-600" />Votre Score IA</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center py-4">
                    <div className="inline-flex items-center justify-center h-32 w-32 rounded-full bg-gradient-to-br from-emerald-500 to-green-500 text-white">
                      <div>
                        <p className="text-4xl font-bold">{score}</p>
                        <p className="text-xs">/100</p>
                      </div>
                    </div>
                    <Badge className="mt-3" variant="default">Excellent profil</Badge>
                  </div>
                  {[
                    { lbl: "Historique captures (3 ans)", val: 92 },
                    { lbl: "Régularité revenus", val: 88 },
                    { lbl: "Notoriété communauté", val: 95 },
                    { lbl: "Remboursements précédents", val: 100 },
                  ].map((s) => (
                    <div key={s.lbl}>
                      <div className="flex justify-between text-xs mb-1"><span>{s.lbl}</span><span className="font-semibold">{s.val}%</span></div>
                      <Progress value={s.val} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="historique" className="space-y-3">
            {[
              { id: 1, montant: 150000, statut: "Remboursé", date: "Mars 2024", note: 5 },
              { id: 2, montant: 300000, statut: "En cours", date: "Janvier 2024", note: null },
              { id: 3, montant: 80000, statut: "Remboursé", date: "Octobre 2023", note: 5 },
            ].map((p) => (
              <Card key={p.id} className="bg-white">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{p.montant.toLocaleString()} FCFA</p>
                    <p className="text-xs text-muted-foreground">{p.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.note && Array.from({ length: p.note }).map((_, i) => <Star key={i} className="h-4 w-4 text-amber-500 fill-amber-500" />)}
                    <Badge variant={p.statut === "Remboursé" ? "default" : "secondary"}>{p.statut}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="portefeuille">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { nom: "Orange Money", solde: "247 500 FCFA", color: "from-orange-500 to-amber-500", icon: "🟠" },
                { nom: "Wave", solde: "85 200 FCFA", color: "from-blue-500 to-cyan-500", icon: "🔵" },
                { nom: "Compte épargne", solde: "1 245 000 FCFA", color: "from-emerald-500 to-green-500", icon: "💰" },
              ].map((w) => (
                <Card key={w.nom} className={`bg-gradient-to-br ${w.color} text-white border-0`}>
                  <CardContent className="p-5">
                    <div className="text-3xl mb-2">{w.icon}</div>
                    <p className="text-xs opacity-90">{w.nom}</p>
                    <p className="text-2xl font-bold mt-1">{w.solde}</p>
                    <Button variant="secondary" size="sm" className="mt-3 w-full">Virer</Button>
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
