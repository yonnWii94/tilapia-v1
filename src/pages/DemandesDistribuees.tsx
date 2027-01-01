import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Radio, MapPin, Search, Zap, Globe, Brain, CheckCircle2, Clock, Users, Send, AlertTriangle, Sparkles, Network } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { toast } from "sonner";

type SearchScope = "local" | "regional" | "national";

interface DemandeService {
  id: string;
  titre: string;
  besoin: string;
  lieu: string;
  pos: { lat: number; lng: number };
  echeance: string;
  scope: SearchScope;
  matchedCount: number;
  status: "active" | "matched" | "expired";
  createdAt: number;
}

const initialDemandes: DemandeService[] = [
  { id: "d1", titre: "Besoin urgent de glace", besoin: "5 tonnes de glace en blocs", lieu: "Quai Soumbédioune", pos: { lat: 14.68, lng: -17.47 }, echeance: "Aujourd'hui 18h", scope: "local", matchedCount: 3, status: "active", createdAt: Date.now() - 600000 },
  { id: "d2", titre: "Maintenance moteur Yamaha 40CV", besoin: "Réparation pompe à eau", lieu: "Mbour", pos: { lat: 14.42, lng: -16.97 }, echeance: "48h", scope: "regional", matchedCount: 7, status: "matched", createdAt: Date.now() - 1800000 },
  { id: "d3", titre: "Groupe électrogène 20kVA", besoin: "Location 1 semaine pour cold room", lieu: "Joal", pos: { lat: 14.17, lng: -16.83 }, echeance: "5 jours", scope: "national", matchedCount: 12, status: "active", createdAt: Date.now() - 3600000 },
];

const fournisseursMatches = [
  { nom: "Glaceries de Hann", distance: 4.2, note: 4.8, prix: "42 000 FCFA/T", scope: "local", reponse: "5 min", verifie: true },
  { nom: "FroidPlus Dakar", distance: 8.7, note: 4.6, prix: "45 000 FCFA/T", scope: "local", reponse: "12 min", verifie: true },
  { nom: "Cold Logistics SA", distance: 28.5, note: 4.9, prix: "48 000 FCFA/T", scope: "regional", reponse: "25 min", verifie: true },
];

export default function DemandesDistribuees() {
  const [demandes, setDemandes] = useState(initialDemandes);
  const [tab, setTab] = useState("publier");
  const [form, setForm] = useState({ titre: "", besoin: "", lieu: "Dakar", echeance: "" });
  const [searching, setSearching] = useState(false);
  const [scope, setScope] = useState<SearchScope>("local");
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
    const m = L.map(mapRef.current, { center: [14.5, -16.5], zoom: 7 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OSM" }).addTo(m);
    mapInstance.current = m;
    return () => { m.remove(); mapInstance.current = null; };
  }, []);

  useEffect(() => {
    if (!mapInstance.current) return;
    const map = mapInstance.current;
    map.eachLayer((l) => { if (!(l instanceof L.TileLayer)) l.remove(); });
    demandes.forEach((d) => {
      const color = d.status === "matched" ? "#10b981" : d.status === "active" ? "#3b82f6" : "#9ca3af";
      L.circle([d.pos.lat, d.pos.lng], { radius: d.scope === "local" ? 10000 : d.scope === "regional" ? 50000 : 200000, color, fillOpacity: 0.1 }).addTo(map);
      L.marker([d.pos.lat, d.pos.lng]).addTo(map).bindPopup(`<b>${d.titre}</b><br/>${d.lieu}<br/>${d.matchedCount} matchs`);
    });
  }, [demandes]);

  const publier = () => {
    if (!form.titre || !form.besoin) { toast.error("Titre et besoin requis"); return; }
    setSearching(true);
    setScope("local");
    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step === 1) setScope("regional");
      else if (step === 2) {
        setScope("national");
        clearInterval(interval);
        const newD: DemandeService = {
          id: `d${Date.now()}`, titre: form.titre, besoin: form.besoin, lieu: form.lieu,
          pos: { lat: 14.69 + (Math.random() - 0.5) * 0.5, lng: -17.44 + (Math.random() - 0.5) * 0.5 },
          echeance: form.echeance || "24h", scope: "national", matchedCount: 5 + Math.floor(Math.random() * 10),
          status: "matched", createdAt: Date.now(),
        };
        setDemandes((prev) => [newD, ...prev]);
        setSearching(false);
        toast.success(`${newD.matchedCount} fournisseurs trouvés !`);
        setForm({ titre: "", besoin: "", lieu: "Dakar", echeance: "" });
        setTab("mesdemandes");
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-6">
        {/* HERO */}
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-500 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1600&q=80')", backgroundSize: "cover", backgroundPosition: "center" }} />
          <div className="relative z-10">
            <Badge variant="secondary" className="mb-3 bg-white/20 text-white border-white/30">
              <Sparkles className="h-3 w-3 mr-1" /> Uber du Service Public
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
              <Radio className="h-8 w-8" /> Demandes Distribuées
            </h1>
            <p className="text-white/90 max-w-2xl">
              Moteur intelligent de matching progressif : <strong>local → régional → national</strong>. L'IA trouve la meilleure solution
              pour vos besoins (glace, maintenance, transport, énergie).
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
              {[
                { icon: Zap, val: "< 5 min", lbl: "Matching" },
                { icon: Network, val: "1 247", lbl: "Prestataires" },
                { icon: CheckCircle2, val: "94%", lbl: "Taux résolu" },
                { icon: Brain, val: "IA", lbl: "Suggestions" },
              ].map((s) => (
                <div key={s.lbl} className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  <s.icon className="h-5 w-5 mb-1" />
                  <p className="text-xl font-bold">{s.val}</p>
                  <p className="text-xs text-white/80">{s.lbl}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid grid-cols-4 mb-6">
            <TabsTrigger value="publier">📢 Publier</TabsTrigger>
            <TabsTrigger value="mesdemandes">📋 Demandes ({demandes.length})</TabsTrigger>
            <TabsTrigger value="carte">🗺️ Carte</TabsTrigger>
            <TabsTrigger value="archive">🧠 Apprentissage</TabsTrigger>
          </TabsList>

          {/* PUBLIER */}
          <TabsContent value="publier">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-white">
                <CardHeader><CardTitle>Nouvelle demande</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div><Label>Titre court *</Label><Input value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} placeholder="Ex: Besoin urgent de glace" className="bg-white" /></div>
                  <div><Label>Description du besoin *</Label><Textarea value={form.besoin} onChange={(e) => setForm({ ...form, besoin: e.target.value })} placeholder="5 tonnes de glace en blocs livrées au quai..." rows={3} className="bg-white" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Lieu</Label>
                      <Select value={form.lieu} onValueChange={(v) => setForm({ ...form, lieu: v })}>
                        <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["Dakar", "Saint-Louis", "Mbour", "Joal", "Ziguinchor", "Kayar"].map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div><Label>Échéance</Label><Input value={form.echeance} onChange={(e) => setForm({ ...form, echeance: e.target.value })} placeholder="Ex: 24h, 5 jours..." className="bg-white" /></div>
                  </div>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-500" size="lg" onClick={publier} disabled={searching}>
                    {searching ? "🔍 Recherche en cours..." : <><Send className="mr-2 h-4 w-4" /> Lancer le matching</>}
                  </Button>
                </CardContent>
              </Card>

              {/* Animation du matching progressif */}
              <Card className="bg-white">
                <CardHeader><CardTitle>Comment ça marche</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {([
                    { id: "local", label: "Zone locale (10 km)", icon: MapPin, color: "from-emerald-500 to-green-500" },
                    { id: "regional", label: "Région (50 km)", icon: Search, color: "from-amber-500 to-orange-500" },
                    { id: "national", label: "National + Réseau Pro", icon: Globe, color: "from-purple-500 to-pink-500" },
                  ] as const).map((s, i) => {
                    const active = searching && (
                      (scope === "local" && s.id === "local") ||
                      (scope === "regional" && (s.id === "local" || s.id === "regional")) ||
                      (scope === "national")
                    );
                    return (
                      <div key={s.id} className={`flex items-center gap-3 rounded-xl p-3 border-2 transition-all ${active ? "border-primary shadow-md scale-[1.02]" : "border-border"}`}>
                        <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center text-white`}>
                          <s.icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold">Étape {i + 1} — {s.label}</p>
                          {active && <Progress value={searching ? 60 : 100} className="h-1 mt-1" />}
                        </div>
                        {active && <Badge>🔍 Active</Badge>}
                      </div>
                    );
                  })}
                  <div className="rounded-xl bg-purple-50 border border-purple-200 p-3">
                    <Brain className="h-5 w-5 text-purple-600 mb-1" />
                    <p className="text-xs font-semibold text-purple-900">L'IA suggère des alternatives</p>
                    <p className="text-[11px] text-purple-700">Si aucun match ne convient, l'IA propose des solutions créatives (ex: production locale, mutualisation).</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* MES DEMANDES */}
          <TabsContent value="mesdemandes" className="space-y-3">
            {demandes.map((d) => (
              <Card key={d.id} className="bg-white">
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">{d.titre}</span>
                        <Badge variant={d.status === "matched" ? "default" : d.status === "active" ? "secondary" : "outline"}>
                          {d.status === "matched" ? "✅ Matché" : d.status === "active" ? "🔍 Recherche" : "⏰ Expiré"}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {d.scope === "local" ? "🏘️ Local" : d.scope === "regional" ? "🌍 Régional" : "🇸🇳 National"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{d.besoin}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{d.lieu}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{d.echeance}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{d.matchedCount} matchs</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">Voir matchs</Button>
                  </div>

                  {d.status === "matched" && (
                    <div className="mt-3 pt-3 border-t space-y-2">
                      {fournisseursMatches.slice(0, 3).map((f) => (
                        <div key={f.nom} className="flex items-center justify-between text-xs rounded-lg bg-muted/40 px-3 py-2">
                          <div>
                            <p className="font-medium text-sm">{f.nom} {f.verifie && "✓"}</p>
                            <p className="text-muted-foreground">{f.distance} km · ⭐ {f.note} · Réponse {f.reponse}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-primary">{f.prix}</p>
                            <Button size="sm" className="h-7 text-xs mt-1">Choisir</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="carte">
            <Card className="bg-white"><CardContent className="p-3"><div ref={mapRef} className="h-[600px] rounded-xl" /></CardContent></Card>
          </TabsContent>

          <TabsContent value="archive">
            <Card className="bg-white">
              <CardHeader><CardTitle className="flex items-center gap-2"><Brain className="h-5 w-5 text-purple-600" /> Apprentissage de la plateforme</CardTitle></CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-3 mb-4">
                  {[
                    { lbl: "Demandes archivées", val: "2 847", color: "from-blue-500 to-cyan-500" },
                    { lbl: "Taux de matching IA", val: "92.4%", color: "from-emerald-500 to-green-500" },
                    { lbl: "Délai moyen résolution", val: "23 min", color: "from-purple-500 to-pink-500" },
                  ].map((k) => (
                    <div key={k.lbl} className={`rounded-xl bg-gradient-to-br ${k.color} text-white p-4`}>
                      <p className="text-2xl font-bold">{k.val}</p>
                      <p className="text-xs opacity-90">{k.lbl}</p>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  L'IA apprend de chaque demande/réponse pour améliorer la rapidité et la pertinence du matching.
                  Notation de fiabilité automatique des prestataires basée sur les retours clients.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
