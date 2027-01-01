import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart3, Users, Wallet, MapPin, TrendingUp, Building2, GraduationCap, Globe,
  ArrowUpRight, ArrowDownRight, Download, Filter,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Treemap,
} from "recharts";

// ─── Données par région ──────────────────────────────────────
const competencesRegion = [
  { region: "Dakar", navigation: 92, securite: 88, transformation: 75, aquaculture: 60, gestion: 85 },
  { region: "Saint-Louis", navigation: 85, securite: 78, transformation: 65, aquaculture: 72, gestion: 70 },
  { region: "Thiès", navigation: 80, securite: 82, transformation: 80, aquaculture: 55, gestion: 75 },
  { region: "Fatick", navigation: 70, securite: 65, transformation: 85, aquaculture: 90, gestion: 60 },
  { region: "Ziguinchor", navigation: 88, securite: 70, transformation: 70, aquaculture: 85, gestion: 65 },
  { region: "Kaolack", navigation: 60, securite: 55, transformation: 78, aquaculture: 45, gestion: 72 },
  { region: "Louga", navigation: 50, securite: 48, transformation: 55, aquaculture: 30, gestion: 58 },
];

const fluxFinancement = [
  { mois: "Jan", etat: 450, ong: 280, prive: 180, international: 320 },
  { mois: "Fév", etat: 520, ong: 310, prive: 220, international: 280 },
  { mois: "Mar", etat: 380, ong: 350, prive: 250, international: 400 },
  { mois: "Avr", etat: 600, ong: 290, prive: 300, international: 350 },
  { mois: "Mai", etat: 550, ong: 420, prive: 280, international: 380 },
  { mois: "Juin", etat: 700, ong: 380, prive: 350, international: 420 },
];

const connexionsCentres = [
  { name: "CFPT Dakar", apprenants: 450, entreprises: 28, certifications: 12, taux: 87 },
  { name: "Centre Mbour", apprenants: 320, entreprises: 15, certifications: 8, taux: 78 },
  { name: "ISPM Saint-Louis", apprenants: 280, entreprises: 22, certifications: 10, taux: 82 },
  { name: "Centre Ziguinchor", apprenants: 200, entreprises: 12, certifications: 6, taux: 75 },
  { name: "Formation Joal", apprenants: 180, entreprises: 10, certifications: 5, taux: 70 },
  { name: "Centre Kayar", apprenants: 150, entreprises: 8, certifications: 4, taux: 68 },
];

const repartitionSecteur = [
  { name: "Pêche artisanale", value: 42, color: "hsl(199, 89%, 48%)" },
  { name: "Transformation", value: 22, color: "hsl(173, 80%, 40%)" },
  { name: "Aquaculture", value: 15, color: "hsl(40, 35%, 55%)" },
  { name: "Logistique maritime", value: 12, color: "hsl(16, 85%, 60%)" },
  { name: "Commerce B2B", value: 9, color: "hsl(152, 69%, 40%)" },
];

const kpis = [
  { label: "Apprenants actifs", value: "12 480", change: "+18%", up: true, icon: Users },
  { label: "Budget mobilisé", value: "8.2 Mrd FCFA", change: "+25%", up: true, icon: Wallet },
  { label: "Centres partenaires", value: "156", change: "+12", up: true, icon: Building2 },
  { label: "Taux d'insertion", value: "76%", change: "+4.2%", up: true, icon: TrendingUp },
  { label: "Certifications délivrées", value: "3 240", change: "+320", up: true, icon: GraduationCap },
  { label: "Régions couvertes", value: "14/14", change: "100%", up: true, icon: Globe },
];

export default function DashboardEtat() {
  const [selectedRegion, setSelectedRegion] = useState("Dakar");
  const regionData = competencesRegion.find((r) => r.region === selectedRegion)!;
  const radarData = [
    { skill: "Navigation", value: regionData.navigation },
    { skill: "Sécurité", value: regionData.securite },
    { skill: "Transformation", value: regionData.transformation },
    { skill: "Aquaculture", value: regionData.aquaculture },
    { skill: "Gestion", value: regionData.gestion },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6 bg-background min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Dashboard État — Pilotage National
          </h1>
          <p className="text-sm text-muted-foreground">Suivi stratégique des compétences, financements et partenariats halieutiques</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-1" />Filtres</Button>
          <Button size="sm"><Download className="h-4 w-4 mr-1" />Exporter</Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <kpi.icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <p className="text-lg md:text-xl font-bold text-foreground">{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
              <div className="flex items-center gap-1 mt-1">
                {kpi.up ? <ArrowUpRight className="h-3 w-3 text-emerald-500" /> : <ArrowDownRight className="h-3 w-3 text-destructive" />}
                <span className="text-xs text-emerald-500">{kpi.change}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="competences" className="space-y-4">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="competences">Compétences par Région</TabsTrigger>
          <TabsTrigger value="financement">Flux de Financement</TabsTrigger>
          <TabsTrigger value="connexions">Centres ↔ Entreprises</TabsTrigger>
        </TabsList>

        {/* Compétences */}
        <TabsContent value="competences">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Niveau de Compétences par Région</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={competencesRegion}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="region" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                      <Bar dataKey="navigation" name="Navigation" fill="hsl(199, 89%, 48%)" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="securite" name="Sécurité" fill="hsl(173, 80%, 40%)" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="transformation" name="Transformation" fill="hsl(40, 35%, 55%)" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="aquaculture" name="Aquaculture" fill="hsl(16, 85%, 60%)" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />Radar — {selectedRegion}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1 mb-3">
                  {competencesRegion.map((r) => (
                    <Badge key={r.region} variant={r.region === selectedRegion ? "default" : "outline"} className="cursor-pointer text-xs" onClick={() => setSelectedRegion(r.region)}>
                      {r.region}
                    </Badge>
                  ))}
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis dataKey="skill" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={9} />
                      <Radar name={selectedRegion} dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.25} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Financement */}
        <TabsContent value="financement">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Flux de Financement (millions FCFA)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fluxFinancement}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="mois" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                      <Line type="monotone" dataKey="etat" name="État" stroke="hsl(199, 89%, 48%)" strokeWidth={2.5} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="ong" name="ONG" stroke="hsl(152, 69%, 40%)" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="prive" name="Privé" stroke="hsl(16, 85%, 60%)" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="international" name="International" stroke="hsl(40, 35%, 55%)" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Répartition Sectorielle</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={repartitionSecteur} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={2} dataKey="value">
                        {repartitionSecteur.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => [`${v}%`, "Part"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-2">
                  {repartitionSecteur.map((s) => (
                    <div key={s.name} className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      <span className="text-xs text-muted-foreground flex-1">{s.name}</span>
                      <span className="text-xs font-medium text-foreground">{s.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Connexions */}
        <TabsContent value="connexions">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Performance des Centres de Formation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={connexionsCentres} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={10} width={110} />
                      <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                      <Bar dataKey="apprenants" name="Apprenants" fill="hsl(199, 89%, 48%)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Réseau Centres ↔ Entreprises ↔ Apprenants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {connexionsCentres.map((centre) => (
                    <div key={centre.name} className="rounded-lg border border-border p-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-foreground">{centre.name}</p>
                        <Badge variant="outline" className="text-xs">{centre.taux}% insertion</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-md bg-primary/10 p-2">
                          <p className="text-lg font-bold text-primary">{centre.apprenants}</p>
                          <p className="text-[10px] text-muted-foreground">Apprenants</p>
                        </div>
                        <div className="rounded-md bg-accent/10 p-2">
                          <p className="text-lg font-bold text-accent">{centre.entreprises}</p>
                          <p className="text-[10px] text-muted-foreground">Entreprises</p>
                        </div>
                        <div className="rounded-md bg-emerald-500/10 p-2">
                          <p className="text-lg font-bold text-emerald-600">{centre.certifications}</p>
                          <p className="text-[10px] text-muted-foreground">Certif.</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
