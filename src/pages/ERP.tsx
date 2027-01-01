import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, AreaChart, Area,
} from "recharts";
import {
  DollarSign, Package, Users, FileText, TrendingUp, TrendingDown,
  Fish, Calendar, AlertTriangle, CheckCircle, Clock, ArrowUpRight,
} from "lucide-react";

const revenueData = [
  { mois: "Jan", revenus: 12500000, depenses: 8200000 },
  { mois: "Fév", revenus: 15800000, depenses: 9100000 },
  { mois: "Mar", revenus: 18200000, depenses: 10500000 },
  { mois: "Avr", revenus: 14600000, depenses: 8800000 },
  { mois: "Mai", revenus: 22100000, depenses: 12400000 },
  { mois: "Jun", revenus: 19800000, depenses: 11200000 },
];

const stockData = [
  { produit: "Thon", quantite: 2400, valeur: 8500000, seuil: 500, unite: "kg" },
  { produit: "Mérou", quantite: 1800, valeur: 12600000, seuil: 300, unite: "kg" },
  { produit: "Crevettes", quantite: 900, valeur: 9450000, seuil: 200, unite: "kg" },
  { produit: "Sole", quantite: 650, valeur: 4875000, seuil: 150, unite: "kg" },
  { produit: "Poulpe", quantite: 1200, valeur: 7200000, seuil: 250, unite: "kg" },
  { produit: "Sardine", quantite: 5000, valeur: 3500000, seuil: 1000, unite: "kg" },
];

const employeData = [
  { id: 1, nom: "Mamadou Diop", poste: "Capitaine pirogue", salaire: 250000, statut: "actif", anciennete: 8 },
  { id: 2, nom: "Aminata Sow", poste: "Responsable qualité", salaire: 350000, statut: "actif", anciennete: 5 },
  { id: 3, nom: "Ibrahima Fall", poste: "Mareyeur chef", salaire: 300000, statut: "actif", anciennete: 12 },
  { id: 4, nom: "Fatou Ndiaye", poste: "Comptable", salaire: 280000, statut: "congé", anciennete: 3 },
  { id: 5, nom: "Ousmane Ba", poste: "Mécanicien moteur", salaire: 220000, statut: "actif", anciennete: 6 },
  { id: 6, nom: "Awa Diallo", poste: "Agent commercial", salaire: 200000, statut: "actif", anciennete: 2 },
];

const facturesRecentes = [
  { id: "FAC-2024-001", client: "Hôtel Teranga", montant: 1250000, statut: "payée", date: "15/03/2024" },
  { id: "FAC-2024-002", client: "Restaurant Le Lagon", montant: 850000, statut: "en_attente", date: "18/03/2024" },
  { id: "FAC-2024-003", client: "Export Seafood SA", montant: 4500000, statut: "payée", date: "20/03/2024" },
  { id: "FAC-2024-004", client: "Marché Sandaga", montant: 320000, statut: "retard", date: "10/03/2024" },
  { id: "FAC-2024-005", client: "Supermarché Auchan", montant: 1800000, statut: "en_attente", date: "22/03/2024" },
];

const saisonData = [
  { mois: "Jan", thiof: 85, merou: 60, crevette: 40 },
  { mois: "Fév", thiof: 90, merou: 55, crevette: 35 },
  { mois: "Mar", thiof: 70, merou: 80, crevette: 50 },
  { mois: "Avr", thiof: 40, merou: 90, crevette: 70 },
  { mois: "Mai", thiof: 30, merou: 85, crevette: 90 },
  { mois: "Jun", thiof: 50, merou: 60, crevette: 80 },
];

const repartitionProduits = [
  { name: "Poisson frais", value: 45 },
  { name: "Congelé", value: 25 },
  { name: "Fumé/Séché", value: 15 },
  { name: "Filets", value: 15 },
];

const COLORS = ["hsl(199, 89%, 48%)", "hsl(173, 80%, 40%)", "hsl(16, 85%, 60%)", "hsl(40, 35%, 50%)"];

export default function ERP() {
  const [activeTab, setActiveTab] = useState("comptabilite");

  const kpis = [
    { label: "Chiffre d'affaires", value: "103.0M FCFA", change: "+12.4%", icon: DollarSign, up: true },
    { label: "Stocks totaux", value: "11.95 T", change: "-3.2%", icon: Package, up: false },
    { label: "Employés actifs", value: "48", change: "+2", icon: Users, up: true },
    { label: "Factures en cours", value: "12", change: "2.65M", icon: FileText, up: true },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Fish className="h-6 w-6 text-primary" />
          ERP Halieutique
        </h1>
        <p className="text-sm text-muted-foreground">Gestion intégrée de votre exploitation</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <kpi.icon className="h-5 w-5 text-primary" />
                <span className={`text-xs font-medium flex items-center gap-0.5 ${kpi.up ? "text-emerald-600" : "text-destructive"}`}>
                  {kpi.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {kpi.change}
                </span>
              </div>
              <p className="text-xl font-bold text-foreground mt-2">{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="comptabilite">Comptabilité</TabsTrigger>
          <TabsTrigger value="stocks">Stocks</TabsTrigger>
          <TabsTrigger value="rh">RH</TabsTrigger>
          <TabsTrigger value="facturation">Facturation</TabsTrigger>
          <TabsTrigger value="bi">BI</TabsTrigger>
        </TabsList>

        {/* Comptabilité */}
        <TabsContent value="comptabilite" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-sm">Revenus vs Dépenses (FCFA)</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
                    <Tooltip formatter={(v: number) => `${(v / 1e6).toFixed(1)}M FCFA`} />
                    <Legend />
                    <Bar dataKey="revenus" fill="hsl(199, 89%, 48%)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="depenses" fill="hsl(16, 85%, 60%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Saisonnalité des captures (indice)</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={saisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="thiof" stroke="hsl(199, 89%, 48%)" fill="hsl(199, 89%, 48%)" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="merou" stroke="hsl(173, 80%, 40%)" fill="hsl(173, 80%, 40%)" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="crevette" stroke="hsl(16, 85%, 60%)" fill="hsl(16, 85%, 60%)" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Stocks */}
        <TabsContent value="stocks" className="space-y-4">
          <div className="grid gap-3">
            {stockData.map((item) => {
              const pct = Math.min(100, (item.quantite / (item.seuil * 5)) * 100);
              const isLow = item.quantite <= item.seuil * 1.5;
              return (
                <Card key={item.produit}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="font-semibold text-foreground">{item.produit}</span>
                        {isLow && <Badge variant="destructive" className="ml-2 text-[10px]">Stock bas</Badge>}
                      </div>
                      <span className="text-sm font-medium text-muted-foreground">{item.quantite} {item.unite}</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                    <div className="flex justify-between mt-1">
                      <span className="text-[10px] text-muted-foreground">Seuil: {item.seuil} {item.unite}</span>
                      <span className="text-[10px] text-muted-foreground">Valeur: {(item.valeur / 1e6).toFixed(1)}M FCFA</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* RH */}
        <TabsContent value="rh" className="space-y-4">
          <div className="grid gap-3">
            {employeData.map((emp) => (
              <Card key={emp.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">{emp.nom}</p>
                    <p className="text-xs text-muted-foreground">{emp.poste} · {emp.anciennete} ans</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{emp.salaire.toLocaleString()} FCFA</p>
                    <Badge variant={emp.statut === "actif" ? "default" : "secondary"} className="text-[10px]">
                      {emp.statut === "actif" ? "Actif" : "En congé"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div><p className="text-2xl font-bold text-foreground">48</p><p className="text-xs text-muted-foreground">Employés</p></div>
                <div><p className="text-2xl font-bold text-foreground">14.4M</p><p className="text-xs text-muted-foreground">Masse salariale</p></div>
                <div><p className="text-2xl font-bold text-foreground">5.2</p><p className="text-xs text-muted-foreground">Ancienneté moy.</p></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Facturation */}
        <TabsContent value="facturation" className="space-y-4">
          <div className="grid gap-3">
            {facturesRecentes.map((fac) => (
              <Card key={fac.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">{fac.id}</p>
                    <p className="text-xs text-muted-foreground">{fac.client} · {fac.date}</p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <p className="text-sm font-medium text-foreground">{(fac.montant / 1e6).toFixed(2)}M FCFA</p>
                    <Badge variant={fac.statut === "payée" ? "default" : fac.statut === "retard" ? "destructive" : "secondary"} className="text-[10px]">
                      {fac.statut === "payée" && <CheckCircle className="h-3 w-3 mr-1" />}
                      {fac.statut === "retard" && <AlertTriangle className="h-3 w-3 mr-1" />}
                      {fac.statut === "en_attente" && <Clock className="h-3 w-3 mr-1" />}
                      {fac.statut}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Button className="w-full gap-2"><FileText className="h-4 w-4" /> Générer une facture</Button>
        </TabsContent>

        {/* BI */}
        <TabsContent value="bi" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-sm">Répartition des produits</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={repartitionProduits} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                      {repartitionProduits.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Tendance CA mensuel</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
                    <Tooltip formatter={(v: number) => `${(v / 1e6).toFixed(1)}M`} />
                    <Line type="monotone" dataKey="revenus" stroke="hsl(199, 89%, 48%)" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><ArrowUpRight className="h-4 w-4 text-primary" /> Indicateurs de traçabilité</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div><p className="text-xl font-bold text-foreground">98.5%</p><p className="text-xs text-muted-foreground">Traçabilité lots</p></div>
                <div><p className="text-xl font-bold text-foreground">24h</p><p className="text-xs text-muted-foreground">Délai moyen livraison</p></div>
                <div><p className="text-xl font-bold text-foreground">4.2°C</p><p className="text-xs text-muted-foreground">Temp. moy. chaîne froid</p></div>
                <div><p className="text-xl font-bold text-foreground">96%</p><p className="text-xs text-muted-foreground">Conformité qualité</p></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
