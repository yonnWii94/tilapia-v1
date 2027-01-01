import ReceiptPanel from "./ReceiptPanel";
import LiveDelivery from "./LiveDelivery";
import { useState } from "react";
import { EcomOrder, useEcommerce } from "@/contexts/EcommerceContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { canRequestReturn } from "@/lib/commerceRules";
const labels: Record<string, string> = { en_attente: "En attente", en_preparation: "En préparation", expediee: "En route", livree: "Livrée", annulee: "Annulée", demande: "Retour demandé", accepte: "Retour accepté", refuse: "Retour refusé", termine: "Retour terminé" };
export default function OrderTracking({ order, seller = false }: { order: EcomOrder; seller?: boolean }) {
  const { requestReturn, resolveReturn, updateDelivery } = useEcommerce();
  const [reason, setReason] = useState("");
  return <section className="space-y-3 border-t pt-3 text-sm">
    <div className="flex flex-wrap justify-between gap-2"><Badge variant="outline">{labels[order.status]}</Badge><span>Livraison estimée : {order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleString("fr-FR") : "À confirmer"}</span></div>
    {order.carrier && <p>Transporteur : {order.carrier.name}</p>}
    {seller && <label className="block">Actualiser la livraison estimée<Input type="datetime-local" aria-label="Livraison estimée" onChange={e => { if(e.target.value) updateDelivery(order.id, new Date(e.target.value).toISOString()); }} /></label>}
    <ol className="space-y-1 border-l-2 border-primary pl-3">{order.history.map((h, i) => <li key={i}><span className="text-muted-foreground">{new Date(h.at).toLocaleString("fr-FR")}</span> · {labels[h.status]} {h.note && `— ${h.note}`}</li>)}</ol>
    <LiveDelivery orderId={order.id} />
    <ReceiptPanel order={order} seller={seller} />
    {order.returns?.map(r => <div key={r.id} className="bg-muted p-3 rounded"><p className="font-medium">{labels[r.status]}</p><p>{r.reason} · {new Date(r.at).toLocaleString("fr-FR")}</p>{r.history?.map((h,i) => <p className="text-xs text-muted-foreground" key={i}>{labels[h.status]} · {new Date(h.at).toLocaleString("fr-FR")}</p>)}{seller && <div className="flex flex-wrap gap-2 mt-2">{(["accepte", "refuse", "termine"] as const).map(s => <Button size="sm" variant="outline" key={s} onClick={() => resolveReturn(order.id, s)}>{labels[s]}</Button>)}</div>}</div>)}
    {!seller && canRequestReturn(order.status, !!order.returns?.length) && <div className="flex flex-wrap gap-2"><Input aria-label="Motif du retour" placeholder="Motif du retour" value={reason} onChange={e => setReason(e.target.value)} className="flex-1 min-w-40"/><Button size="sm" disabled={reason.trim().length < 5} onClick={() => { requestReturn(order.id, reason); setReason(""); }}>Demander un retour</Button></div>}
  </section>;
}
