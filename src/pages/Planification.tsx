import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Calendar,
  Download,
  Sparkles,
  MapPin,
  TrendingUp,
  AlertTriangle,
  Ship,
  Fish,
} from "lucide-react";
import {
  speciesFilters,
  seasonCalendar,
  monthLabels,
  hotZone,
  quotasGIE,
  upcomingEvents,
  weatherAlerts,
  iaLastUpdate,
} from "@/data/planification";
import { PlanificationMap } from "@/components/planification/PlanificationMap";

export default function Planification() {
  const [selectedSpecies, setSelectedSpecies] = useState("all");

  const getSeasonColor = (type: "high" | "low" | "closed") => {
    switch (type) {
      case "high": return "bg-primary";
      case "low": return "bg-muted";
      case "closed": return "bg-red-500";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Planification Stratégique des Campagnes</h1>
          <p className="mt-1 text-muted-foreground">
            Suivi en temps réel de la saisonnalité et prédictions biologiques pour les côtes sénégalaises.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="outline" className="gap-2"><Download className="h-4 w-4" />Exporter (.pdf)</Button>
            <Button className="gap-2"><Sparkles className="h-4 w-4" />Simuler Scénario IA</Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Sidebar */}
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">ALERTES TEMPS RÉEL</p>
            {weatherAlerts.map((alert) => (
              <Card key={alert.id} className={alert.severity === "warning" ? "border-amber-200 bg-amber-50" : "border-red-200 bg-red-50"}>
                <CardContent className="p-3">
                  <p className={`text-sm font-semibold ${alert.severity === "warning" ? "text-amber-700" : "text-red-600"}`}>{alert.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{alert.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Species Filter */}
            <div className="flex flex-wrap gap-2">
              {speciesFilters.map((filter) => (
                <Button key={filter.id} variant={selectedSpecies === filter.id ? "default" : "outline"} size="sm"
                  onClick={() => setSelectedSpecies(filter.id)} className="gap-2">
                  {filter.icon && <Fish className="h-4 w-4" />}{filter.label}
                </Button>
              ))}
            </div>

            {/* Interactive Map */}
            <Card className="bg-white overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <CardTitle>Carte des Zones de Pêche Recommandées</CardTitle>
                </div>
                <Badge variant="outline" className="bg-green-50 text-green-700">IA ACTIVE</Badge>
              </CardHeader>
              <CardContent className="p-0">
                <PlanificationMap />
              </CardContent>
            </Card>

            {/* Season Calendar */}
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <CardTitle>Calendrier des Saisons de Pêche 2024</CardTitle>
                </div>
                <div className="flex gap-4 text-xs">
                  <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-primary" />HAUTE SAISON</div>
                  <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-muted" />BASSE SAISON</div>
                  <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-red-500" />REPOS BIO</div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-xs text-muted-foreground">
                        <th className="pb-4 text-left font-medium">ESPÈCE</th>
                        {monthLabels.map((month) => (<th key={month} className="pb-4 text-center font-medium">{month}</th>))}
                      </tr>
                    </thead>
                    <tbody>
                      {seasonCalendar.map((species) => (
                        <tr key={species.species} className="border-t">
                          <td className="py-4 font-medium">{species.species}</td>
                          {species.months.map((month, idx) => (
                            <td key={idx} className="py-4"><div className={`mx-auto h-8 w-8 rounded ${getSeasonColor(month)}`} /></td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Hot Zones & Quotas */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-white">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /><CardTitle>Prédictions IA : Hot Zones</CardTitle></div>
                  <Badge variant="outline" className="bg-green-50 text-green-700">MISE À JOUR À {iaLastUpdate}</Badge>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-gradient-to-br from-primary/10 to-teal-500/10 p-4">
                    <div className="rounded bg-white/80 p-3">
                      <p className="text-xs text-muted-foreground">Zone Recommandée</p>
                      <p className="text-lg font-bold text-primary">{hotZone.name}</p>
                      <p className="text-sm text-muted-foreground">Confiance IA: <span className="text-green-600">{hotZone.confidence}%</span></p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                    <div><p className="text-xs text-muted-foreground">Temp. Eau</p><p className="text-lg font-bold text-primary">{hotZone.tempEau}°C</p></div>
                    <div><p className="text-xs text-muted-foreground">Courant</p><p className="text-lg font-bold text-primary">{hotZone.courant} nd</p></div>
                    <div><p className="text-xs text-muted-foreground">Rendement</p><p className="text-lg font-bold text-green-600">{hotZone.rendement}</p></div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /><CardTitle>Quotas par GIE</CardTitle></div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {quotasGIE.map((gie) => (
                    <div key={gie.id}>
                      <div className="flex justify-between">
                        <div><p className="font-medium">{gie.name}</p><p className="text-xs text-muted-foreground">{gie.port} - {gie.species}</p></div>
                        <span className={`font-bold ${gie.alert ? "text-coral" : ""}`}>{gie.used}/{gie.total} T</span>
                      </div>
                      <Progress value={(gie.used / gie.total) * 100} className={`mt-2 h-2 ${gie.alert ? "[&>div]:bg-coral" : ""}`} />
                    </div>
                  ))}
                  <div className="mt-6 pt-4 border-t">
                    <p className="text-xs font-semibold uppercase text-muted-foreground mb-3">ÉVÉNEMENTS PROCHAINS</p>
                    {upcomingEvents.map((event) => (
                      <div key={event.id} className="flex items-start gap-3 py-2">
                        {event.type === "repos" ? <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" /> : <Ship className="h-5 w-5 text-primary flex-shrink-0" />}
                        <div><p className="font-medium">{event.title}</p><p className="text-xs text-primary">Début : {event.date} - {event.zone}</p></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
