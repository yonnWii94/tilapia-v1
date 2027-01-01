import { salePrice } from "@/lib/commerceRules";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEcommerce } from "@/contexts/EcommerceContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircle2, MapPin, Truck, CreditCard, Phone, Wallet, Banknote } from "lucide-react";

const DELIVERY_MODES = [
  { id: "home", label: "Livraison à domicile (J+1)", fee: 2500 },
  { id: "pickup", label: "Retrait au point relais", fee: 0 },
  { id: "express", label: "Express (4h)", fee: 5000 },
];
const PAYMENTS = [
  { id: "orange_money", label: "Orange Money", icon: Phone },
  { id: "wave", label: "Wave", icon: Wallet },
  { id: "free_money", label: "Free Money", icon: Phone },
  { id: "card", label: "Carte bancaire (Visa/MC)", icon: CreditCard },
  { id: "cash_on_delivery", label: "Paiement à la livraison", icon: Banknote },
];

export default function EcommerceCheckout() {
  const { cart, products, addresses, saveAddress, placeOrder } = useEcommerce();
  const navigate = useNavigate();
  const [addressId, setAddressId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? "");
  const [delivery, setDelivery] = useState(DELIVERY_MODES[0].id);
  const [payment, setPayment] = useState(PAYMENTS[0].id);
  const [instructions, setInstructions] = useState("");
  const [success, setSuccess] = useState<{ ref: string } | null>(null);

  const [newAddr, setNewAddr] = useState({ fullName: "", phone: "", street: "", city: "", region: "" });
  const [showAddForm, setShowAddForm] = useState(false);

  const items = cart.map((c) => ({ ...c, product: products.find((p) => p.id === c.productId) })).filter((i): i is typeof i & { product: NonNullable<typeof i.product> } => !!i.product);
  const subtotal = items.reduce((acc, i) => acc + salePrice(i.product) * i.quantity, 0);
  const deliveryFee = DELIVERY_MODES.find((d) => d.id === delivery)?.fee ?? 0;
  const total = subtotal + deliveryFee;

  if (cart.length === 0 && !success) {
    return <div className="p-12 text-center"><p>Panier vide.</p><Link to="/ecom"><Button className="mt-4">Catalogue</Button></Link></div>;
  }

  if (success) {
    return (
      <Card className="max-w-xl mx-auto mt-12">
        <CardContent className="p-12 text-center space-y-4">
          <CheckCircle2 className="h-16 w-16 text-success mx-auto" />
          <h2 className="text-2xl font-bold">Commande confirmée !</h2>
          <p className="text-muted-foreground">Référence : <strong>{success.ref}</strong></p>
          <p className="text-sm">Votre commande est enregistrée. Les paiements en ligne restent en mode test.</p>
          <div className="flex gap-2 justify-center pt-4">
            <Link to="/ecom/mes-commandes"><Button>Suivre ma commande</Button></Link>
            <Link to="/ecom"><Button variant="outline">Continuer mes achats</Button></Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleSubmit = () => {
    const order = placeOrder({ addressId, deliveryMode: delivery, deliveryFee, paymentMethod: payment, instructions });
    if (order) setSuccess({ ref: order.ref });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        {/* Address */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5" /> Adresse de livraison</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <RadioGroup value={addressId} onValueChange={setAddressId}>
              {addresses.map((a) => (
                <label key={a.id} className="flex items-start gap-3 p-3 border rounded cursor-pointer hover:bg-muted/50">
                  <RadioGroupItem value={a.id} className="mt-1" />
                  <div>
                    <p className="font-medium">{a.label} — {a.fullName}</p>
                    <p className="text-sm text-muted-foreground">{a.street}, {a.city}, {a.region}</p>
                    <p className="text-sm text-muted-foreground">{a.phone}</p>
                  </div>
                </label>
              ))}
            </RadioGroup>
            <Button variant="outline" size="sm" onClick={() => setShowAddForm(!showAddForm)}>
              + Ajouter une adresse
            </Button>
            {showAddForm && (
              <div className="space-y-2 p-3 border rounded">
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="Nom complet" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} />
                  <Input placeholder="Téléphone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
                </div>
                <Input placeholder="Rue / quartier" value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} />
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="Ville" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                  <Input placeholder="Région" value={newAddr.region} onChange={(e) => setNewAddr({ ...newAddr, region: e.target.value })} />
                </div>
                <Button size="sm" onClick={() => {
                  const id = saveAddress({ label: "Nouvelle", ...newAddr, isDefault: false });
                  setAddressId(id);
                  setShowAddForm(false);
                  setNewAddr({ fullName: "", phone: "", street: "", city: "", region: "" });
                }}>Enregistrer</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Delivery */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5" /> Mode de livraison</CardTitle></CardHeader>
          <CardContent>
            <RadioGroup value={delivery} onValueChange={setDelivery}>
              {DELIVERY_MODES.map((d) => (
                <label key={d.id} className="flex items-center justify-between p-3 border rounded cursor-pointer hover:bg-muted/50">
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value={d.id} />
                    <span>{d.label}</span>
                  </div>
                  <span className="font-semibold">{d.fee === 0 ? "Gratuit" : `${d.fee.toLocaleString()} FCFA`}</span>
                </label>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Payment */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Mode de paiement</CardTitle></CardHeader>
          <CardContent>
            <RadioGroup value={payment} onValueChange={setPayment} className="grid grid-cols-2 gap-2">
              {PAYMENTS.map((p) => (
                <label key={p.id} className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-muted/50">
                  <RadioGroupItem value={p.id} />
                  <p.icon className="h-4 w-4 text-primary" />
                  <span className="text-sm">{p.label}</span>
                </label>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader><CardTitle>Instructions au vendeur</CardTitle></CardHeader>
          <CardContent>
            <Textarea placeholder="Préparation, horaires, etc." value={instructions} onChange={(e) => setInstructions(e.target.value)} />
          </CardContent>
        </Card>
      </div>

      {/* Summary */}
      <div>
        <Card className="sticky top-4">
          <CardHeader><CardTitle>Récapitulatif</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {items.map((i) => (
                <div key={i.productId} className="flex justify-between text-sm">
                  <span className="line-clamp-1">{i.quantity}× {i.product.name}</span>
                  <span>{(salePrice(i.product) * i.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 space-y-1 text-sm">
              <div className="flex justify-between"><span>Sous-total</span><span>{subtotal.toLocaleString()} FCFA</span></div>
              <div className="flex justify-between"><span>Livraison</span><span>{deliveryFee.toLocaleString()} FCFA</span></div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t"><span>Total TTC</span><span className="text-primary">{total.toLocaleString()} FCFA</span></div>
            </div>
            <Button size="lg" className="w-full" onClick={handleSubmit} disabled={!addressId}>
              Valider la commande
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
