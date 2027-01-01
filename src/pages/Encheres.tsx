import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCommerceStorage } from "@/lib/useCommerceStorage";
import { auctionWinner, AuctionType, canCreateAuction, CommissionModel, dutchPrice, settle, validBid } from "@/lib/commerceRules";
import { creditSeller } from "@/lib/sellerLedger";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import fishThon from "@/assets/fish-thon.jpg";
import { toast } from "sonner";
import { Search, Ship, Thermometer, Award, Clock, Eye, TrendingUp, CheckCircle, Sparkles, ZoomIn, KeyRound, Copy, Plus, Truck, Gavel, Wallet } from "lucide-react";

type Bid = { id: string; userId: string; name: string; amount: number; at: string };
type Auction = { id: string; type?: AuctionType; title: string; kg: number; origin: string; lot: string; ownerId: string; ownerName: string; start: number; floor?: number; buyNow?: number; createdAt?: string; endsAt: string; model: CommissionModel; commission: number; bids: Bid[]; closed?: boolean; settlement?: { gross: number; fee: number; net: number; winner: string; at: string } };
type Access = { auctionId: string; code: string };
const TYPES: Record<AuctionType, string> = { anglaise: "Classique (montante)", hollandaise: "Hollandaise (descendante)", scellee: "Sous pli scellé", achat_immediat: "Avec achat immédiat" };
const fmt = (n: number) => n.toLocaleString("fr-FR");

export default function Encheres() {
  const { user } = useAuth();
  const [auctions, setAuctions] = useCommerceStorage<Auction[]>("commerce_auctions_v1", []);
  const [access, setAccess] = useCommerceStorage<Access[]>(`auction_access_${user?.id}`, []);
  const [unlocked, setUnlocked] = useCommerceStorage<string[]>(`auction_unlocked_${user?.id}`, []);
  const [q, setQ] = useState(""); const [tab, setTab] = useState("all"); const [typeFilter, setTypeFilter] = useState("all");
  const [selected, setSelected] = useState<string | null>(null); const [entered, setEntered] = useState("");
  const [custom, setCustom] = useState(""); const [create, setCreate] = useState(false); const [zoom, setZoom] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [form, setForm] = useState({ type: "anglaise" as AuctionType, title: "500 kg de poisson — vente aux enchères", kg: 500, origin: "Dakar", lot: "", start: 100000, floor: 60000, buyNow: 200000, duration: 60, model: "percentage" as CommissionModel, commission: 5 });
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const isOpen = (a: Auction) => !a.closed && new Date(a.endsAt).getTime() > now;
  const priceOf = (a: Auction) => { const t = a.type ?? "anglaise"; if (t === "hollandaise") return a.bids[0]?.amount ?? dutchPrice(a.start, a.floor ?? a.start, a.createdAt ?? a.endsAt, a.endsAt, now); if (t === "scellee") return a.start; return a.bids[0]?.amount ?? a.start; };
  const list = auctions.filter(a => `${a.title} ${a.origin} ${a.lot}`.toLowerCase().includes(q.toLowerCase()) && (typeFilter === "all" || (a.type ?? "anglaise") === typeFilter) && (tab !== "mine" || a.ownerId === user?.id) && (tab !== "history" || !isOpen(a)));
  const a = auctions.find(x => x.id === selected) ?? list.find(isOpen) ?? list[0];
  const type = a?.type ?? "anglaise"; const owner = a?.ownerId === user?.id; const open = a ? isOpen(a) : false;
  const code = access.find(x => x.auctionId === a?.id)?.code; const canBid = !!a && unlocked.includes(a.id);
  const remaining = a ? Math.max(0, Math.floor((new Date(a.endsAt).getTime() - now) / 1000)) : 0;
  const current = a ? priceOf(a) : 0;
  const myBid = a?.bids.find(b => b.userId === user?.id);
  const stats = useMemo(() => ({ open: auctions.filter(isOpen).length, bids: auctions.reduce((s, x) => s + x.bids.length, 0) }), [auctions, now]);

  function select(x: Auction) { setSelected(x.id); setEntered(""); setCustom(String(priceOf(x) + 1000)); if (!access.some(r => r.auctionId === x.id)) setAccess(r => [...r, { auctionId: x.id, code: `EN-${crypto.randomUUID().slice(0, 8).toUpperCase()}` }]); }
  function place(amount: number) {
    if (!a || !user) return; const latest = auctions.find(x => x.id === a.id)!;
    if (!isOpen(latest)) return toast.error("Enchère terminée");
    if (type === "hollandaise") { if (latest.bids.length) return toast.error("Lot déjà accepté"); amount = priceOf(latest); }
    else if (type === "scellee") { if (latest.bids.some(b => b.userId === user.id)) return toast.error("Une seule offre scellée par participant"); if (amount < latest.start) return toast.error(`Minimum ${fmt(latest.start)} FCFA`); }
    else if (!validBid(amount, latest.bids[0]?.amount ?? latest.start, latest.endsAt, now)) return toast.error("L’offre doit dépasser l’offre actuelle");
    const bid = { id: crypto.randomUUID(), userId: user.id, name: user.name, amount, at: new Date().toISOString() };
    const instant = type === "hollandaise" || (type === "achat_immediat" && latest.buyNow && amount >= latest.buyNow);
    setAuctions(rows => rows.map(x => x.id === latest.id ? { ...x, bids: [bid, ...x.bids], ...(instant ? { endsAt: new Date().toISOString() } : {}) } : x));
    toast.success(instant ? "Lot remporté ! Le vendeur peut clôturer." : "Offre enregistrée");
  }
  function close() {
    if (!a || !owner || a.closed) return;
    const w = auctionWinner(type, a.bids);
    if (!w) { setAuctions(r => r.map(x => x.id === a.id ? { ...x, closed: true, endsAt: new Date().toISOString() } : x)); return toast("Clôturée sans offre"); }
    const s = settle(w.amount, a.model, a.commission);
    setAuctions(r => r.map(x => x.id === a.id ? { ...x, closed: true, endsAt: new Date().toISOString(), settlement: { ...s, winner: w.name, at: new Date().toISOString() } } : x));
    creditSeller({ id: crypto.randomUUID(), sellerId: a.ownerId, auctionId: a.id, title: a.title, ...s, at: new Date().toISOString() });
    toast.success(`Commission ${fmt(s.fee)} FCFA prélevée · ${fmt(s.net)} FCFA crédités dans Mon compte`);
  }
  const visibleBids = a ? (type === "scellee" && open && !owner ? a.bids.filter(b => b.userId === user?.id) : a.bids) : [];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary"><Ship className="h-5 w-5 text-primary-foreground" /></div><span className="text-lg font-bold">Halieutique Direct</span></div>
          <div className="hidden flex-1 max-w-md md:block"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher un lot, un port..." className="w-full rounded-full border border-border bg-secondary py-2 pl-10 pr-4 text-sm" /></div></div>
          <nav className="flex items-center gap-4 text-sm">
            {[["all", "Enchères"], ["mine", "Mes ventes"], ["history", "Historique"]].map(([id, l]) => <button key={id} onClick={() => setTab(id)} className={tab === id ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground"}>{l}</button>)}
            <Link to="/marketplace" className="text-muted-foreground hover:text-foreground">Marché</Link>
            <Link to="/mon-compte" className="text-muted-foreground hover:text-foreground" aria-label="Mon compte"><Wallet className="h-5 w-5" /></Link>
          </nav>
        </div>
      </header>
      <div className="flex-1 bg-secondary/30"><div className="container mx-auto max-w-7xl space-y-6 px-4 py-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-48 md:hidden"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Rechercher un lot" value={q} onChange={e => setQ(e.target.value)} /></div>
          <select aria-label="Type d’enchère" className="h-10 rounded-md border bg-background px-3 text-sm" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}><option value="all">Tous les types</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <span className="flex-1" />
          {canCreateAuction(user?.role) && <Button onClick={() => setCreate(true)}><Plus className="mr-2 h-4 w-4" />Créer une enchère</Button>}
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">{list.map(x => <button key={x.id} onClick={() => select(x)} className={`min-w-56 rounded-xl border bg-card p-3 text-left ${x.id === a?.id ? "border-primary ring-1 ring-primary" : "border-border"}`}><div className="flex justify-between gap-2"><Badge variant={isOpen(x) ? "destructive" : "secondary"}>{isOpen(x) ? "LIVE" : x.closed ? "Adjugée" : "Terminée"}</Badge><span className="text-xs text-muted-foreground">{TYPES[x.type ?? "anglaise"]}</span></div><p className="mt-2 font-semibold line-clamp-1">{x.title}</p><p className="text-sm text-primary">{fmt(priceOf(x))} FCFA</p></button>)}</div>
        {!a ? <p className="py-16 text-center text-muted-foreground">Aucun lot. Les mareyeurs peuvent publier leur première enchère.</p> : <>
        <div className="flex items-center gap-2 text-sm"><Link to="/" className="text-muted-foreground">Accueil</Link><span className="text-muted-foreground">/</span><span className="text-muted-foreground">Marché de {a.origin}</span><span className="text-muted-foreground">/</span><span className="font-medium">{a.title} — Lot #{a.lot}</span></div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div><div className="mb-2 flex items-center gap-2">{open ? <Badge className="bg-destructive text-destructive-foreground">LIVE</Badge> : <Badge variant="secondary">{a.closed ? "Adjugée" : "Terminée"}</Badge>}<Badge variant="outline">{TYPES[type]}</Badge><span className="text-sm text-primary">Port de {a.origin}, Sénégal</span></div>
                  <h1 className="text-2xl font-bold lg:text-3xl">{a.title}</h1><p className="mt-1 text-muted-foreground">Lot #{a.lot} • {fmt(a.kg)} kg • vendu par {a.ownerName}</p></div>
                <div className="text-center"><p className="mb-1 text-xs uppercase text-muted-foreground">Temps restant</p><div className="flex gap-2">{[Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60].map((v, i) => <div key={i} className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-2xl font-bold text-primary-foreground">{String(v).padStart(2, "0")}</div>)}</div><div className="mt-1 flex gap-2 text-xs text-muted-foreground">{["H", "MIN", "SEC"].map(l => <span key={l} className="w-14">{l}</span>)}</div></div>
              </div>
              <div className="relative overflow-hidden rounded-xl"><img src={fishThon} alt={a.title} className="h-auto w-full rounded-xl" /><button aria-label="Agrandir la photo" onClick={() => setZoom(true)} className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-foreground/80 text-background"><ZoomIn className="h-5 w-5" /></button></div>
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[[Thermometer, "Température", "2.4°C ❄️"], [Award, "Qualité", "Grade A"], [Ship, "Origine", a.origin], [Clock, "Clôture", new Date(a.endsAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })]].map(([I, l, v]: any) => <div key={l} className="rounded-xl border border-border p-4"><div className="flex items-center gap-2 text-muted-foreground"><I className="h-4 w-4" /><span className="text-xs uppercase">{l}</span></div><p className="mt-1 text-lg font-semibold">{v}</p></div>)}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><Sparkles className="h-5 w-5 text-primary" /></div><div><h3 className="font-semibold text-primary">Commission plateforme</h3><p className="text-sm text-muted-foreground">Prélevée à l’adjudication, le net est crédité au vendeur</p></div></div>
              <div className="grid gap-3 sm:grid-cols-3 text-center">
                <div className="rounded-xl bg-secondary p-4"><p className="text-xs uppercase text-muted-foreground">Prix actuel</p><p className="text-xl font-bold">{fmt(current)} F</p></div>
                <div className="rounded-xl bg-secondary p-4"><p className="text-xs uppercase text-muted-foreground">Commission ({a.commission}{a.model === "percentage" ? "%" : " F"})</p><p className="text-xl font-bold text-destructive">− {fmt(settle(current, a.model, a.commission).fee)} F</p></div>
                <div className="rounded-xl bg-secondary p-4"><p className="text-xs uppercase text-muted-foreground">Net vendeur</p><p className="text-xl font-bold text-success">{fmt(settle(current, a.model, a.commission).net)} F</p></div>
              </div>
              {a.settlement && <p className="mt-4 rounded-lg bg-success/10 p-3 text-sm">Adjugé à <b>{a.settlement.winner}</b> pour {fmt(a.settlement.gross)} FCFA · commission {fmt(a.settlement.fee)} FCFA · <b>{fmt(a.settlement.net)} FCFA crédités</b> au vendeur.</p>}
            </div>
            <div className="grid grid-cols-3 gap-4">{[[Eye, stats.open, "Enchères ouvertes"], [TrendingUp, stats.bids, "Offres au total"], [CheckCircle, "Certifié", "Lot traçable"]].map(([I, v, l]: any) => <div key={l} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10"><I className="h-5 w-5 text-primary" /></div><div><p className="text-2xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div></div>)}</div>
          </div>
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <p className="flex items-center gap-2 font-medium"><KeyRound className="h-4 w-4 text-primary" />Votre code d’accès personnel</p>
              {code ? <div className="flex items-center gap-2"><code className="rounded bg-secondary px-2 py-1 text-lg">{code}</code><Button variant="ghost" size="icon" aria-label="Copier le code" onClick={async () => { try { await navigator.clipboard.writeText(code); toast.success("Code copié"); } catch { toast.error("Copiez le code affiché"); } }}><Copy className="h-4 w-4" /></Button></div> : <Button onClick={() => select(a)}>Obtenir mon code d’accès</Button>}
              {code && !canBid && <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (entered.trim().toUpperCase() === code) { setUnlocked(r => [...r, a.id]); toast.success("Accès autorisé"); } else toast.error("Code incorrect"); }}><Input aria-label="Code d’accès" placeholder="Saisir votre code" value={entered} onChange={e => setEntered(e.target.value)} /><Button>Entrer</Button></form>}
              {canBid && <Badge className="bg-success/10 text-success">Accès autorisé</Badge>}
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex items-center justify-between"><h3 className="text-sm uppercase text-muted-foreground">{type === "hollandaise" ? "Prix descendant" : type === "scellee" ? "Prix de réserve" : "Offre actuelle"}</h3>{a.buyNow && type === "achat_immediat" && <Badge variant="outline">Achat immédiat {fmt(a.buyNow)} F</Badge>}</div>
              <p className="mb-2 text-4xl font-bold">{fmt(current)} <span className="text-xl">FCFA</span></p>
              <p className="text-sm text-muted-foreground">{type === "scellee" ? `${a.bids.length} offre(s) scellée(s)` : a.bids[0] ? <>Dernière offre par <span className="font-medium text-primary">{a.bids[0].name}</span></> : "Aucune offre"}</p>
              {owner ? <div className="mt-6 space-y-2"><Button className="w-full" disabled={!!a.closed} onClick={close}><Gavel className="mr-2 h-4 w-4" />Clôturer et adjuger</Button><Button variant="outline" className="w-full" asChild><Link to={`/trouver-transporteur?enchere=${a.id}`}><Truck className="mr-2 h-4 w-4" />Trouver un transporteur</Link></Button></div>
              : !canBid ? <p className="mt-6 text-sm text-muted-foreground">Saisissez votre code d’accès pour enchérir.</p>
              : !open ? <p className="mt-6 text-sm text-muted-foreground">Enchère terminée.</p>
              : type === "hollandaise" ? <Button variant="ocean" size="xl" className="mt-6 w-full" onClick={() => place(current)}>Accepter à {fmt(current)} FCFA</Button>
              : <>
                {type !== "scellee" && <div className="mt-6 grid grid-cols-2 gap-3"><Button variant="outline" className="border-primary text-primary" onClick={() => setCustom(String(current + 1000))}>+1 000 FCFA</Button><Button variant="outline" className="border-primary text-primary" onClick={() => setCustom(String(current + 5000))}>+5 000 FCFA</Button></div>}
                <label className="mt-4 mb-2 block text-xs uppercase text-muted-foreground">{type === "scellee" ? "Votre offre unique (cachée)" : "Votre offre personnalisée"}</label>
                <div className="relative"><input aria-label="Montant de l’offre" value={custom} onChange={e => setCustom(e.target.value.replace(/\D/g, ""))} className="w-full rounded-xl border border-border bg-background px-4 py-3 text-xl font-bold" /><span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">FCFA</span></div>
                <Button variant="ocean" size="xl" className="mt-4 w-full gap-2" disabled={type === "scellee" && !!myBid} onClick={() => place(Number(custom))}><Ship className="h-5 w-5" />Placer l’offre</Button>
                {type === "achat_immediat" && a.buyNow && <Button variant="outline" className="mt-2 w-full" onClick={() => place(a.buyNow!)}>Acheter maintenant · {fmt(a.buyNow)} FCFA</Button>}
              </>}
              <p className="mt-3 text-center text-xs text-muted-foreground">En enchérissant, vous vous engagez à acheter si vous gagnez.</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="mb-4 text-sm font-semibold uppercase text-muted-foreground">Historique des offres</h3>
              <div className="space-y-3">{visibleBids.slice(0, 8).map(b => <div key={b.id} className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-medium">{b.name.slice(0, 2).toUpperCase()}</div><div><p className="text-sm font-medium">{b.name}</p><p className="text-xs text-muted-foreground">{new Date(b.at).toLocaleTimeString("fr-FR")}</p></div></div><p className="font-semibold text-primary">{fmt(b.amount)} <span className="text-xs">FCFA</span></p></div>)}{!visibleBids.length && <p className="text-sm text-muted-foreground">{type === "scellee" && open ? "Les offres restent cachées jusqu’à la clôture." : "Aucune offre."}</p>}</div>
            </div>
          </div>
        </div></>}
      </div></div>
      <Dialog open={zoom} onOpenChange={setZoom}><DialogContent className="max-w-4xl"><img src={fishThon} alt="Lot agrandi" className="w-full rounded" /></DialogContent></Dialog>
      <Dialog open={create} onOpenChange={setCreate}><DialogContent className="max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>Créer une vente aux enchères</DialogTitle></DialogHeader>
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (!user) return; const id = crypto.randomUUID(); setAuctions(r => [{ id, type: form.type, title: form.title, kg: form.kg, origin: form.origin, lot: form.lot, ownerId: user.id, ownerName: user.name, start: form.start, floor: form.type === "hollandaise" ? form.floor : undefined, buyNow: form.type === "achat_immediat" ? form.buyNow : undefined, createdAt: new Date().toISOString(), endsAt: new Date(Date.now() + form.duration * 60000).toISOString(), model: form.model, commission: form.commission, bids: [] }, ...r]); setSelected(id); setCreate(false); toast.success("Enchère publiée"); }}>
          <label className="block">Type d’enchère<select className="h-10 w-full rounded border bg-background px-2" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as AuctionType })}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="block">Titre<Input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label>Poids (kg)<Input required type="number" min={1} value={form.kg} onChange={e => setForm({ ...form, kg: +e.target.value })} /></label>
            <label>Port / origine<Input required value={form.origin} onChange={e => setForm({ ...form, origin: e.target.value })} /></label>
            <label>Lot traçable<Input required value={form.lot} onChange={e => setForm({ ...form, lot: e.target.value })} /></label>
            <label>{form.type === "hollandaise" ? "Prix de départ (haut)" : form.type === "scellee" ? "Prix de réserve" : "Prix de départ"} (FCFA)<Input required type="number" min={1} value={form.start} onChange={e => setForm({ ...form, start: +e.target.value })} /></label>
            {form.type === "hollandaise" && <label>Prix plancher (FCFA)<Input required type="number" min={1} max={form.start} value={form.floor} onChange={e => setForm({ ...form, floor: +e.target.value })} /></label>}
            {form.type === "achat_immediat" && <label>Prix d’achat immédiat<Input required type="number" min={form.start + 1} value={form.buyNow} onChange={e => setForm({ ...form, buyNow: +e.target.value })} /></label>}
            <label>Durée (minutes)<Input required type="number" min={1} max={10080} value={form.duration} onChange={e => setForm({ ...form, duration: +e.target.value })} /></label>
            <label>Modèle commission<select className="h-10 w-full rounded border bg-background" value={form.model} onChange={e => setForm({ ...form, model: e.target.value as CommissionModel })}><option value="percentage">Pourcentage</option><option value="fixed">Montant fixe</option></select></label>
            <label>Commission {form.model === "percentage" ? "(%)" : "(FCFA)"}<Input required type="number" min={0} max={form.model === "percentage" ? 100 : undefined} value={form.commission} onChange={e => setForm({ ...form, commission: +e.target.value })} /></label>
          </div>
          <Button type="submit">Publier l’enchère</Button>
        </form></DialogContent></Dialog>
    </div>
  );
}
