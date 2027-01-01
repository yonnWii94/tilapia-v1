import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useEcommerce, type EcomProduct } from "@/contexts/EcommerceContext";
import { salePrice } from "@/lib/commerceRules";
import { useCommerceStorage } from "@/lib/useCommerceStorage";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Store, Sun, Percent, Trophy, Sparkles, Flame, Map as MapIcon, LocateFixed } from "lucide-react";
import { toast } from "sonner";

const CITIES: Record<string, [number, number]> = { Dakar: [14.6928, -17.4467], Mbour: [14.4199, -16.9637], "Joal-Fadiouth": [14.1667, -16.8333], Ziguinchor: [12.5833, -16.2719], "Saint-Louis": [16.0179, -16.4896], Thiès: [14.7910, -16.9359], Kayar: [14.9167, -17.1167], Kaolack: [14.1652, -16.0726] };
function km(a: [number, number], b: [number, number]) { const r = (d: number) => d * Math.PI / 180; const x = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(x))); }
const nearestCity = (p: [number, number]) => Object.entries(CITIES).sort((a, b) => km(p, a[1]) - km(p, b[1]))[0][0];

export default function ClientDiscovery() {
  const { user } = useAuth();
  const { products, sellers, orders, addToCart } = useEcommerce();
  const [pos, setPos] = useCommerceStorage<{ lat: number; lng: number; city: string; manual?: boolean } | null>(`client_position_${user?.id}`, null);
  const [locating, setLocating] = useState(false);
  const here: [number, number] = pos ? [pos.lat, pos.lng] : CITIES.Dakar;
  const city = pos?.city ?? "Dakar";
  const active = products.filter(p => p.active && p.stockState !== "rupture");
  const sellerCity = (id: string) => sellers.find(s => s.id === id)?.location ?? "";

  const data = useMemo(() => {
    const qty = new Map<string, number>(), cnt = new Map<string, number>();
    orders.filter(o => o.status !== "annulee").forEach(o => o.items.forEach(i => { qty.set(i.productId, (qty.get(i.productId) ?? 0) + i.quantity); cnt.set(i.productId, (cnt.get(i.productId) ?? 0) + 1); }));
    const today = new Date().toDateString();
    return {
      nearby: sellers.map(s => ({ ...s, d: km(here, CITIES[s.location] ?? CITIES.Dakar) })).sort((a, b) => a.d - b.d),
      daily: active.filter(p => p.freshness === "frais" && p.stockState === "en_stock").sort((a, b) => (new Date(b.createdAt).toDateString() === today ? 1 : 0) - (new Date(a.createdAt).toDateString() === today ? 1 : 0)).slice(0, 4),
      promos: active.filter(p => salePrice(p) < p.price).slice(0, 4),
      best: [...active].sort((a, b) => (qty.get(b.id) ?? 0) - (qty.get(a.id) ?? 0)).slice(0, 4),
      fresh: [...active].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4),
      demanded: [...active].sort((a, b) => (cnt.get(b.id) ?? 0) - (cnt.get(a.id) ?? 0) || a.stock - b.stock).slice(0, 4),
      regional: active.filter(p => sellers.find(s => s.id === p.sellerId)?.deliveryZones.some(z => z.toLowerCase() === city.toLowerCase()) || p.origin.toLowerCase().includes(city.toLowerCase())).slice(0, 4),
      qty,
    };
  }, [orders, products, sellers, here[0], here[1], city]);

  function locate() {
    if (!navigator.geolocation) return toast.error("Géolocalisation indisponible : choisissez votre ville");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(p => { const c: [number, number] = [p.coords.latitude, p.coords.longitude]; setPos({ lat: c[0], lng: c[1], city: nearestCity(c) }); setLocating(false); toast.success("Position mise à jour"); }, () => { setLocating(false); toast.error("Position refusée : choisissez votre ville"); }, { timeout: 8000 });
  }
  const Row = ({ title, icon: I, items, note }: { title: string; icon: any; items: EcomProduct[]; note?: (p: EcomProduct) => string }) => (
    <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><I className="h-4 w-4 text-primary" />{title}</CardTitle></CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">{items.length ? items.map(p => <div key={p.id} className="flex gap-2 rounded border p-2"><Link to={`/ecom/produit/${p.id}`}><img src={p.images[0]} alt={p.name} className="h-14 w-14 rounded object-cover" /></Link><div className="min-w-0 flex-1"><Link to={`/ecom/produit/${p.id}`} className="block truncate text-sm font-medium hover:text-primary">{p.name}</Link><p className="text-sm text-primary">{salePrice(p).toLocaleString("fr-FR")} F{salePrice(p) < p.price && <span className="ml-1 text-xs text-muted-foreground line-through">{p.price.toLocaleString("fr-FR")}</span>}</p>{note && <p className="text-xs text-muted-foreground">{note(p)}</p>}<Button size="sm" variant="outline" className="mt-1 h-7" onClick={() => addToCart(p.id)}>Ajouter</Button></div></div>) : <p className="text-sm text-muted-foreground">Rien pour le moment.</p>}</CardContent></Card>
  );
  return (
    <section className="space-y-4" aria-label="Découvrir près de chez moi">
      <Card><CardContent className="flex flex-wrap items-center gap-3 p-4"><MapPin className="h-5 w-5 text-primary" /><div className="flex-1"><p className="text-sm text-muted-foreground">Ma position</p><p className="font-semibold">{city}{pos && !pos.manual ? ` · ${pos.lat.toFixed(3)}, ${pos.lng.toFixed(3)}` : ""}</p></div>
        <select aria-label="Choisir ma ville" className="h-9 rounded-md border bg-background px-2 text-sm" value={city} onChange={e => { const c = CITIES[e.target.value]; setPos({ lat: c[0], lng: c[1], city: e.target.value, manual: true }); }}>{Object.keys(CITIES).map(c => <option key={c}>{c}</option>)}</select>
        <Button size="sm" onClick={locate} disabled={locating}><LocateFixed className="mr-1 h-4 w-4" />{locating ? "Recherche…" : "Me localiser"}</Button></CardContent></Card>
      <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><Store className="h-4 w-4 text-primary" />Vendeurs disponibles à proximité</CardTitle></CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-3">{data.nearby.map(s => <div key={s.id} className="rounded border p-3"><p className="font-medium">{s.name}</p><p className="text-sm text-muted-foreground">{s.location} · {s.d} km</p><div className="mt-1 flex gap-1"><Badge variant="secondary">★ {s.rating}</Badge>{s.deliveryZones.includes(city) && <Badge>Livre à {city}</Badge>}</div></div>)}</CardContent></Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Row title="Produits du jour" icon={Sun} items={data.daily} />
        <Row title="Promotions" icon={Percent} items={data.promos} note={p => `-${p.promotion?.percent}% jusqu’au ${new Date(p.promotion!.endsAt).toLocaleDateString("fr-FR")}`} />
        <Row title="Meilleures ventes" icon={Trophy} items={data.best} note={p => `${data.qty.get(p.id) ?? 0} vendus`} />
        <Row title="Nouveaux arrivages" icon={Sparkles} items={data.fresh} note={p => `Arrivé le ${new Date(p.createdAt).toLocaleDateString("fr-FR")}`} />
        <Row title="Les plus demandés" icon={Flame} items={data.demanded} note={p => `${p.stock} en stock`} />
        <Row title={`Disponibles dans ma région (${city})`} icon={MapIcon} items={data.regional} note={p => sellerCity(p.sellerId)} />
      </div>
    </section>
  );
}
