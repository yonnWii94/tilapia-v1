import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  CreditCard,
  Wallet,
  Phone,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    getCartTotal,
    placeOrder,
  } = useCart();

  const [paymentMethod, setPaymentMethod] = useState("orange_money");
  const [isConfirming, setIsConfirming] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const handlePlaceOrder = () => {
    setIsConfirming(true);
    setTimeout(() => {
      placeOrder(paymentMethod);
      setOrderSuccess(true);
      setTimeout(() => {
        setOrderSuccess(false);
        setIsConfirming(false);
      }, 2000);
    }, 1500);
  };

  const paymentMethods = [
    { id: "orange_money", label: "Orange Money", icon: Phone },
    { id: "wave", label: "Wave", icon: Wallet },
    { id: "card", label: "Carte bancaire", icon: CreditCard },
  ];

  return (
    <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
      <SheetContent className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Mon Panier
            {items.length > 0 && (
              <Badge variant="secondary">{items.length} article(s)</Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {orderSuccess ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
              <CheckCircle className="h-10 w-10 text-success" />
            </div>
            <h3 className="text-xl font-semibold text-foreground">
              Commande confirmée !
            </h3>
            <p className="text-center text-muted-foreground">
              Votre commande a été passée avec succès. Vous recevrez une
              confirmation par SMS.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <ShoppingCart className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              Votre panier est vide
            </h3>
            <p className="text-center text-muted-foreground">
              Parcourez notre catalogue d'équipements professionnels pour
              commencer vos achats.
            </p>
            <Button onClick={() => setIsCartOpen(false)}>
              Continuer mes achats
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-4">
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 rounded-lg border border-border p-3"
                  >
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <h4 className="font-medium text-foreground line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {item.priceUnit}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center font-medium">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">
                        {(item.price * item.quantity).toLocaleString()} FCFA
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-4">
              {/* Payment Method */}
              <div className="mb-4">
                <p className="mb-2 text-sm font-medium text-foreground">
                  Mode de paiement
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`flex flex-col items-center gap-1 rounded-lg border p-3 transition-colors ${
                        paymentMethod === method.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <method.icon
                        className={`h-5 w-5 ${
                          paymentMethod === method.id
                            ? "text-primary"
                            : "text-muted-foreground"
                        }`}
                      />
                      <span className="text-xs text-foreground">
                        {method.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="mb-4 flex items-center justify-between text-lg font-semibold">
                <span className="text-foreground">Total</span>
                <span className="text-primary">
                  {getCartTotal().toLocaleString()} FCFA
                </span>
              </div>

              <SheetFooter className="flex-col gap-2 sm:flex-col">
                <Button
                  size="lg"
                  className="w-full gap-2"
                  onClick={handlePlaceOrder}
                  disabled={isConfirming}
                >
                  {isConfirming ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Traitement en cours...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Valider la commande
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setIsCartOpen(false)}
                >
                  Continuer mes achats
                </Button>
              </SheetFooter>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
