import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Receipt, Plus, Download, Trash2, Edit, Package, FileText, DollarSign, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { PaymentModal } from "@/components/payment/PaymentModal";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { readInvoices, readStocks, readTransactions, recordTestPayment, saveInvoices, saveStocks, type StoredInvoice } from "@/lib/financeStore";

interface StockItem {
  id: string;
  ref: string;
  designation: string;
  unit: string;
  qty: number;
  prixUnit: number;
  seuil: number;
}

interface InvoiceLine { ref: string; designation: string; qty: number; pu: number; }
interface Invoice extends StoredInvoice {
  id: string;
  num: string;
  client: string;
  date: string;
  lines: InvoiceLine[];
  tvaRate: number;
  remise: number;
  statut: "brouillon" | "envoyee" | "payee" | "annulee";
  paiement?: "wave" | "orange_money" | "card" | "cash";
}

const seedStocks: StockItem[] = [
  { id: "s1", ref: "POIS-001", designation: "Thiof frais (kg)", unit: "kg", qty: 120, prixUnit: 3500, seuil: 30 },
  { id: "s2", ref: "POIS-002", designation: "Sardines fraîches (kg)", unit: "kg", qty: 480, prixUnit: 900, seuil: 100 },
  { id: "s3", ref: "GLACE-01", designation: "Bloc de glace (10kg)", unit: "bloc", qty: 25, prixUnit: 1500, seuil: 50 },
  { id: "s4", ref: "FILET-12", designation: "Filet maillant 100m", unit: "u", qty: 8, prixUnit: 45000, seuil: 5 },
];

const seedInvoices: Invoice[] = [
  { id: "i1", num: "FAC-2024-001", client: "Hôtel Teranga", date: "2024-03-21", lines: [{ ref: "POIS-001", designation: "Thiof frais", qty: 12, pu: 3500 }], tvaRate: 18, remise: 0, statut: "payee", paiement: "wave" },
  { id: "i2", num: "FAC-2024-002", client: "Coopérative Ndar", date: "2024-03-22", lines: [{ ref: "GLACE-01", designation: "Glace 10kg", qty: 20, pu: 1500 }], tvaRate: 0, remise: 5, statut: "envoyee" },
];

function totalsFor(inv: Invoice) {
  const ht = inv.lines.reduce((s, l) => s + l.qty * l.pu, 0);
  const apresRemise = ht * (1 - inv.remise / 100);
  const tva = apresRemise * (inv.tvaRate / 100);
  const ttc = apresRemise + tva;
  return { ht, apresRemise, tva, ttc };
}

function downloadInvoiceHtml(inv: Invoice) {
  const t = totalsFor(inv);
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${inv.num}</title>
<style>body{font-family:Arial;padding:30px;color:#111}h1{color:#0ea5e9}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f3f4f6}.right{text-align:right}.total{font-weight:bold;font-size:18px}</style>
</head><body>
<h1>Facture ${inv.num}</h1>
<p><b>Client:</b> ${inv.client}<br/><b>Date:</b> ${inv.date}<br/><b>Statut:</b> ${inv.statut}</p>
<table><thead><tr><th>Réf</th><th>Désignation</th><th class="right">Qté</th><th class="right">PU (FCFA)</th><th class="right">Total</th></tr></thead>
<tbody>${inv.lines.map((l) => `<tr><td>${l.ref}</td><td>${l.designation}</td><td class="right">${l.qty}</td><td class="right">${l.pu.toLocaleString()}</td><td class="right">${(l.qty * l.pu).toLocaleString()}</td></tr>`).join("")}</tbody></table>
<p class="right">HT: ${t.ht.toLocaleString()} FCFA<br/>Remise ${inv.remise}%: -${(t.ht - t.apresRemise).toLocaleString()} FCFA<br/>TVA ${inv.tvaRate}%: ${t.tva.toLocaleString()} FCFA<br/><span class="total">TTC: ${t.ttc.toLocaleString()} FCFA</span></p>
<p style="margin-top:40px;font-size:11px;color:#666">Halieutique Sénégal · Document généré le ${new Date().toLocaleString("fr-FR")}</p>
</body></html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${inv.num}.html`; a.click();
  URL.revokeObjectURL(url);
}

function downloadInvoiceDoc(inv: Invoice) {
  const t = totalsFor(inv);
  const content = `Facture ${inv.num}\nClient: ${inv.client}\nDate: ${inv.date}\n\n${inv.lines.map((l) => `${l.ref} - ${l.designation} - ${l.qty} x ${l.pu} = ${l.qty * l.pu}`).join("\n")}\n\nHT: ${t.ht} FCFA\nTVA: ${t.tva} FCFA\nTTC: ${t.ttc} FCFA`;
  const blob = new Blob(["\ufeff", content], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${inv.num}.doc`; a.click();
  URL.revokeObjectURL(url);
}

export default function Facturation() {
  const { user } = useAuth();
  const { push } = useNotifications();
  const uid = user?.id || "demo";
  const [stocks, setStocks] = useState<StockItem[]>(() => readStocks(uid, seedStocks));
  const [invoices, setInvoices] = useState<Invoice[]>(() => readInvoices(uid, seedInvoices) as Invoice[]);
  const [openNew, setOpenNew] = useState(false);
  const [openStock, setOpenStock] = useState(false);
  const [editingStock, setEditingStock] = useState<StockItem | null>(null);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);

  const [newInv, setNewInv] = useState<Invoice>({
    id: "", num: "", client: "", date: new Date().toISOString().slice(0, 10),
    lines: [], tvaRate: 18, remise: 0, statut: "brouillon",
  });

  const stats = useMemo(() => {
    const ledgerPaid = readTransactions(uid).filter((t) => t.status === "paid").reduce((s, t) => s + t.amountFCFA, 0);
    const ca = ledgerPaid || invoices.filter((i) => i.statut === "payee").reduce((s, i) => s + totalsFor(i).ttc, 0);
    const pending = invoices.filter((i) => i.statut === "envoyee").reduce((s, i) => s + totalsFor(i).ttc, 0);
    const lowStock = stocks.filter((s) => s.qty <= s.seuil).length;
    return { ca, pending, lowStock, total: invoices.length };
  }, [invoices, stocks, uid]);

  useEffect(() => { saveInvoices(uid, invoices); }, [invoices, uid]);
  useEffect(() => { saveStocks(uid, stocks); }, [stocks, uid]);

  const addLine = () => setNewInv((p) => ({ ...p, lines: [...p.lines, { ref: "", designation: "", qty: 1, pu: 0 }] }));
  const updLine = (i: number, patch: Partial<InvoiceLine>) =>
    setNewInv((p) => ({ ...p, lines: p.lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) }));
  const pickStock = (i: number, ref: string) => {
    const s = stocks.find((x) => x.ref === ref);
    if (!s) return;
    updLine(i, { ref: s.ref, designation: s.designation, pu: s.prixUnit });
  };

  const saveInvoice = () => {
    if (!newInv.client || newInv.lines.length === 0) { toast.error("Client et au moins une ligne requis"); return; }
    const inv = { ...newInv, id: crypto.randomUUID(), num: `FAC-2024-${String(invoices.length + 1).padStart(3, "0")}` };
    // déstockage si la facture est envoyée/payée
    if (inv.statut !== "brouillon" && inv.statut !== "annulee") {
      setStocks((prev) => prev.map((s) => {
        const ligne = inv.lines.find((l) => l.ref === s.ref);
        return ligne ? { ...s, qty: Math.max(0, s.qty - ligne.qty) } : s;
      }));
    }
    setInvoices((p) => [inv, ...p]);
    setOpenNew(false);
    setNewInv({ id: "", num: "", client: "", date: new Date().toISOString().slice(0, 10), lines: [], tvaRate: 18, remise: 0, statut: "brouillon" });
    toast.success("Facture créée");
  };

  const markPaid = (id: string, m: Invoice["paiement"]) => {
    const invoice = invoices.find((item) => item.id === id);
    if (!invoice || !m) return;
    if (m === "wave" || m === "orange_money") {
      setPaymentInvoice(invoice);
      return;
    }
    setInvoices((p) => p.map((i) => (i.id === id ? { ...i, statut: "payee", paiement: m } : i)));
    recordTestPayment(uid, { invoiceRef: invoice.num, provider: m, amountFCFA: Math.round(totalsFor(invoice).ttc), feesFCFA: 0, status: "paid", description: `Encaissement ${invoice.num}`, paidAt: new Date().toISOString() });
    push({ title: "Paiement enregistré", message: `${invoice.num} · ${totalsFor(invoice).ttc.toLocaleString()} FCFA`, kind: "success", link: "/mon-compte" });
    toast.success("Encaissement enregistré");
  };

  const finishMobilePayment = (_txnId: string, method: "wave" | "orange_money" | "free_money" | "card") => {
    if (!paymentInvoice) return;
    const payment = method === "wave" ? "wave" : method === "orange_money" ? "orange_money" : method === "card" ? "card" : "cash";
    setInvoices((rows) => rows.map((row) => row.id === paymentInvoice.id ? { ...row, statut: "payee", paiement: payment } : row));
    push({ title: "Paiement test confirmé", message: `${paymentInvoice.num} · ${totalsFor(paymentInvoice).ttc.toLocaleString()} FCFA via ${payment.replace("_", " ")}`, kind: "success", link: "/mon-compte" });
    setPaymentInvoice(null);
  };

  const saveStock = () => {
    if (!editingStock) return;
    if (editingStock.id === "new") {
      setStocks((p) => [...p, { ...editingStock, id: crypto.randomUUID() }]);
    } else {
      setStocks((p) => p.map((s) => (s.id === editingStock.id ? editingStock : s)));
    }
    setEditingStock(null);
    setOpenStock(false);
    toast.success("Stock sauvegardé");
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Receipt className="h-6 w-6 text-primary" /> Facturation & Stocks</h1>
          <p className="text-sm text-muted-foreground">Stocks, factures, solde et encaissements Wave/Orange Money</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { setEditingStock({ id: "new", ref: "", designation: "", unit: "u", qty: 0, prixUnit: 0, seuil: 5 }); setOpenStock(true); }}><Plus className="h-4 w-4 mr-1" /> Article</Button>
          <Button onClick={() => setOpenNew(true)}><Plus className="h-4 w-4 mr-1" /> Nouvelle facture</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: "CA encaissé", v: `${stats.ca.toLocaleString()} F`, i: DollarSign, c: "text-emerald-600" },
          { l: "En attente", v: `${stats.pending.toLocaleString()} F`, i: TrendingUp, c: "text-amber-600" },
          { l: "Factures", v: stats.total, i: FileText, c: "text-primary" },
          { l: "Stocks bas", v: stats.lowStock, i: Package, c: "text-destructive" },
        ].map((k) => (
          <Card key={k.l}><CardContent className="p-4 flex items-center gap-3"><k.i className={`h-7 w-7 ${k.c}`} /><div><p className="text-xl font-bold">{k.v}</p><p className="text-xs text-muted-foreground">{k.l}</p></div></CardContent></Card>
        ))}
      </div>

      <Tabs defaultValue="factures">
        <TabsList>
          <TabsTrigger value="factures">Factures</TabsTrigger>
          <TabsTrigger value="stocks">Stocks</TabsTrigger>
        </TabsList>

        <TabsContent value="factures">
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>N°</TableHead><TableHead>Client</TableHead><TableHead>Date</TableHead><TableHead>TTC</TableHead><TableHead>Statut</TableHead><TableHead>Paiement</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {invoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">{inv.num}</TableCell>
                    <TableCell>{inv.client}</TableCell>
                    <TableCell>{inv.date}</TableCell>
                    <TableCell>{totalsFor(inv).ttc.toLocaleString()} F</TableCell>
                    <TableCell><Badge variant={inv.statut === "payee" ? "default" : inv.statut === "envoyee" ? "secondary" : "outline"}>{inv.statut}</Badge></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{inv.paiement || "—"}</TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button size="sm" variant="ghost" onClick={() => downloadInvoiceHtml(inv)}><Download className="h-3 w-3" /> PDF</Button>
                      <Button size="sm" variant="ghost" onClick={() => downloadInvoiceDoc(inv)}><Download className="h-3 w-3" /> Word</Button>
                      {inv.statut !== "payee" && (
                        <Select onValueChange={(v) => markPaid(inv.id, v as Invoice["paiement"])}>
                          <SelectTrigger className="h-7 w-[110px] inline-flex"><SelectValue placeholder="Encaisser" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="wave">Wave</SelectItem>
                            <SelectItem value="orange_money">Orange Money</SelectItem>
                             <SelectItem value="card">Carte</SelectItem>
                             <SelectItem value="cash">Espèces</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="stocks">
          <Card><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Réf</TableHead><TableHead>Désignation</TableHead><TableHead>Qté</TableHead><TableHead>Unité</TableHead><TableHead>PU</TableHead><TableHead>Seuil</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {stocks.map((s) => (
                  <TableRow key={s.id} className={s.qty <= s.seuil ? "bg-amber-50" : ""}>
                    <TableCell className="font-medium">{s.ref}</TableCell>
                    <TableCell>{s.designation}</TableCell>
                    <TableCell>{s.qty}</TableCell>
                    <TableCell>{s.unit}</TableCell>
                    <TableCell>{s.prixUnit.toLocaleString()} F</TableCell>
                    <TableCell>{s.seuil} {s.qty <= s.seuil && <Badge variant="destructive" className="ml-1 text-[9px]">Bas</Badge>}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" onClick={() => { setEditingStock(s); setOpenStock(true); }}><Edit className="h-3 w-3" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => setStocks((p) => p.filter((x) => x.id !== s.id))}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>
      </Tabs>

      <Dialog open={openNew} onOpenChange={setOpenNew}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nouvelle facture</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Client *</Label><Input value={newInv.client} onChange={(e) => setNewInv((p) => ({ ...p, client: e.target.value }))} /></div>
              <div><Label>Date</Label><Input type="date" value={newInv.date} onChange={(e) => setNewInv((p) => ({ ...p, date: e.target.value }))} /></div>
              <div><Label>TVA (%)</Label><Input type="number" value={newInv.tvaRate} onChange={(e) => setNewInv((p) => ({ ...p, tvaRate: +e.target.value }))} /></div>
              <div><Label>Remise (%)</Label><Input type="number" value={newInv.remise} onChange={(e) => setNewInv((p) => ({ ...p, remise: +e.target.value }))} /></div>
              <div className="col-span-2">
                <Label>Statut</Label>
                <Select value={newInv.statut} onValueChange={(v) => setNewInv((p) => ({ ...p, statut: v as Invoice["statut"] }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="brouillon">Brouillon</SelectItem>
                    <SelectItem value="envoyee">Envoyée (déstockage auto)</SelectItem>
                    <SelectItem value="payee">Payée (déstockage auto)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border rounded-md p-3 space-y-2">
              <div className="flex justify-between items-center"><Label>Lignes</Label><Button size="sm" variant="outline" onClick={addLine}><Plus className="h-3 w-3 mr-1" /> Ligne</Button></div>
              {newInv.lines.map((l, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-4">
                    <Label className="text-xs">Article</Label>
                    <Select value={l.ref} onValueChange={(v) => pickStock(i, v)}>
                      <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                      <SelectContent>{stocks.map((s) => <SelectItem key={s.id} value={s.ref}>{s.ref} · {s.designation}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-4"><Label className="text-xs">Désignation</Label><Input value={l.designation} onChange={(e) => updLine(i, { designation: e.target.value })} /></div>
                  <div className="col-span-1"><Label className="text-xs">Qté</Label><Input type="number" value={l.qty} onChange={(e) => updLine(i, { qty: +e.target.value })} /></div>
                  <div className="col-span-2"><Label className="text-xs">PU</Label><Input type="number" value={l.pu} onChange={(e) => updLine(i, { pu: +e.target.value })} /></div>
                  <div className="col-span-1"><Button size="sm" variant="ghost" onClick={() => setNewInv((p) => ({ ...p, lines: p.lines.filter((_, idx) => idx !== i) }))}><Trash2 className="h-3 w-3 text-destructive" /></Button></div>
                </div>
              ))}
              {newInv.lines.length > 0 && (
                <div className="text-right text-sm pt-2 border-t">
                  TTC: <b>{totalsFor(newInv).ttc.toLocaleString()} FCFA</b>
                </div>
              )}
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpenNew(false)}>Annuler</Button><Button onClick={saveInvoice}>Enregistrer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openStock} onOpenChange={setOpenStock}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingStock?.id === "new" ? "Nouvel article" : "Modifier article"}</DialogTitle></DialogHeader>
          {editingStock && (
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Référence</Label><Input value={editingStock.ref} onChange={(e) => setEditingStock({ ...editingStock, ref: e.target.value })} /></div>
              <div><Label>Désignation</Label><Input value={editingStock.designation} onChange={(e) => setEditingStock({ ...editingStock, designation: e.target.value })} /></div>
              <div><Label>Unité</Label><Input value={editingStock.unit} onChange={(e) => setEditingStock({ ...editingStock, unit: e.target.value })} /></div>
              <div><Label>Quantité</Label><Input type="number" value={editingStock.qty} onChange={(e) => setEditingStock({ ...editingStock, qty: +e.target.value })} /></div>
              <div><Label>Prix unitaire</Label><Input type="number" value={editingStock.prixUnit} onChange={(e) => setEditingStock({ ...editingStock, prixUnit: +e.target.value })} /></div>
              <div><Label>Seuil alerte</Label><Input type="number" value={editingStock.seuil} onChange={(e) => setEditingStock({ ...editingStock, seuil: +e.target.value })} /></div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setOpenStock(false)}>Annuler</Button><Button onClick={saveStock}>Enregistrer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {paymentInvoice && (
        <PaymentModal
          open={Boolean(paymentInvoice)}
          onOpenChange={(open) => { if (!open) setPaymentInvoice(null); }}
          amountFCFA={Math.round(totalsFor(paymentInvoice).ttc)}
          description={`Encaissement de la facture ${paymentInvoice.num}`}
          invoiceRef={paymentInvoice.num}
          onSuccess={finishMobilePayment}
        />
      )}
    </div>
  );
}
