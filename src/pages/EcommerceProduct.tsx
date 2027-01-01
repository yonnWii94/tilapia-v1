import { salePrice } from "@/lib/commerceRules";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useEcommerce } from "@/contexts/EcommerceContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, ShoppingCart, Star, MapPin, ShieldCheck, Fish, Package, AlertTriangle } from "lucide-react";

export default function EcommerceProduct() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, sellers, reviews, orders, addToCart, addReview, currentBuyerId } = useEcommerce();
  const { user } = useAuth();
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState("");
  const product = products.find((p) => p.id === id);
  const [qty, setQty] = useState(1);
  const [packaging, setPackaging] = useState<string | undefined>(product?.packaging?.[0]);
  const [mainImg, setMainImg] = useState(0);

  if (!product) {
    return (
      <div className="p-12 text-center">
        <p>Produit introuvable.</p>
        <Link to="/ecom"><Button className="mt-4">Retour au catalogue</Button></Link>
      </div>
    );
  }
  const seller = sellers.find((s) => s.id === product.sellerId);
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const verifiedOrderIds = new Set(orders.filter((o) => o.status === "livree" && o.items.some((i) => i.productId === product.id)).map((o) => o.id));
  const myOrder = orders.find((o) => o.buyerId === currentBuyerId && verifiedOrderIds.has(o.id));
  const alreadyReviewed = !!myOrder && productReviews.some((r) => r.orderId === myOrder.id);
  const avg = productReviews.length ? productReviews.reduce((a, r) => a + r.rating, 0) / productReviews.length : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: productReviews.filter((r) => r.rating === n).length }));
  const submitReview = () => {
    if (!myOrder || myComment.trim().length < 5) return;
    addReview({ productId: product.id, orderId: myOrder.id, author: user?.name ?? "Client", rating: myRating, comment: myComment.trim().slice(0, 1000) });
    setMyComment(""); toast.success("Merci pour votre avis !");
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate(-1)} className="gap-2"><ArrowLeft className="h-4 w-4" /> Retour</Button>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square bg-muted rounded-lg overflow-hidden">
            <img src={product.images[mainImg]} alt={product.name} className="h-full w-full object-cover" />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((src, i) => (
                <button key={i} onClick={() => setMainImg(i)} className={`h-20 w-20 rounded border-2 overflow-hidden ${i === mainImg ? "border-primary" : "border-transparent"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{product.name}</h1>
            <p className="italic text-muted-foreground">{product.species}</p>
            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" /> {product.origin}
              {product.fishingMethod && <> · <Fish className="h-4 w-4" /> {product.fishingMethod}</>}
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-primary">{salePrice(product).toLocaleString()}</span>
            <span className="text-muted-foreground">{product.priceUnit}</span>{salePrice(product) < product.price && <Badge variant="secondary">−{product.promotion?.percent}%</Badge>}
            <Badge variant={product.stockState === "en_stock" ? "default" : "secondary"} className="ml-auto">
              {product.stockState === "en_stock" ? `${product.stock} en stock` : product.stockState === "sur_commande" ? "Sur commande" : "Rupture"}
            </Badge>
          </div>

          <p className="text-foreground">{product.description}</p>

          <div className="flex flex-wrap gap-2">
            {product.certifications?.map((c) => (
              <Badge key={c} variant="outline" className="gap-1"><ShieldCheck className="h-3 w-3" />{c}</Badge>
            ))}
          </div>

          {product.allergens && product.allergens.length > 0 && (
            <div className="flex items-start gap-2 p-3 bg-warning/10 text-foreground rounded">
              <AlertTriangle className="h-4 w-4 text-warning mt-0.5" />
              <span className="text-sm">Allergènes: {product.allergens.join(", ")}</span>
            </div>
          )}

          {product.packaging && product.packaging.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2 flex items-center gap-1"><Package className="h-4 w-4" /> Conditionnement</p>
              <div className="flex flex-wrap gap-2">
                {product.packaging.map((pk) => (
                  <Button key={pk} size="sm" variant={packaging === pk ? "default" : "outline"} onClick={() => setPackaging(pk)}>
                    {pk}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setQty(Math.max(1, qty - 1))}>-</Button>
              <span className="w-12 text-center font-semibold">{qty}</span>
              <Button variant="outline" size="icon" onClick={() => setQty(qty + 1)}>+</Button>
            </div>
            <Button className="flex-1 gap-2" onClick={() => addToCart(product.id, qty, packaging)} disabled={product.stockState === "rupture"}>
              <ShoppingCart className="h-4 w-4" /> Ajouter au panier
            </Button>
            <Link to="/ecom/panier"><Button variant="secondary">Commander</Button></Link>
          </div>

          {seller && (
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{seller.name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{seller.location}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1"><Star className="h-4 w-4 fill-warning text-warning" /><span className="font-semibold">{seller.rating}</span></div>
                  <p className="text-xs text-muted-foreground">{seller.reviewsCount} avis</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Détails</TabsTrigger>
          <TabsTrigger value="tracabilite">Traçabilité</TabsTrigger>
          <TabsTrigger value="avis">Avis ({productReviews.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <Card><CardContent className="p-6 space-y-3 text-sm">
            <div><span className="font-semibold">Espèce:</span> {product.species}</div>
            <div><span className="font-semibold">Poids/Calibre:</span> {product.weight ?? "-"}</div>
            <div><span className="font-semibold">État:</span> {product.freshness}</div>
            {product.nutrition && <div><span className="font-semibold">Nutrition:</span> {product.nutrition}</div>}
            <div><span className="font-semibold">Conditionnements:</span> {product.packaging?.join(" · ") ?? "-"}</div>
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="tracabilite">
          <Card><CardContent className="p-6 space-y-2 text-sm">
            {product.traceability ? (
              <>
                <div><span className="font-semibold">N° Lot:</span> {product.traceability.lotId}</div>
                {product.traceability.vessel && <div><span className="font-semibold">Navire:</span> {product.traceability.vessel}</div>}
                {product.traceability.capturedAt && <div><span className="font-semibold">Capturé le:</span> {product.traceability.capturedAt}</div>}
                <Separator />
                <div className="text-muted-foreground">Chaîne du froid surveillée, lot conforme HACCP.</div>
              </>
            ) : <p className="text-muted-foreground">Traçabilité non activée pour ce produit.</p>}
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="avis">
          <Card><CardContent className="p-6 space-y-3">
            <div className="grid gap-4 border-b pb-4 md:grid-cols-[160px_1fr]">
              <div className="text-center">
                <p className="text-4xl font-bold">{avg ? avg.toFixed(1) : "–"}</p>
                <div className="flex justify-center">{[1,2,3,4,5].map(n => <Star key={n} className={`h-4 w-4 ${n <= Math.round(avg) ? "fill-warning text-warning" : "text-muted"}`} />)}</div>
                <p className="text-xs text-muted-foreground">{productReviews.length} avis</p>
              </div>
              <div className="space-y-1">
                {dist.map(({ n, c }) => (
                  <div key={n} className="flex items-center gap-2 text-xs">
                    <span className="w-6">{n}★</span>
                    <div className="h-2 flex-1 rounded bg-muted"><div className="h-2 rounded bg-warning" style={{ width: `${productReviews.length ? (c / productReviews.length) * 100 : 0}%` }} /></div>
                    <span className="w-6 text-right">{c}</span>
                  </div>
                ))}
              </div>
            </div>
            {myOrder && !alreadyReviewed ? (
              <div className="space-y-2 border-b pb-4">
                <p className="text-sm font-semibold">Donnez votre avis sur votre achat</p>
                <div className="flex gap-1">{[1,2,3,4,5].map(n => (
                  <button key={n} type="button" aria-label={`${n} étoiles`} onClick={() => setMyRating(n)}><Star className={`h-6 w-6 ${n <= myRating ? "fill-warning text-warning" : "text-muted"}`} /></button>
                ))}</div>
                <Textarea value={myComment} onChange={(e) => setMyComment(e.target.value)} maxLength={1000} placeholder="Fraîcheur, goût, emballage, livraison..." />
                <Button size="sm" onClick={submitReview} disabled={myComment.trim().length < 5}>Publier mon avis</Button>
              </div>
            ) : !myOrder ? (
              <p className="border-b pb-4 text-sm text-muted-foreground">Seuls les clients ayant reçu ce produit peuvent laisser un avis.</p>
            ) : null}
            {productReviews.length === 0 ? (
              <p className="text-muted-foreground">Aucun avis pour le moment.</p>
            ) : productReviews.map((r) => (
              <div key={r.id} className="border-b pb-3 last:border-0">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold">{r.author}{r.orderId && <Badge variant="secondary" className="gap-1 text-xs"><ShieldCheck className="h-3 w-3" />Achat vérifié</Badge>}<span className="text-xs font-normal text-muted-foreground">{new Date(r.date).toLocaleDateString("fr-FR")}</span></span>
                  <div className="flex">{[1,2,3,4,5].map(n => <Star key={n} className={`h-3 w-3 ${n <= r.rating ? "fill-warning text-warning" : "text-muted"}`} />)}</div>
                </div>
                <p className="text-sm mt-1">{r.comment}</p>{r.criteria && <p className="text-xs text-muted-foreground">Vendeur {r.criteria[0]}/5 · Qualité {r.criteria[1]}/5 · Fraîcheur {r.criteria[2]}/5 · Quantités {r.criteria[3]}/5 · Livraison {r.criteria[4]}/5 · Emballage {r.criteria[5]}/5</p>}
                {r.sellerReply && <p className="text-xs mt-2 pl-3 border-l-2 border-primary text-muted-foreground"><strong>Réponse du vendeur:</strong> {r.sellerReply}</p>}
              </div>
            ))}
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
