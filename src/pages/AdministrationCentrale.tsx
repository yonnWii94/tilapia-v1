import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { type EcomOrder, useEcommerce } from "@/contexts/EcommerceContext";
import { useCommerceStorage } from "@/lib/useCommerceStorage";
import { type LedgerEntry } from "@/lib/sellerLedger";
import { deliveryRate } from "@/lib/commerceRules";
import { RATING_CRITERIA } from "@/lib/deliveryRules";
import { notifyCommerce, orderLinks, SELLER_ROLES } from "@/lib/commerceActivity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck } from "lucide-react";
import ReceiptPanel from "@/components/commerce/ReceiptPanel";
import ActivityFeed from "@/components/commerce/ActivityFeed";

export default function AdministrationCentrale() {
  const { user } = useAuth();
  const { orders, reviews, sellers } = useEcommerce();
  const { section = "statistiques" } = useParams();
  const [query, setQuery] = useState("");
  const [ledger] = useCommerceStorage<LedgerEntry[]>("seller_ledger_v1", []);
  const [resolutions, setResolutions] = useCommerceStorage<Record<string, { status: string; note: string; at: string }>>("local_dispute_resolutions_v1", {});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const visible = orders.filter(o => `${o.ref} ${o.address.fullName}`.toLowerCase().includes(query.toLowerCase()));
  const people = Array.from(new Map(orders.map(o => [o.buyerId, { id: o.buyerId, name: o.address.fullName, role: "Client" }])).values()).concat(sellers.map(s => ({ id: s.id, name: s.name, role: "Vendeur" })));

  function decide(order: EcomOrder, returnId: string, status: string) {
    if (!user || (notes[returnId] ?? "").trim().length < 5) return;
    const at = new Date().toISOString();
    const note = notes[returnId].trim();
    setResolutions(rows => ({ ...rows, [returnId]: { status, note, at } }));
    notifyCommerce({
      actor: { id: user.id, name: user.name, role: user.role },
      title: `Litige ${status === "Résolu" ? "résolu" : "en examen"}`,
      message: `${order.ref} · ${note}`, kind: status === "Résolu" ? "success" : "info", orderId: order.id,
      audience: { roles: ["client", ...SELLER_ROLES, "admin_central", ...(order.carrier ? ["transporteur" as const] : [])], userIds: [order.buyerId], sellerId: order.sellerId, carrierId: order.carrier?.id },
      links: { ...orderLinks(order.id), admin_central: "/administration-centrale/litiges" },
    });
  }

  return <main className="min-h-screen space-y-6 bg-card p-4">
    <header><h1 className="flex items-center gap-2 text-3xl font-bold"><ShieldCheck className="text-primary" />Administration centrale</h1><Badge variant="outline">Vue locale de démonstration · aucune administration Cloud</Badge></header>
    <nav className="flex flex-wrap gap-2">{["utilisateurs", "transactions", "commissions", "litiges", "qualite", "statistiques"].map(s => <Button asChild key={s} variant={s === section ? "default" : "outline"}><Link to={`/administration-centrale/${s}`}>{s === "qualite" ? "Qualité" : s[0].toUpperCase() + s.slice(1)}</Link></Button>)}</nav>
    <Input placeholder="Rechercher une référence ou un client" aria-label="Recherche administration" value={query} onChange={e => setQuery(e.target.value)} />

    {section === "statistiques" && <div className="space-y-6"><section className="grid gap-4 border-y py-6 sm:grid-cols-2 lg:grid-cols-4">{[["Commandes", orders.length], ["Transactions confirmées", orders.filter(o => o.paymentStatus === "confirme").reduce((n, o) => n + o.total, 0).toLocaleString("fr-FR") + " FCFA"], ["Commissions enchères", ledger.reduce((n, e) => n + e.fee, 0).toLocaleString("fr-FR") + " FCFA"], ["Taux de livraison", deliveryRate(orders) + " %"]].map(([label, value]) => <div key={label}><p className="text-sm text-muted-foreground">{label}</p><p className="text-2xl font-bold text-primary">{value}</p></div>)}</section><ActivityFeed title="Fil commercial de tous les profils" limit={12} /></div>}

    {section === "utilisateurs" && <><p className="text-sm text-muted-foreground">Contacts présents dans les commandes locales, sans gestion des droits ni blocage de comptes.</p>{people.filter(p => `${p.name} ${p.id}`.toLowerCase().includes(query.toLowerCase())).map(p => <div key={p.id} className="flex justify-between gap-3 border-b py-3"><span>{p.name}</span><Badge variant="secondary">{p.role}</Badge></div>)}</>}
    {section === "transactions" && visible.map(o => <div key={o.id} className="flex flex-wrap justify-between gap-3 border-b py-3"><span>{o.ref} · {o.address.fullName} · {o.paymentMethod}</span><span>{o.total.toLocaleString("fr-FR")} FCFA · {o.paymentStatus}</span></div>)}
    {section === "commissions" && ledger.filter(e => e.title.toLowerCase().includes(query.toLowerCase())).map(e => <div className="border-b py-3" key={e.id}><p className="font-semibold">{e.title}</p><p>Brut {e.gross.toLocaleString("fr-FR")} · Commission {e.fee.toLocaleString("fr-FR")} · Net {e.net.toLocaleString("fr-FR")} FCFA</p><p className="text-xs text-muted-foreground">{new Date(e.at).toLocaleString("fr-FR")}</p></div>)}

    {section === "litiges" && <>
      <p className="text-sm text-muted-foreground">Le QR devient ici un dossier de litige en lecture seule : contrôle client, évaluation et preuves de remise.</p>
      {visible.flatMap(o => (o.returns ?? []).map(r => <article key={r.id} className="space-y-4 rounded-xl border bg-background p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-semibold">{o.ref} · {o.address.fullName}</h2><p className="text-sm">{r.reason}</p></div><Badge variant="outline">{resolutions[r.id]?.status ?? r.status}</Badge></div>
        <ReceiptPanel order={o} admin />
        {resolutions[r.id] && <p className="rounded bg-muted p-3 text-sm">{resolutions[r.id].note} · {new Date(resolutions[r.id].at).toLocaleString("fr-FR")}</p>}
        <Input aria-label={`Décision ${o.ref}`} placeholder="Note de médiation locale" value={notes[r.id] ?? ""} onChange={e => setNotes(n => ({ ...n, [r.id]: e.target.value }))} />
        <div className="flex gap-2">{["En examen", "Résolu"].map(status => <Button key={status} variant="outline" size="sm" disabled={(notes[r.id] ?? "").trim().length < 5} onClick={() => decide(o, r.id, status)}>{status}</Button>)}</div>
      </article>))}
      {!visible.some(o => o.returns?.length) && <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">Aucun litige pour cette recherche.</p>}
    </>}

    {section === "qualite" && <><section className="grid gap-4 border-y py-4 sm:grid-cols-2 lg:grid-cols-3">{RATING_CRITERIA.map((c, i) => { const evaluated = orders.filter(o => o.evaluation); return <div key={c}><p className="text-muted-foreground">{c}</p><p className="text-xl font-bold">{evaluated.length ? (evaluated.reduce((n, o) => n + (o.evaluation?.ratings[i] ?? 0), 0) / evaluated.length).toFixed(1) : "—"} /5</p></div>; })}</section>{reviews.map(r => <div className="border-b py-3" key={r.id}><p>{r.author} · {r.rating}/5</p><p>{r.comment}</p></div>)}</>}
    {["transactions", "commissions", "qualite"].includes(section) && !orders.length && <p className="text-muted-foreground">Aucune donnée commerciale enregistrée.</p>}
  </main>;
}
