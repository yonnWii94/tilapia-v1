import { salePrice } from "@/lib/commerceRules";
import { Link, useNavigate } from "react-router-dom";
import { useEcommerce } from "@/contexts/EcommerceContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";

export default function EcommerceCart() {
  const { cart, products, setCartQty, removeCart, clearCart } = useEcommerce();
  const navigate = useNavigate();

  const items = cart.map((c) => ({ ...c, product: products.find((p) => p.id === c.productId) })).filter((i): i is typeof i & { product: NonNullable<typeof i.product> } => !!i.product);
  const subtotal = items.reduce((acc, i) => acc + salePrice(i.product) * i.quantity, 0);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-foreground flex items-center gap-2"><ShoppingCart className="h-7 w-7" /> Mon Panier</h1>

      {items.length === 0 ? (
        <Card><CardContent className="p-12 text-center space-y-4">
          <p className="text-muted-foreground">Votre panier est vide.</p>
          <Link to="/ecom"><Button>Parcourir le catalogue</Button></Link>
        </CardContent></Card>
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              {items.map((i, idx) => (
                <div key={i.productId} className={`flex gap-4 p-4 ${idx > 0 ? "border-t" : ""}`}>
                  <img src={i.product.images[0]} alt={i.product.name} className="h-24 w-24 rounded object-cover bg-muted" />
                  <div className="flex-1">
                    <Link to={`/ecom/produit/${i.product.id}`}>
                      <p className="font-semibold hover:text-primary">{i.product.name}</p>
                    </Link>
                    <p className="text-xs text-muted-foreground">{i.product.priceUnit}</p>
                    {i.packaging && <p className="text-xs">Conditionnement: {i.packaging}</p>}
                    <div className="flex items-center gap-2 mt-2">
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setCartQty(i.productId, i.quantity - 1)}><Minus className="h-3 w-3" /></Button>
                      <span className="w-8 text-center">{i.quantity}</span>
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setCartQty(i.productId, i.quantity + 1)}><Plus className="h-3 w-3" /></Button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">{(salePrice(i.product) * i.quantity).toLocaleString()} FCFA</p>
                    <Button variant="ghost" size="sm" className="text-destructive mt-2" onClick={() => removeCart(i.productId)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Récapitulatif</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between"><span>Sous-total</span><span>{subtotal.toLocaleString()} FCFA</span></div>
              <div className="flex justify-between text-muted-foreground text-sm"><span>Livraison</span><span>Calculée à l'étape suivante</span></div>
              <div className="flex justify-between text-xl font-bold pt-2 border-t"><span>Total</span><span className="text-primary">{subtotal.toLocaleString()} FCFA</span></div>
            </CardContent>
          </Card>

          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={clearCart}>Vider</Button>
            <Button size="lg" onClick={() => navigate("/ecom/checkout")}>Valider la commande →</Button>
          </div>
        </>
      )}
    </div>
  );
}
