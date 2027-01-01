import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  TrendingUp, TrendingDown, DollarSign, Fish, MapPin, Bell, Search,
  ArrowUp, ArrowDown, Minus, BarChart3, Clock, AlertTriangle
} from "lucide-react";

interface PrixPoisson {
  id: string;
  espece: string;
  prix: number;
  variation: number;
  quai: string;
  tendance: "hausse" | "baisse" | "stable";
  volume: number;
  derniereMaj: string;
}

const prixInitiaux: PrixPoisson[] = [
  { id: "1", espece: "Thiof (Mérou)", prix: 4500, variation: 5.2, quai: "Soumbédioune", tendance: "hausse", volume: 320, derniereMaj: "Il y a 2 min" },
  { id: "2", espece: "Sardinelle", prix: 800, variation: -3.1, quai: "Hann", tendance: "baisse", volume: 2400, derniereMaj: "Il y a 1 min" },
  { id: "3", espece: "Crevette Rose", prix: 8500, variation: 12.0, quai: "Mbour", tendance: "hausse", volume: 180, derniereMaj: "Il y a 5 min" },
  { id: "4", espece: "Poulpe", prix: 6200, variation: 0.5, quai: "Joal", tendance: "stable", volume: 150, derniereMaj: "Il y a 3 min" },
  { id: "5", espece: "Sole", prix: 3800, variation: -1.8, quai: "Saint-Louis", tendance: "baisse", volume: 200, derniereMaj: "Il y a 4 min" },
  { id: "6", espece: "Dorade Rose", prix: 5200, variation: 7.3, quai: "Kayar", tendance: "hausse", volume: 270, derniereMaj: "Il y a 1 min" },
  { id: "7", espece: "Barracuda", prix: 3200, variation: -2.5, quai: "Soumbédioune", tendance: "baisse", volume: 130, derniereMaj: "Il y a 6 min" },
  { id: "8", espece: "Capitaine", prix: 4800, variation: 3.8, quai: "Ziguinchor", tendance: "hausse", volume: 90, derniereMaj: "Il y a 2 min" },
];

const historique = [
  { heure: "06:00", Thiof: 4200, Sardinelle: 850, Crevette: 7800 },
  { heure: "08:00", Thiof: 4350, Sardinelle: 820, Crevette: 8000 },
  { heure: "10:00", Thiof: 4400, Sardinelle: 800, Crevette: 8200 },
  { heure: "12:00", Thiof: 4500, Sardinelle: 780, Crevette: 8500 },
  { heure: "14:00", Thiof: 4480, Sardinelle: 810, Crevette: 8400 },
  { heure: "16:00", Thiof: 4550, Sardinelle: 830, Crevette: 8600 },
];

const alertesPrix = [
  { espece: "Crevette Rose", message: "Prix record à Mbour: 8 500 FCFA/kg (+12%)", type: "hausse" },
  { espece: "Sardinelle", message: "Chute des prix à Hann: surplus de 2.4T invendu", type: "baisse" },
  { espece: "Dorade Rose", message: "Forte demande à Kayar, prix en hausse +7.3%", type: "hausse" },
];

const PrixTempsReel = () => {
  const [prix, setPrix] = useState(prixInitiaux);
  const [search, setSearch] = useState("");
  const [quaiFilter, setQuaiFilter] = useState("all");

  // Simulate real-time price updates
  useEffect(() => {
    const interval = setInterval(() => {
      setPrix(prev => prev.map(p => {
        const delta = (Math.random() - 0.5) * 200;
        const newPrix = Math.max(100, p.prix + delta);
        const newVar = ((newPrix - (p.prix - p.prix * p.variation / 100)) / (p.prix - p.prix * p.variation / 100)) * 100;
        return {
          ...p,
          prix: Math.round(newPrix),
          variation: Math.round(newVar * 10) / 10,
          tendance: newVar > 1 ? "hausse" : newVar < -1 ? "baisse" : "stable",
          derniereMaj: "À l'instant"
        };
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const quais = [...new Set(prixInitiaux.map(p => p.quai))];
  const filtered = prix.filter(p =>
    p.espece.toLowerCase().includes(search.toLowerCase()) &&
    (quaiFilter === "all" || p.quai === quaiFilter)
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-primary" />
            Prix Transparents en Temps Réel
          </h1>
          <p className="text-muted-foreground">Cours du poisson par espèce et par quai — Lutte contre la spéculation</p>
        </div>

        {/* Alertes prix */}
        <div className="mb-6 grid gap-3 md:grid-cols-3">
          {alertesPrix.map((a, i) => (
            <Card key={i} className={`border-l-4 ${a.type === "hausse" ? "border-l-emerald-500" : "border-l-red-500"}`}>
              <CardContent className="p-3 flex items-start gap-3">
                {a.type === "hausse" ? <TrendingUp className="h-5 w-5 text-emerald-500 mt-0.5" /> : <TrendingDown className="h-5 w-5 text-red-500 mt-0.5" />}
                <div>
                  <p className="font-semibold text-sm">{a.espece}</p>
                  <p className="text-xs text-muted-foreground">{a.message}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Rechercher une espèce..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="rounded-md border px-3 py-2 text-sm" value={quaiFilter} onChange={e => setQuaiFilter(e.target.value)}>
            <option value="all">Tous les quais</option>
            {quais.map(q => <option key={q} value={q}>{q}</option>)}
          </select>
        </div>

        {/* Table des prix */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fish className="h-5 w-5 text-primary" />
              Tableau des prix (FCFA/kg)
              <Badge variant="outline" className="ml-2">
                <Clock className="h-3 w-3 mr-1" /> Mise à jour en direct
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Espèce</TableHead>
                  <TableHead>Quai</TableHead>
                  <TableHead>Prix (FCFA/kg)</TableHead>
                  <TableHead>Variation</TableHead>
                  <TableHead>Volume (kg)</TableHead>
                  <TableHead>Dernière MAJ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.espece}</TableCell>
                    <TableCell><Badge variant="outline"><MapPin className="h-3 w-3 mr-1" />{p.quai}</Badge></TableCell>
                    <TableCell className="text-lg font-bold">{p.prix.toLocaleString()}</TableCell>
                    <TableCell>
                      <span className={`flex items-center gap-1 font-semibold ${p.tendance === "hausse" ? "text-emerald-500" : p.tendance === "baisse" ? "text-red-500" : "text-muted-foreground"}`}>
                        {p.tendance === "hausse" ? <ArrowUp className="h-4 w-4" /> : p.tendance === "baisse" ? <ArrowDown className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                        {p.variation > 0 ? "+" : ""}{p.variation}%
                      </span>
                    </TableCell>
                    <TableCell>{p.volume}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.derniereMaj}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Graphique historique */}
        <Card>
          <CardHeader>
            <CardTitle>Évolution des prix (aujourd'hui)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={historique}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="heure" />
                <YAxis />
                <Tooltip formatter={(v: number) => `${v.toLocaleString()} FCFA`} />
                <Legend />
                <Line type="monotone" dataKey="Thiof" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Sardinelle" stroke="#F59E0B" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Crevette" stroke="#10B981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PrixTempsReel;
