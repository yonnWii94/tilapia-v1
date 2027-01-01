import { readLedger, type LedgerEntry } from "@/lib/sellerLedger";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Bell, CreditCard, FileText, ShieldAlert, UserRound, Wallet, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { readAlerts, subscribeAlerts, type GeofenceAlert } from "@/lib/geofenceAlerts";
import { FINANCE_EVENT, TOPUP_TAG, readInvoices, readTransactions, walletBalance, type FinanceTransaction, type StoredInvoice } from "@/lib/financeStore";
import { BADGES, readRewards, type RewardState, defaultRewardState } from "@/lib/rewards";
import { getScores } from "@/lib/leaderboard";
import { PaymentModal } from "@/components/payment/PaymentModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function AuctionEarnings({ userId }: { userId: string }) {
  const [rows, setRows] = useState<LedgerEntry[]>([]);
  useEffect(() => { const r = () => setRows(readLedger().filter(e => e.sellerId === userId)); r(); window.addEventListener("commerce-sync", r); window.addEventListener("storage", r); return () => { window.removeEventListener("commerce-sync", r); window.removeEventListener("storage", r); }; }, [userId]);
  const sum = (k: "gross" | "fee" | "net") => rows.reduce((s, e) => s + e[k], 0).toLocaleString("fr-FR");
  return <Card><CardHeader><CardTitle className="text-base">Crédits reçus des enchères</CardTitle></CardHeader><CardContent className="space-y-3"><div className="grid grid-cols-3 gap-3 text-center"><div><p className="text-xs text-muted-foreground">Ventes brutes</p><p className="font-bold">{sum("gross")} F</p></div><div><p className="text-xs text-muted-foreground">Commissions prélevées</p><p className="font-bold text-destructive">{sum("fee")} F</p></div><div><p className="text-xs text-muted-foreground">Montant crédité</p><p className="font-bold text-success">{sum("net")} F</p></div></div>{rows.map(e => <div key={e.id} className="flex flex-wrap justify-between gap-2 border-b py-2 text-sm"><span>{e.title} · {new Date(e.at).toLocaleString("fr-FR")}</span><span>{e.gross.toLocaleString("fr-FR")} − {e.fee.toLocaleString("fr-FR")} = <b>{e.net.toLocaleString("fr-FR")} F</b></span></div>)}{!rows.length && <p className="text-sm text-muted-foreground">Aucune enchère adjugée pour le moment.</p>}</CardContent></Card>;
}

type TontineSummary = { id: string; nom: string; transactions?: Array<{ montant: number; type: string; ts: number; methode?: string }> };

export default function MonCompte() {
  const { user } = useAuth();
  const { notifications, unread, push } = useNotifications();
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [invoices, setInvoices] = useState<StoredInvoice[]>([]);
  const [alerts, setAlerts] = useState<GeofenceAlert[]>([]);
  const [tontines, setTontines] = useState<TontineSummary[]>([]);
  const [rewards, setRewards] = useState<RewardState>(defaultRewardState);
  const [scores, setScores] = useState(() => getScores());
  const [topupOpen, setTopupOpen] = useState(false);
  const [topupAmount, setTopupAmount] = useState(10000);

  useEffect(() => {
    if (!user) return;
    const refresh = () => {
      setTransactions(readTransactions(user.id));
      setInvoices(readInvoices(user.id));
      setAlerts(readAlerts());
      setRewards(readRewards().state);
      setScores(getScores());
      try { setTontines(JSON.parse(localStorage.getItem("tontines_v1") || "[]")); } catch { setTontines([]); }
    };
    refresh();
    const unsubscribeAlerts = subscribeAlerts(refresh);
    window.addEventListener(FINANCE_EVENT, refresh);
    window.addEventListener("halio:rewards-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      unsubscribeAlerts();
      window.removeEventListener(FINANCE_EVENT, refresh);
      window.removeEventListener("halio:rewards-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [user]);

  const totals = useMemo(() => ({
    paid: transactions.filter((t) => t.status === "paid").reduce((sum, t) => sum + t.amountFCFA, 0),
    pending: transactions.filter((t) => ["pending", "processing"].includes(t.status)).reduce((sum, t) => sum + t.amountFCFA, 0),
    tontine: tontines.flatMap((t) => t.transactions || []).filter((t) => t.type === "cotisation").reduce((sum, t) => sum + t.montant, 0),
    activeAlerts: alerts.filter((a) => !a.acknowledged).length,
    balance: walletBalance(transactions),
  }), [transactions, tontines, alerts]);

  const badgeContext = useMemo(() => ({
    state: rewards,
    mazeWins: scores.length,
    bestSeconds: scores.length ? Math.min(...scores.map((s) => s.seconds)) : 0,
    hardWins: scores.filter((s) => s.difficulty === "difficile").length,
  }), [rewards, scores]);

  if (!user) return null;

  return (
    <main className="min-h-screen bg-background p-4 md:p-6 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><UserRound className="h-6 w-6 text-primary" /> Mon compte</h1>
          <p className="text-sm text-muted-foreground">Vos finances, tontines, alertes et badges dans un seul espace</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setTopupOpen(true)}><Plus className="mr-2 h-4 w-4" />Recharger mon compte</Button>
          <Button asChild variant="outline"><Link to="/parametres-navigation">Paramètres du profil</Link></Button>
        </div>
      </header>

      <Card className="overflow-hidden">
        <CardContent className="p-5 flex flex-wrap items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-primary/10 text-primary grid place-items-center text-xl font-bold">{user.name.slice(0, 2).toUpperCase()}</div>
          <div className="flex-1 min-w-[220px]"><p className="font-bold text-lg">{user.name}</p><p className="text-sm text-muted-foreground">{user.email} · {user.company || "Compte personnel"}</p></div>
          <Badge>{user.role.replace("_", " ")}</Badge>
        </CardContent>
      </Card>

      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: "Solde du compte", value: `${totals.balance.toLocaleString()} F`, icon: Wallet },
          { label: "Encaissé", value: `${totals.paid.toLocaleString()} F`, icon: CreditCard },
          { label: "En attente", value: `${totals.pending.toLocaleString()} F`, icon: FileText },
          { label: "Cotisations", value: `${totals.tontine.toLocaleString()} F`, icon: Wallet },
          { label: "Alertes actives", value: totals.activeAlerts + unread, icon: ShieldAlert },
        ].map((item) => <Card key={item.label}><CardContent className="p-4"><item.icon className="h-5 w-5 text-primary mb-3" /><p className="font-bold text-lg">{item.value}</p><p className="text-xs text-muted-foreground">{item.label}</p></CardContent></Card>)}
      </section>

      <Tabs defaultValue="paiements">
        <TabsList className="max-w-full overflow-x-auto justify-start"><TabsTrigger value="paiements">Paiements</TabsTrigger><TabsTrigger value="encheres">Revenus enchères</TabsTrigger><TabsTrigger value="factures">Factures</TabsTrigger><TabsTrigger value="tontines">Tontines</TabsTrigger><TabsTrigger value="alertes">Alertes</TabsTrigger><TabsTrigger value="badges">Badges</TabsTrigger></TabsList>
        <TabsContent value="encheres"><AuctionEarnings userId={user.id} /></TabsContent>
        <TabsContent value="paiements"><HistoryList empty="Aucun paiement enregistré" rows={transactions.map((t) => ({ title: t.description, detail: `${t.provider.replace("_", " ")} · ${new Date(t.createdAt).toLocaleString("fr-FR")}`, value: `${t.amountFCFA.toLocaleString()} F`, badge: t.status, test: t.environment === "test" }))} /></TabsContent>
        <TabsContent value="factures"><HistoryList empty="Aucune facture enregistrée" rows={invoices.map((i) => ({ title: `${i.num} · ${i.client}`, detail: i.date, value: `${invoiceTotal(i).toLocaleString()} F`, badge: i.statut }))} /></TabsContent>
        <TabsContent value="tontines"><HistoryList empty="Aucune tontine enregistrée" rows={tontines.map((t) => ({ title: t.nom, detail: `${t.transactions?.length || 0} mouvements`, value: `${(t.transactions || []).reduce((s, x) => s + (x.type === "cotisation" ? x.montant : 0), 0).toLocaleString()} F`, badge: "active" }))} /></TabsContent>
        <TabsContent value="alertes"><HistoryList empty="Aucune alerte" rows={[...alerts.map((a) => ({ title: a.subject, detail: a.message, value: new Date(a.ts).toLocaleDateString("fr-FR"), badge: a.severity })), ...notifications.map((n) => ({ title: n.title, detail: n.message, value: new Date(n.createdAt).toLocaleDateString("fr-FR"), badge: n.read ? "lue" : "nouvelle" }))]} /></TabsContent>
        <TabsContent value="badges">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Award className="h-4 w-4 text-primary" /> Mes badges · {rewards.points.toLocaleString()} points</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {BADGES.map((badge) => {
                const earned = badge.earned(badgeContext);
                return (
                  <div key={badge.id} className={`rounded-lg border p-3 ${earned ? "border-primary/40 bg-primary/5" : "opacity-60"}`}>
                    <p className="text-2xl">{badge.emoji}</p>
                    <p className="font-semibold text-sm mt-1">{badge.label}</p>
                    <p className="text-xs text-muted-foreground">{badge.description}</p>
                    <Badge variant={earned ? "default" : "outline"} className="mt-2 text-[10px]">{earned ? "obtenu" : "à débloquer"}</Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader><CardTitle className="text-base">Recharger mon compte</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="w-40"><label className="text-xs text-muted-foreground">Montant (FCFA)</label><Input type="number" min={500} step={500} value={topupAmount} onChange={(e) => setTopupAmount(Math.max(500, Number(e.target.value) || 0))} /></div>
          <div className="flex gap-2">{[5000, 10000, 25000, 50000].map((v) => <Button key={v} variant="outline" size="sm" onClick={() => setTopupAmount(v)}>{v.toLocaleString()} F</Button>)}</div>
          <Button onClick={() => setTopupOpen(true)}><Wallet className="mr-2 h-4 w-4" />Payer le rechargement</Button>
        </CardContent>
      </Card>

      <PaymentModal
        open={topupOpen}
        onOpenChange={setTopupOpen}
        amountFCFA={topupAmount}
        description={`${TOPUP_TAG} · ${topupAmount.toLocaleString()} FCFA`}
        onSuccess={() => push({ title: "Compte rechargé", message: `${topupAmount.toLocaleString()} FCFA ajoutés à votre solde`, kind: "success", link: "/mon-compte" })}
      />
    </main>
  );
}

function invoiceTotal(invoice: StoredInvoice) {
  const ht = invoice.lines.reduce((sum, line) => sum + line.qty * line.pu, 0) * (1 - invoice.remise / 100);
  return Math.round(ht * (1 + invoice.tvaRate / 100));
}

function HistoryList({ rows, empty }: { rows: Array<{ title: string; detail: string; value: string; badge: string; test?: boolean }>; empty: string }) {
  return <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /> Historique</CardTitle></CardHeader><CardContent className="divide-y">{rows.length ? rows.map((row, index) => <div key={`${row.title}-${index}`} className="py-3 flex items-center gap-3"><div className="flex-1 min-w-0"><p className="font-medium truncate">{row.title}</p><p className="text-xs text-muted-foreground truncate">{row.detail}</p></div><div className="text-right"><p className="font-semibold text-sm">{row.value}</p><div className="flex gap-1 justify-end"><Badge variant="outline" className="text-[10px]">{row.badge}</Badge>{row.test && <Badge variant="secondary" className="text-[10px]">test</Badge>}</div></div></div>) : <p className="text-sm text-muted-foreground py-8 text-center">{empty}</p>}</CardContent></Card>;
}
