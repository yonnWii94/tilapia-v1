import { deliveryRate } from "@/lib/commerceRules";
import { useMemo, useState } from "react";
import { SellerCustomers, SellerPromotions } from "@/components/commerce/SellerCustomers";
import OrderTracking from "@/components/commerce/OrderTracking";
import ActivityFeed from "@/components/commerce/ActivityFeed";
import { RATING_CRITERIA } from "@/lib/deliveryRules";
import { useCommerceStorage } from "@/lib/useCommerceStorage";
import { type LedgerEntry } from "@/lib/sellerLedger";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useSearchParams } from "react-router-dom";
import { useEcommerce, EcomProduct, EcomOrderStatus, EcomCategory, FreshnessState, StockState } from "@/contexts/EcommerceContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, ShoppingBag, Package, DollarSign, Printer, MessageSquare, RefreshCw, Star } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const STATUSES: EcomOrderStatus[] = ["en_attente", "en_preparation", "expediee", "livree", "annulee"];
const statusLabel: Record<EcomOrderStatus, string> = {
  en_attente: "En attente", en_preparation: "En préparation", expediee: "Expédiée", livree: "Livrée", annulee: "Annulée",
};

const blankProduct: Omit<EcomProduct, "id" | "createdAt"> = {
  name: "", species: "", category: "poissons_frais", description: "",
  price: 0, priceUnit: "FCFA/kg", stock: 0, stockState: "en_stock",
  origin: "", fishingMethod: "", freshness: "frais", weight: "",
  nutrition: "", allergens: [], packaging: [], certifications: [],
  images: ["/placeholder.svg"], sellerId: "s1", active: true,
};

export default function EcommerceSellerDashboard() {
  const { products, orders, reviews, currentSellerId, createProduct, updateProduct, deleteProduct, setOrderStatus, setPaymentStatus, refundOrder, replyReview } = useEcommerce();
  const {user}=useAuth();
  const [params,setParams]=useSearchParams();
  const tab=params.get("tab") ?? "dashboard";
  const [ledger]=useCommerceStorage<LedgerEntry[]>("seller_ledger_v1",[]);
  const myLedger=ledger.filter(e=>e.sellerId===user?.id||e.sellerId===currentSellerId);
  const myProducts = products.filter((p) => p.sellerId === currentSellerId);
  const myOrders = orders.filter((o) => o.sellerId === currentSellerId);
  const myReviews = reviews.filter((r) => myProducts.some((p) => p.id === r.productId));
  const evaluatedOrders = myOrders.filter(o => o.evaluation);
  const sellerScore = evaluatedOrders.length ? evaluatedOrders.reduce((n,o)=>n+(o.evaluation?.ratings[0]??0),0)/evaluatedOrders.length : null;

  const [editing, setEditing] = useState<EcomProduct | null>(null);
  const [form, setForm] = useState<Omit<EcomProduct, "id" | "createdAt">>(blankProduct);
  const [open, setOpen] = useState(false);

  const [orderFilter, setOrderFilter] = useState<EcomOrderStatus | "all">("all");

  const stats = useMemo(() => {
    const ca = myOrders.filter((o) => o.paymentStatus === "confirme" && o.status !== "annulee").reduce((a, o) => a + o.total, 0);
    const counts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: myOrders.filter((o) => o.status === s).length }), {} as Record<EcomOrderStatus, number>);
    return { ca, total: myOrders.length, counts };
  }, [myOrders]);

  const salesByProduct = useMemo(() => {
    const map = new Map<string, number>();
    myOrders.filter((o) => o.status !== "annulee").forEach((o) => {
      o.items.forEach((i) => map.set(i.productName, (map.get(i.productName) ?? 0) + i.price * i.quantity));
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [myOrders]);

  const STATUS_COLOR: Record<string, string> = { en_attente: "hsl(var(--accent))", en_preparation: "hsl(var(--secondary-foreground))", expediee: "hsl(var(--primary))", livree: "hsl(var(--success))", annulee: "hsl(var(--destructive))" };
  const pieData = STATUSES.map((s) => ({ name: statusLabel[s], value: stats.counts[s], fill: STATUS_COLOR[s] })).filter((d) => d.value > 0);
  const COLORS = ["hsl(var(--warning))", "hsl(var(--info))", "hsl(var(--primary))", "hsl(var(--success))", "hsl(var(--destructive))"];

  const openCreate = () => { setEditing(null); setForm({ ...blankProduct, sellerId: currentSellerId }); setOpen(true); };
  const openEdit = (p: EcomProduct) => { setEditing(p); setForm({ ...p }); setOpen(true); };
  const handleSave = () => {
    if (editing) updateProduct(editing.id, form);
    else createProduct(form);
    setOpen(false);
  };
  const setField = <K extends keyof typeof form>(k: K, v: typeof form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setListField = (k: "allergens" | "packaging" | "certifications", v: string) =>
    setField(k, v.split(",").map((s) => s.trim()).filter(Boolean));

  const filteredOrders = orderFilter === "all" ? myOrders : myOrders.filter((o) => o.status === orderFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Espace Vendeur</h1>
          <p className="text-muted-foreground">Pilotez vos produits, commandes et avis clients</p>
        </div>
        <Link to="/ecom"><Button variant="outline">← Catalogue public</Button></Link>
      </div>

      <Tabs value={tab} onValueChange={tab=>setParams({tab})}>
        <TabsList className="flex h-auto flex-wrap justify-start">
          <TabsTrigger value="dashboard">Tableau de bord</TabsTrigger>
          <TabsTrigger value="boutique">Boutique</TabsTrigger>
          <TabsTrigger value="stocks">Stocks</TabsTrigger>
          <TabsTrigger value="sales">Ventes</TabsTrigger>
          <TabsTrigger value="revenus">Revenus</TabsTrigger>
          <TabsTrigger value="orders">Commandes ({myOrders.length})</TabsTrigger>
          <TabsTrigger value="products">Produits ({myProducts.length})</TabsTrigger>
          <TabsTrigger value="reviews">Avis ({myReviews.length})</TabsTrigger>
          <TabsTrigger value="customers">Clients</TabsTrigger>
          <TabsTrigger value="promotions">Promotions</TabsTrigger>
        </TabsList>
        <TabsContent value="customers"><SellerCustomers /></TabsContent>
        <TabsContent value="promotions"><SellerPromotions /></TabsContent>

        <TabsContent value="boutique" className="space-y-4"><h2 className="text-xl font-semibold">Ma boutique</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{myProducts.map(p=><article className="border rounded-lg overflow-hidden bg-card" key={p.id}><img className="aspect-video w-full object-cover" src={p.images[0]} alt={p.name}/><div className="p-4 space-y-2"><h3 className="font-semibold">{p.name}</h3><p>{p.price.toLocaleString('fr-FR')} FCFA · {p.stock} en stock</p><Button variant="outline" asChild><Link to={`/ecom/produit/${p.id}`}>Voir le produit</Link></Button><Button variant="ghost" onClick={()=>openEdit(p)}>Modifier</Button></div></article>)}</div></TabsContent>
        <TabsContent value="stocks" className="space-y-4"><h2 className="text-xl font-semibold">Gestion des stocks</h2>{myProducts.map(p=><div key={p.id} className="flex flex-wrap items-center gap-3 border-b py-3"><span className="flex-1">{p.name}</span><Input aria-label={`Stock ${p.name}`} className="w-28" type="number" min="0" defaultValue={p.stock} onBlur={e=>{const stock=Number(e.target.value);if(Number.isFinite(stock)&&stock>=0&&stock!==p.stock)updateProduct(p.id,{stock,stockState:stock===0?'rupture':'en_stock'});}}/><Badge variant={p.stock===0?'destructive':'outline'}>{p.stockState}</Badge></div>)}</TabsContent>
        <TabsContent value="sales"><h2 className="text-xl font-semibold mb-3">Ventes par produit</h2>{salesByProduct.map(s=><div className="flex justify-between border-b py-3" key={s.name}><span>{s.name}</span><b>{s.value.toLocaleString('fr-FR')} FCFA</b></div>)}{!salesByProduct.length&&<p className="text-muted-foreground">Aucune vente.</p>}</TabsContent>
        <TabsContent value="revenus" className="space-y-4"><h2 className="text-xl font-semibold">Revenus vendeur</h2><p>Commandes payées : <b>{myOrders.filter(o=>o.paymentStatus==='confirme'&&o.status!=='annulee').reduce((n,o)=>n+o.subtotal,0).toLocaleString('fr-FR')} FCFA</b></p><p>Crédits nets enchères : <b>{myLedger.reduce((n,e)=>n+e.net,0).toLocaleString('fr-FR')} FCFA</b></p><p className="text-sm text-muted-foreground">Montants enregistrés localement, sans versement réel.</p>{myLedger.map(e=><div key={e.id} className="border-b py-3">{e.title} · Brut {e.gross.toLocaleString('fr-FR')} − commission {e.fee.toLocaleString('fr-FR')} = {e.net.toLocaleString('fr-FR')} FCFA</div>)}<Button variant="outline" asChild><Link to="/mon-compte">Mon compte</Link></Button></TabsContent>
        {/* DASHBOARD */}
        <TabsContent value="dashboard" className="space-y-4">
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-6">
            <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-xs text-muted-foreground">Chiffre d'affaires</p><p className="text-2xl font-bold text-primary">{stats.ca.toLocaleString()} F</p></div><DollarSign className="h-8 w-8 text-primary/40" /></div></CardContent></Card>
            <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-xs text-muted-foreground">Commandes</p><p className="text-2xl font-bold">{stats.total}</p></div><ShoppingBag className="h-8 w-8 text-primary/40" /></div></CardContent></Card>
            <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-xs text-muted-foreground">En attente</p><p className="text-2xl font-bold text-warning">{stats.counts.en_attente}</p></div><Package className="h-8 w-8 text-warning/40" /></div></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Retours</p><p className="text-2xl font-bold text-destructive">{myOrders.reduce((n, o) => n + (o.returns?.length ?? 0), 0)}</p><p className="text-xs text-muted-foreground">{myOrders.reduce((n, o) => n + (o.returns?.filter(r => r.status === "demande").length ?? 0), 0)} à traiter</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Taux de livraison</p><p className="text-2xl font-bold text-success">{deliveryRate(myOrders)} %</p><p className="text-xs text-muted-foreground">{stats.counts.livree} livrée(s)</p></CardContent></Card>
            <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-xs text-muted-foreground">Note vendeur</p><p className="text-2xl font-bold">{sellerScore?.toFixed(1)??"—"}/5</p><p className="text-xs text-muted-foreground">{evaluatedOrders.length} réception(s) notée(s)</p></div><Star className="h-8 w-8 fill-warning text-warning"/></div></CardContent></Card>
</div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card><CardHeader><CardTitle>Top produits (CA)</CardTitle></CardHeader>
              <CardContent>
                {salesByProduct.length === 0 ? <p className="text-muted-foreground text-sm">Aucune vente pour le moment.</p> : (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={salesByProduct}><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis /><Tooltip /><Bar dataKey="value" fill="hsl(var(--primary))" /></BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent></Card>
            <Card><CardHeader><CardTitle>Statut des commandes</CardTitle></CardHeader>
              <CardContent>
                {pieData.length === 0 ? <p className="text-muted-foreground text-sm">—</p> : (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart><Pie data={pieData} dataKey="value" nameKey="name" outerRadius={80} label>{pieData.map((d, i) => <Cell key={i} fill={d.fill} />)}</Pie><Legend /></PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent></Card>
          </div>
          <ActivityFeed title="Activité clients et transporteurs" />
        </TabsContent>

        {/* ORDERS */}
        <TabsContent value="orders" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">Filtrer:</span>
            <Button size="sm" variant={orderFilter === "all" ? "default" : "outline"} onClick={() => setOrderFilter("all")}>Toutes</Button>
            {STATUSES.map((s) => (
              <Button key={s} size="sm" variant={orderFilter === s ? "default" : "outline"} onClick={() => setOrderFilter(s)}>{statusLabel[s]}</Button>
            ))}
          </div>
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Référence</TableHead><TableHead>Date</TableHead><TableHead>Acheteur</TableHead><TableHead>Total</TableHead><TableHead>Statut</TableHead><TableHead>Paiement</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredOrders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs">{o.ref}</TableCell>
                    <TableCell className="text-xs">{new Date(o.createdAt).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>{o.address.fullName}</TableCell>
                    <TableCell className="font-semibold">{o.total.toLocaleString()} F</TableCell>
                    <TableCell>
                      <Select value={o.status} onValueChange={(v) => setOrderStatus(o.id, v as EcomOrderStatus)}>
                        <SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger>
                        <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{statusLabel[s]}</SelectItem>)}</SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select value={o.paymentStatus} onValueChange={(v) => setPaymentStatus(o.id, v as any)}>
                        <SelectTrigger className="h-8 w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en_attente">En attente</SelectItem>
                          
                          <SelectItem value="echec">Échec</SelectItem>
                          
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Dialog>
                          <DialogTrigger asChild><Button size="sm" variant="ghost">Voir</Button></DialogTrigger>
                          <DialogContent className="max-w-xl">
                            <DialogHeader><DialogTitle>Bordereau {o.ref}</DialogTitle></DialogHeader>
                            <div className="space-y-3 text-sm">
                              <div><strong>Client:</strong> {o.address.fullName} — {o.address.phone}</div>
                              <div><strong>Adresse:</strong> {o.address.street}, {o.address.city}, {o.address.region}</div>
                              <div><strong>Mode:</strong> {o.deliveryMode}</div>
                              <div className="border-t pt-2">
                                {o.items.map((i) => (
                                  <div key={i.productId} className="flex justify-between"><span>{i.quantity}× {i.productName}</span><span>{(i.price * i.quantity).toLocaleString()} F</span></div>
                                ))}
                              </div>
                              <div className="flex justify-between font-bold pt-2 border-t"><span>Total</span><span>{o.total.toLocaleString()} F</span></div>
                              {o.instructions && <div className="p-2 bg-muted rounded text-xs"><strong>Instructions:</strong> {o.instructions}</div>}
                              <OrderTracking order={o} seller />
                              <Button asChild variant="outline"><Link to={`/trouver-transporteur?commande=${o.id}`}>Je veux livrer cette commande</Link></Button>
                              <Button onClick={() => window.print()} className="gap-2"><Printer className="h-4 w-4" /> Imprimer bordereau</Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        {o.paymentStatus === "confirme" && o.status !== "annulee" && (
                          <Button size="sm" variant="ghost" onClick={() => refundOrder(o.id)} title="Rembourser"><RefreshCw className="h-3 w-3" /></Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredOrders.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Aucune commande</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        {/* PRODUCTS CRUD */}
        <TabsContent value="products" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={openCreate} className="gap-2"><Plus className="h-4 w-4" /> Nouveau produit</Button>
          </div>
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Produit</TableHead><TableHead>Catégorie</TableHead><TableHead>Prix</TableHead><TableHead>Stock</TableHead><TableHead>Actif</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {myProducts.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell><div className="flex items-center gap-2"><img src={p.images[0]} className="h-10 w-10 rounded object-cover" alt="" /><div><p className="font-medium">{p.name}</p><p className="text-xs text-muted-foreground italic">{p.species}</p></div></div></TableCell>
                    <TableCell><Badge variant="outline">{p.category}</Badge></TableCell>
                    <TableCell>{p.price.toLocaleString()} {p.priceUnit}</TableCell>
                    <TableCell>{p.stock} — <Badge variant="secondary" className="text-xs">{p.stockState}</Badge></TableCell>
                    <TableCell><Badge variant={p.active ? "default" : "secondary"}>{p.active ? "Oui" : "Non"}</Badge></TableCell>
                    <TableCell><div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Pencil className="h-3 w-3" /></Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm(`Supprimer "${p.name}" ?`)) deleteProduct(p.id); }}><Trash2 className="h-3 w-3" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editing ? "Modifier le produit" : "Nouveau produit"}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Nom</Label><Input value={form.name} onChange={(e) => setField("name", e.target.value)} /></div>
                  <div><Label>Espèce (latin)</Label><Input value={form.species} onChange={(e) => setField("species", e.target.value)} /></div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Catégorie</Label>
                    <Select value={form.category} onValueChange={(v) => setField("category", v as EcomCategory)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="poissons_frais">Poissons frais</SelectItem>
                        <SelectItem value="crustaces">Crustacés</SelectItem>
                        <SelectItem value="mollusques">Mollusques</SelectItem>
                        <SelectItem value="transformes">Transformés</SelectItem>
                        <SelectItem value="algues">Algues</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>État</Label>
                    <Select value={form.freshness} onValueChange={(v) => setField("freshness", v as FreshnessState)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="frais">Frais</SelectItem><SelectItem value="surgele">Surgelé</SelectItem>
                        <SelectItem value="fume">Fumé</SelectItem><SelectItem value="seche">Séché</SelectItem>
                        <SelectItem value="transforme">Transformé</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Disponibilité</Label>
                    <Select value={form.stockState} onValueChange={(v) => setField("stockState", v as StockState)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en_stock">En stock</SelectItem>
                        <SelectItem value="sur_commande">Sur commande</SelectItem>
                        <SelectItem value="rupture">Rupture</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setField("description", e.target.value)} /></div>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Prix</Label><Input type="number" value={form.price} onChange={(e) => setField("price", +e.target.value)} /></div>
                  <div><Label>Unité</Label><Input value={form.priceUnit} onChange={(e) => setField("priceUnit", e.target.value)} /></div>
                  <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={(e) => setField("stock", +e.target.value)} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Zone de pêche</Label><Input value={form.origin} onChange={(e) => setField("origin", e.target.value)} /></div>
                  <div><Label>Méthode</Label><Input value={form.fishingMethod ?? ""} onChange={(e) => setField("fishingMethod", e.target.value)} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Poids/Calibre</Label><Input value={form.weight ?? ""} onChange={(e) => setField("weight", e.target.value)} /></div>
                  <div><Label>Nutrition</Label><Input value={form.nutrition ?? ""} onChange={(e) => setField("nutrition", e.target.value)} /></div>
                </div>
                <div><Label>Allergènes (séparés par virgules)</Label><Input value={form.allergens?.join(", ") ?? ""} onChange={(e) => setListField("allergens", e.target.value)} /></div>
                <div><Label>Conditionnements (virgules)</Label><Input value={form.packaging?.join(", ") ?? ""} onChange={(e) => setListField("packaging", e.target.value)} /></div>
                <div><Label>Certifications (virgules)</Label><Input value={form.certifications?.join(", ") ?? ""} onChange={(e) => setListField("certifications", e.target.value)} /></div>
                <div><Label>URL Image principale</Label><Input value={form.images[0]} onChange={(e) => setField("images", [e.target.value])} /></div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                  <Button onClick={handleSave}>{editing ? "Mettre à jour" : "Créer"}</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* REVIEWS */}
        <TabsContent value="reviews" className="space-y-3">
          <Card><CardHeader><CardTitle>Évaluations après réception QR</CardTitle></CardHeader><CardContent className="space-y-4">{!evaluatedOrders.length&&<p className="text-sm text-muted-foreground">Les six notes du client apparaîtront après sa réception.</p>}{evaluatedOrders.map(o=><article key={o.id} className="rounded-lg border p-4"><div className="flex flex-wrap justify-between gap-2"><p className="font-semibold">{o.ref} · {o.address.fullName}</p><Badge>{o.receipt?.outcome}</Badge></div><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{RATING_CRITERIA.map((c,i)=><p key={c} className="flex justify-between text-sm"><span>{c}</span><b>{o.evaluation?.ratings[i]}/5</b></p>)}</div><p className="mt-3 border-t pt-3 text-sm">{o.evaluation?.comment}</p></article>)}</CardContent></Card>
          {myReviews.length === 0 ? (
            <Card><CardContent className="p-12 text-center text-muted-foreground">Aucun avis client.</CardContent></Card>
          ) : myReviews.map((r) => {
            const p = products.find((x) => x.id === r.productId);
            return (
              <Card key={r.id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-semibold">{p?.name} — {r.author}</p>
                      <p className="text-xs text-muted-foreground">{new Date(r.date).toLocaleDateString("fr-FR")} · Note: {r.rating}/5</p>
                    </div>
                  </div>
                  <p className="text-sm">{r.comment}</p>
                  {r.sellerReply ? (
                    <p className="text-xs pl-3 border-l-2 border-primary"><strong>Votre réponse:</strong> {r.sellerReply}</p>
                  ) : (
                    <ReplyForm onReply={(t) => replyReview(r.id, t)} />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ReplyForm({ onReply }: { onReply: (t: string) => void }) {
  const [t, setT] = useState("");
  return (
    <div className="flex gap-2">
      <Input placeholder="Répondre..." value={t} onChange={(e) => setT(e.target.value)} />
      <Button size="sm" disabled={!t} onClick={() => { onReply(t); setT(""); }}><MessageSquare className="h-3 w-3 mr-1" /> Répondre</Button>
    </div>
  );
}
