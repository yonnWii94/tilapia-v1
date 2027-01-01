import { salePrice } from "@/lib/commerceRules";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useEcommerce, EcomCategory } from "@/contexts/EcommerceContext";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Search, ShoppingCart, MapPin, Star, ShieldCheck } from "lucide-react";

const CATS: { id: EcomCategory | "all"; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "poissons_frais", label: "Poissons frais" },
  { id: "crustaces", label: "Crustacés" },
  { id: "mollusques", label: "Mollusques" },
  { id: "transformes", label: "Transformés" },
  { id: "algues", label: "Algues" },
];

export default function EcommerceCatalogue() {
  const { products, sellers, addToCart, cart } = useEcommerce();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState("pertinence");
  const [category, setCategory] = useState<EcomCategory | "all">("all");
  const [seller, setSeller] = useState<string>("all");
  const [origin, setOrigin] = useState<string>("all");
  const [freshness, setFreshness] = useState<string>("all");
  const [cert, setCert] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState<number>(20000);

  const origins = useMemo(() => Array.from(new Set(products.map((p) => p.origin).filter((v): v is string => !!v && v.trim() !== ""))), [products]);
  const certs = useMemo(() => Array.from(new Set((products.flatMap((p) => p.certifications ?? [])).filter((v) => !!v && v.trim() !== ""))), [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (!p.active) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.species.toLowerCase().includes(search.toLowerCase())) return false;
      if (category !== "all" && p.category !== category) return false;
      if (seller !== "all" && p.sellerId !== seller) return false;
      if (origin !== "all" && p.origin !== origin) return false;
      if (freshness !== "all" && p.freshness !== freshness) return false;
      if (cert !== "all" && !(p.certifications ?? []).includes(cert)) return false;
      if (salePrice(p) > maxPrice) return false;
      return true;
    }).sort((a, b) => sort === "prix_asc" ? salePrice(a) - salePrice(b) : sort === "prix_desc" ? salePrice(b) - salePrice(a) : sort === "nom" ? a.name.localeCompare(b.name) : 0);
  }, [products, search, category, seller, origin, freshness, cert, maxPrice, sort]);

  const cartCount = cart.reduce((a, c) => a + c.quantity, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">E-Commerce Halieutique</h1>
          <p className="text-muted-foreground">Catalogue complet — poissons, crustacés, transformés & algues</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/ecom/panier">
            <Button variant="outline" className="gap-2">
              <ShoppingCart className="h-4 w-4" /> Panier
              {cartCount > 0 && <Badge>{cartCount}</Badge>}
            </Button>
          </Link>
          <Link to="/ecom/mes-commandes">
            <Button variant="outline">Mes commandes</Button>
          </Link>
          <Link to="/ecom/vendeur">
            <Button>Espace vendeur</Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Rechercher un produit ou une espèce..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={seller} onValueChange={setSeller}>
              <SelectTrigger><SelectValue placeholder="Vendeur" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les vendeurs</SelectItem>
                {sellers.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={origin} onValueChange={setOrigin}>
              <SelectTrigger><SelectValue placeholder="Zone de pêche" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes zones</SelectItem>
                {origins.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={freshness} onValueChange={setFreshness}>
              <SelectTrigger><SelectValue placeholder="État" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous états</SelectItem>
                <SelectItem value="frais">Frais</SelectItem>
                <SelectItem value="surgele">Surgelé</SelectItem>
                <SelectItem value="fume">Fumé</SelectItem>
                <SelectItem value="seche">Séché</SelectItem>
                <SelectItem value="transforme">Transformé</SelectItem>
              </SelectContent>
            </Select>
            <Select value={cert} onValueChange={setCert}>
              <SelectTrigger><SelectValue placeholder="Certification" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes</SelectItem>
                {certs.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Trier" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pertinence">Pertinence</SelectItem>
                <SelectItem value="prix_asc">Prix croissant</SelectItem>
                <SelectItem value="prix_desc">Prix décroissant</SelectItem>
                <SelectItem value="nom">Nom A→Z</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">{filtered.length} produit(s)</span>
            {CATS.map((c) => (
              <Button key={c.id} size="sm" variant={category === c.id ? "default" : "outline"} onClick={() => setCategory(c.id)}>
                {c.label}
              </Button>
            ))}
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Prix max: {maxPrice.toLocaleString()} FCFA</p>
            <Slider value={[maxPrice]} max={20000} step={500} onValueChange={(v) => setMaxPrice(v[0])} />
          </div>
        </CardContent>
      </Card>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((p) => {
          const s = sellers.find((s) => s.id === p.sellerId);
          return (
            <Card key={p.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(`/ecom/produit/${p.id}`)}>
              <Link to={`/ecom/produit/${p.id}`}>
                <div className="aspect-square bg-muted overflow-hidden">
                  <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                </div>
              </Link>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link to={`/ecom/produit/${p.id}`}>
                      <h3 className="font-semibold text-foreground hover:text-primary line-clamp-1">{p.name}</h3>
                    </Link>
                    <p className="text-xs text-muted-foreground italic">{p.species}</p>
                  </div>
                  {p.certifications?.includes("HACCP") && <ShieldCheck className="h-4 w-4 text-primary shrink-0" />}
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {p.origin}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-primary">{salePrice(p).toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{p.priceUnit}</p>{salePrice(p) < p.price && <Badge variant="secondary">−{p.promotion?.percent}%</Badge>}
                  </div>
                  <Badge variant={p.stockState === "en_stock" ? "default" : p.stockState === "sur_commande" ? "secondary" : "destructive"}>
                    {p.stockState === "en_stock" ? "En stock" : p.stockState === "sur_commande" ? "Sur commande" : "Rupture"}
                  </Badge>
                </div>
                {s && (
                  <div className="flex items-center justify-between text-xs pt-2 border-t">
                    <span className="text-muted-foreground line-clamp-1">{s.name}</span>
                    <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-warning text-warning" />{s.rating}</span>
                  </div>
                )}
                <Button size="sm" className="w-full gap-2" onClick={(e) => { e.stopPropagation(); addToCart(p.id); }} disabled={p.stockState === "rupture"}>
                  <ShoppingCart className="h-3 w-3" /> Ajouter
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <Card><CardContent className="p-12 text-center text-muted-foreground">Aucun produit ne correspond à vos filtres.</CardContent></Card>
      )}
    </div>
  );
}
