import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Store, Search, Plus, Star, Pencil, Trash2, ImagePlus, ShoppingCart, MessageSquare, Filter, Tag } from "lucide-react";

interface Product {
  id: string;
  name: string;
  category: string;
  industry: string;
  description: string;
  price: number;
  unit: string;
  stock: number;
  images: string[]; // urls
  rating: number;
  reviewsCount: number;
}

interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const LS_PROD = "industries_boutique_products_v1";
const LS_REV = "industries_boutique_reviews_v1";

const CATEGORIES = ["Recyclage Marin", "Mécanique Marine", "Chaîne du Froid", "Énergie Solaire", "Emballage Halieutique"];

const SEED_PRODUCTS: Product[] = [
  { id: "p1", name: "Bac upcyclé 60L (filets recyclés)", category: "Recyclage Marin", industry: "EcoMarine Sénégal", description: "Bac robuste produit à partir de filets de pêche revalorisés. 100% local.", price: 8500, unit: "pièce", stock: 24, rating: 4.8, reviewsCount: 132,
    images: ["https://images.unsplash.com/photo-1558640476-437a2b9438a2?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80"] },
  { id: "p2", name: "Moteur hors-bord 15CV Yamaha", category: "Mécanique Marine", industry: "AtelierMer Mbour", description: "Moteur révisé, garantie 6 mois, livraison sur quai possible.", price: 950000, unit: "unité", stock: 4, rating: 4.7, reviewsCount: 41,
    images: ["https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&w=800&q=80"] },
  { id: "p3", name: "Bloc de glace 25kg", category: "Chaîne du Froid", industry: "Glacière du Port", description: "Glace alimentaire produite à Soumbédioune. Idéale conservation poisson frais.", price: 1500, unit: "bloc", stock: 200, rating: 4.8, reviewsCount: 540,
    images: ["https://images.unsplash.com/photo-1551244072-5d12893278ab?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1601651197-3a4f7ca1e7e9?auto=format&fit=crop&w=800&q=80"] },
  { id: "p4", name: "Kit solaire pirogue 200W", category: "Énergie Solaire", industry: "SolarPêche SA", description: "Panneau + régulateur + batterie LiFePO4 + éclairage LED.", price: 185000, unit: "kit", stock: 12, rating: 4.9, reviewsCount: 76,
    images: ["https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?auto=format&fit=crop&w=800&q=80"] },
  { id: "p5", name: "Caisse polystyrène 20L (lot de 10)", category: "Emballage Halieutique", industry: "PackMer Industries", description: "Caisses isothermes pour transport poisson frais, lot de 10.", price: 9500, unit: "lot", stock: 80, rating: 4.7, reviewsCount: 312,
    images: ["https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=800&q=80", "https://images.unsplash.com/photo-1530989241008-08b66ce11192?auto=format&fit=crop&w=800&q=80"] },
  { id: "p6", name: "Étiquettes QR HACCP (x500)", category: "Emballage Halieutique", industry: "PackMer Industries", description: "Étiquettes traçabilité avec QR code unique, conformes HACCP.", price: 12500, unit: "rouleau", stock: 40, rating: 4.9, reviewsCount: 47,
    images: ["https://images.unsplash.com/photo-1601933470928-c2adeae44a6c?auto=format&fit=crop&w=800&q=80"] },
];

function loadLS<T>(k: string, seed: T): T { try { const r = localStorage.getItem(k); if (r) return JSON.parse(r); } catch {} return seed; }

export default function IndustriesBoutique() {
  const [products, setProducts] = useState<Product[]>(() => loadLS(LS_PROD, SEED_PRODUCTS));
  const [reviews, setReviews] = useState<Review[]>(() => loadLS(LS_REV, [] as Review[]));
  useEffect(() => localStorage.setItem(LS_PROD, JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem(LS_REV, JSON.stringify(reviews)), [reviews]);

  // filters
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("popular");

  const filtered = useMemo(() => {
    let arr = products.filter((p) =>
      (cat === "all" || p.category === cat) &&
      `${p.name} ${p.industry} ${p.description}`.toLowerCase().includes(q.toLowerCase())
    );
    if (sort === "price_asc") arr = [...arr].sort((a, b) => a.price - b.price);
    if (sort === "price_desc") arr = [...arr].sort((a, b) => b.price - a.price);
    if (sort === "rating") arr = [...arr].sort((a, b) => b.rating - a.rating);
    return arr;
  }, [products, cat, q, sort]);

  // CRUD
  const empty: Omit<Product, "id" | "rating" | "reviewsCount"> = { name: "", category: CATEGORIES[0], industry: "", description: "", price: 0, unit: "pièce", stock: 0, images: [] };
  const [openForm, setOpenForm] = useState(false);
  const [edit, setEdit] = useState<Product | null>(null);
  const [pf, setPf] = useState(empty);
  const [imagesRaw, setImagesRaw] = useState("");

  const resetForm = () => { setEdit(null); setPf(empty); setImagesRaw(""); };
  const startEdit = (p: Product) => { setEdit(p); setPf({ ...p }); setImagesRaw(p.images.join("\n")); setOpenForm(true); };
  const savePf = () => {
    const images = imagesRaw.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!pf.name || !pf.category) { toast({ title: "Nom et catégorie requis", variant: "destructive" as any }); return; }
    if (edit) {
      setProducts((arr) => arr.map((p) => p.id === edit.id ? { ...edit, ...pf, images } : p));
      toast({ title: "Produit mis à jour" });
    } else {
      setProducts((arr) => [{ ...pf, images, id: `p${Date.now()}`, rating: 0, reviewsCount: 0 }, ...arr]);
      toast({ title: "Produit ajouté à la boutique" });
    }
    setOpenForm(false); resetForm();
  };
  const remove = (id: string) => { setProducts((arr) => arr.filter((p) => p.id !== id)); toast({ title: "Produit supprimé" }); };

  // detail dialog
  const [detail, setDetail] = useState<Product | null>(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [rv, setRv] = useState({ author: "", rating: 5, comment: "" });

  const detailReviews = useMemo(() => reviews.filter((r) => r.productId === detail?.id), [reviews, detail]);

  const submitReview = () => {
    if (!detail || !rv.author || !rv.comment) { toast({ title: "Nom et commentaire requis", variant: "destructive" as any }); return; }
    const r: Review = { id: `r${Date.now()}`, productId: detail.id, ...rv, createdAt: new Date().toISOString() };
    setReviews((arr) => [r, ...arr]);
    // recalc rating
    setProducts((arr) => arr.map((p) => {
      if (p.id !== detail.id) return p;
      const allRatings = [...arr.filter(x => x.id === p.id ? false : true), ...[]];
      const ratings = [...reviews.filter((x) => x.productId === p.id), r].map((x) => x.rating);
      const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
      return { ...p, rating: Math.round(avg * 10) / 10, reviewsCount: ratings.length };
    }));
    toast({ title: "Avis publié" });
    setRv({ author: "", rating: 5, comment: "" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero */}
      <div className="relative h-64 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1600&q=80" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-blue-900/70 to-cyan-700/60" />
        <div className="relative max-w-7xl mx-auto px-6 h-full flex items-end pb-8">
          <div className="text-white space-y-2">
            <Badge className="bg-white/20 backdrop-blur border-white/30"><Store className="h-3.5 w-3.5 mr-1" /> Marketplace industrielle</Badge>
            <h1 className="text-4xl md:text-5xl font-bold">Boutique Industries</h1>
            <p className="text-white/90 max-w-2xl">Tout l'équipement halieutique des partenaires industriels, dans un seul catalogue.</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <Tabs defaultValue="catalogue">
          <TabsList>
            <TabsTrigger value="catalogue">Catalogue</TabsTrigger>
            <TabsTrigger value="manage">Gérer le catalogue (CRUD)</TabsTrigger>
          </TabsList>

          {/* CATALOGUE */}
          <TabsContent value="catalogue" className="space-y-4">
            <Card><CardContent className="p-4 grid gap-3 md:grid-cols-4">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit, une marque…" className="pl-9" />
              </div>
              <Select value={cat} onValueChange={setCat}>
                <SelectTrigger><Tag className="h-4 w-4 mr-1" /><SelectValue placeholder="Catégorie" /></SelectTrigger>
                <SelectContent><SelectItem value="all">Toutes catégories</SelectItem>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger><Filter className="h-4 w-4 mr-1" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Populaires</SelectItem>
                  <SelectItem value="rating">Meilleures notes</SelectItem>
                  <SelectItem value="price_asc">Prix croissant</SelectItem>
                  <SelectItem value="price_desc">Prix décroissant</SelectItem>
                </SelectContent>
              </Select>
            </CardContent></Card>

            {/* Category chips */}
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant={cat === "all" ? "default" : "outline"} onClick={() => setCat("all")}>Tous</Button>
              {CATEGORIES.map((c) => (
                <Button key={c} size="sm" variant={cat === c ? "default" : "outline"} onClick={() => setCat(c)}>{c}</Button>
              ))}
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <Card key={p.id} className="overflow-hidden hover:shadow-xl transition group cursor-pointer" onClick={() => { setDetail(p); setImgIdx(0); }}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                    <Badge className="absolute top-2 left-2 bg-white/95 text-foreground hover:bg-white">{p.category}</Badge>
                    {p.stock < 10 && <Badge className="absolute top-2 right-2 bg-rose-500">Stock limité</Badge>}
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-semibold line-clamp-2">{p.name}</h3>
                    <p className="text-xs text-muted-foreground">{p.industry}</p>
                    <div className="flex items-center gap-1 text-sm text-amber-500">
                      <Star className="h-4 w-4 fill-current" /><span className="font-medium">{p.rating || "—"}</span>
                      <span className="text-muted-foreground text-xs">({p.reviewsCount})</span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <p className="text-lg font-bold text-primary">{p.price.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">FCFA / {p.unit}</span></p>
                      <Button size="sm"><ShoppingCart className="h-4 w-4" /></Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filtered.length === 0 && <p className="col-span-3 text-center text-muted-foreground py-12">Aucun produit ne correspond aux filtres.</p>}
            </div>
          </TabsContent>

          {/* CRUD */}
          <TabsContent value="manage" className="space-y-4">
            <div className="flex justify-between">
              <h2 className="text-xl font-semibold">Gestion du catalogue ({products.length})</h2>
              <Dialog open={openForm} onOpenChange={(o) => { setOpenForm(o); if (!o) resetForm(); }}>
                <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> Nouveau produit</Button></DialogTrigger>
                <DialogContent className="max-w-xl">
                  <DialogHeader><DialogTitle>{edit ? "Modifier le produit" : "Ajouter un produit"}</DialogTitle></DialogHeader>
                  <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                    <div><Label>Nom</Label><Input value={pf.name} onChange={(e) => setPf({ ...pf, name: e.target.value })} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Catégorie</Label>
                        <Select value={pf.category} onValueChange={(v) => setPf({ ...pf, category: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div><Label>Partenaire / Marque</Label><Input value={pf.industry} onChange={(e) => setPf({ ...pf, industry: e.target.value })} /></div>
                    </div>
                    <div><Label>Description</Label><Textarea rows={3} value={pf.description} onChange={(e) => setPf({ ...pf, description: e.target.value })} /></div>
                    <div className="grid grid-cols-3 gap-3">
                      <div><Label>Prix FCFA</Label><Input type="number" value={pf.price} onChange={(e) => setPf({ ...pf, price: Number(e.target.value) })} /></div>
                      <div><Label>Unité</Label><Input value={pf.unit} onChange={(e) => setPf({ ...pf, unit: e.target.value })} /></div>
                      <div><Label>Stock</Label><Input type="number" value={pf.stock} onChange={(e) => setPf({ ...pf, stock: Number(e.target.value) })} /></div>
                    </div>
                    <div>
                      <Label className="flex items-center gap-1"><ImagePlus className="h-4 w-4" /> URLs d'images (une par ligne)</Label>
                      <Textarea rows={4} value={imagesRaw} onChange={(e) => setImagesRaw(e.target.value)} placeholder="https://…/img1.jpg" />
                    </div>
                  </div>
                  <DialogFooter><Button onClick={savePf}>{edit ? "Enregistrer" : "Ajouter"}</Button></DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-3">
              {products.map((p) => (
                <Card key={p.id}><CardContent className="p-4 flex items-center gap-4">
                  <img src={p.images[0]} alt="" className="h-16 w-16 object-cover rounded-md" />
                  <div className="flex-1">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.category} · {p.industry} · stock {p.stock}</p>
                  </div>
                  <p className="font-bold text-primary">{p.price.toLocaleString()} FCFA</p>
                  <Button size="sm" variant="outline" onClick={() => startEdit(p)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(p.id)}><Trash2 className="h-4 w-4 text-rose-500" /></Button>
                </CardContent></Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Detail dialog */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-3xl">
          {detail && (
            <>
              <DialogHeader><DialogTitle>{detail.name}</DialogTitle></DialogHeader>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                    <img src={detail.images[imgIdx]} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {detail.images.map((src, i) => (
                      <button key={i} onClick={() => setImgIdx(i)} className={`aspect-square rounded overflow-hidden border-2 ${imgIdx === i ? "border-primary" : "border-transparent"}`}>
                        <img src={src} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <Badge>{detail.category}</Badge>
                  <p className="text-sm text-muted-foreground">{detail.industry}</p>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="h-5 w-5 fill-current" /><span className="font-bold text-lg">{detail.rating || "—"}</span>
                    <span className="text-muted-foreground text-sm">({detail.reviewsCount} avis)</span>
                  </div>
                  <p className="text-sm">{detail.description}</p>
                  <p className="text-3xl font-bold text-primary">{detail.price.toLocaleString()} <span className="text-sm font-normal text-muted-foreground">FCFA / {detail.unit}</span></p>
                  <p className="text-xs text-muted-foreground">Stock disponible : {detail.stock}</p>
                  <Button className="w-full"><ShoppingCart className="h-4 w-4 mr-1" /> Ajouter au panier</Button>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t">
                <h4 className="font-semibold flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Avis ({detailReviews.length})</h4>
                <div className="grid md:grid-cols-3 gap-3">
                  <Input placeholder="Votre nom" value={rv.author} onChange={(e) => setRv({ ...rv, author: e.target.value })} />
                  <Select value={String(rv.rating)} onValueChange={(v) => setRv({ ...rv, rating: Number(v) })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{[5, 4, 3, 2, 1].map((n) => <SelectItem key={n} value={String(n)}>{n} étoiles</SelectItem>)}</SelectContent>
                  </Select>
                  <Button onClick={submitReview}>Publier un avis</Button>
                </div>
                <Textarea rows={2} placeholder="Votre commentaire…" value={rv.comment} onChange={(e) => setRv({ ...rv, comment: e.target.value })} />
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {detailReviews.map((r) => (
                    <Card key={r.id}><CardContent className="p-3 space-y-1">
                      <div className="flex justify-between"><p className="font-medium text-sm">{r.author}</p>
                        <div className="flex text-amber-500">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}</div>
                      </div>
                      <p className="text-sm text-muted-foreground">{r.comment}</p>
                    </CardContent></Card>
                  ))}
                  {detailReviews.length === 0 && <p className="text-sm text-muted-foreground italic">Aucun avis pour le moment — soyez le premier !</p>}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
