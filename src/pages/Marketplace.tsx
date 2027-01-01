import { useEffect, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { Input } from "@/components/ui/input";
import { Heart } from "lucide-react";
import { toast } from "sonner";

const MP_FILTERS_KEY = "marketplace_b2b_filters_v1";
function loadFilters() {
  try { return JSON.parse(localStorage.getItem(MP_FILTERS_KEY) || "{}"); } catch { return {}; }
}
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { products, categories, origins, type Product } from "@/data/products";
import { useChat } from "@/contexts/ChatContext";
import {
  Search,
  TrendingUp,
  MapPin,
  CheckCircle,
  RefreshCw,
  Fish,
  Shell,
  Waves,
  Factory,
  MessageCircle,
} from "lucide-react";

const categoryIcons: Record<string, React.ReactNode> = {
  pelagiques: <Fish className="h-4 w-4" />,
  crustaces: <Shell className="h-4 w-4" />,
  cephalopodes: <Waves className="h-4 w-4" />,
  transformes: <Factory className="h-4 w-4" />,
};

export default function Marketplace() {
  const saved = loadFilters();
  const [search, setSearch] = useState<string>(saved.search ?? "");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(saved.category ?? null);
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>(saved.origins ?? []);
  const [qualityFilter, setQualityFilter] = useState<string>(saved.quality ?? "all");

  useEffect(() => {
    localStorage.setItem(MP_FILTERS_KEY, JSON.stringify({ search, category: selectedCategory, origins: selectedOrigins, quality: qualityFilter }));
  }, [search, selectedCategory, selectedOrigins, qualityFilter]);

  const filteredProducts = products.filter((product) => {
    const t = search.trim().toLowerCase();
    if (t && ![product.name, product.origin, product.category, product.details ?? ""].some((v) => String(v).toLowerCase().includes(t))) return false;
    if (selectedCategory && product.category !== selectedCategory) return false;
    if (selectedOrigins.length > 0 && !selectedOrigins.includes(product.origin)) return false;
    if (qualityFilter !== "all" && product.quality !== qualityFilter) return false;
    return true;
  });

  const toggleOrigin = (origin: string) => {
    setSelectedOrigins((prev) =>
      prev.includes(origin) ? prev.filter((o) => o !== origin) : [...prev, origin]
    );
  };

  const resetFilters = () => {
    setSelectedCategory(null);
    setSelectedOrigins([]);
    setQualityFilter("all");
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl px-4 py-8">
          {/* Breadcrumb */}
          <div className="mb-6 flex items-center gap-2 text-sm">
            <a href="/" className="text-muted-foreground hover:text-foreground">
              Accueil
            </a>
            <span className="text-muted-foreground">›</span>
            <span className="text-primary font-medium">Catalogue Marketplace B2B</span>
          </div>

          <div className="flex flex-col gap-8 lg:flex-row">
            {/* Sidebar */}
            <aside className="w-full shrink-0 lg:w-64">
              {/* Categories */}
              <div className="mb-6 rounded-xl border border-border bg-card p-5">
                <h3 className="mb-4 font-semibold text-foreground">Catégories</h3>
                <p className="mb-3 text-xs text-muted-foreground">Filtrer par type de produit</p>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() =>
                        setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
                      }
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        selectedCategory === cat.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      }`}
                    >
                      {categoryIcons[cat.id]}
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Origins */}
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="mb-4 font-semibold text-foreground">Origine (Quais)</h3>
                <div className="space-y-2">
                  {origins.map((origin) => (
                    <label
                      key={origin}
                      className="flex cursor-pointer items-center gap-3 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={selectedOrigins.includes(origin)}
                        onChange={() => toggleOrigin(origin)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />
                      <span className="text-muted-foreground">{origin}</span>
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1">
              {/* Header */}
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
                    Catalogue Produits Frais
                  </h1>
                  <p className="mt-1 text-muted-foreground">
                    Arrivages du jour en direct des quais sénégalais — Mis à jour il y a 5 min
                  </p>
                </div>
                <Button variant="outline" className="gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Prix du marché live
                </Button>
              </div>

              {/* Filters Bar */}
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <select
                  value={qualityFilter}
                  onChange={(e) => setQualityFilter(e.target.value)}
                  className="rounded-lg border border-border bg-card px-4 py-2 text-sm"
                >
                  <option value="all">Qualité: Tous</option>
                  <option value="A">Grade A</option>
                  <option value="B">Grade B</option>
                  <option value="C">Grade C</option>
                </select>
                <Badge variant="secondary" className="gap-1.5">
                  <CheckCircle className="h-3 w-3" />
                  Certificat Sanitaire OK
                </Badge>
                <Badge variant="secondary">Stock: &gt; 100kg</Badge>
                {(selectedCategory || selectedOrigins.length > 0 || qualityFilter !== "all") && (
                  <button
                    onClick={resetFilters}
                    className="text-sm text-primary hover:underline"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>

              <div className="relative mb-6">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" placeholder="Rechercher un produit, une origine, une catégorie..." aria-label="Rechercher dans le catalogue" />
              </div>
              {filteredProducts.length === 0 && (
                <p className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">Aucun produit ne correspond à « {search} ».</p>
              )}

              {/* Products Grid */}
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Load More */}
              <div className="mt-8 flex flex-col items-center gap-2">
                <Button variant="outline" size="lg" className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Charger plus de produits
                </Button>
                <p className="text-sm text-muted-foreground">
                  Affichage de {filteredProducts.length} produits sur 142 disponibles aujourd'hui
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div className="border-t border-border bg-card">
          <div className="container mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-8">
              <div>
                <p className="text-2xl font-bold text-foreground">12.4 Tons</p>
                <p className="text-xs uppercase text-muted-foreground">Arrivages du jour</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">148</p>
                <p className="text-xs uppercase text-muted-foreground">Vendeurs actifs</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-success">Live</span>
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75"></span>
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success"></span>
                </span>
                <span className="text-sm text-muted-foreground">Marché ouvert</span>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="text-muted-foreground hover:text-foreground">
                Conditions de vente
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                Aide
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                Contact Support
              </a>
            </div>
          </div>
        </div>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { startConversation } = useChat();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(product.id);
  const item = { id: product.id, name: product.name, price: product.price, priceUnit: product.unit, image: product.image, category: product.category };
  
  const gradeColors = {
    A: "bg-primary text-primary-foreground",
    B: "bg-accent text-accent-foreground",
    C: "bg-muted text-muted-foreground",
  };

  const handleNegotiate = () => {
    // Generate a mock seller ID based on product
    const sellerId = `seller-${product.id}`;
    const sellerName = `Vendeur ${product.origin}`;
    startConversation(product.id, product.name, sellerId, sellerName);
  };

  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-card-hover">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <Badge className={gradeColors[product.quality]}>Grade {product.quality}</Badge>
          {product.certified && (
            <Badge variant="secondary" className="gap-1">
              <CheckCircle className="h-3 w-3" />
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-foreground">{product.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {product.origin}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-primary">
              {product.price.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">{product.unit}</p>
          </div>
        </div>

        {/* Details */}
        <div className="mb-4 flex gap-6 text-sm">
          <div>
            <p className="text-xs uppercase text-muted-foreground">Stock</p>
            <p className="font-medium text-foreground">{product.stock} kg</p>
          </div>
          {product.details && (
            <div>
              <p className="text-xs uppercase text-muted-foreground">
                {product.category === "crustaces" ? "Taille" : "Qualité"}
              </p>
              <p className="font-medium text-foreground">{product.details}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="outline" size="icon" aria-label="Favori" onClick={() => { toggleFavorite(item); toast.success(fav ? "Retiré des favoris" : "Ajouté aux favoris"); }}>
            <Heart className={`h-4 w-4 ${fav ? "fill-destructive text-destructive" : ""}`} />
          </Button>
          <Button variant="default" className="flex-1" onClick={() => { addToCart(item); toast.success(`${product.name} ajouté au panier`); }}>
            Acheter
          </Button>
          <Button 
            variant="outline" 
            className="flex-1 gap-2"
            onClick={handleNegotiate}
          >
            <MessageCircle className="h-4 w-4" />
            Négocier
          </Button>
        </div>
      </div>
    </div>
  );
}
