import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RegionsMap } from "@/components/maps/RegionsMap";
import { regionsSenegal, RegionPole } from "@/data/regions-senegal";
import {
  MapPin, Anchor, Snowflake, Truck, GraduationCap, DollarSign, Brain, Leaf, Users,
  TrendingUp, Search, Recycle, Wind, Fish, Waves, AlertTriangle, Radio, Cuboid,
} from "lucide-react";
import { Link } from "react-router-dom";

const poleIcons = {
  peche: { icon: Anchor, label: "Pêche", color: "text-sky-600" },
  stockage: { icon: Snowflake, label: "Stockage", color: "text-cyan-600" },
  logistique: { icon: Truck, label: "Logistique", color: "text-blue-600" },
  formation: { icon: GraduationCap, label: "Formation", color: "text-violet-600" },
  financier: { icon: DollarSign, label: "Financier", color: "text-emerald-600" },
  iaData: { icon: Brain, label: "IA & Data", color: "text-fuchsia-600" },
  environnement: { icon: Leaf, label: "Environnement", color: "text-green-600" },
};

// Simulated KPI data per region
function getRegionKPIs(r: RegionPole) {
  const base = r.ambassadeurs;
  return {
    capturesT: base * 145 + Math.floor(Math.random() * 200),
    pecheurs: base * 84,
    cooperatives: Math.floor(base / 2) + 2,
    revenu: base * 18,
    // Environment
    biodivIndex: 60 + Math.floor(Math.random() * 35),
    co2Tonnes: base * 12,
    plastiqueKg: base * 340,
    eauQualite: 70 + Math.floor(Math.random() * 25),
    zonesSurveillees: Math.floor(base / 2) + 1,
    alertesMois: Math.floor(Math.random() * 6),
    aireProtegeeHa: base * 230,
  };
}

export default function ReseauRegional() {
  const [phase, setPhase] = useState<1 | 2 | 3 | "all">("all");
  const [selected, setSelected] = useState<RegionPole | null>(regionsSenegal[0]);
  const [q, setQ] = useState("");

  const kpis = useMemo(() => selected ? getRegionKPIs(selected) : null, [selected]);

  const filtered = useMemo(() => regionsSenegal.filter(r =>
    (phase === "all" || r.phase === phase) &&
    (!q || r.ville.toLowerCase().includes(q.toLowerCase()) || r.region.toLowerCase().includes(q.toLowerCase()))
  ), [phase, q]);

  const nationalTotals = useMemo(() => {
    return regionsSenegal.reduce((acc, r) => {
      const k = getRegionKPIs(r);
      acc.capturesT += k.capturesT;
      acc.pecheurs += k.pecheurs;
      acc.cooperatives += k.cooperatives;
      acc.ambassadeurs += r.ambassadeurs;
      acc.co2 += k.co2Tonnes;
      acc.plastique += k.plastiqueKg;
      acc.aire += k.aireProtegeeHa;
      return acc;
    }, { capturesT: 0, pecheurs: 0, cooperatives: 0, ambassadeurs: 0, co2: 0, plastique: 0, aire: 0 });
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><MapPin className="h-6 w-6 text-primary" /> Réseau Régional Sénégal</h1>
          <p className="text-sm text-muted-foreground">Maillage national · 7 pôles spécialisés · 3 phases de déploiement</p>
        </div>
        <div className="flex gap-2">
          <Link to="/ambassadeurs"><Button size="sm" variant="outline"><Radio className="h-3 w-3 mr-1" />Ambassadeurs</Button></Link>
          <Link to="/parrainage"><Button size="sm" variant="outline"><Users className="h-3 w-3 mr-1" />Parrainage</Button></Link>
        </div>
      </div>

      {/* National KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <Card className="bg-sky-50 border-sky-200"><CardContent className="p-3"><Fish className="h-4 w-4 text-sky-600 mb-1" /><p className="text-[10px] text-muted-foreground">Captures</p><p className="font-bold text-sky-700">{nationalTotals.capturesT.toLocaleString()}T</p></CardContent></Card>
        <Card className="bg-blue-50 border-blue-200"><CardContent className="p-3"><Users className="h-4 w-4 text-blue-600 mb-1" /><p className="text-[10px] text-muted-foreground">Pêcheurs</p><p className="font-bold text-blue-700">{nationalTotals.pecheurs.toLocaleString()}</p></CardContent></Card>
        <Card className="bg-violet-50 border-violet-200"><CardContent className="p-3"><MapPin className="h-4 w-4 text-violet-600 mb-1" /><p className="text-[10px] text-muted-foreground">Coopératives</p><p className="font-bold text-violet-700">{nationalTotals.cooperatives}</p></CardContent></Card>
        <Card className="bg-amber-50 border-amber-200"><CardContent className="p-3"><Radio className="h-4 w-4 text-amber-600 mb-1" /><p className="text-[10px] text-muted-foreground">Ambassadeurs</p><p className="font-bold text-amber-700">{nationalTotals.ambassadeurs}</p></CardContent></Card>
        <Card className="bg-emerald-50 border-emerald-200"><CardContent className="p-3"><Wind className="h-4 w-4 text-emerald-600 mb-1" /><p className="text-[10px] text-muted-foreground">CO₂ évité</p><p className="font-bold text-emerald-700">{nationalTotals.co2}T</p></CardContent></Card>
        <Card className="bg-teal-50 border-teal-200"><CardContent className="p-3"><Recycle className="h-4 w-4 text-teal-600 mb-1" /><p className="text-[10px] text-muted-foreground">Plastique récupéré</p><p className="font-bold text-teal-700">{(nationalTotals.plastique/1000).toFixed(1)}T</p></CardContent></Card>
        <Card className="bg-green-50 border-green-200"><CardContent className="p-3"><Leaf className="h-4 w-4 text-green-600 mb-1" /><p className="text-[10px] text-muted-foreground">Aire protégée</p><p className="font-bold text-green-700">{(nationalTotals.aire/1000).toFixed(1)}k ha</p></CardContent></Card>
      </div>

      <Tabs value={String(phase)} onValueChange={(v) => setPhase(v === "all" ? "all" : (Number(v) as 1|2|3))}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="all">Toutes phases</TabsTrigger>
            <TabsTrigger value="1">Phase 1</TabsTrigger>
            <TabsTrigger value="2">Phase 2</TabsTrigger>
            <TabsTrigger value="3">Phase 3</TabsTrigger>
          </TabsList>
          <div className="relative">
            <Search className="h-3 w-3 absolute left-2 top-2.5 text-muted-foreground" />
            <Input className="pl-7 h-9 w-[220px]" placeholder="Ville ou région..." value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </div>

        <TabsContent value={String(phase)} className="mt-4">
          <div className="grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-3">
              <RegionsMap phaseFilter={phase} onSelect={setSelected} />
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[280px] overflow-auto">
                {filtered.map(r => (
                  <Card key={r.id} className={`cursor-pointer ${selected?.id === r.id ? "border-primary" : ""}`} onClick={() => setSelected(r)}>
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <p className="font-semibold text-sm">{r.ville}</p>
                        <Badge variant="outline" className="text-[9px]">P{r.phase}</Badge>
                      </div>
                      <p className="text-[10px] text-muted-foreground">{r.region}</p>
                      <div className="flex gap-1 mt-1">
                        {Object.entries(r.poles).filter(([_, v]) => v).slice(0, 4).map(([k]) => {
                          const Ico = poleIcons[k as keyof typeof poleIcons].icon;
                          return <Ico key={k} className="h-3 w-3 text-primary" />;
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {selected && kpis && (
                <>
                  <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{selected.ville}</CardTitle></CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      <div className="flex gap-2 flex-wrap">
                        <Badge>Phase {selected.phase}</Badge>
                        <Badge variant="outline">{selected.region}</Badge>
                        <Badge variant="secondary" className="gap-1"><Users className="h-3 w-3" />{selected.ambassadeurs}</Badge>
                      </div>
                      <p className="text-muted-foreground text-xs">{selected.description}</p>
                      {["dakar", "mbour", "saint-louis"].includes(selected.id) && (
                        <Button asChild className="w-full"><Link to={`/reseau-regional/${selected.id}/3d`}><Cuboid className="h-4 w-4 mr-2" />Explorer le port en 3D</Link></Button>
                      )}
                      <div>
                        <p className="text-xs font-semibold mb-2">Pôles actifs</p>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(poleIcons).map(([k, v]) => {
                            const active = selected.poles[k as keyof typeof selected.poles];
                            const Ico = v.icon;
                            return (
                              <div key={k} className={`flex items-center gap-2 p-2 rounded border text-xs ${active ? `border-primary bg-primary/5 ${v.color}` : "border-border text-muted-foreground opacity-50"}`}>
                                <Ico className="h-3 w-3" />{v.label}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />KPI régionaux</CardTitle></CardHeader>
                    <CardContent className="space-y-2 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <div><p className="text-muted-foreground">Captures</p><p className="font-bold text-sm">{kpis.capturesT}T</p></div>
                        <div><p className="text-muted-foreground">Pêcheurs</p><p className="font-bold text-sm">{kpis.pecheurs}</p></div>
                        <div><p className="text-muted-foreground">Coopératives</p><p className="font-bold text-sm">{kpis.cooperatives}</p></div>
                        <div><p className="text-muted-foreground">Revenu/mois</p><p className="font-bold text-sm">{kpis.revenu}M FCFA</p></div>
                      </div>
                    </CardContent>
                  </Card>

                  {selected.poles.environnement && (
                    <Card className="border-green-300">
                      <CardHeader className="pb-2 bg-green-50">
                        <CardTitle className="text-sm flex items-center gap-2 text-green-800"><Leaf className="h-4 w-4" />Pôle Environnement</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 pt-3 text-xs">
                        <div>
                          <div className="flex justify-between mb-1"><span className="flex items-center gap-1"><Fish className="h-3 w-3" />Biodiversité</span><span className="font-semibold">{kpis.biodivIndex}/100</span></div>
                          <Progress value={kpis.biodivIndex} className="h-1.5" />
                        </div>
                        <div>
                          <div className="flex justify-between mb-1"><span className="flex items-center gap-1"><Waves className="h-3 w-3" />Qualité de l'eau</span><span className="font-semibold">{kpis.eauQualite}/100</span></div>
                          <Progress value={kpis.eauQualite} className="h-1.5" />
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                          <div><Wind className="h-3 w-3 text-emerald-600" /><p className="text-muted-foreground mt-0.5">CO₂ évité</p><p className="font-bold">{kpis.co2Tonnes}T</p></div>
                          <div><Recycle className="h-3 w-3 text-teal-600" /><p className="text-muted-foreground mt-0.5">Plastique</p><p className="font-bold">{kpis.plastiqueKg}kg</p></div>
                          <div><Radio className="h-3 w-3 text-blue-600" /><p className="text-muted-foreground mt-0.5">Zones surv.</p><p className="font-bold">{kpis.zonesSurveillees}</p></div>
                          <div><AlertTriangle className="h-3 w-3 text-amber-600" /><p className="text-muted-foreground mt-0.5">Alertes</p><p className="font-bold">{kpis.alertesMois}/mois</p></div>
                          <div className="col-span-2"><Leaf className="h-3 w-3 text-green-600" /><p className="text-muted-foreground mt-0.5">Aire marine protégée</p><p className="font-bold">{kpis.aireProtegeeHa.toLocaleString()} ha</p></div>
                        </div>
                        <div className="pt-2 border-t">
                          <p className="font-semibold mb-1">Initiatives durabilité</p>
                          <ul className="space-y-1 text-muted-foreground">
                            <li>• Repos biologique respecté (octobre-novembre)</li>
                            <li>• Surveillance INN par drones côtiers</li>
                            <li>• Programme mangroves & nurseries</li>
                            <li>• Collecte filets fantômes (programme Recyclage)</li>
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader><CardTitle className="text-base">Stratégie de déploiement</CardTitle></CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-4 text-sm">
          <div><p className="font-semibold text-primary mb-1">Phase 1 — Zones fortes</p><p className="text-muted-foreground text-xs">Dakar, Mbour, Saint-Louis, Joal, Ziguinchor.</p></div>
          <div><p className="font-semibold text-green-600 mb-1">Phase 2 — Réseau régional</p><p className="text-muted-foreground text-xs">Mini-centres logistiques, ambassadeurs, formation.</p></div>
          <div><p className="font-semibold text-amber-600 mb-1">Phase 3 — Nationalisation</p><p className="text-muted-foreground text-xs">Autorités, coopératives, chambres de commerce.</p></div>
        </CardContent>
      </Card>
    </div>
  );
}
