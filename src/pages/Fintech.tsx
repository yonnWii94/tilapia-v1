import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Wallet, CreditCard, Shield, TrendingUp, Users, Smartphone,
  ArrowUpRight, ArrowDownRight, Clock, CheckCircle, AlertTriangle, Banknote,
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const portefeuille = {
  solde: 1250000,
  revenus30j: 3800000,
  depenses30j: 2550000,
  epargne: 450000,
};

const transactions = [
  { id: 1, type: "credit", description: "Vente lot Thon - Marché Sandaga", montant: 450000, date: "22/03/2024", via: "Orange Money" },
  { id: 2, type: "debit", description: "Carburant pirogue", montant: 85000, date: "22/03/2024", via: "Wave" },
  { id: 3, type: "credit", description: "Subvention DPM - Moteur", montant: 500000, date: "21/03/2024", via: "Virement" },
  { id: 4, type: "debit", description: "Remboursement microcrédit", montant: 125000, date: "20/03/2024", via: "Wave" },
  { id: 5, type: "credit", description: "Vente crevettes - Hôtel Teranga", montant: 280000, date: "19/03/2024", via: "Orange Money" },
  { id: 6, type: "debit", description: "Achat filets", montant: 175000, date: "18/03/2024", via: "Wave" },
];

const credits = [
  { id: 1, nom: "Crédit Campagne Pêche", montant: 2000000, rembourse: 1400000, taux: 5.5, echeance: "30/06/2024", statut: "en_cours" },
  { id: 2, nom: "Microcrédit Moteur 40CV", montant: 800000, rembourse: 800000, taux: 4.0, echeance: "01/01/2024", statut: "rembourse" },
  { id: 3, nom: "Crédit Équipement GPS", montant: 350000, rembourse: 100000, taux: 6.0, echeance: "31/12/2024", statut: "en_cours" },
];

const assurances = [
  { id: 1, type: "Assurance Pirogue", prime: 15000, couverture: "Vol, Incendie, Naufrage", statut: "active", parametrique: true, declencheur: "Vent > 60 km/h" },
  { id: 2, type: "Assurance Récolte", prime: 8000, couverture: "Perte de capture > 70%", statut: "active", parametrique: true, declencheur: "SST < 18°C pendant 7j" },
  { id: 3, type: "Assurance Équipement", prime: 12000, couverture: "Moteur, GPS, Filets", statut: "active", parametrique: false, declencheur: "—" },
  { id: 4, type: "Micro-assurance Santé", prime: 5000, couverture: "Accident en mer", statut: "active", parametrique: false, declencheur: "—" },
];

const fluxData = [
  { mois: "Oct", entrees: 2800000, sorties: 2100000 },
  { mois: "Nov", entrees: 3200000, sorties: 2400000 },
  { mois: "Déc", entrees: 3500000, sorties: 2800000 },
  { mois: "Jan", entrees: 2100000, sorties: 1900000 },
  { mois: "Fév", entrees: 3800000, sorties: 2200000 },
  { mois: "Mar", entrees: 3800000, sorties: 2550000 },
];

const repartitionDepenses = [
  { name: "Carburant", value: 35 },
  { name: "Équipement", value: 25 },
  { name: "Remb. crédit", value: 20 },
  { name: "Main d'œuvre", value: 12 },
  { name: "Assurance", value: 8 },
];

const COLORS = ["hsl(199, 89%, 48%)", "hsl(173, 80%, 40%)", "hsl(16, 85%, 60%)", "hsl(40, 35%, 50%)", "hsl(215, 50%, 23%)"];

export default function Fintech() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Wallet className="h-6 w-6 text-primary" /> Fintech Halieutique
        </h1>
        <p className="text-sm text-muted-foreground">Portefeuille digital, microcrédit & assurance</p>
      </div>

      {/* Solde */}
      <Card className="bg-gradient-to-r from-primary to-accent text-primary-foreground">
        <CardContent className="p-6">
          <p className="text-sm opacity-80">Solde disponible</p>
          <p className="text-3xl font-bold mt-1">{portefeuille.solde.toLocaleString()} FCFA</p>
          <div className="flex gap-6 mt-3">
            <div className="flex items-center gap-1">
              <ArrowUpRight className="h-4 w-4" />
              <span className="text-sm">{(portefeuille.revenus30j / 1e6).toFixed(1)}M entrées</span>
            </div>
            <div className="flex items-center gap-1">
              <ArrowDownRight className="h-4 w-4" />
              <span className="text-sm">{(portefeuille.depenses30j / 1e6).toFixed(1)}M sorties</span>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="secondary" size="sm" className="gap-1"><Smartphone className="h-3 w-3" /> Envoyer</Button>
            <Button variant="secondary" size="sm" className="gap-1"><Banknote className="h-3 w-3" /> Retirer</Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="transactions">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="credit">Microcrédit</TabsTrigger>
          <TabsTrigger value="assurance">Assurance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-3">
          {transactions.map((t) => (
            <Card key={t.id}>
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${t.type === "credit" ? "bg-emerald-100" : "bg-destructive/10"}`}>
                    {t.type === "credit" ? <ArrowUpRight className="h-4 w-4 text-emerald-600" /> : <ArrowDownRight className="h-4 w-4 text-destructive" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.description}</p>
                    <p className="text-[10px] text-muted-foreground">{t.date} · {t.via}</p>
                  </div>
                </div>
                <span className={`font-semibold text-sm ${t.type === "credit" ? "text-emerald-600" : "text-destructive"}`}>
                  {t.type === "credit" ? "+" : "-"}{t.montant.toLocaleString()}
                </span>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="credit" className="space-y-3">
          {credits.map((c) => {
            const pct = (c.rembourse / c.montant) * 100;
            return (
              <Card key={c.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-foreground">{c.nom}</span>
                    <Badge variant={c.statut === "rembourse" ? "default" : "secondary"} className="text-[10px]">
                      {c.statut === "rembourse" ? <CheckCircle className="h-3 w-3 mr-1" /> : <Clock className="h-3 w-3 mr-1" />}
                      {c.statut === "rembourse" ? "Remboursé" : "En cours"}
                    </Badge>
                  </div>
                  <Progress value={pct} className="h-2 mb-1" />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>{c.rembourse.toLocaleString()} / {c.montant.toLocaleString()} FCFA</span>
                    <span>Taux: {c.taux}% · Éch: {c.echeance}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          <Button className="w-full gap-2"><CreditCard className="h-4 w-4" /> Demander un microcrédit</Button>
        </TabsContent>

        <TabsContent value="assurance" className="space-y-3">
          {assurances.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-foreground">{a.type}</span>
                  <div className="flex items-center gap-2">
                    {a.parametrique && <Badge variant="outline" className="text-[10px] border-primary text-primary">Paramétrique</Badge>}
                    <Badge className="text-[10px]">Active</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{a.couverture}</p>
                <div className="flex justify-between mt-2 text-xs">
                  <span className="text-foreground font-medium">Prime: {a.prime.toLocaleString()} FCFA/mois</span>
                  {a.parametrique && <span className="text-primary">Déclencheur: {a.declencheur}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-sm">Flux financiers (FCFA)</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={fluxData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
                    <Tooltip formatter={(v: number) => `${(v / 1e6).toFixed(1)}M`} />
                    <Legend />
                    <Bar dataKey="entrees" fill="hsl(152, 69%, 40%)" name="Entrées" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="sorties" fill="hsl(16, 85%, 60%)" name="Sorties" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Répartition dépenses</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={repartitionDepenses} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                      {repartitionDepenses.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
