import OrderTracking from "@/components/commerce/OrderTracking";
import { Link } from "react-router-dom";
import { useEcommerce, EcomOrderStatus } from "@/contexts/EcommerceContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MessageSquare, X } from "lucide-react";

const statusColor: Record<EcomOrderStatus, string> = {
  en_attente: "bg-warning/20 text-warning-foreground",
  en_preparation: "bg-info/20 text-info-foreground",
  expediee: "bg-primary/20 text-primary",
  livree: "bg-success/20 text-success-foreground",
  annulee: "bg-destructive/20 text-destructive",
};
const statusLabel: Record<EcomOrderStatus, string> = {
  en_attente: "En attente",
  en_preparation: "En préparation",
  expediee: "Expédiée",
  livree: "Livrée",
  annulee: "Annulée",
};

export default function EcommerceMyOrders() {
  const { orders, currentBuyerId, cancelOrder, sellers } = useEcommerce();
  const myOrders = orders.filter((o) => o.buyerId === currentBuyerId);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Mes commandes</h1>
        <Link to="/ecom"><Button variant="outline">← Catalogue</Button></Link>
      </div>

      {myOrders.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">
          Aucune commande passée. <Link to="/ecom" className="text-primary underline">Découvrez le catalogue</Link>.
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {myOrders.map((o) => {
            const seller = sellers.find((s) => s.id === o.sellerId);
            return (
              <Card key={o.id}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{o.ref}</p>
                      <p className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString("fr-FR")}</p>
                      <p className="text-sm">Vendeur: {seller?.name ?? "—"}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={statusColor[o.status]}>{statusLabel[o.status]}</Badge>
                      <Badge variant="outline">Paiement: {o.paymentStatus}</Badge>
                      <p className="font-bold text-primary">{o.total.toLocaleString()} FCFA</p>
                    </div>
                  </div>
                  <OrderTracking order={o} />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Dialog>
                      <DialogTrigger asChild><Button size="sm" variant="outline">Détails</Button></DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader><DialogTitle>Commande {o.ref}</DialogTitle></DialogHeader>
                        <div className="space-y-4 text-sm">
                          <div>
                            <p className="font-semibold mb-1">Articles</p>
                            {o.items.map((i) => (
                              <div key={i.productId} className="flex justify-between border-b py-1">
                                <span>{i.quantity}× {i.productName} {i.packaging && <em className="text-muted-foreground">({i.packaging})</em>}</span>
                                <span>{(i.price * i.quantity).toLocaleString()} FCFA</span>
                              </div>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div><p className="font-semibold">Livraison</p><p>{o.address.fullName}<br />{o.address.street}<br />{o.address.city}, {o.address.region}<br />{o.address.phone}</p></div>
                            <div><p className="font-semibold">Paiement</p><p>{o.paymentMethod} — {o.paymentStatus}</p><p className="mt-2 font-semibold">Mode: {o.deliveryMode}</p></div>
                          </div>
                          {o.instructions && <div><p className="font-semibold">Instructions</p><p>{o.instructions}</p></div>}
                          <div>
                            <p className="font-semibold mb-1">Suivi</p>
                            <ol className="space-y-1 pl-4 list-decimal">
                              {o.history.map((h, i) => (
                                <li key={i}>{new Date(h.at).toLocaleString("fr-FR")} — <strong>{statusLabel[h.status]}</strong> {h.note && `· ${h.note}`}</li>
                              ))}
                            </ol>
                          </div>
                          <div className="flex justify-between font-bold text-lg pt-2 border-t">
                            <span>Total TTC</span><span className="text-primary">{o.total.toLocaleString()} FCFA</span>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {o.status === "en_attente" && (
                      <Button size="sm" variant="destructive" onClick={() => cancelOrder(o.id)}><X className="h-3 w-3 mr-1" /> Annuler</Button>
                    )}
                    <Button size="sm" variant="ghost" asChild><Link to="/forum"><MessageSquare className="h-3 w-3 mr-1" /> Contacter la communauté vendeurs</Link></Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
