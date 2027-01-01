import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart, Order } from "@/contexts/CartContext";
import {
  Package,
  Clock,
  CheckCircle,
  Truck,
  MapPin,
  ChevronRight,
  ShoppingBag,
  Receipt,
} from "lucide-react";
import { Link } from "react-router-dom";

const statusConfig: Record<
  Order["status"],
  { label: string; color: string; icon: typeof Clock }
> = {
  pending: { label: "En attente", color: "bg-yellow-500", icon: Clock },
  confirmed: { label: "Confirmée", color: "bg-primary", icon: CheckCircle },
  shipped: { label: "Expédiée", color: "bg-accent", icon: Truck },
  delivered: { label: "Livrée", color: "bg-success", icon: MapPin },
};

export default function OrderHistory() {
  const { orders } = useCart();

  return (
    <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-6">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Link to="/equipements" className="hover:text-foreground">
                Équipements
              </Link>
              <ChevronRight className="h-4 w-4" />
              <span>Historique des commandes</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
              Mes Commandes
            </h1>
            <p className="mt-1 text-muted-foreground">
              Suivez l'état de vos commandes et consultez votre historique
              d'achats
            </p>
          </div>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
                <ShoppingBag className="h-10 w-10 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Aucune commande
              </h2>
              <p className="text-center text-muted-foreground mb-6 max-w-md">
                Vous n'avez pas encore passé de commande. Découvrez notre
                catalogue d'équipements professionnels pour équiper votre
                pirogue.
              </p>
              <Button asChild>
                <Link to="/equipements">Voir le catalogue</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusConfig[order.status];
                const StatusIcon = status.icon;

                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-border bg-card overflow-hidden"
                  >
                    {/* Order Header */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-muted/30 p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                          <Package className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">
                              {order.id}
                            </h3>
                            <Badge className={`${status.color} text-white`}>
                              <StatusIcon className="mr-1 h-3 w-3" />
                              {status.label}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {order.date}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-lg font-bold text-primary">
                          {order.total.toLocaleString()} FCFA
                        </p>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="p-4">
                      <div className="space-y-3">
                        {order.items.map((item, index) => (
                          <div
                            key={`${order.id}-${item.id}-${index}`}
                            className="flex items-center gap-4"
                          >
                            <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-foreground">
                                {item.name}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                Quantité : {item.quantity} × {item.price.toLocaleString()} FCFA
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-foreground">
                                {(item.price * item.quantity).toLocaleString()} FCFA
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Payment Info */}
                      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Receipt className="h-4 w-4" />
                          <span>
                            Payé via{" "}
                            {order.paymentMethod === "orange_money"
                              ? "Orange Money"
                              : order.paymentMethod === "wave"
                              ? "Wave"
                              : "Carte bancaire"}
                          </span>
                        </div>
                        <Button variant="outline" size="sm">
                          Voir les détails
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
    </div>
  );
}
