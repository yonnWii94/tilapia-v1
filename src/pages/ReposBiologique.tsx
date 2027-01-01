import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Fish, MapPin, TrendingUp, Radar, AlertTriangle, Shield, Ship,
  Download, Plus, ExternalLink
} from "lucide-react";
import {
  statsRepos, speciesCalendar, monthLabelsRepos, zoneFilters,
  vmsAlerts, impactData, regulations
} from "@/data/repos-biologique";

export default function ReposBiologique() {
  const [activeZone, setActiveZone] = useState("all");

  return (
    <div className="min-h-screen bg-white">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Suivi du Repos Biologique National</h1>
            <p className="text-muted-foreground">Surveillance intelligente et régénération des stocks halieutiques du Sénégal</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline"><Download className="h-4 w-4 mr-2" />Exporter le rapport</Button>
            <Button><Plus className="h-4 w-4 mr-2" />Nouvelle Réglementation</Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Espèces en Repos</p>
                <Fish className="h-5 w-5 text-destructive" />
              </div>
              <p className="text-3xl font-bold mt-1">{statsRepos.especesRepos.toString().padStart(2, "0")}</p>
              <p className="text-xs text-emerald-600">📈 {statsRepos.especesChange}</p>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Zones Actives</p>
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <p className="text-3xl font-bold mt-1">{statsRepos.zonesActives}</p>
              <p className="text-xs text-primary">Couverture {statsRepos.couverture}</p>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Régénération Moyenne</p>
                <TrendingUp className="h-5 w-5 text-emerald-500" />
              </div>
              <p className="text-3xl font-bold mt-1 text-emerald-600">{statsRepos.regeneration}</p>
              <p className="text-xs text-emerald-600">↑ {statsRepos.regenChange}</p>
            </CardContent>
          </Card>
          <Card className="border border-primary bg-primary/5">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Alertes VMS Actives</p>
                <Radar className="h-5 w-5 text-destructive" />
              </div>
              <p className="text-3xl font-bold mt-1 text-destructive">{statsRepos.alertesVMS.toString().padStart(2, "0")}</p>
              <p className="text-xs text-destructive">{statsRepos.alerteStatus}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <Card className="lg:col-span-2 border border-border">
            <CardHeader>
              <CardTitle>Calendrier des Périodes de Repos (2024)</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeZone} onValueChange={setActiveZone}>
                <TabsList className="bg-muted/50">
                  {zoneFilters.map(z => <TabsTrigger key={z.id} value={z.id} className="text-xs">{z.label}</TabsTrigger>)}
                </TabsList>
              </Tabs>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="text-left py-2 text-muted-foreground font-medium">ESPÈCES</th>
                      {monthLabelsRepos.map(m => <th key={m} className="text-center py-2 text-muted-foreground font-medium text-xs">{m}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {speciesCalendar.map(sp => (
                      <tr key={sp.species}>
                        <td className="py-3 font-medium">{sp.species}</td>
                        {sp.periods.map((p, i) => (
                          <td key={i} className="text-center py-3">
                            {p === "repos" && <Badge className="bg-destructive text-destructive-foreground text-[10px]">REPOS</Badge>}
                            {p === "ouvert" && <div className="h-3 rounded-full bg-emerald-100 mx-1" />}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex items-center gap-6 mt-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-destructive" /> Période de Repos (Pêche Interdite)</div>
                  <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-emerald-100" /> Période d'Ouverture</div>
                  <span className="ml-auto">Mise à jour : il y a 12 minutes (VMS/Satellite)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* VMS Alerts */}
          <Card className="bg-slate-900 text-white border-0">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radar className="h-5 w-5" />
                  <CardTitle className="text-white">Alertes VMS (Satellite)</CardTitle>
                </div>
                <Badge className="bg-destructive">LIVE</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-32 rounded-lg bg-slate-800 flex items-center justify-center text-sm text-slate-400">
                <MapPin className="h-5 w-5 text-destructive mr-2" />
                14°41'34"N 17°26'48"W
              </div>
              {vmsAlerts.map(a => (
                <div key={a.id} className={`p-3 rounded-lg border ${a.severity === "danger" ? "border-destructive/50 bg-destructive/10" : a.severity === "warning" ? "border-amber-500/50 bg-amber-500/10" : "border-primary/50 bg-primary/10"}`}>
                  <div className="flex items-center gap-2">
                    {a.severity === "danger" ? <Ship className="h-4 w-4 text-destructive" /> : a.severity === "warning" ? <AlertTriangle className="h-4 w-4 text-amber-500" /> : <Shield className="h-4 w-4 text-primary" />}
                    <span className="text-sm font-semibold">{a.vessel}</span>
                    <span className="text-xs text-slate-400 ml-auto">{a.time}</span>
                  </div>
                  <p className={`text-xs mt-1 ${a.severity === "danger" ? "text-destructive" : a.severity === "warning" ? "text-amber-400" : "text-primary"}`}>{a.message}</p>
                </div>
              ))}
              <Button variant="link" className="text-white w-full">Consulter l'historique VMS →</Button>
            </CardContent>
          </Card>
        </div>

        {/* Impact + Regulations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Impact du Repos Biologique</CardTitle>
                <Button variant="link" className="text-primary">Voir détails par espèce</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {impactData.map(d => (
                  <div key={d.species} className="p-4 rounded-xl bg-muted/30">
                    <p className="text-sm text-muted-foreground">Régénération {d.species}</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">{d.regeneration}</p>
                    <p className="text-xs text-muted-foreground">{d.metric}</p>
                    <Progress value={parseInt(d.regeneration) * 3} className="mt-2 h-1.5" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border">
            <CardHeader>
              <CardTitle className="text-primary text-sm uppercase tracking-wide">Réglementation en vigueur</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {regulations.map(r => (
                <div key={r.id} className="flex items-start gap-3">
                  {r.type === "interdit" ? <Shield className="h-5 w-5 text-destructive mt-0.5" /> : <Shield className="h-5 w-5 text-emerald-500 mt-0.5" />}
                  <div>
                    <p className="text-sm font-semibold">{r.code}</p>
                    <p className="text-xs text-muted-foreground">{r.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
