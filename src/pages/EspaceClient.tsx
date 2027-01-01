import { salePrice } from "@/lib/commerceRules";
import { useMemo, useState } from "react";
import ClientDiscovery from "@/components/client/ClientDiscovery";
import OrderTracking from "@/components/commerce/OrderTracking";
import ActivityFeed from "@/components/commerce/ActivityFeed";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEcommerce } from "@/contexts/EcommerceContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search, ShoppingBag, ShoppingCart, Gavel, Users, Package, Heart, Trophy, Handshake,
  DollarSign, Truck, ChefHat, Cloud, Bell, ArrowRight, Sparkles,
} from "lucide-react";

const SHORTCUTS = [
  { to: "/conseiller-ia", label: "Conseiller IA", icon: Sparkles },
  { to: "/ecom", label: "E-Commerce", icon: ShoppingBag },
  { to: "/marketplace", label: "Marketplace", icon: ShoppingCart },
  { to: "/encheres", label: "Enchères", icon: Gavel },
  { to: "/vendeurs-ambulants", label: "Vendeurs ambulants", icon: Users },
  { to: "/ecom/mes-commandes", label: "Mes commandes", icon: Package },
  { to: "/favoris", label: "Favoris", icon: Heart },
  { to: "/recompenses", label: "Récompenses", icon: Trophy },
  { to: "/parrainage", label: "Parrainage", icon: Handshake },
  { to: "/prix-temps-reel", label: "Prix du jour", icon: DollarSign },
  { to: "/livraison-instantanee", label: "Livraison", icon: Truck },
  { to: "/preparation-culinaire", label: "Recettes", icon: ChefHat },
  { to: "/meteo", label: "Météo marine", icon: Cloud },
];

const STATUS_LABEL: Record<string, string> = {
  en_attente: "En attente", confirmee: "Confirmée", preparation: "En préparation",
  expediee: "Expédiée", livree: "Livrée", annulee: "Annulée",
};

export default function EspaceClient() {
  const { user } = useAuth();
  const { products, orders: allOrders, currentBuyerId, cart, addToCart } = useEcommerce();
  const orders = allOrders.filter(o => o.buyerId === currentBuyerId);
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return products.filter((p) => p.active && (p.name.toLowerCase().includes(t) || p.species.toLowerCase().includes(t) || (p.origin ?? "").toLowerCase().includes(t))).slice(0, 8);
  }, [q, products]);

  const deals = useMemo(() => products.filter((p) => p.active && p.stockState === "en_stock").slice(0, 4), [products]);
  const cartCount = cart.reduce((a, c) => a + c.quantity, 0);
  const spent = orders.reduce((a, o) => a + o.total, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Bonjour {user?.name?.split(" ")[0]} 👋</h1>
        <p className="text-muted-foreground">Votre espace client : achats, commandes, fidélité et services.</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); navigate(`/ecom?q=${encodeURIComponent(q)}`); }} className="relative">
        <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} className="h-12 pl-12 text-base" placeholder="Rechercher un poisson, une espèce, une zone de pêche..." />
        {results.length > 0 && (
          <Card className="absolute z-20 mt-1 w-full">
            <CardContent className="p-2">
              {results.map((p) => (
                <Link key={p.id} to={`/ecom/produit/${p.id}`} className="flex items-center gap-3 rounded p-2 hover:bg-muted">
                  <img src={p.images[0]} alt={p.name} className="h-10 w-10 rounded object-cover" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.species} · {p.origin}</p>
                  </div>
                  <span className="text-sm font-semibold text-primary">{salePrice(p).toLocaleString()} FCFA</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}
      </form>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Articles au panier</p><p className="text-2xl font-bold">{cartCount}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Commandes passées</p><p className="text-2xl font-bold">{orders.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Total dépensé</p><p className="text-2xl font-bold">{spent.toLocaleString()} FCFA</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {SHORTCUTS.map((s) => (
          <Link key={s.to} to={s.to}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                <s.icon className="h-6 w-6 text-primary" />
                <span className="text-sm font-medium">{s.label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <ClientDiscovery />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Disponible maintenant</CardTitle>
            <Link to="/ecom"><Button variant="ghost" size="sm" className="gap-1">Tout voir <ArrowRight className="h-4 w-4" /></Button></Link>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {deals.map((p) => (
              <div key={p.id} className="flex gap-3 rounded border p-2">
                <Link to={`/ecom/produit/${p.id}`}><img src={p.images[0]} alt={p.name} className="h-16 w-16 rounded object-cover" /></Link>
                <div className="flex-1">
                  <Link to={`/ecom/produit/${p.id}`} className="text-sm font-semibold hover:text-primary">{p.name}</Link>
                  <p className="text-sm text-primary">{salePrice(p).toLocaleString()} {p.priceUnit}</p>
                  <Button size="sm" variant="outline" className="mt-1 h-7" onClick={() => addToCart(p.id)}>Ajouter</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-4 w-4" /> Suivi de mes commandes</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune commande pour le moment.</p>
            ) : orders.slice(0, 5).map((o) => (
              <Link key={o.id} to="/ecom/mes-commandes" className="flex items-center justify-between rounded p-2 hover:bg-muted">
                <span className="text-sm">{new Date(o.createdAt).toLocaleDateString("fr-FR")} · {o.total.toLocaleString()} FCFA</span>
                <Badge variant="secondary">{STATUS_LABEL[o.status] ?? o.status}</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
      <ActivityFeed title="Vendeurs et transporteurs · activité récente" />
      {orders.slice(0, 2).map(o => <section key={o.id} className="border-t pt-4"><Link className="font-semibold text-primary" to="/ecom/mes-commandes">{o.ref} · Suivi et retours</Link><OrderTracking order={o} /></section>)}
    </div>
  );
}
