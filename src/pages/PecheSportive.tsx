import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Ship, Fish, CreditCard, ChevronLeft, ChevronRight, Trophy,
  Sun, Wind, Waves, Clock, FileText, Plus, Calendar, CheckCircle2, AlertCircle
} from "lucide-react";
import {
  statsSportive, recentCatches, tourLicenses, localRecords, weatherSportive
} from "@/data/peche-sportive";

const monthDays = [
  { day: 27, label: "" }, { day: 28, label: "" }, { day: 29, label: "" },
  { day: 30, label: "" }, { day: 1, label: "" },
  { day: 2, label: "Pêche au G...", highlight: true },
  { day: 3, label: "" }, { day: 4, label: "" },
  { day: 5, label: "" },
  { day: 6, label: "Sortie Marlin", sublabel: "Licence OK", highlight: true },
  { day: 7, label: "" },
];

export default function PecheSportive() {
  const [month] = useState("Novembre 2024");

  return (
    <div className="min-h-screen bg-white">
      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-primary">Sorties ce mois</p>
                  <p className="text-3xl font-bold mt-1">{statsSportive.sortiesMois}</p>
                  <p className="text-xs text-emerald-600 mt-1">📈 {statsSportive.sortiesChange} vs mois dernier</p>
                </div>
                <Ship className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-primary">Captures (Catch & Release)</p>
                  <p className="text-3xl font-bold mt-1">{statsSportive.captures}</p>
                  <p className="text-xs text-emerald-600 mt-1">✅ Taux de survie {statsSportive.tauxSurvie}</p>
                </div>
                <Fish className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-primary">Chiffre d'affaires estimé</p>
                  <p className="text-3xl font-bold mt-1">{statsSportive.chiffreAffaires}</p>
                  <p className="text-xs text-amber-600 mt-1">⏳ En attente: {statsSportive.enAttente}</p>
                </div>
                <CreditCard className="h-8 w-8 text-muted-foreground/30" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <Card className="lg:col-span-2 border border-border">
            <CardHeader>
              <CardTitle className="text-lg">Calendrier des disponibilités</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-4 mb-4">
                <Button variant="ghost" size="icon"><ChevronLeft className="h-4 w-4" /></Button>
                <span className="font-semibold">{month}</span>
                <Button variant="ghost" size="icon"><ChevronRight className="h-4 w-4" /></Button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
                {["DIM", "LUN", "MAR", "MER", "JEU", "VEN", "SAM"].map(d => <div key={d} className="font-medium py-1">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {monthDays.map((d, i) => (
                  <div key={i} className={`min-h-[60px] rounded-lg border p-1 text-xs ${d.highlight ? "border-primary bg-primary/5" : "border-border"}`}>
                    <span className={`font-semibold ${d.highlight ? "text-primary" : ""}`}>{d.day > 0 ? d.day : ""}</span>
                    {d.label && <div className="mt-1"><Badge variant="default" className="text-[9px] px-1">{d.label}</Badge></div>}
                    {d.sublabel && <Badge className="text-[9px] px-1 mt-0.5 bg-emerald-500">{d.sublabel}</Badge>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Licenses */}
          <Card className="border border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Licences Tourisme</CardTitle>
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">Gérez les permis temporaires pour vos clients internationaux.</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {tourLicenses.map(lic => (
                <div key={lic.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-2">
                    {lic.status === "active" ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <AlertCircle className="h-4 w-4 text-amber-500" />}
                    <div>
                      <p className="text-sm font-medium">{lic.name}</p>
                      <p className="text-xs text-muted-foreground">{lic.status === "active" ? `Expire le ${lic.expiresAt}` : "En cours de validation"}</p>
                    </div>
                  </div>
                  <span className="text-xs text-primary font-medium">{lic.status === "active" ? "PDF" : "Wait"}</span>
                </div>
              ))}
              <Button variant="outline" className="w-full border-dashed border-primary text-primary">
                <Plus className="h-4 w-4 mr-2" /> Nouvelle Licence
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent catches + Records */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Dernières Déclarations de Captures</h3>
              <Button variant="link" className="text-primary">Voir tout</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentCatches.slice(0, 2).map(c => (
                <Card key={c.id} className="border border-border">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-bold">{c.species}</h4>
                      <Badge className={c.status === "released" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>
                        {c.status === "released" ? "RELÂCHÉ" : "CONSERVÉ"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Est. {c.weight}kg • {c.length}m • {c.location}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <div className="h-6 w-6 rounded-full bg-muted" />
                      <span className="text-sm">{c.angler}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <Card className="border border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <CardTitle className="text-base">RECORDS LOCAUX 2024</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {localRecords.map(r => (
                <div key={r.rank} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-muted-foreground">#{r.rank}</span>
                    <div>
                      <p className="text-sm font-semibold">{r.species}</p>
                      <p className="text-xs text-muted-foreground">{r.boat}</p>
                    </div>
                  </div>
                  <span className="font-bold">{r.weight} KG</span>
                </div>
              ))}
              <Button variant="link" className="w-full text-muted-foreground text-sm">Voir tout le classement</Button>
            </CardContent>
          </Card>
        </div>

        {/* Weather widget */}
        <Card className="bg-primary text-primary-foreground border-0 max-w-sm ml-auto">
          <CardContent className="p-5">
            <p className="text-sm opacity-80">{weatherSportive.location}</p>
            <div className="flex items-center justify-between mt-1">
              <p className="text-4xl font-bold">{weatherSportive.temp}°C</p>
              <Sun className="h-10 w-10 opacity-80" />
            </div>
            <div className="mt-3 space-y-1 text-sm">
              <div className="flex items-center gap-2"><Waves className="h-4 w-4" /> Houle: {weatherSportive.houle}</div>
              <div className="flex items-center gap-2"><Wind className="h-4 w-4" /> Vent: {weatherSportive.vent}</div>
            </div>
            <div className="mt-3 pt-3 border-t border-primary-foreground/20">
              <p className="text-xs font-semibold uppercase">Prochaines Marées</p>
              <div className="flex justify-between text-sm mt-1">
                <span>Basse: {weatherSportive.mareeBasse}</span>
                <span>Haute: {weatherSportive.mareeHaute}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
