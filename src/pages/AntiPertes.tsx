import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from "recharts";
import {
  Brain, TrendingDown, Package, ShoppingCart, AlertTriangle, CheckCircle,
  Fish, Truck, Clock, ArrowRight, Sparkles, Target
} from "lucide-react";

const demandPrediction = [
  { espece: "Thiof", demande: 450, offre: 380, match: 84 },
  { espece: "Sardinelle", demande: 1200, offre: 1800, match: 67 },
  { espece: "Mérou", demande: 200, offre: 150, match: 75 },
  { espece: "Crevette", demande: 300, offre: 280, match: 93 },
  { espece: "Poulpe", demande: 180, offre: 120, match: 67 },
  { espece: "Sole", demande: 250, offre: 200, match: 80 },
];

const pertesData = [
  { mois: "Jan", pertes: 35, avecIA: 12 },
  { mois: "Fév", pertes: 32, avecIA: 10 },
  { mois: "Mar", pertes: 38, avecIA: 14 },
  { mois: "Avr", pertes: 28, avecIA: 8 },
  { mois: "Mai", pertes: 42, avecIA: 15 },
  { mois: "Jun", pertes: 30, avecIA: 9 },
];

const matchings = [
  { id: "1", pecheur: "Moussa Diop", espece: "Thiof", quantite: 120, acheteur: "Restaurant Le Lagon", prix: 4500, status: "confirme", eta: "14:30" },
  { id: "2", pecheur: "Abdou Sarr", espece: "Crevette", quantite: 80, acheteur: "Hôtel Teranga", prix: 8000, status: "en_attente", eta: "15:45" },
  { id: "3", pecheur: "Ibrahima Fall", espece: "Sardinelle", quantite: 500, acheteur: "Usine IKAGEL", prix: 1200, status: "confirme", eta: "13:00" },
  { id: "4", pecheur: "Cheikh Ndiaye", espece: "Mérou", quantite: 60, acheteur: "Marché Sandaga", prix: 6000, status: "nouveau", eta: "16:15" },
];

const COLORS = ["#10B981", "#F59E0B", "#EF4444", "#3B82F6"];

const AntiPertes = () => {
  const [activeTab, setActiveTab] = useState("predictions");

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Brain className="h-8 w-8 text-primary" />
            Anti-Pertes Post-Récolte (IA)
          </h1>
          <p className="text-muted-foreground">Prédiction IA de la demande & matching automatique captures/acheteurs</p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-4">
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Réduction des pertes</p>
              <p className="text-3xl font-bold text-emerald-500">-68%</p>
              <p className="text-xs text-emerald-600">Grâce à l'IA prédictive</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-primary">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Matchings aujourd'hui</p>
              <p className="text-3xl font-bold">{matchings.length}</p>
              <p className="text-xs text-primary">Capture → Acheteur</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Tonnes sauvées/mois</p>
              <p className="text-3xl font-bold text-amber-500">42.5</p>
              <p className="text-xs">vs. 128T perdues avant</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Économies (FCFA/mois)</p>
              <p className="text-3xl font-bold">18.2M</p>
              <p className="text-xs text-emerald-500">+23% vs mois dernier</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="predictions">🧠 Prédictions IA</TabsTrigger>
            <TabsTrigger value="matching">🤝 Matching Automatique</TabsTrigger>
            <TabsTrigger value="impact">📊 Impact & Pertes</TabsTrigger>
          </TabsList>

          <TabsContent value="predictions">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    Prédiction Offre vs Demande (aujourd'hui)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={demandPrediction}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="espece" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="demande" fill="hsl(var(--primary))" name="Demande prévue (kg)" />
                      <Bar dataKey="offre" fill="#10B981" name="Offre estimée (kg)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Taux de matching par espèce</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {demandPrediction.map(item => (
                    <div key={item.espece}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{item.espece}</span>
                        <span className={item.match >= 80 ? "text-emerald-500" : "text-amber-500"}>{item.match}%</span>
                      </div>
                      <Progress value={item.match} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="matching">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Matchings Automatiques Capture → Acheteur
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {matchings.map(m => (
                  <div key={m.id} className="rounded-lg border p-4 flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Fish className="h-4 w-4 text-primary" />
                        <span className="font-semibold">{m.pecheur}</span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        <ShoppingCart className="h-4 w-4 text-emerald-500" />
                        <span className="font-semibold">{m.acheteur}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {m.quantite} kg de {m.espece} • {m.prix.toLocaleString()} FCFA/kg
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> ETA: {m.eta}
                      </div>
                      <Badge variant={m.status === "confirme" ? "default" : m.status === "en_attente" ? "secondary" : "outline"}>
                        {m.status === "confirme" ? "✓ Confirmé" : m.status === "en_attente" ? "En attente" : "Nouveau"}
                      </Badge>
                      {m.status === "nouveau" && (
                        <Button size="sm">Accepter</Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="impact">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-emerald-500" />
                    Pertes avant vs après IA (%)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={pertesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mois" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="pertes" stroke="#EF4444" name="Sans IA (%)" strokeWidth={2} />
                      <Line type="monotone" dataKey="avecIA" stroke="#10B981" name="Avec IA (%)" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Répartition des causes de pertes</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={[
                        { name: "Pas d'acheteur", value: 40 },
                        { name: "Rupture froid", value: 25 },
                        { name: "Transport lent", value: 20 },
                        { name: "Surproduction", value: 15 },
                      ]} cx="50%" cy="50%" outerRadius={100} dataKey="value" label>
                        {[0,1,2,3].map(i => <Cell key={i} fill={COLORS[i]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AntiPertes;
