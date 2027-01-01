import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEcommerce } from "@/contexts/EcommerceContext";
import { useCommerceStorage } from "@/lib/useCommerceStorage";
import { type DeliveryMission, STAGES, STAGE_LABELS, canAdvance, temperatureAlert } from "@/lib/deliveryRules";
import { notifyCommerce, orderLinks, SELLER_ROLES, type NotifKind } from "@/lib/commerceActivity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import ReceiptPanel from "@/components/commerce/ReceiptPanel";
import DeliveryMap from "@/components/commerce/DeliveryMap";
import ActivityFeed from "@/components/commerce/ActivityFeed";
import { Truck, Navigation, Thermometer, MapPin, PackageCheck, Wallet, Route, ClipboardList, Clock, Snowflake, CircleCheck, AlertTriangle, Radio, UserRound, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const sections = [
  { id: "missions", label: "Missions", icon: ClipboardList },
  { id: "itineraires", label: "Itinéraires", icon: Route },
  { id: "gps", label: "GPS", icon: MapPin },
  { id: "livraisons", label: "Livraisons", icon: PackageCheck },
  { id: "revenus", label: "Revenus", icon: Wallet },
];
const operators = [["independant", "Indépendant"], ["paps", "PAPS"], ["yobante", "Yobanté Express"], ["tiaktiak", "Tiak-Tiak"], ["cosama", "COSAMA"], ["gie-mbour", "Mbour"], ["gie-kayar", "Kayar"], ["gie-stlouis", "Saint-Louis"]];

export default function EspaceTransporteur() {
  const { user } = useAuth();
  const { orders, setOrderStatus } = useEcommerce();
  const { section = "missions" } = useParams();
  const [missions, setMissions] = useCommerceStorage<DeliveryMission[]>("delivery_missions_v1", []);
  const [operator, setOperator] = useCommerceStorage(`driver_operator_${user?.id}`, "independant");
  const [temp, setTemp] = useState("");
  const [recipient, setRecipient] = useState("");
  const [watching, setWatching] = useState<string | null>(null);
  const watch = useRef<number | null>(null);

  useEffect(() => () => { if (watch.current !== null) navigator.geolocation.clearWatch(watch.current); }, []);
  const mine = missions.filter(m => m.driverId === user?.id || (!m.driverId && m.carrierId === operator));
  const assigned = mine.filter(m => m.driverId === user?.id);
  const completed = assigned.filter(m => m.stage === "remise");
  const active = assigned.filter(m => m.stage !== "remise");
  const readings = assigned.flatMap(m => m.temperatures.map(t => ({ ...t, min: m.minTemp, max: m.maxTemp })));
  const alerts = readings.filter(t => temperatureAlert(t.value, t.min, t.max));
  const coldChainRate = readings.length ? Math.round((readings.length - alerts.length) / readings.length * 100) : null;
  const revenue = completed.reduce((n, m) => n + m.fee, 0);

  function notify(m: DeliveryMission, title: string, message: string, kind: NotifKind = "info", urgent = false) {
    if (!user) return;
    const order = orders.find(o => o.id === m.orderId);
    notifyCommerce({
      actor: { id: user.id, name: user.name, role: user.role }, title, message, kind, urgent,
      orderId: m.orderId, missionId: m.id,
      audience: { roles: [...SELLER_ROLES, "admin_central", "transporteur", ...(order ? ["client" as const] : [])], userIds: order ? [order.buyerId] : [], sellerId: m.sellerId, carrierId: m.carrierId },
      links: orderLinks(m.orderId),
    });
  }

  function advance(m: DeliveryMission, next: DeliveryMission["stage"]) {
    if (!user || !canAdvance(m.stage, next) || (m.driverId && m.driverId !== user.id)) return;
    if (next === "remise" && recipient.trim().length < 2) return;
    const at = new Date().toISOString();
    setMissions(rows => rows.map(x => x.id === m.id ? { ...x, driverId: user.id, stage: next, steps: [...x.steps, { stage: next, at }], proof: next === "remise" ? { recipient: recipient.trim(), at } : x.proof } : x));
    notify(m, STAGE_LABELS[next], `${orders.find(o => o.id === m.orderId)?.ref ?? m.orderId} · ${m.carrierName}${next === "remise" ? ` · remise à ${recipient.trim()}` : ""}`, next === "remise" ? "success" : "info");
    if (next === "en_route") setOrderStatus(m.orderId, "expediee", "Transporteur en route");
    if (next === "remise") {
      setOrderStatus(m.orderId, "livree", `Remise déclarée à ${recipient.trim()}`);
      setRecipient("");
      if (watch.current !== null) { navigator.geolocation.clearWatch(watch.current); setWatching(null); }
    }
  }

  function gps(m: DeliveryMission) {
    if (!navigator.geolocation) { toast.error("GPS indisponible."); return; }
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    setWatching(m.id);
    watch.current = navigator.geolocation.watchPosition(
      p => setMissions(rows => rows.map(x => x.id === m.id && x.driverId === user?.id ? { ...x, position: { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, at: new Date(p.timestamp).toISOString() } } : x)),
      () => { toast.error("Autorisez la localisation sur cet appareil."); setWatching(null); },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 },
    );
    notify(m, "Suivi GPS activé", `${m.carrierName} partage sa position pour ${orders.find(o => o.id === m.orderId)?.ref ?? m.orderId}.`);
  }

  function recordTemperature(m: DeliveryMission) {
    const value = Number(temp);
    if (!Number.isFinite(value)) return;
    const at = new Date().toISOString();
    const alert = temperatureAlert(value, m.minTemp, m.maxTemp);
    setMissions(rows => rows.map(x => x.id === m.id ? { ...x, temperatures: [...x.temperatures, { value, at, source: "manuel" }] } : x));
    notify(m, alert ? "Alerte chaîne du froid" : "Température enregistrée", `${orders.find(o => o.id === m.orderId)?.ref ?? m.orderId} · ${value} °C · seuil ${m.minTemp} à ${m.maxTemp} °C`, alert ? "warning" : "success", alert);
    setTemp("");
  }

  const shown = section === "livraisons" || section === "revenus" ? completed : section === "missions" ? mine.filter(m => m.stage !== "remise") : mine;
  const currentSection = sections.find(s => s.id === section) ?? sections[0];

  return <main className="space-y-6">
    <header className="relative overflow-hidden rounded-2xl gradient-hero p-6 text-primary-foreground shadow-ocean sm:p-8">
      <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full border border-primary-foreground/20" />
      <div className="relative flex flex-wrap items-end justify-between gap-5">
        <div className="space-y-3"><Badge className="border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground"><Radio className="mr-1 h-3 w-3" />Centre d’opérations</Badge><h1 className="flex items-center gap-3 text-3xl font-bold"><Truck className="h-9 w-9" />Bonjour {user?.name}</h1><p className="max-w-xl text-sm text-primary-foreground/80">Pilotez vos missions, la chaîne du froid et vos remises clients depuis un seul espace.</p></div>
        <div className="rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 p-4"><p className="text-xs text-primary-foreground/70">Revenus déclarés</p><p className="text-2xl font-bold">{revenue.toLocaleString("fr-FR")} <span className="text-sm">FCFA</span></p><p className="text-xs text-primary-foreground/70">Estimations locales · aucun versement réel</p></div>
      </div>
    </header>

    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[{ label: "Missions actives", value: active.length, icon: Truck, detail: `${mine.filter(m => m.stage === "proposee").length} proposition(s)` }, { label: "Livraisons remises", value: completed.length, icon: CircleCheck, detail: "Preuves horodatées" }, { label: "Respect du froid", value: coldChainRate === null ? "—" : `${coldChainRate} %`, icon: Snowflake, detail: `${readings.length} relevé(s)` }, { label: "Alertes température", value: alerts.length, icon: AlertTriangle, detail: alerts.length ? "À vérifier" : "Aucun dépassement" }].map(kpi => <Card key={kpi.label} className="border-primary/10 shadow-sm"><CardContent className="p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-xs text-muted-foreground">{kpi.label}</p><p className="mt-1 text-2xl font-bold">{kpi.value}</p><p className="mt-1 text-xs text-muted-foreground">{kpi.detail}</p></div><span className="rounded-lg bg-primary/10 p-2 text-primary"><kpi.icon className="h-5 w-5" /></span></div></CardContent></Card>)}
    </section>

    <nav className="flex gap-2 overflow-x-auto pb-1">{sections.map(s => <Button asChild variant={s.id === section ? "default" : "outline"} key={s.id} className="shrink-0"><Link to={`/espace-transporteur/${s.id}`}><s.icon className="mr-2 h-4 w-4" />{s.label}</Link></Button>)}</nav>

    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Card><CardContent className="flex flex-wrap items-end justify-between gap-3 p-4"><label className="w-full max-w-sm text-sm font-medium">Opérateur représenté<select aria-label="Opérateur transporteur" className="mt-1 h-10 w-full rounded-lg border bg-background px-3" value={operator} onChange={e => setOperator(e.target.value)}>{operators.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><div className="text-right"><p className="text-sm font-semibold">{currentSection.label}</p><p className="text-xs text-muted-foreground">{shown.length} mission(s) affichée(s)</p></div></CardContent></Card>

        {section === "revenus" && <Card><CardContent className="grid gap-5 p-5 sm:grid-cols-3"><div><p className="text-sm text-muted-foreground">Total des remises</p><p className="text-2xl font-bold text-success">{revenue.toLocaleString("fr-FR")} FCFA</p></div><div><p className="text-sm text-muted-foreground">Missions rémunérées</p><p className="text-2xl font-bold">{completed.length}</p></div><div><p className="text-sm text-muted-foreground">Revenu moyen</p><p className="text-2xl font-bold">{completed.length ? Math.round(revenue / completed.length).toLocaleString("fr-FR") : 0} F</p></div><p className="text-xs text-muted-foreground sm:col-span-3">Montants estimés à partir des courses enregistrées, sans paiement réel.</p></CardContent></Card>}

        {!shown.length && <Card><CardContent className="p-10 text-center"><currentSection.icon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" /><p className="font-semibold">Aucune mission dans cette vue</p><p className="mt-1 text-sm text-muted-foreground">Le vendeur peut vous confier une commande depuis « Trouver un transporteur ».</p></CardContent></Card>}

        {section !== "revenus" && shown.map(m => {
          const order = orders.find(o => o.id === m.orderId);
          const next = STAGES[STAGES.indexOf(m.stage) + 1];
          const last = m.temperatures.at(-1);
          const missionAlerts = m.temperatures.filter(t => temperatureAlert(t.value, m.minTemp, m.maxTemp));
          const progress = STAGES.indexOf(m.stage) + 1;
          return <article key={m.id} className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 p-5"><div><div className="flex items-center gap-2"><h2 className="text-lg font-bold">{order?.ref ?? m.orderId}</h2><Badge variant={m.stage === "remise" ? "secondary" : "default"}>{STAGE_LABELS[m.stage]}</Badge></div><p className="mt-1 text-sm text-muted-foreground">{m.carrierName} · {m.productType}</p></div><div className="text-right"><p className="text-xs text-muted-foreground">Tarif estimé</p><p className="font-bold text-primary">{m.fee.toLocaleString("fr-FR")} FCFA</p></div></header>
            <div className="space-y-5 p-5">
              <div><div className="mb-2 flex justify-between text-xs text-muted-foreground"><span>Progression</span><span>{progress}/5 étapes</span></div><div className="grid grid-cols-5 gap-1">{STAGES.map((stage, i) => <div key={stage} className={`h-2 rounded-full ${i < progress ? "bg-primary" : "bg-muted"}`} title={STAGE_LABELS[stage]} />)}</div></div>
              <dl className="grid gap-4 text-sm sm:grid-cols-2"><div className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><div><dt className="text-xs text-muted-foreground">Collecte chez le vendeur</dt><dd className="font-medium">{m.pickup}</dd></div></div><div className="flex gap-3"><Navigation className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><div><dt className="text-xs text-muted-foreground">Remise au client</dt><dd className="font-medium">{m.destination}</dd></div></div><div><dt className="text-xs text-muted-foreground">Chargement</dt><dd>{m.quantity} unité(s) · {m.productType}</dd></div><div><dt className="text-xs text-muted-foreground">Conservation requise</dt><dd className="font-medium">{m.minTemp} à {m.maxTemp} °C</dd></div><div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Instructions</dt><dd>{m.instructions || "Aucune instruction particulière"}</dd></div></dl>

              <div className="flex flex-wrap gap-2"><Button asChild variant="outline"><a href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(m.pickup)}&destination=${encodeURIComponent(m.destination)}&travelmode=driving`} target="_blank" rel="noreferrer"><Navigation className="mr-2 h-4 w-4" />Ouvrir l’itinéraire</a></Button>{m.driverId === user?.id && m.stage !== "remise" && <Button variant="outline" onClick={() => gps(m)} disabled={watching === m.id}><Radio className="mr-2 h-4 w-4" />{watching === m.id ? "GPS partagé" : "Partager mon GPS"}</Button>}{watching === m.id && <Button variant="ghost" onClick={() => { if (watch.current !== null) navigator.geolocation.clearWatch(watch.current); setWatching(null); }}>Arrêter le GPS</Button>}</div>

              {m.position && <div className="overflow-hidden rounded-xl border"><DeliveryMap lat={m.position.lat} lng={m.position.lng} /><p className="flex items-center gap-2 bg-muted/50 p-2 text-xs text-muted-foreground"><Clock className="h-3 w-3" />Dernière position : {new Date(m.position.at).toLocaleString("fr-FR")} · ± {Math.round(m.position.accuracy)} m</p></div>}

              <div className={`rounded-xl border p-4 ${missionAlerts.length ? "border-destructive/30 bg-destructive/5" : "bg-muted/30"}`}><div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 text-sm font-semibold"><Thermometer className="h-4 w-4 text-primary" />Chaîne du froid</p><Badge variant={missionAlerts.length ? "destructive" : "outline"}>{last ? `${last.value} °C` : "Aucun relevé"}</Badge></div><p className="mt-1 text-xs text-muted-foreground">Relevés manuels · capteur non connecté{last && ` · ${new Date(last.at).toLocaleString("fr-FR")}`}</p>{missionAlerts.map((t, i) => <p key={i} role="alert" className="mt-2 flex items-center gap-2 text-sm text-destructive"><AlertTriangle className="h-4 w-4" />{t.value} °C hors seuil · {new Date(t.at).toLocaleString("fr-FR")}</p>)}{m.driverId === user?.id && m.stage !== "remise" && <div className="mt-3 flex gap-2"><Input className="max-w-36" type="number" step="0.1" aria-label="Température relevée" value={temp} onChange={e => setTemp(e.target.value)} placeholder="°C" /><Button variant="outline" disabled={!temp || !Number.isFinite(Number(temp))} onClick={() => recordTemperature(m)}>Enregistrer</Button></div>}</div>

              <ol className="space-y-2 border-l-2 border-primary/30 pl-4 text-sm">{m.steps.map((s, i) => <li key={i} className="relative"><span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-primary" />{STAGE_LABELS[s.stage]} <span className="text-muted-foreground">· {new Date(s.at).toLocaleString("fr-FR")}</span></li>)}</ol>
              {next && <div className="flex flex-wrap items-center gap-2 rounded-xl bg-primary/5 p-3">{next === "remise" && <Input aria-label="Nom du destinataire" placeholder="Nom du destinataire" value={recipient} onChange={e => setRecipient(e.target.value)} className="max-w-xs bg-card" />}<Button disabled={next === "remise" && recipient.trim().length < 2} onClick={() => advance(m, next)}>{next === "acceptee" ? "Accepter la mission" : next === "ramassee" ? "Confirmer le chargement" : next === "en_route" ? "Démarrer la livraison" : "Enregistrer la preuve de remise"}<ArrowRight className="ml-2 h-4 w-4" /></Button></div>}
              {m.proof && <p className="flex items-center gap-2 rounded-lg bg-success/10 p-3 text-sm text-success"><UserRound className="h-4 w-4" />Remise déclarée à {m.proof.recipient} · {new Date(m.proof.at).toLocaleString("fr-FR")}</p>}
              {order && <ReceiptPanel order={order} seller />}
            </div>
          </article>;
        })}

        {section === "revenus" && <Card><CardContent className="p-0">{completed.map(m => <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 border-b p-4 last:border-0"><div><p className="font-medium">{orders.find(o => o.id === m.orderId)?.ref ?? m.orderId}</p><p className="text-xs text-muted-foreground">{m.destination} · {m.proof ? new Date(m.proof.at).toLocaleString("fr-FR") : ""}</p></div><p className="font-bold text-success">+ {m.fee.toLocaleString("fr-FR")} FCFA</p></div>)}</CardContent></Card>}
      </div>
      <aside className="space-y-4"><ActivityFeed limit={8} title="Échanges avec les profils" /><Card><CardContent className="space-y-3 p-4"><h2 className="font-semibold">Bonnes pratiques</h2><p className="text-sm text-muted-foreground">Relevez la température au chargement, en route et avant la remise. Le client et le vendeur voient les mêmes alertes horodatées.</p></CardContent></Card></aside>
    </div>
  </main>;
}
