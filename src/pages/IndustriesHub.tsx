import { Link } from "react-router-dom";
import { INDUSTRIES } from "@/data/industriesHub";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useIndustryHub } from "@/contexts/IndustryHubContext";
import { ArrowRight, MapPin, Search, Star, Sparkles, ShoppingBag, TrendingUp, Coins } from "lucide-react";
import { useState } from "react";

export default function IndustriesHub() {
  const { items, orders, trocs, points } = useIndustryHub();
  const [q, setQ] = useState("");

  const filtered = INDUSTRIES.filter((i) =>
    [i.name, i.tagline, i.partner, i.location].join(" ").toLowerCase().includes(q.toLowerCase())
  );

  const totalOffers = INDUSTRIES.reduce(
    (acc, i) => acc + items.filter((it) => it.industryId === i.id).length + i.showcase.length,
    0
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* ===== HERO ===== */}
      <div className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-background to-accent/10" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, hsl(var(--primary)/0.25), transparent 40%), radial-gradient(circle at 80% 60%, hsl(var(--accent)/0.25), transparent 40%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <Badge variant="secondary" className="mb-3">
            <Sparkles className="h-3.5 w-3.5 mr-1" /> Marketplace industrielle
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">
            Hub Industries Partenaires
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl text-lg">
            Boutiques officielles des partenaires industriels du secteur halieutique : équipements,
            services, économie circulaire et opportunités locales.
          </p>

          <div className="mt-6 flex flex-col md:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher un partenaire, ville, service…"
                className="pl-9 h-11 bg-background/70 backdrop-blur"
              />
            </div>
            <Button asChild size="lg" className="gap-2">
              <Link to="/industries/recyclage">
                <ShoppingBag className="h-4 w-4" /> Découvrir les boutiques
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 max-w-3xl">
            {[
              { v: INDUSTRIES.length, l: "Partenaires", i: ShoppingBag },
              { v: totalOffers, l: "Offres en ligne", i: TrendingUp },
              { v: orders.length, l: "Commandes", i: Sparkles },
              { v: Object.values(points).reduce((a, b) => a + b, 0), l: "Points cumulés", i: Coins },
            ].map((s) => (
              <div key={s.l} className="rounded-xl bg-card/70 backdrop-blur border p-4">
                <s.i className="h-5 w-5 text-primary mb-2" />
                <div className="text-2xl font-bold text-foreground">{s.v}</div>
                <div className="text-xs text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== BOUTIQUES ===== */}
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-bold">Boutiques officielles</h2>
          <span className="text-sm text-muted-foreground">{filtered.length} partenaire(s)</span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ind) => {
            const Icon = ind.icon;
            const itCount = items.filter((i) => i.industryId === ind.id).length + ind.showcase.length;
            const orderCount = orders.filter((o) => o.industryId === ind.id).length;
            const trocCount = trocs.filter((t) => t.industryId === ind.id).length;
            return (
              <Link key={ind.id} to={`/industries/${ind.id}`} className="group">
                <Card className="h-full overflow-hidden border-border/60 transition-all hover:shadow-xl hover:-translate-y-1">
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={ind.hero}
                      alt={ind.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-tr ${ind.gradient} mix-blend-multiply`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3">
                      <div className="rounded-lg bg-white/95 backdrop-blur p-2 shadow">
                        <Icon className={`h-5 w-5 ${ind.color}`} />
                      </div>
                    </div>
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-white/95 text-foreground hover:bg-white">
                        <Star className="h-3 w-3 mr-1 fill-amber-500 text-amber-500" /> Officiel
                      </Badge>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="text-xl font-bold drop-shadow">{ind.name}</h3>
                      <p className="text-sm text-white/90 line-clamp-1">{ind.tagline}</p>
                    </div>
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{ind.partner} — {ind.location}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary">{itCount} offres</Badge>
                      <Badge variant="secondary">{orderCount} commandes</Badge>
                      <Badge variant="secondary">{trocCount} trocs</Badge>
                      <Badge>{points[ind.id] || 0} pts</Badge>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-xs text-muted-foreground">
                        Dès {Math.min(...ind.showcase.map((s) => s.price)).toLocaleString()} FCFA
                      </span>
                      <span className="text-sm font-medium text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                        Visiter <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* ===== PRODUITS TENDANCE ===== */}
        <div className="pt-6">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-primary" /> Produits tendance
            </h2>
            <span className="text-sm text-muted-foreground">Sélection éditoriale</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {INDUSTRIES.flatMap((i) => i.showcase.slice(0, 1).map((s) => ({ ...s, ind: i }))).map((p) => (
              <Link key={p.name} to={`/industries/${p.ind.id}`} className="group">
                <Card className="overflow-hidden h-full hover:shadow-lg transition">
                  <div className="relative aspect-square overflow-hidden bg-muted">
                    <img src={p.image} alt={p.name} loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition" />
                    {p.badge && (
                      <Badge className="absolute top-2 left-2 bg-primary">{p.badge}</Badge>
                    )}
                  </div>
                  <CardContent className="p-3 space-y-1">
                    <p className="text-xs text-muted-foreground">{p.ind.name}</p>
                    <p className="font-medium text-sm line-clamp-2 min-h-[2.5rem]">{p.name}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                      {p.rating} · {p.reviews} avis
                    </div>
                    <p className="font-bold text-foreground">
                      {p.price.toLocaleString()}{" "}
                      <span className="text-xs font-normal text-muted-foreground">FCFA / {p.unit}</span>
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
