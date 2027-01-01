import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaymentModal } from "@/components/payment/PaymentModal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Store, Search, Star, ShoppingCart, TrendingUp, MapPin, Filter, Heart,
  Eye, Package, Truck, Shield, BarChart3, Users, Clock, CheckCircle,
  Fish, Shell, Waves, Award, MessageSquare, Zap, ArrowUpDown,
} from "lucide-react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const vendeurs = [
  { id: "v1", nom: "Coopérative Guet Ndar", region: "Saint-Louis", note: 4.9, ventes: 2450, produits: 32, verifie: true, type: "Coopérative", ca: "12.5M FCFA" },
  { id: "v2", nom: "Pêcherie Mbour Express", region: "Mbour", note: 4.7, ventes: 1890, produits: 28, verifie: true, type: "Artisan", ca: "8.2M FCFA" },
  { id: "v3", nom: "Ocean Fresh Dakar", region: "Dakar", note: 4.8, ventes: 3200, produits: 45, verifie: true, type: "Entreprise", ca: "25.1M FCFA" },
  { id: "v4", nom: "Casamance Seafood", region: "Ziguinchor", note: 4.5, ventes: 980, produits: 18, verifie: false, type: "PME", ca: "5.8M FCFA" },
  { id: "v5", nom: "Joal Artisanal", region: "Joal-Fadiouth", note: 4.6, ventes: 1560, produits: 22, verifie: true, type: "Coopérative", ca: "9.4M FCFA" },
];

const produitsMarche = [
  { id: "p1", nom: "Thiof (Mérou)", vendeur: "Ocean Fresh Dakar", prix: 4500, prixAnc: 5200, stock: 450, unite: "kg", note: 4.9, ventes: 1230, image: "🐟", cat: "poisson", promo: true },
  { id: "p2", nom: "Langouste Royale", vendeur: "Joal Artisanal", prix: 18500, prixAnc: 18500, stock: 85, unite: "kg", note: 4.8, ventes: 560, image: "🦞", cat: "crustace", promo: false },
  { id: "p3", nom: "Crevettes Tigrées", vendeur: "Casamance Seafood", prix: 14500, prixAnc: 16000, stock: 200, unite: "kg", note: 4.7, ventes: 890, image: "🦐", cat: "crustace", promo: true },
  { id: "p4", nom: "Thon Albacore Sashimi", vendeur: "Coopérative Guet Ndar", prix: 7200, prixAnc: 7200, stock: 320, unite: "kg", note: 4.9, ventes: 1450, image: "🐟", cat: "poisson", promo: false },
  { id: "p5", nom: "Filets de Sole", vendeur: "Pêcherie Mbour Express", prix: 9800, prixAnc: 11000, stock: 150, unite: "kg", note: 4.6, ventes: 670, image: "🐠", cat: "filet", promo: true },
  { id: "p6", nom: "Poulpe Fumé", vendeur: "Ocean Fresh Dakar", prix: 6500, prixAnc: 6500, stock: 180, unite: "kg", note: 4.5, ventes: 340, image: "🐙", cat: "transforme", promo: false },
  { id: "p7", nom: "Sardines Fraîches", vendeur: "Coopérative Guet Ndar", prix: 1800, prixAnc: 2200, stock: 800, unite: "kg", note: 4.4, ventes: 2100, image: "🐟", cat: "poisson", promo: true },
  { id: "p8", nom: "Huîtres de Joal", vendeur: "Joal Artisanal", prix: 8000, prixAnc: 8000, stock: 95, unite: "douzaine", note: 4.8, ventes: 280, image: "🦪", cat: "crustace", promo: false },
];

const ventesData = [
  { mois: "Jan", ventes: 12500, commandes: 450 }, { mois: "Fév", ventes: 15200, commandes: 520 },
  { mois: "Mar", ventes: 18900, commandes: 610 }, { mois: "Avr", ventes: 22100, commandes: 720 },
  { mois: "Mai", ventes: 19800, commandes: 680 }, { mois: "Jun", ventes: 25400, commandes: 850 },
];

const categoriesData = [
  { name: "Poissons", value: 45, color: "#3b82f6" },
  { name: "Crustacés", value: 25, color: "#ef4444" },
  { name: "Filets", value: 18, color: "#22c55e" },
  { name: "Transformés", value: 12, color: "#f59e0b" },
];

const regionsData = [
  { region: "Dakar", volume: 4500 }, { region: "Saint-Louis", volume: 3200 },
  { region: "Mbour", volume: 2800 }, { region: "Joal", volume: 2100 },
  { region: "Ziguinchor", volume: 1600 }, { region: "Kayar", volume: 1200 },
];

const commandes = [
  { id: "CMD-2026-1284", client: "Hôtel Teranga", montant: "450 000 FCFA", statut: "livree", date: "05/04/2026", items: 4 },
  { id: "CMD-2026-1283", client: "Restaurant Le Lagon", montant: "280 000 FCFA", statut: "en_cours", date: "05/04/2026", items: 3 },
  { id: "CMD-2026-1282", client: "Supermarché Auchan", montant: "1 200 000 FCFA", statut: "en_cours", date: "04/04/2026", items: 8 },
  { id: "CMD-2026-1281", client: "Export Méditerranée", montant: "3 500 000 FCFA", statut: "preparee", date: "04/04/2026", items: 12 },
  { id: "CMD-2026-1280", client: "Cantine Scolaire Pikine", montant: "95 000 FCFA", statut: "livree", date: "03/04/2026", items: 2 },
];

const statutCmd: Record<string, { label: string; class: string }> = {
  livree: { label: "Livrée", class: "bg-emerald-100 text-emerald-700" },
  en_cours: { label: "En cours", class: "bg-blue-100 text-blue-700" },
  preparee: { label: "Préparée", class: "bg-amber-100 text-amber-700" },
};

const recommandationsIA = [
  { produit: "Thiof (Mérou)", raison: "Demande en hausse +35% cette semaine", score: 95 },
  { produit: "Crevettes Tigrées", raison: "Stock bas chez les concurrents", score: 88 },
  { produit: "Sardines Fraîches", raison: "Saison de pêche optimale", score: 82 },
];

export default function MarketplaceAvance() {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [panier, setPanier] = useState<Record<string, number>>({});
  const [tri, setTri] = useState<"prix" | "note" | "ventes">("ventes");

  const addPanier = (id: string) => setPanier((p) => ({ ...p, [id]: (p[id] || 0) + 1 }));
  const totalPanier = Object.values(panier).reduce((s, n) => s + n, 0);
  const totalMontant = Object.entries(panier).reduce((sum, [id, qty]) => {
    const p = produitsMarche.find((pp) => pp.id === id);
    return sum + (p ? p.prix * qty : 0);
  }, 0);
  const [showPay, setShowPay] = useState(false);

  const produitsFiltres = produitsMarche
    .filter((p) => (catFilter === "all" || p.cat === catFilter) && p.nom.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => tri === "prix" ? a.prix - b.prix : tri === "note" ? b.note - a.note : b.ventes - a.ventes);

  return (
    <div className="min-h-screen bg-white">
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Store className="h-7 w-7 text-primary" /> Marketplace Multi-Vendeurs
            </h1>
            <p className="text-sm text-muted-foreground">Place de marché halieutique — Jumeau de Marché intelligent</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2 relative">
              <ShoppingCart className="h-4 w-4" /> Panier
              {totalPanier > 0 && <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-[10px]">{totalPanier}</Badge>}
            </Button>
            <Button onClick={() => setShowPay(true)} disabled={totalPanier === 0} className="gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:opacity-90">
              💳 Payer{totalMontant > 0 ? ` ${totalMontant.toLocaleString()} FCFA` : ""}
            </Button>
          </div>
        </div>

        <PaymentModal
          open={showPay}
          onOpenChange={setShowPay}
          amountFCFA={totalMontant}
          description={`Paiement panier (${totalPanier} articles) — Marketplace+`}
          onSuccess={() => setPanier({})}
        />


        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Volume Jour", value: "14.2 T", icon: Package, trend: "+12%" },
            { label: "Vendeurs Actifs", value: "148", icon: Store, trend: "+8" },
            { label: "Commandes 24h", value: "342", icon: ShoppingCart, trend: "+23%" },
            { label: "Panier Moyen", value: "185K FCFA", icon: TrendingUp, trend: "+5%" },
            { label: "Satisfaction", value: "4.7/5", icon: Star, trend: "stable" },
          ].map((kpi) => (
            <Card key={kpi.label} className="bg-white border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <kpi.icon className="h-6 w-6 text-primary" />
                  <span className="text-[10px] text-emerald-600 font-medium">{kpi.trend}</span>
                </div>
                <p className="text-xl font-bold text-foreground mt-1">{kpi.value}</p>
                <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="catalogue">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="catalogue">Catalogue</TabsTrigger>
            <TabsTrigger value="vendeurs">Vendeurs</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="commandes">Commandes</TabsTrigger>
            <TabsTrigger value="ia">IA & Reco</TabsTrigger>
          </TabsList>

          {/* Catalogue */}
          <TabsContent value="catalogue" className="space-y-4">
            <div className="flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Rechercher un produit..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="flex gap-1">
                {[{ id: "all", label: "Tous" }, { id: "poisson", label: "🐟 Poissons" }, { id: "crustace", label: "🦐 Crustacés" }, { id: "filet", label: "🍣 Filets" }, { id: "transforme", label: "🏭 Transformés" }].map((c) => (
                  <Button key={c.id} variant={catFilter === c.id ? "default" : "outline"} size="sm" onClick={() => setCatFilter(c.id)}>{c.label}</Button>
                ))}
              </div>
              <div className="flex gap-1 items-center text-sm">
                <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                {[{ id: "ventes" as const, label: "Populaire" }, { id: "prix" as const, label: "Prix" }, { id: "note" as const, label: "Note" }].map((t) => (
                  <Button key={t.id} variant={tri === t.id ? "secondary" : "ghost"} size="sm" onClick={() => setTri(t.id)}>{t.label}</Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {produitsFiltres.map((p) => (
                <Card key={p.id} className="bg-white border hover:shadow-lg transition-shadow">
                  <CardContent className="p-0">
                    <div className="relative bg-gradient-to-br from-blue-50 to-cyan-50 p-6 text-center">
                      <span className="text-5xl">{p.image}</span>
                      {p.promo && <Badge className="absolute top-2 left-2 bg-red-500 text-white text-[10px]">PROMO</Badge>}
                      <button className="absolute top-2 right-2 text-muted-foreground hover:text-red-500"><Heart className="h-4 w-4" /></button>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-foreground text-sm">{p.nom}</h3>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Store className="h-3 w-3" /> {p.vendeur}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                        <span className="text-xs font-medium">{p.note}</span>
                        <span className="text-[10px] text-muted-foreground">({p.ventes} ventes)</span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div>
                          <span className="text-lg font-bold text-primary">{p.prix.toLocaleString()}</span>
                          <span className="text-[10px] text-muted-foreground"> FCFA/{p.unite}</span>
                          {p.prixAnc !== p.prix && <p className="text-[10px] text-muted-foreground line-through">{p.prixAnc.toLocaleString()}</p>}
                        </div>
                        <span className="text-[10px] text-muted-foreground">{p.stock} {p.unite}</span>
                      </div>
                      <Button size="sm" className="w-full mt-3 gap-1" onClick={() => addPanier(p.id)}>
                        <ShoppingCart className="h-3 w-3" /> Ajouter
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Vendeurs */}
          <TabsContent value="vendeurs" className="space-y-3">
            {vendeurs.map((v) => (
              <Card key={v.id} className="bg-white border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{v.nom}</span>
                        {v.verifie && <Shield className="h-4 w-4 text-primary" />}
                        <Badge variant="outline" className="text-[10px]">{v.type}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1"><MapPin className="h-3 w-3" />{v.region}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs">
                        <span className="flex items-center gap-1"><Star className="h-3 w-3 text-amber-500 fill-amber-500" />{v.note}</span>
                        <span>{v.ventes} ventes</span>
                        <span>{v.produits} produits</span>
                        <span className="font-medium text-primary">{v.ca}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm"><Eye className="h-3 w-3 mr-1" />Boutique</Button>
                      <Button size="sm"><MessageSquare className="h-3 w-3 mr-1" />Contact</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="bg-white border">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Volume des ventes (Tonnes)</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={ventesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="mois" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="ventes" stroke="#3b82f6" fill="#3b82f680" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-white border">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Répartition par catégorie</CardTitle></CardHeader>
                <CardContent className="flex items-center gap-4">
                  <ResponsiveContainer width="50%" height={200}>
                    <PieChart>
                      <Pie data={categoriesData} dataKey="value" cx="50%" cy="50%" outerRadius={80}>
                        {categoriesData.map((c, i) => <Cell key={i} fill={c.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2">
                    {categoriesData.map((c) => (
                      <div key={c.name} className="flex items-center gap-2 text-xs">
                        <div className="h-3 w-3 rounded-full" style={{ background: c.color }} />
                        <span>{c.name}</span>
                        <span className="font-bold">{c.value}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border lg:col-span-2">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Volumes par région (kg)</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={regionsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="region" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="volume" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Commandes */}
          <TabsContent value="commandes" className="space-y-3">
            {commandes.map((c) => (
              <Card key={c.id} className="bg-white border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-foreground text-sm">{c.id}</span>
                      <p className="text-xs text-muted-foreground mt-0.5">{c.client} · {c.items} articles</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statutCmd[c.statut].class}`}>{statutCmd[c.statut].label}</span>
                      <p className="text-sm font-bold text-foreground mt-1">{c.montant}</p>
                      <p className="text-[10px] text-muted-foreground">{c.date}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* IA */}
          <TabsContent value="ia" className="space-y-4">
            <Card className="bg-white border">
              <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Zap className="h-4 w-4 text-primary" /> Recommandations IA — Produits à promouvoir</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {recommandationsIA.map((r, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg border">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">#{i + 1}</div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-foreground">{r.produit}</p>
                      <p className="text-xs text-muted-foreground">{r.raison}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">{r.score}%</p>
                      <p className="text-[10px] text-muted-foreground">Score IA</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white border">
              <CardHeader><CardTitle className="text-sm">Simulation de prix — Prévision IA</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={[
                    { j: "J-6", reel: 4200, predit: 4300 }, { j: "J-5", reel: 4400, predit: 4350 },
                    { j: "J-4", reel: 4100, predit: 4200 }, { j: "J-3", reel: 4500, predit: 4400 },
                    { j: "J-2", reel: 4600, predit: 4550 }, { j: "J-1", reel: 4500, predit: 4500 },
                    { j: "Auj", reel: 4700, predit: 4650 }, { j: "J+1", predit: 4800 },
                    { j: "J+2", predit: 4950 }, { j: "J+3", predit: 5100 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="j" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="reel" stroke="#3b82f6" strokeWidth={2} name="Prix réel" />
                    <Line type="monotone" dataKey="predit" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" name="Prévision IA" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white border">
              <CardHeader><CardTitle className="text-sm">Traçabilité Lot — Suivi temps réel</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  {["Capture", "Débarquement", "Contrôle", "Stockage", "Expédition", "Client"].map((step, i) => (
                    <div key={step} className="flex items-center gap-2">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold ${i < 4 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                        {i < 4 ? <CheckCircle className="h-4 w-4" /> : i + 1}
                      </div>
                      <span className="text-[10px] text-muted-foreground hidden sm:block">{step}</span>
                      {i < 5 && <div className={`w-6 h-0.5 ${i < 3 ? "bg-primary" : "bg-muted"}`} />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
