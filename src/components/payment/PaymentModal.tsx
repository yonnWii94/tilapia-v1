import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Loader2, Smartphone, CreditCard, Shield } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { recordTestPayment } from "@/lib/financeStore";

type PaymentMethod = "orange_money" | "wave" | "free_money" | "card";

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amountFCFA: number;
  description: string;
  onSuccess?: (txnId: string, method: PaymentMethod) => void;
  invoiceRef?: string;
}

const methods: Array<{
  id: PaymentMethod; label: string; sub: string; color: string; icon: any;
}> = [
  { id: "orange_money", label: "Orange Money", sub: "#144#", color: "from-orange-500 to-amber-500", icon: Smartphone },
  { id: "wave", label: "Wave", sub: "Sans frais", color: "from-blue-500 to-cyan-400", icon: Smartphone },
  { id: "free_money", label: "Free Money", sub: "USSD", color: "from-red-500 to-rose-400", icon: Smartphone },
  { id: "card", label: "Carte bancaire", sub: "Visa / Mastercard", color: "from-slate-700 to-slate-900", icon: CreditCard },
];

export function PaymentModal({ open, onOpenChange, amountFCFA, description, onSuccess, invoiceRef }: PaymentModalProps) {
  const { user } = useAuth();
  const [method, setMethod] = useState<PaymentMethod>("orange_money");
  const [phone, setPhone] = useState("");
  const [card, setCard] = useState({ num: "", exp: "", cvv: "" });
  const [step, setStep] = useState<"choose" | "processing" | "success">("choose");

  const fees = method === "wave" ? 0 : method === "card" ? Math.round(amountFCFA * 0.025) : Math.round(amountFCFA * 0.01);
  const total = amountFCFA + fees;

  const reset = () => { setStep("choose"); setPhone(""); setCard({ num: "", exp: "", cvv: "" }); };

  const handlePay = () => {
    if (method !== "card" && !/^7[05678]\d{7}$/.test(phone.replace(/\s/g, ""))) {
      toast.error("Numéro sénégalais invalide (ex: 77 123 45 67)");
      return;
    }
    if (method === "card" && (card.num.length < 12 || !card.exp || card.cvv.length < 3)) {
      toast.error("Informations carte incomplètes");
      return;
    }
    setStep("processing");
    setTimeout(() => {
      const txnId = `TEST-${Date.now().toString(36).toUpperCase()}`;
      if (user) {
        recordTestPayment(user.id, {
          invoiceRef,
          provider: method === "free_money" ? "cash" : method,
          amountFCFA,
          feesFCFA: fees,
          status: "paid",
          reference: txnId,
          description,
          paidAt: new Date().toISOString(),
        });
      }
      setStep("success");
      toast.success("Paiement test confirmé", { description: `Transaction ${txnId}` });
      onSuccess?.(txnId, method);
      setTimeout(() => { onOpenChange(false); reset(); }, 1800);
    }, 1500);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset(); }}>
      <DialogContent className="max-w-md bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" /> Paiement sécurisé
            <Badge variant="secondary">Mode test</Badge>
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {step === "choose" && (
          <div className="space-y-4">
            <div className="rounded-xl bg-muted/50 p-4 border border-border">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Montant</span>
                <span className="font-semibold">{amountFCFA.toLocaleString()} FCFA</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-muted-foreground">Frais ({method === "wave" ? "0%" : method === "card" ? "2.5%" : "1%"})</span>
                <span className="font-medium">{fees.toLocaleString()} FCFA</span>
              </div>
              <div className="flex items-center justify-between text-base mt-2 pt-2 border-t border-border">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-primary text-lg">{total.toLocaleString()} FCFA</span>
              </div>
            </div>

            <div>
              <Label className="mb-2 block">Choisissez votre moyen de paiement</Label>
              <RadioGroup value={method} onValueChange={(v) => setMethod(v as PaymentMethod)} className="grid grid-cols-2 gap-2">
                {methods.map((m) => (
                  <label
                    key={m.id}
                    htmlFor={m.id}
                    className={cn(
                      "relative cursor-pointer rounded-xl border-2 p-3 transition-all hover:shadow-md",
                      method === m.id ? "border-primary shadow-md" : "border-border"
                    )}
                  >
                    <RadioGroupItem value={m.id} id={m.id} className="sr-only" />
                    <div className={cn("h-9 w-9 rounded-lg bg-gradient-to-br flex items-center justify-center text-white mb-2", m.color)}>
                      <m.icon className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-semibold">{m.label}</p>
                    <p className="text-[10px] text-muted-foreground">{m.sub}</p>
                  </label>
                ))}
              </RadioGroup>
            </div>

            {method !== "card" ? (
              <div>
                <Label htmlFor="phone">Numéro de téléphone</Label>
                <Input
                  id="phone" type="tel" placeholder="77 123 45 67"
                  value={phone} onChange={(e) => setPhone(e.target.value)}
                  className="bg-white"
                />
                <p className="text-[10px] text-muted-foreground mt-1">Simulation sans débit. Le live sera activé avec vos accès marchands.</p>
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <Label htmlFor="cnum">Numéro de carte</Label>
                  <Input id="cnum" placeholder="4111 1111 1111 1111" value={card.num} onChange={(e) => setCard({ ...card, num: e.target.value })} className="bg-white" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="exp">Expiration</Label>
                    <Input id="exp" placeholder="MM/AA" value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} className="bg-white" />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input id="cvv" placeholder="123" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} className="bg-white" />
                  </div>
                </div>
              </div>
            )}

            <Button className="w-full" size="lg" onClick={handlePay}>
              Payer {total.toLocaleString()} FCFA
            </Button>
            <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground">
              <Shield className="h-3 w-3" /> Aucun débit réel en mode test
            </div>
          </div>
        )}

        {step === "processing" && (
          <div className="py-12 flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <p className="text-sm font-medium">Traitement en cours...</p>
            <p className="text-xs text-muted-foreground text-center">
              {method === "card" ? "Validation 3D Secure..." : "Vérification du numéro auprès de l'opérateur..."}
            </p>
          </div>
        )}

        {step === "success" && (
          <div className="py-8 flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>
            <p className="font-semibold text-lg">Paiement test réussi</p>
            <Badge variant="outline">{total.toLocaleString()} FCFA via {methods.find(m => m.id === method)?.label}</Badge>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
