import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getIndustry } from "@/data/industriesHub";
import { useIndustryHub, HubItem, ItemKind } from "@/contexts/IndustryHubContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Plus, Pencil, Trash2, ShoppingCart, RefreshCw, Coins, Star } from "lucide-react";

const blank = (industryId: any, kind: ItemKind): Omit<HubItem, "id" | "createdAt"> => ({
  industryId, kind, name: "", category: "", description: "", price: 0, unit: kind === "bien" ? "pièce" : "intervention", stock: 1, available: true, location: "",
});

export default function IndustrieHub() {
  const { id } = useParams();
  const ind = getIndustry(id || "");
  const hub = useIndustryHub();
  const [editingItem, setEditingItem] = useState<HubItem | null>(null);
  const [draft, setDraft] = useState<Omit<HubItem, "id" | "createdAt"> | null>(null);
  const [orderItem, setOrderItem] = useState<HubItem | null>(null);
  const [orderQty, setOrderQty] = useState(1);
  const [orderMethod, setOrderMethod] = useState<"wave" | "orange_money" | "free_money" | "cash">("wave");
  const [troc, setTroc] = useState({ resourceGiven: "", qtyGiven: 1, unitGiven: "kg", rewardRequested: "" });

  if (!ind) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Industrie introuvable.</p>
        <Button asChild variant="outline" className="mt-4"><Link to="/industries">Retour</Link></Button>
      </div>
    );
  }

  const Icon = ind.icon;
  const items = hub.items.filter((i) => i.industryId === ind.id);
  const biens = items.filter((i) => i.kind === "bien");
  const services = items.filter((i) => i.kind === "service");
  const orders = hub.orders.filter((o) => o.industryId === ind.id);
  const trocs = hub.trocs.filter((t) => t.industryId === ind.id);
  const points = hub.points[ind.id] || 0;

  const openCreate = (kind: ItemKind) => { setEditingItem(null); setDraft(blank(ind.id, kind)); };
  const openEdit = (it: HubItem) => { setEditingItem(it); setDraft({ ...it }); };
  const saveDraft = () => {
    if (!draft) return;
    if (!draft.name.trim()) return;
    if (editingItem) hub.updateItem(editingItem.id, draft);
    else hub.createItem(draft);
    setDraft(null); setEditingItem(null);
  };

  const confirmOrder = () => {
    if (!orderItem) return;
    hub.placeOrder({
      industryId: ind.id,
      itemId: orderItem.id,
      itemName: orderItem.name,
      qty: orderQty,
      total: orderItem.price * orderQty,
      paymentMethod: orderMethod,
      buyer: "Vous",
    });
    setOrderItem(null); setOrderQty(1);
  };

  const submitTroc = () => {
    if (!troc.resourceGiven || !troc.rewardRequested) return;
    hub.proposeTroc({
      industryId: ind.id,
      resourceGiven: troc.resourceGiven,
      qtyGiven: troc.qtyGiven,
      unitGiven: troc.unitGiven,
      rewardRequested: troc.rewardRequested,
      author: "Vous",
    });
    setTroc({ resourceGiven: "", qtyGiven: 1, unitGiven: "kg", rewardRequested: "" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Bannière boutique */}
      <div className="relative h-56 md:h-64 overflow-hidden">
        <img src={ind.hero} alt={ind.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-tr ${ind.gradient} mix-blend-multiply`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-6 h-full flex items-end pb-6">
          <Button asChild variant="ghost" size="icon" className="absolute top-4 left-4 text-white hover:bg-white/20 hover:text-white">
            <Link to="/industries"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div className="absolute top-4 right-4">
            <Badge className="bg-white/95 text-foreground hover:bg-white py-1.5 px-3">
              <Coins className="h-4 w-4 mr-1 text-amber-500" /> {points} points
            </Badge>
          </div>
          <div className="flex items-end gap-4 text-white">
            <div className="rounded-xl bg-white/95 backdrop-blur p-3 shadow-lg">
              <Icon className={`h-8 w-8 ${ind.color}`} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold drop-shadow">{ind.name}</h1>
              <p className="text-white/90 text-sm md:text-base">{ind.partner} · {ind.location} · {ind.tagline}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">

      <Tabs defaultValue="catalogue" className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-2xl">
          <TabsTrigger value="catalogue">Catalogue (CRUD)</TabsTrigger>
          <TabsTrigger value="boutique">Boutique</TabsTrigger>
          <TabsTrigger value="commandes">Commandes</TabsTrigger>
          <TabsTrigger value="troc">Troc</TabsTrigger>
        </TabsList>

        {/* ===== CRUD ===== */}
        <TabsContent value="catalogue" className="space-y-6">
          {(["bien", "service"] as ItemKind[]).map((kind) => {
            const list = kind === "bien" ? biens : services;
            return (
              <Card key={kind}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Gestion des {kind === "bien" ? "biens" : "services"}</CardTitle>
                    <CardDescription>{list.length} élément(s) au catalogue</CardDescription>
                  </div>
                  <Dialog open={!!draft && draft.kind === kind} onOpenChange={(o) => !o && setDraft(null)}>
                    <DialogTrigger asChild>
                      <Button onClick={() => openCreate(kind)} size="sm"><Plus className="h-4 w-4 mr-1" /> Ajouter</Button>
                    </DialogTrigger>
                    <ItemFormDialog
                      draft={draft} setDraft={setDraft} onSave={saveDraft} ind={ind}
                      title={editingItem ? "Modifier" : "Ajouter"}
                    />
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {list.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucun {kind} pour le moment.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nom</TableHead>
                          <TableHead>Catégorie</TableHead>
                          <TableHead className="text-right">Prix</TableHead>
                          <TableHead className="text-right">Stock</TableHead>
                          <TableHead>Localisation</TableHead>
                          <TableHead>Dispo</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {list.map((it) => (
                          <TableRow key={it.id}>
                            <TableCell className="font-medium">{it.name}</TableCell>
                            <TableCell className="text-muted-foreground">{it.category}</TableCell>
                            <TableCell className="text-right">{it.price.toLocaleString()} FCFA / {it.unit}</TableCell>
                            <TableCell className="text-right">{it.stock}</TableCell>
                            <TableCell>{it.location}</TableCell>
                            <TableCell>
                              <Switch checked={it.available} onCheckedChange={(v) => hub.updateItem(it.id, { available: v })} />
                            </TableCell>
                            <TableCell className="text-right space-x-1">
                              <Button size="icon" variant="ghost" onClick={() => openEdit(it)}><Pencil className="h-4 w-4" /></Button>
                              <Button size="icon" variant="ghost" onClick={() => hub.deleteItem(it.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* ===== BOUTIQUE E-COMMERCE ===== */}
        <TabsContent value="boutique" className="space-y-6">
          {/* Sélection partenaire */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-xl font-bold">Sélection {ind.partner}</h2>
              <span className="text-sm text-muted-foreground">Livraison locale · Wave, OM, Free Money</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {ind.showcase.map((p) => (
                <Card key={p.name} className="overflow-hidden group hover:shadow-lg transition">
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img src={p.image} alt={p.name} loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition" />
                    {p.badge && (
                      <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground">{p.badge}</Badge>
                    )}
                    <Badge variant="secondary" className="absolute top-2 right-2">
                      <Star className="h-3 w-3 mr-1 fill-amber-500 text-amber-500" /> {p.rating}
                    </Badge>
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <p className="font-semibold text-sm line-clamp-2 min-h-[2.5rem]">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.reviews} avis · vendu par {ind.partner}</p>
                    <div className="flex items-center justify-between pt-1">
                      <p className="font-bold text-foreground">
                        {p.price.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">FCFA</span>
                      </p>
                      <Button size="sm" onClick={() => {
                        setOrderItem({
                          id: `showcase-${p.name}`, industryId: ind.id, kind: "bien",
                          name: p.name, category: "Sélection", description: "", price: p.price,
                          unit: p.unit, stock: 99, available: true, location: ind.location, createdAt: new Date().toISOString(),
                        } as HubItem);
                        setOrderQty(1);
                      }}>
                        <ShoppingCart className="h-4 w-4 mr-1" /> Acheter
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Catalogue ajouté par le partenaire */}
          <Card>
            <CardHeader>
              <CardTitle>Vitrine du catalogue</CardTitle>
              <CardDescription>Articles ajoutés via le module de gestion (CRUD).</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.filter((i) => i.available).map((it) => (
                  <Card key={it.id} className="border-border">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">{it.kind === "bien" ? "Bien" : "Service"}</Badge>
                        <Badge variant={it.stock > 0 ? "secondary" : "destructive"}>
                          {it.stock > 0 ? `${it.stock} dispo` : "Rupture"}
                        </Badge>
                      </div>
                      <CardTitle className="text-base mt-2">{it.name}</CardTitle>
                      <CardDescription>{it.category}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {it.description && <p className="text-sm text-muted-foreground">{it.description}</p>}
                      <p className="text-lg font-bold text-foreground">
                        {it.price.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">FCFA / {it.unit}</span>
                      </p>
                      <Button
                        className="w-full" size="sm" disabled={it.stock === 0}
                        onClick={() => { setOrderItem(it); setOrderQty(1); }}
                      >
                        <ShoppingCart className="h-4 w-4 mr-1" /> Commander
                      </Button>
                    </CardContent>
                  </Card>
                ))}
                {items.filter((i) => i.available).length === 0 && (
                  <p className="text-sm text-muted-foreground">Aucun article ajouté au catalogue pour le moment.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Dialogue commande */}
          <Dialog open={!!orderItem} onOpenChange={(o) => !o && setOrderItem(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Commander : {orderItem?.name}</DialogTitle>
              </DialogHeader>
              {orderItem && (
                <div className="space-y-4">
                  <div>
                    <Label>Quantité ({orderItem.unit})</Label>
                    <Input type="number" min={1} max={orderItem.stock} value={orderQty} onChange={(e) => setOrderQty(Math.max(1, +e.target.value || 1))} />
                  </div>
                  <div>
                    <Label>Moyen de paiement</Label>
                    <Select value={orderMethod} onValueChange={(v: any) => setOrderMethod(v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wave">Wave</SelectItem>
                        <SelectItem value="orange_money">Orange Money</SelectItem>
                        <SelectItem value="free_money">Free Money</SelectItem>
                        <SelectItem value="cash">À la livraison</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="text-right text-lg font-bold">
                    Total : {(orderItem.price * orderQty).toLocaleString()} FCFA
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setOrderItem(null)}>Annuler</Button>
                <Button onClick={confirmOrder}>Valider la commande</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* ===== COMMANDES ===== */}
        <TabsContent value="commandes">
          <Card>
            <CardHeader>
              <CardTitle>Suivi des commandes</CardTitle>
              <CardDescription>{orders.length} commande(s)</CardDescription>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucune commande pour cette industrie.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Réf</TableHead>
                      <TableHead>Article</TableHead>
                      <TableHead className="text-right">Qté</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Paiement</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((o) => (
                      <TableRow key={o.id}>
                        <TableCell className="font-mono text-xs">{o.ref}</TableCell>
                        <TableCell>{o.itemName}</TableCell>
                        <TableCell className="text-right">{o.qty}</TableCell>
                        <TableCell className="text-right">{o.total.toLocaleString()} FCFA</TableCell>
                        <TableCell>
                          <Badge variant={o.paymentStatus === "confirme" ? "default" : "secondary"}>
                            {o.paymentMethod} · {o.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{o.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Select value={o.status} onValueChange={(v: any) => hub.setOrderStatus(o.id, v)}>
                            <SelectTrigger className="h-8 w-[150px]"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="en_attente">en_attente</SelectItem>
                              <SelectItem value="en_preparation">en_preparation</SelectItem>
                              <SelectItem value="expediee">expediee</SelectItem>
                              <SelectItem value="livree">livree</SelectItem>
                              <SelectItem value="annulee">annulee</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== TROC ===== */}
        <TabsContent value="troc" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><RefreshCw className="h-5 w-5" /> Proposer un troc</CardTitle>
                <CardDescription>Échange ressources / déchets contre points, biens ou services.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label>Ressource déposée</Label>
                  <Select value={troc.resourceGiven} onValueChange={(v) => setTroc({ ...troc, resourceGiven: v })}>
                    <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
                    <SelectContent>
                      {ind.trocAccepted.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Quantité</Label>
                    <Input type="number" min={1} value={troc.qtyGiven} onChange={(e) => setTroc({ ...troc, qtyGiven: +e.target.value || 1 })} />
                  </div>
                  <div>
                    <Label>Unité</Label>
                    <Input value={troc.unitGiven} onChange={(e) => setTroc({ ...troc, unitGiven: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label>Contrepartie souhaitée</Label>
                  <Select value={troc.rewardRequested} onValueChange={(v) => setTroc({ ...troc, rewardRequested: v })}>
                    <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
                    <SelectContent>
                      {ind.trocOffered.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-xs text-muted-foreground">Estimation : ~{Math.round(troc.qtyGiven * 5)} points fidélité</p>
                <Button onClick={submitTroc} className="w-full">Envoyer la proposition</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mes propositions</CardTitle>
                <CardDescription>{trocs.length} propositions · {points} points cumulés</CardDescription>
              </CardHeader>
              <CardContent>
                {trocs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucune proposition.</p>
                ) : (
                  <div className="space-y-3">
                    {trocs.map((t) => (
                      <div key={t.id} className="border border-border rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{t.qtyGiven} {t.unitGiven} de {t.resourceGiven}</p>
                          <Badge variant="outline">{t.status}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">→ {t.rewardRequested} (~{t.estimatedPoints} pts)</p>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => hub.setTrocStatus(t.id, "accepte")}>Accepter</Button>
                          <Button size="sm" variant="outline" onClick={() => hub.setTrocStatus(t.id, "complete")}>Compléter</Button>
                          <Button size="sm" variant="ghost" onClick={() => hub.setTrocStatus(t.id, "refuse")}>Refuser</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}

function ItemFormDialog({
  draft, setDraft, onSave, ind, title,
}: {
  draft: Omit<HubItem, "id" | "createdAt"> | null;
  setDraft: (d: Omit<HubItem, "id" | "createdAt"> | null) => void;
  onSave: () => void;
  ind: ReturnType<typeof getIndustry>;
  title: string;
}) {
  if (!draft || !ind) return null;
  const cats = draft.kind === "bien" ? ind.bienTypes : ind.serviceTypes;
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{title} {draft.kind === "bien" ? "un bien" : "un service"}</DialogTitle>
      </DialogHeader>
      <div className="space-y-3">
        <div>
          <Label>Nom</Label>
          <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </div>
        <div>
          <Label>Catégorie</Label>
          <Select value={draft.category} onValueChange={(v) => setDraft({ ...draft, category: v })}>
            <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
            <SelectContent>
              {cats.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Description</Label>
          <Textarea value={draft.description || ""} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label>Prix (FCFA)</Label>
            <Input type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: +e.target.value || 0 })} />
          </div>
          <div>
            <Label>Unité</Label>
            <Input value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} />
          </div>
          <div>
            <Label>Stock</Label>
            <Input type="number" value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: +e.target.value || 0 })} />
          </div>
        </div>
        <div>
          <Label>Localisation</Label>
          <Input value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={draft.available} onCheckedChange={(v) => setDraft({ ...draft, available: v })} />
          <Label>Disponible à la vente</Label>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => setDraft(null)}>Annuler</Button>
        <Button onClick={onSave}>Enregistrer</Button>
      </DialogFooter>
    </DialogContent>
  );
}
