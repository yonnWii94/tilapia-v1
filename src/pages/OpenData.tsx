import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Database, Download, Globe, Code, BarChart3, Search, ExternalLink,
  Fish, Thermometer, DollarSign, MapPin, Clock, Eye, Copy,
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

const datasets = [
  { id: 1, nom: "Captures par espèce (2020-2024)", categorie: "Captures", format: "CSV/JSON", taille: "12.4 MB", maj: "22/03/2024", telechargements: 1245, licence: "CC BY 4.0" },
  { id: 2, nom: "Prix marché quotidien", categorie: "Marchés", format: "JSON/API", taille: "—", maj: "Temps réel", telechargements: 3456, licence: "CC BY 4.0" },
  { id: 3, nom: "Températures surface mer (SST)", categorie: "Environnement", format: "NetCDF/CSV", taille: "245 MB", maj: "21/03/2024", telechargements: 890, licence: "CC BY-SA 4.0" },
  { id: 4, nom: "Zones de pêche et effort", categorie: "Captures", format: "GeoJSON", taille: "8.2 MB", maj: "20/03/2024", telechargements: 567, licence: "CC BY 4.0" },
  { id: 5, nom: "Licences de pêche actives", categorie: "Administration", format: "CSV", taille: "1.2 MB", maj: "15/03/2024", telechargements: 234, licence: "Open Data SN" },
  { id: 6, nom: "Flux commerciaux export", categorie: "Marchés", format: "CSV/JSON", taille: "5.8 MB", maj: "19/03/2024", telechargements: 678, licence: "CC BY 4.0" },
];

const endpoints = [
  { method: "GET", path: "/api/v1/captures", description: "Données de captures par espèce et zone", auth: "API Key" },
  { method: "GET", path: "/api/v1/prix", description: "Prix du marché en temps réel", auth: "Public" },
  { method: "GET", path: "/api/v1/meteo/sst", description: "Température surface mer", auth: "API Key" },
  { method: "GET", path: "/api/v1/zones", description: "Zones de pêche (GeoJSON)", auth: "Public" },
  { method: "POST", path: "/api/v1/captures/submit", description: "Soumettre données de capture", auth: "OAuth 2.0" },
  { method: "GET", path: "/api/v1/stats/national", description: "Statistiques nationales", auth: "Public" },
];

const capturesData = [
  { annee: "2020", thon: 45000, merou: 12000, crevette: 8500, sardine: 85000 },
  { annee: "2021", thon: 48000, merou: 11500, crevette: 9200, sardine: 82000 },
  { annee: "2022", thon: 42000, merou: 13000, crevette: 8800, sardine: 78000 },
  { annee: "2023", thon: 50000, merou: 14500, crevette: 10200, sardine: 90000 },
  { annee: "2024", thon: 52000, merou: 15000, crevette: 11000, sardine: 92000 },
];

const catIcons: Record<string, typeof Fish> = { Captures: Fish, Marchés: DollarSign, Environnement: Thermometer, Administration: MapPin };

export default function OpenData() {
  const [search, setSearch] = useState("");

  const filtered = datasets.filter((d) =>
    d.nom.toLowerCase().includes(search.toLowerCase()) || d.categorie.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Database className="h-6 w-6 text-primary" /> Open Data & API Publiques
        </h1>
        <p className="text-sm text-muted-foreground">Portail de données ouvertes · Transparence FiTI</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Datasets", value: "42", icon: Database },
          { label: "Endpoints API", value: "18", icon: Code },
          { label: "Téléchargements", value: "12.4K", icon: Download },
          { label: "Utilisateurs API", value: "156", icon: Globe },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <kpi.icon className="h-7 w-7 text-primary" />
              <div><p className="text-xl font-bold text-foreground">{kpi.value}</p><p className="text-xs text-muted-foreground">{kpi.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="datasets">
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="datasets">Datasets</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
          <TabsTrigger value="visualisation">Visualisation</TabsTrigger>
        </TabsList>

        <TabsContent value="datasets" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Rechercher un dataset..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="grid gap-3">
            {filtered.map((d) => {
              const CatIcon = catIcons[d.categorie] || Database;
              return (
                <Card key={d.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <CatIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-sm">{d.nom}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="secondary" className="text-[10px]">{d.categorie}</Badge>
                          <span className="text-[10px] text-muted-foreground">{d.format}</span>
                          <span className="text-[10px] text-muted-foreground">{d.taille}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground">
                          <Clock className="h-3 w-3" /> {d.maj}
                          <Download className="h-3 w-3 ml-1" /> {d.telechargements}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="outline" className="text-[10px]">{d.licence}</Badge>
                      <Button variant="outline" size="sm" className="gap-1 text-xs"><Download className="h-3 w-3" />Télécharger</Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Base URL</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 bg-muted rounded-lg p-3 font-mono text-sm">
                <Code className="h-4 w-4 text-primary" />
                <span className="text-foreground">https://api.peche.sn/v1</span>
                <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto"><Copy className="h-3 w-3" /></Button>
              </div>
            </CardContent>
          </Card>
          <div className="grid gap-3">
            {endpoints.map((ep, i) => (
              <Card key={i}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant={ep.method === "GET" ? "default" : "secondary"} className="text-[10px] font-mono">{ep.method}</Badge>
                    <div>
                      <p className="font-mono text-sm text-foreground">{ep.path}</p>
                      <p className="text-xs text-muted-foreground">{ep.description}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">{ep.auth}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="visualisation">
          <Card>
            <CardHeader><CardTitle className="text-sm">Captures par espèce (tonnes)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={capturesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="annee" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v: number) => `${v.toLocaleString()} T`} />
                  <Legend />
                  <Bar dataKey="thon" fill="hsl(199, 89%, 48%)" name="Thon" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="merou" fill="hsl(173, 80%, 40%)" name="Mérou" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="crevette" fill="hsl(16, 85%, 60%)" name="Crevette" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sardine" fill="hsl(40, 35%, 50%)" name="Sardine" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
