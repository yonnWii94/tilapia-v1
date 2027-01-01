import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Anchor,
  Bell,
  Calendar,
  FileText,
  Search,
  ShoppingCart,
  Truck,
  Shield,
  ChevronDown,
  Phone,
  ExternalLink,
} from "lucide-react";
import {
  quais,
  productCategories,
  certificationFilters,
  premiumProducts,
  deliverySlots,
  recentOrders,
  newsAlerts,
  statusLabels,
} from "@/data/portail-acheteurs";

const PortailAcheteurs = () => {
  const [selectedQuais, setSelectedQuais] = useState<string[]>(["all"]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCerts, setSelectedCerts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartItems, setCartItems] = useState<{ id: string; qty: number }[]>([
    { id: "4", qty: 15 },
    { id: "5", qty: 5 },
  ]);

  const toggleQuai = (quaiId: string) => {
    if (quaiId === "all") {
      setSelectedQuais(["all"]);
    } else {
      const newSelection = selectedQuais.includes(quaiId)
        ? selectedQuais.filter((q) => q !== quaiId && q !== "all")
        : [...selectedQuais.filter((q) => q !== "all"), quaiId];
      setSelectedQuais(newSelection.length ? newSelection : ["all"]);
    }
  };

  const toggleCert = (certId: string) => {
    setSelectedCerts((prev) =>
      prev.includes(certId) ? prev.filter((c) => c !== certId) : [...prev, certId]
    );
  };

  const filteredProducts = premiumProducts.filter((product) => {
    const matchesQuai = selectedQuais.includes("all") || selectedQuais.includes(product.origin);
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesCerts =
      selectedCerts.length === 0 ||
      selectedCerts.every((cert) => product.certifications.includes(cert));
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesQuai && matchesCategory && matchesCerts && matchesSearch;
  });

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const product = premiumProducts.find((p) => p.id === item.id);
      return total + (product ? product.pricePerKg * item.qty : 0);
    }, 0);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Custom Header for B2B Portal */}
      <header className="sticky top-0 z-50 border-b border-border bg-white">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Anchor className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-bold text-foreground">Portail Acheteurs</p>
              <p className="text-xs text-primary">Secteur Hospitalité</p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 md:flex">
            <a href="#" className="text-sm font-semibold text-primary">
              Catalogue
            </a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Arrivages
            </a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Commandes
            </a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Factures
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher une espèce (ex: Thon, Langouste)"
                className="w-80 pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="relative rounded-lg p-2 hover:bg-muted">
              <Bell className="h-5 w-5 text-muted-foreground" />
            </button>
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-muted" />
              <div className="hidden md:block">
                <p className="text-sm font-medium">Hôtel Terrou-Bi</p>
                <p className="text-xs text-muted-foreground">Admin Cuisine</p>
              </div>
            </div>
          </div>
        </div>

        {/* News Ticker */}
        <div className="overflow-hidden bg-primary py-2 text-sm text-primary-foreground">
          <div className="container flex items-center gap-8 px-4">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-green-400" />
              <span>{newsAlerts[0].message}</span>
            </div>
            <span className="hidden text-primary-foreground/60 md:inline">•</span>
            <span className="hidden md:inline">{newsAlerts[1].message}</span>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="container px-4 py-8">
          <div className="grid gap-8 lg:grid-cols-[280px_1fr_320px]">
            {/* Sidebar Filters */}
            <aside className="space-y-6">
              {/* Quai Filter */}
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Filtrer par Quai
                </h3>
                <div className="space-y-2">
                  {quais.map((quai) => (
                    <label
                      key={quai.id}
                      className="flex cursor-pointer items-center gap-2"
                    >
                      <Checkbox
                        checked={selectedQuais.includes(quai.id)}
                        onCheckedChange={() => toggleQuai(quai.id)}
                      />
                      <span className="text-sm">{quai.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Certifications Filter */}
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Certifications
                </h3>
                <div className="flex flex-wrap gap-2">
                  {certificationFilters.map((cert) => (
                    <Badge
                      key={cert.id}
                      variant={selectedCerts.includes(cert.id) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleCert(cert.id)}
                    >
                      {cert.label}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Delivery Slots */}
              <Card className="border-2 border-border/50 bg-muted/30">
                <CardContent className="p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-semibold">Livraison</span>
                  </div>
                  <p className="mb-3 text-xs text-muted-foreground">
                    Prochains créneaux disponibles pour Dakar Plateau :
                  </p>
                  {deliverySlots.map((slot, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{slot.date}</span>
                      <span className="font-medium text-primary">{slot.timeSlot}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </aside>

            {/* Main Content */}
            <div>
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-foreground">Catalogue Premium</h1>
                <p className="mt-1 text-muted-foreground">
                  Produits halieutiques d'exception sourcés en direct des côtes sénégalaises.
                </p>
              </div>

              {/* Category Tabs */}
              <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-4">
                {productCategories.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={selectedCategory === cat.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>

              {/* Products Grid */}
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => {
                  const status = statusLabels[product.status];
                  return (
                    <Card key={product.id} className="overflow-hidden border-2 border-border/50">
                      <div className="relative">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <Badge
                          className={`absolute right-3 top-3 ${status.color}`}
                        >
                          {status.label}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className="absolute left-3 top-3 bg-white text-primary"
                        >
                          Direct {product.origin}
                        </Badge>
                      </div>
                      <CardContent className="p-4">
                        <div className="mb-1 flex items-start justify-between">
                          <h3 className="font-bold text-foreground">{product.name}</h3>
                        </div>
                        <p className="mb-3 text-sm text-muted-foreground">
                          {product.scientificName} • {product.description}
                        </p>
                        <div className="mb-4">
                          <p className="text-xs uppercase text-muted-foreground">Prix de Gros</p>
                          <p className="text-2xl font-bold text-primary">
                            {product.pricePerKg.toLocaleString()}{" "}
                            <span className="text-sm font-normal text-muted-foreground">
                              CFA/kg
                            </span>
                            <span className="ml-2 text-xs text-muted-foreground">
                              MOQ: {product.moq}
                            </span>
                          </p>
                        </div>
                        <Button className="w-full gap-2">
                          <ShoppingCart className="h-4 w-4" />
                          Ajouter au panier
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-center">
                <Button variant="outline" className="gap-2">
                  Voir plus de produits
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Right Sidebar - Cart & Orders */}
            <aside className="space-y-6">
              {/* Current Order */}
              <Card className="border-0 bg-primary text-primary-foreground">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Commande en cours</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {cartItems.map((item) => {
                    const product = premiumProducts.find((p) => p.id === item.id);
                    if (!product) return null;
                    return (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>
                          {item.qty}k {product.name.split(" ")[0]}
                        </span>
                      </div>
                    );
                  })}
                  <div className="border-t border-primary-foreground/20 pt-3">
                    <div className="flex justify-between text-sm opacity-80">
                      <span>Sous-total</span>
                    </div>
                    <div className="flex justify-between text-sm opacity-80">
                      <span>Livraison (Express)</span>
                    </div>
                    <div className="mt-2 flex justify-between text-lg font-bold">
                      <span>TOTAL</span>
                      <span>{getCartTotal().toLocaleString()} CFA</span>
                    </div>
                  </div>
                  <Button className="mt-4 w-full bg-white text-primary hover:bg-white/90">
                    Valider la Commande
                  </Button>
                  <div className="flex items-center justify-center gap-2 text-xs opacity-80">
                    <Shield className="h-3 w-3" />
                    Paiement Sécurisé & Facture
                  </div>
                </CardContent>
              </Card>

              {/* Recent Orders */}
              <Card className="border-2 border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-primary">
                    Derniers Achats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center gap-3 rounded-lg bg-muted/50 p-3"
                    >
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{order.id}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.date} • {order.total.toLocaleString()} CFA
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </main>

      {/* Custom Footer for B2B */}
      <footer className="border-t border-border bg-muted/30 py-6">
        <div className="container flex flex-col items-center justify-between gap-4 px-4 md:flex-row">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="h-4 w-4" />
            <span>Assistance Acheteurs</span>
            <span className="text-xs">Disponibilité : 04:00 - 18:00 (GMT)</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground">
              Conditions B2B
            </a>
            <a href="#" className="hover:text-foreground">
              Charte Fraîcheur
            </a>
            <a href="#" className="hover:text-foreground">
              Logistique & Retours
            </a>
            <a href="#" className="flex items-center gap-1 hover:text-foreground">
              API Intégration
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <p className="text-xs text-muted-foreground">
            © 2024 Portail Halieutique Sénégal - Plateforme B2B Premium
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PortailAcheteurs;
