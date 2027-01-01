import { useEffect, useId, useRef, useState } from "react";
import QRCode from "qrcode";
import { Html5Qrcode } from "html5-qrcode";
import { Link } from "react-router-dom";
import { type EcomOrder, useEcommerce } from "@/contexts/EcommerceContext";
import { RECEIPT_OUTCOMES, RATING_CRITERIA, qrMatches, type ReceiptOutcome } from "@/lib/deliveryRules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, QrCode, Camera, CheckCircle, ShieldCheck, Store, Download } from "lucide-react";
import { toast } from "sonner";

function ReceiptSummary({ order }: { order: EcomOrder }) {
  if (!order.receipt) return <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">Le client n’a pas encore confirmé sa réception.</p>;
  return <div className="space-y-2 rounded-lg bg-muted p-3 text-sm">
    <div className="flex flex-wrap items-center gap-2"><p className="font-medium">{order.receipt.outcome}</p><Badge variant={order.receipt.outcome === "Commande conforme" ? "secondary" : "destructive"}>{order.receipt.qrScanned ? "QR vérifié" : "Contrôle manuel"}</Badge></div>
    <p className="text-muted-foreground">{new Date(order.receipt.at).toLocaleString("fr-FR")} · Emballage : {order.receipt.packaging}</p>
    {order.items.map(i => <p key={i.productId}>{i.productName} : <strong>{order.receipt?.quantities[i.productId]}</strong> reçu(s) / {i.quantity} commandé(s)</p>)}
    {order.receipt.note && <p className="border-l-2 border-primary pl-2">{order.receipt.note}</p>}
  </div>;
}

function EvaluationSummary({ order }: { order: EcomOrder }) {
  if (!order.evaluation) return <p className="text-sm text-muted-foreground">Aucune évaluation publiée pour cette commande.</p>;
  const average = order.evaluation.ratings.reduce((a, b) => a + b, 0) / RATING_CRITERIA.length;
  return <div className="space-y-3 rounded-lg border bg-card p-4">
    <div className="flex items-center justify-between gap-3"><h4 className="font-semibold">Évaluation du client</h4><Badge className="gap-1"><Star className="h-3 w-3 fill-current" />{average.toFixed(1)}/5</Badge></div>
    <div className="grid gap-2 sm:grid-cols-2">{RATING_CRITERIA.map((c, i) => <div key={c} className="flex items-center justify-between gap-2 text-sm"><span>{c}</span><span className="flex items-center gap-1 font-semibold">{order.evaluation?.ratings[i]}/5 <Star className="h-3.5 w-3.5 fill-warning text-warning" /></span></div>)}</div>
    <p className="border-t pt-3 text-sm">{order.evaluation.comment}</p>
    <p className="text-xs text-muted-foreground">Publiée le {new Date(order.evaluation.at).toLocaleString("fr-FR")}</p>
  </div>;
}

export default function ReceiptPanel({ order, seller = false, admin = false }: { order: EcomOrder; seller?: boolean; admin?: boolean }) {
  const { confirmReceipt, evaluateOrder, currentBuyerId, products } = useEcommerce();
  const [image, setImage] = useState("");
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [outcome, setOutcome] = useState<ReceiptOutcome>("Commande conforme");
  const [packaging, setPackaging] = useState("Intact");
  const [note, setNote] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>(() => Object.fromEntries(order.items.map(i => [i.productId, i.quantity])));
  const [ratings, setRatings] = useState([0, 0, 0, 0, 0, 0]);
  const [comment, setComment] = useState("");
  const scanner = useRef<Html5Qrcode | null>(null);
  const scanningRef = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const scannerId = `qr-${useId().replace(/:/g, "")}`;
  const payload = `HALIEUTIQUE:RECEPTION:${order.id}:${order.receiptToken ?? order.id}`;
  const readOnly = seller || admin;

  useEffect(() => { if (seller) QRCode.toDataURL(payload, { width: 220, margin: 2 }).then(setImage); }, [payload, seller]);
  useEffect(() => () => { if (scanningRef.current) void scanner.current?.stop().catch(() => {}); }, []);

  async function accept(text: string) {
    if (!qrMatches(text, order.id, order.receiptToken ?? order.id)) { toast.error("Ce QR code ne correspond pas à cette commande."); return; }
    setScanned(true);
    toast.success("Commande identifiée — contrôlez votre réception.");
    if (scanningRef.current) { await scanner.current?.stop(); scanningRef.current = false; setScanning(false); }
  }
  async function camera() {
    setScanning(true);
    try {
      const reader = new Html5Qrcode(scannerId); scanner.current = reader;
      await reader.start({ facingMode: "environment" }, { fps: 10, qrbox: 220 }, text => { void accept(text); }, () => {});
      scanningRef.current = true;
    } catch { setScanning(false); toast.error("Caméra indisponible. Importez une photo du QR code."); }
  }
  async function upload(file: File) {
    try { const reader = new Html5Qrcode(scannerId); scanner.current = reader; await accept(await reader.scanFile(file, true)); reader.clear(); }
    catch { toast.error("QR code illisible. Reprenez une photo nette."); }
  }

  if (order.status === "annulee") return null;
  const title = admin ? "Contrôle de réception & litige" : seller ? "QR de remise & évaluation client" : "Réception & traçabilité";
  const TitleIcon = admin ? ShieldCheck : seller ? Store : QrCode;

  return <section className="space-y-4 border-t pt-4">
    <div><h3 className="flex items-center gap-2 font-semibold"><TitleIcon className="h-5 w-5 text-primary" />{title}</h3>
      <p className="text-xs text-muted-foreground">{admin ? "Lecture seule : constats du client et historique du différend." : seller ? "Remettez ce QR au client, puis consultez son contrôle et sa notation." : "Vérifiez le QR, les quantités et l’état des produits avant de noter."}</p></div>

    {seller && <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-muted/30 p-3">
      {image && <img src={image} alt={`QR de réception ${order.ref}`} className="h-32 w-32 rounded bg-card p-1" />}
      <div className="space-y-2"><p className="text-sm font-medium">QR de remise · {order.ref}</p><p className="text-xs text-muted-foreground">Contient uniquement la référence interne et un jeton de réception.</p><Button asChild size="sm" variant="outline"><a href={image} download={`${order.ref}-reception.png`}><Download className="mr-2 h-4 w-4" />Télécharger le QR code</a></Button></div>
    </div>}

    <div className="space-y-2">{order.items.map(i => {
      const p = products.find(p => p.id === i.productId);
      return <div key={i.productId} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{i.productName} · {i.quantity} commandé(s)</span>{!readOnly && <Button asChild size="sm" variant="outline"><Link to={`/ecom/produit/${i.productId}`}>Traçabilité</Link></Button>}<p className="w-full text-xs text-muted-foreground">{p?.traceability ? `Lot ${p.traceability.lotId} · ${p.origin} · Capture ${p.traceability.capturedAt ?? "non renseignée"}` : "Traçabilité non renseignée"}</p></div>;
    })}</div>

    {readOnly ? <>
      <ReceiptSummary order={order} />
      <EvaluationSummary order={order} />
      {admin && order.returns?.map(r => <div key={r.id} className="rounded-lg border border-warning/40 bg-warning/5 p-3 text-sm"><p className="font-medium">Litige · {r.status}</p><p>{r.reason}</p><p className="text-xs text-muted-foreground">Ouvert le {new Date(r.at).toLocaleString("fr-FR")}</p></div>)}
    </> : <>
      {order.buyerId === currentBuyerId && !order.receipt && order.status === "livree" && <>
        <div className="flex flex-wrap items-center gap-2"><Button size="sm" variant="outline" disabled={scanning} onClick={() => { void camera(); }}><Camera className="mr-2 h-4 w-4" />Scanner le QR code</Button><Button size="sm" variant="outline" disabled={scanning} onClick={() => input.current?.click()}>Importer le QR code</Button>{scanned && <span className="flex items-center gap-1 text-success"><CheckCircle className="h-4 w-4" />QR vérifié</span>}</div>
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
        <div id={scannerId} className={scanning ? "w-full max-w-sm" : "hidden"} />
        {scanning && <Button size="sm" variant="outline" onClick={() => { void scanner.current?.stop().then(() => { scanningRef.current = false; setScanning(false); }); }}>Arrêter la caméra</Button>}
        <div className="grid gap-3 sm:grid-cols-2">{order.items.map(i => <label key={i.productId} className="text-sm">Quantité reçue — {i.productName}<Input type="number" min="0" step="0.01" aria-label={`Quantité reçue ${i.productName}`} value={quantities[i.productId]} onChange={e => setQuantities(q => ({ ...q, [i.productId]: Number(e.target.value) }))} /></label>)}</div>
        <label className="block text-sm">État de l’emballage<Select value={packaging} onValueChange={setPackaging}><SelectTrigger aria-label="État de l’emballage"><SelectValue /></SelectTrigger><SelectContent>{["Intact", "Abîmé", "Ouvert", "Manquant"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></label>
        <label className="block text-sm">Résultat du contrôle<Select value={outcome} onValueChange={v => setOutcome(v as ReceiptOutcome)}><SelectTrigger aria-label="Résultat du contrôle"><SelectValue /></SelectTrigger><SelectContent>{RECEIPT_OUTCOMES.map(v => <SelectItem value={v} key={v}>{v}</SelectItem>)}</SelectContent></Select></label>
        <Textarea aria-label="Détails de réception" placeholder="Observations à la réception" value={note} onChange={e => setNote(e.target.value)} />
        <Button disabled={Object.values(quantities).some(q => !Number.isFinite(q) || q < 0) || (outcome !== "Commande conforme" && note.trim().length < 5)} onClick={() => {
          if (outcome === "Commande conforme" && (packaging !== "Intact" || order.items.some(i => quantities[i.productId] !== i.quantity))) { toast.error("Choisissez le problème constaté : quantité ou emballage incorrect."); return; }
          confirmReceipt(order.id, { at: new Date().toISOString(), outcome, quantities, packaging, note, qrScanned: scanned });
        }}>{outcome === "Commande conforme" ? "Confirmer la réception" : "Signaler un problème"}</Button>
      </>}
      {order.receipt && <ReceiptSummary order={order} />}
      {order.receipt && !order.evaluation && order.buyerId === currentBuyerId && <div className="space-y-3 rounded-lg border bg-primary/5 p-4"><div><h4 className="font-semibold">Évaluez votre commande</h4><p className="text-xs text-muted-foreground">Votre note sera visible par le vendeur, le transporteur et l’administration.</p></div>{RATING_CRITERIA.map((c, i) => <div key={c} className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm">{c}</span><div className="flex gap-1">{[1, 2, 3, 4, 5].map(n => <Button key={n} variant="ghost" size="icon" className="h-8 w-8" aria-label={`${c} ${n} étoiles`} onClick={() => setRatings(r => r.map((v, j) => j === i ? n : v))}><Star className={`h-5 w-5 ${n <= ratings[i] ? "fill-warning text-warning" : "text-muted-foreground"}`} /></Button>)}</div></div>)}<Textarea aria-label="Avis de réception" placeholder="Votre avis sur cette commande" value={comment} onChange={e => setComment(e.target.value)} /><Button disabled={ratings.some(r => r === 0) || comment.trim().length < 5} onClick={() => evaluateOrder(order.id, ratings, comment)}>Publier mon évaluation</Button></div>}
      {order.evaluation && <EvaluationSummary order={order} />}
    </>}
  </section>;
}
