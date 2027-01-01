import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight, BarChart3, Building2, Check, ClipboardCheck, Fish, Gavel, History,
  LayoutDashboard, MapPin, Package, Plus, ReceiptText, Save, Search, Store, Tags,
  Users, Wallet, Warehouse, WifiOff, Scissors, ShoppingBasket, CircleDollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useEcommerce, type EcomProduct } from "@/contexts/EcommerceContext";
import { useFishTrade } from "@/contexts/FishTradeContext";
import { lotQuantities, type FishLot, type PurchaseOffer } from "@/lib/tradeRules";
import { availableStock } from "@/lib/stockRules";
import { useCommerceStorage } from "@/lib/useCommerceStorage";
import ActivityFeed from "@/components/commerce/ActivityFeed";
import OrderTracking from "@/components/commerce/OrderTracking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import fishImage from "@/assets/fish-merou.jpg";

const modules = [
  { id: "entreprise", label: "Entreprise", icon: Building2 },
  { id: "approvisionnement", label: "Approvisionnement", icon: ShoppingBasket },
  { id: "stocks", label: "Stocks & lots", icon: Warehouse },
  { id: "catalogue", label: "Catalogue", icon: Store },
  { id: "tarification", label: "Tarification", icon: Tags },
  { id: "commandes", label: "Commandes", icon: Package },
  { id: "preparation", label: "Préparation", icon: Scissors },
  { id: "comptabilite", label: "Comptabilité", icon: BarChart3 },
  { id: "equipe", label: "Équipe", icon: Users },
];

const money = (value: number) => `${value.toLocaleString("fr-FR")} F CFA`;
const formatDate = (value: string) => new Date(value).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
const offerLabels: Record<PurchaseOffer["status"], string> = { en_attente: "Offre envoyée", acceptee: "Lot réservé", refusee: "Offre refusée", recue: "Reçu en stock" };
const orderLabels: Record<string, string> = { en_attente: "À accepter", en_preparation: "En préparation", expediee: "En livraison", livree: "Livrée", annulee: "Annulée" };

interface BusinessData {
  company: string;
  registration: string;
  outlets: { id: string; name: string; address: string }[];
  employees: { id: string; name: string; role: string; phone: string; outlet: string }[];
  expenses: { id: string; at: string; label: string; category: string; amount: number }[];
}

const emptyBusiness: BusinessData = { company: "", registration: "", outlets: [], employees: [], expenses: [] };

function Empty({ children }: { children: ReactNode }) {
  return <div className="border-y py-12 text-center text-sm text-muted-foreground">{children}</div>;
}

function Field({ label, name, type = "text", defaultValue, required = true, min, step, max }: {
  label: string; name: string; type?: string; defaultValue?: string | number; required?: boolean; min?: number; step?: string; max?: number;
}) {
  return <div className="min-w-0 space-y-2"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type={type} defaultValue={defaultValue} required={required} min={min} max={max} step={step} /></div>;
}

function SectionTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
    <div><h2 className="text-xl font-bold sm:text-2xl">{title}</h2>{description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}</div>
    {action}
  </div>;
}

export default function EspaceMareyeur() {
  const { section = "accueil" } = useParams();
  const [params, setParams] = useSearchParams();
  const { user, updateProfile } = useAuth();
  const { products, orders, currentSellerId, updateProduct, prepareStock, setOrderStatus } = useEcommerce();
  const { lots, offers, events, makeOffer, recordTransaction, receiveOffer } = useFishTrade();
  const [business, setBusiness] = useCommerceStorage<BusinessData>(`mareyeur_business_v1_${user?.id ?? "signed-out"}`, emptyBusiness);
  const [dialog, setDialog] = useState<string | null>(null);
  const [online, setOnline] = useState(() => navigator.onLine);
  const search = params.get("q") ?? "";
  const offerFilter = params.get("offres") ?? "toutes";

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);

  const myProducts = useMemo(() => products.filter(product => product.sellerId === currentSellerId), [products, currentSellerId]);
  const myOrders = useMemo(() => orders.filter(order => order.sellerId === currentSellerId), [orders, currentSellerId]);
  const myOffers = useMemo(() => offers.filter(offer => offer.buyerId === user?.id), [offers, user?.id]);
  const paidOrders = myOrders.filter(order => order.paymentStatus === "confirme" && order.status !== "annulee");
  const revenue = paidOrders.reduce((sum, order) => sum + order.subtotal, 0);
  const costOfGoods = paidOrders.reduce((sum, order) => sum + order.items.reduce((lineSum, item) => {
    const product = products.find(candidate => candidate.id === item.productId);
    return lineSum + item.quantity * (product?.procurement?.purchasePricePerKg ?? 0);
  }, 0), 0);
  const purchases = myOffers.filter(offer => offer.status === "recue").reduce((sum, offer) => sum + offer.quantity * offer.pricePerKg, 0);
  const manualExpenses = business.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const physical = myProducts.reduce((sum, product) => sum + product.stock, 0);
  const reserved = myProducts.reduce((sum, product) => sum + (product.reservedStock ?? 0), 0);
  const available = myProducts.reduce((sum, product) => sum + availableStock(product), 0);

  if (!user) return null;
  if (section !== "accueil" && !modules.some(module => module.id === section)) return <Navigate to="/espace-mareyeur" replace />;

  const selectedLot = dialog?.startsWith("offre:") ? lots.find(lot => lot.id === dialog.slice(6)) : undefined;
  const selectedOffer = dialog?.match(/^(transaction|reception):(.+)$/) ? offers.find(offer => offer.id === dialog.split(":")[1]) : undefined;
  const selectedProduct = dialog?.startsWith("preparer:") ? products.find(product => product.id === dialog.slice(9)) : undefined;

  const setSearch = (value: string) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (value) next.set("q", value); else next.delete("q");
    return next;
  });
  const setOfferFilter = (value: string) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (value === "toutes") next.delete("offres"); else next.set("offres", value);
    return next;
  });
  const openDialog = (value: string) => setDialog(value);
  const closeWithSuccess = (message: string) => { setDialog(null); toast.success(message); };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const number = (name: string) => Number(text(name));

    if (dialog === "entreprise") {
      setBusiness(current => ({ ...current, company: text("company"), registration: text("registration") }));
      updateProfile({ company: text("company") });
      closeWithSuccess("Informations de l’entreprise enregistrées");
    } else if (dialog === "point-vente") {
      setBusiness(current => ({ ...current, outlets: [...current.outlets, { id: crypto.randomUUID(), name: text("name"), address: text("address") }] }));
      closeWithSuccess("Point de vente ajouté");
    } else if (dialog === "employe") {
      setBusiness(current => ({ ...current, employees: [...current.employees, { id: crypto.randomUUID(), name: text("name"), role: text("role"), phone: text("phone"), outlet: text("outlet") }] }));
      closeWithSuccess("Membre ajouté à l’équipe locale");
    } else if (dialog === "depense") {
      const amount = number("amount");
      if (amount <= 0) { toast.error("Le montant doit être positif."); return; }
      setBusiness(current => ({ ...current, expenses: [{ id: crypto.randomUUID(), at: new Date().toISOString(), label: text("label"), category: text("category"), amount }, ...current.expenses] }));
      closeWithSuccess("Dépense enregistrée");
    } else if (dialog?.startsWith("offre:") && selectedLot) {
      if (makeOffer(selectedLot.id, number("quantity"), number("pricePerKg"))) setDialog(null);
    } else if (dialog?.startsWith("transaction:") && selectedOffer) {
      if (recordTransaction(selectedOffer.id, text("reference"))) setDialog(null);
    } else if (dialog?.startsWith("reception:") && selectedOffer) {
      if (receiveOffer(selectedOffer.id, text("storageLocation"), text("condition"))) setDialog(null);
    } else if (dialog?.startsWith("preparer:") && selectedProduct) {
      if (prepareStock(selectedProduct.id, number("input"), number("output"), text("operation"))) setDialog(null);
    }
  };

  const renderLot = (lot: FishLot) => {
    const quantities = lotQuantities(lot, offers);
    return <article key={lot.id} className="overflow-hidden rounded-lg border bg-card">
      <img src={lot.photos[0] ?? fishImage} alt={`Lot de ${lot.species}`} className="aspect-[16/7] w-full object-cover" />
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><Badge variant="outline">{lot.ref}</Badge><h3 className="mt-2 text-lg font-semibold">{lot.species}</h3></div><Badge variant={quantities.available > 0 ? "secondary" : "default"}>{quantities.status === "disponible" ? "Disponible" : quantities.status === "reserve" ? "Réservé" : "Vendu"}</Badge></div>
        <p className="text-sm text-muted-foreground">{lot.fishermanName} · {lot.place}</p>
        <div className="grid grid-cols-3 gap-2 border-y py-3 text-center text-sm"><div><b>{quantities.available}</b><span className="block text-xs text-muted-foreground">kg disponibles</span></div><div><b>{quantities.reserved}</b><span className="block text-xs text-muted-foreground">kg réservés</span></div><div><b>{quantities.sold}</b><span className="block text-xs text-muted-foreground">kg vendus</span></div></div>
        <p><b>{money(lot.pricePerKg)}</b> / kg · {lot.conservation}</p>
        <p className="text-xs text-muted-foreground">Capture déclarée : {formatDate(lot.capturedAt)}</p>
        <Button className="w-full" disabled={!quantities.available || myOffers.some(offer => offer.lotId === lot.id && ["en_attente", "acceptee"].includes(offer.status))} onClick={() => openDialog(`offre:${lot.id}`)}><ShoppingBasket />Proposer un achat</Button>
      </div>
    </article>;
  };

  const renderOffer = (offer: PurchaseOffer) => {
    const lot = lots.find(item => item.id === offer.lotId);
    if (!lot) return null;
    return <article key={offer.id} className="rounded-lg border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-muted-foreground">{lot.ref} · {formatDate(offer.createdAt)}</p><h3 className="mt-1 font-semibold">{offer.quantity} kg de {lot.species}</h3><p className="text-sm text-muted-foreground">{lot.fishermanName} · {money(offer.pricePerKg)}/kg</p></div><div className="text-right"><Badge variant={offer.status === "recue" ? "secondary" : offer.status === "refusee" ? "destructive" : "default"}>{offerLabels[offer.status]}</Badge><p className="mt-2 font-bold">{money(offer.quantity * offer.pricePerKg)}</p></div></div>
      {offer.transaction && <p className="mt-4 rounded-md bg-muted p-3 text-sm">Confirmation externe déclarée : <b>{offer.transaction.reference}</b> · {formatDate(offer.transaction.confirmedAt)}</p>}
      {offer.status === "acceptee" && <div className="mt-4 flex flex-wrap gap-2">
        {!offer.transaction ? <Button variant="outline" onClick={() => openDialog(`transaction:${offer.id}`)}><ReceiptText />Enregistrer une confirmation externe</Button> : <Button onClick={() => openDialog(`reception:${offer.id}`)}><ClipboardCheck />Confirmer la réception en stock</Button>}
      </div>}
      {offer.inventoryProductId && <Button asChild variant="link" className="mt-3 px-0"><Link to={`/ecom/produit/${offer.inventoryProductId}`}>Voir la fiche de stock<ArrowUpRight /></Link></Button>}
    </article>;
  };

  const filteredProducts = myProducts.filter(product => `${product.name} ${product.species} ${product.procurement?.storageLocation ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  const filteredOffers = myOffers.filter(offer => offerFilter === "toutes" || offer.status === offerFilter);

  return <main className="mx-auto w-full min-w-0 max-w-7xl space-y-6 px-4 pb-24 pt-4 sm:px-6">
    {!online && <div role="status" className="flex items-center gap-3 rounded-lg border border-warning bg-warning/10 p-3 text-sm"><WifiOff className="h-5 w-5 shrink-0" /><span>Réseau indisponible : les données locales restent consultables. La synchronisation entre appareils et les paiements réels ne sont pas connectés.</span></div>}
    <header className="relative isolate overflow-hidden rounded-xl bg-primary text-primary-foreground">
      <img src={fishImage} alt="Poissons frais du débarquement" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 bg-primary/70" />
      <div className="relative space-y-4 p-6 sm:p-8">
        <p className="text-sm uppercase tracking-widest">Halieutique Sénégal · Filière commerciale</p>
        <h1 className="text-2xl font-bold sm:text-3xl">Mareyeur / Vendeur</h1>
        <p className="max-w-2xl text-sm sm:text-base">Achetez aux pêcheurs, suivez chaque kilogramme et publiez vos produits sans perdre le fil des coûts et des réservations.</p>
        <div className="flex flex-wrap gap-2"><Button asChild variant="secondary"><Link to="/espace-mareyeur/approvisionnement"><ShoppingBasket />Voir les lots au quai</Link></Button><Button asChild variant="outline" className="bg-primary/30"><Link to="/ecom/vendeur?tab=customers"><Users />Clients & CRM</Link></Button><Button asChild variant="outline" className="bg-primary/30"><Link to="/encheres"><Gavel />Enchères</Link></Button></div>
      </div>
    </header>

    <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-b pb-6 lg:grid-cols-4">
      {[{ label: "Stock disponible", value: `${available.toLocaleString("fr-FR")} kg`, detail: `${physical} kg physiques · ${reserved} réservés`, icon: Warehouse }, { label: "Offres actives", value: myOffers.filter(offer => ["en_attente", "acceptee"].includes(offer.status)).length, detail: `${myOffers.filter(offer => offer.status === "recue").length} réception(s)`, icon: ShoppingBasket }, { label: "Commandes à traiter", value: myOrders.filter(order => order.status === "en_attente").length, detail: `${myOrders.filter(order => order.status === "en_preparation").length} en préparation`, icon: Package }, { label: "Marge estimée", value: money(revenue - costOfGoods - manualExpenses), detail: "Ventes confirmées − coûts et dépenses", icon: CircleDollarSign }].map(stat => <div key={stat.label} className="min-w-0"><stat.icon className="mb-2 h-5 w-5 text-accent" /><p className="break-words text-lg font-bold sm:text-xl">{stat.value}</p><p className="text-xs font-medium">{stat.label}</p><p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p></div>)}
    </div>

    <nav aria-label="Modules mareyeur" className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
      {modules.map(module => <Button key={module.id} asChild variant={section === module.id ? "default" : "secondary"} className="h-auto min-h-12 justify-start whitespace-normal px-3 py-3 text-left"><Link to={`/espace-mareyeur/${module.id}`}><module.icon /><span>{module.label}</span></Link></Button>)}
    </nav>

    {section === "accueil" && <div className="grid gap-8 lg:grid-cols-2">
      <section><SectionTitle title="Activité de la filière" description="Les événements restent associés au lot et à son offre." />{events.length ? <ol>{events.slice(0, 7).map(item => <li key={item.id} className="border-l-2 border-accent py-3 pl-4"><p className="text-xs text-muted-foreground">{formatDate(item.at)} · {item.actorName}</p><p className="mt-1 text-sm">{item.detail}</p></li>)}</ol> : <Empty>Les offres et réceptions apparaîtront ici.</Empty>}</section>
      <ActivityFeed title="Pêcheurs, clients et transporteurs" />
    </div>}

    {section === "entreprise" && <section><SectionTitle title="Gestion commerciale" description="Entreprise et points de vente rattachés à ce compte local." action={<div className="flex gap-2"><Button variant="outline" onClick={() => openDialog("entreprise")}><Building2 />Modifier l’entreprise</Button><Button onClick={() => openDialog("point-vente")}><Plus />Point de vente</Button></div>} />
      <dl className="mb-8 grid gap-5 border-y py-6 sm:grid-cols-2"><div><dt className="text-sm text-muted-foreground">Entreprise</dt><dd className="mt-1 font-semibold">{business.company || user.company || "Non renseignée"}</dd></div><div><dt className="text-sm text-muted-foreground">Immatriculation</dt><dd className="mt-1 font-semibold">{business.registration || "Non renseignée"}</dd></div></dl>
      <h3 className="mb-4 font-semibold">Points de vente</h3><div className="grid gap-4 md:grid-cols-2">{business.outlets.map(outlet => <article key={outlet.id} className="rounded-lg border p-5"><Store className="mb-3 h-6 w-6 text-primary" /><h4 className="font-semibold">{outlet.name}</h4><p className="mt-1 text-sm text-muted-foreground">{outlet.address}</p></article>)}</div>{!business.outlets.length && <Empty>Aucun point de vente enregistré.</Empty>}
    </section>}

    {section === "approvisionnement" && <section><SectionTitle title="Achats auprès des pêcheurs" description="Les offres ne réservent le lot qu’après acceptation du pêcheur. La réception exige une référence de transaction externe." />
      <h3 className="mb-4 text-lg font-semibold">Lots publiés au débarquement</h3><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{lots.filter(lot => lotQuantities(lot, offers).available > 0).map(renderLot)}</div>{!lots.some(lot => lotQuantities(lot, offers).available > 0) && <Empty>Aucun lot disponible pour le moment.</Empty>}
      <div className="mb-4 mt-10 flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-semibold">Mes offres et réceptions</h3><select aria-label="Filtrer mes offres" className="h-10 rounded-md border bg-background px-3 text-sm" value={offerFilter} onChange={event => setOfferFilter(event.target.value)}><option value="toutes">Toutes</option><option value="en_attente">Offres envoyées</option><option value="acceptee">Lots réservés</option><option value="recue">Reçus en stock</option><option value="refusee">Refusées</option></select></div>
      <div className="space-y-4">{filteredOffers.map(renderOffer)}</div>{!filteredOffers.length && <Empty>Aucune offre dans cette catégorie.</Empty>}
    </section>}

    {section === "stocks" && <section><SectionTitle title="Stocks physiques, réservés et disponibles" description="Stock disponible = stock physique − réservations clients. Chaque variation ajoute un mouvement daté." />
      <div className="relative mb-5 max-w-md"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Rechercher dans les stocks" placeholder="Espèce ou emplacement…" className="pl-9" value={search} onChange={event => setSearch(event.target.value)} /></div>
      <div className="space-y-4">{filteredProducts.map(product => <article key={product.id} className="rounded-lg border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{product.name}</h3><p className="text-sm text-muted-foreground">{product.traceability?.lotId ?? product.id} · {product.origin}</p></div><Badge variant={product.active ? "default" : "secondary"}>{product.active ? "Publié" : "Stock interne"}</Badge></div>
        <div className="my-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-md bg-muted p-3"><b>{product.stock} kg</b><span className="block text-xs text-muted-foreground">Physique</span></div><div className="rounded-md bg-muted p-3"><b>{product.reservedStock ?? 0} kg</b><span className="block text-xs text-muted-foreground">Réservé</span></div><div className="rounded-md bg-muted p-3"><b>{availableStock(product)} kg</b><span className="block text-xs text-muted-foreground">Disponible</span></div></div>
        <div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor={`location-${product.id}`}>Emplacement</Label><Input id={`location-${product.id}`} defaultValue={product.procurement?.storageLocation ?? "Point de vente principal"} onBlur={event => { const storageLocation = event.target.value.trim(); if (storageLocation && storageLocation !== product.procurement?.storageLocation) updateProduct(product.id, { procurement: { offerId: product.procurement?.offerId ?? "stock-initial", fishermanId: product.procurement?.fishermanId ?? "", fishermanName: product.procurement?.fishermanName ?? "Stock initial", purchasePricePerKg: product.procurement?.purchasePricePerKg ?? 0, receivedAt: product.procurement?.receivedAt ?? product.createdAt, storageLocation, condition: product.procurement?.condition ?? "Non renseigné" } }); }} /></div><div className="flex items-end gap-2"><Button variant="outline" onClick={() => openDialog(`preparer:${product.id}`)} disabled={!availableStock(product)}><Scissors />Préparer</Button><Button variant="secondary" onClick={() => updateProduct(product.id, { active: !product.active })}>{product.active ? "Retirer du marché" : "Publier"}</Button></div></div>
        {product.procurement && <p className="mt-3 text-xs text-muted-foreground">Achat : {money(product.procurement.purchasePricePerKg)}/kg · {product.procurement.fishermanName} · {product.procurement.condition}</p>}
        {!!product.stockMovements?.length && <details className="mt-4"><summary className="cursor-pointer text-sm font-medium"><History className="mr-2 inline h-4 w-4" />{product.stockMovements.length} mouvement(s)</summary><ol className="mt-3 space-y-2">{[...product.stockMovements].reverse().map(movement => <li key={movement.id} className="border-l pl-3 text-xs"><b>{movement.type}</b> · {formatDate(movement.at)}<p className="text-muted-foreground">{movement.note}</p></li>)}</ol></details>}
      </article>)}</div>{!filteredProducts.length && <Empty>Aucun lot en stock ne correspond à cette recherche.</Empty>}
    </section>}

    {section === "catalogue" && <section><SectionTitle title="Catalogue frais, congelés et transformés" description="La publication contrôle la visibilité dans le marketplace, sans modifier les quantités." action={<Button asChild><Link to="/ecom/vendeur?tab=products"><Plus />Gérer les fiches produits</Link></Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{myProducts.map(product => <article key={product.id} className="overflow-hidden rounded-lg border bg-card"><img src={product.images[0] ?? fishImage} alt={product.name} className="aspect-[4/3] w-full object-cover" /><div className="space-y-3 p-4"><div className="flex justify-between gap-2"><h3 className="font-semibold">{product.name}</h3><Badge variant={product.active ? "default" : "secondary"}>{product.active ? "En ligne" : "Masqué"}</Badge></div><p className="capitalize text-sm text-muted-foreground">{product.freshness} · {availableStock(product)} kg disponibles</p><p className="font-bold text-primary">{money(product.price)} / kg</p><div className="flex flex-wrap gap-2"><Button asChild size="sm" variant="outline"><Link to={`/ecom/produit/${product.id}`}>Fiche produit</Link></Button><Button size="sm" variant="secondary" onClick={() => updateProduct(product.id, { active: !product.active })}>{product.active ? "Masquer" : "Publier"}</Button></div></div></article>)}</div>{!myProducts.length && <Empty>Réceptionnez un premier lot pour créer votre catalogue.</Empty>}
    </section>}

    {section === "tarification" && <section><SectionTitle title="Prix de gros et de détail" description="Le prix détail est utilisé par le catalogue client. Le prix de gros reste visible dans votre gestion commerciale." />
      <div className="space-y-4">{myProducts.map(product => <article key={product.id} className="grid gap-4 rounded-lg border p-4 sm:grid-cols-[1fr_150px_150px] sm:items-end"><div><h3 className="font-semibold">{product.name}</h3><p className="text-sm text-muted-foreground">Coût d’achat : {product.procurement ? money(product.procurement.purchasePricePerKg) : "Non renseigné"} / kg</p></div><div><Label htmlFor={`wholesale-${product.id}`}>Gros FCFA/kg</Label><Input id={`wholesale-${product.id}`} type="number" min="1" defaultValue={product.wholesalePrice ?? product.price} onBlur={event => { const value = Number(event.target.value); if (value > 0 && value !== product.wholesalePrice) updateProduct(product.id, { wholesalePrice: value }); }} /></div><div><Label htmlFor={`retail-${product.id}`}>Détail FCFA/kg</Label><Input id={`retail-${product.id}`} type="number" min="1" defaultValue={product.price} onBlur={event => { const value = Number(event.target.value); if (value > 0 && value !== product.price) updateProduct(product.id, { price: value }); }} /></div></article>)}</div>{!myProducts.length && <Empty>Aucun produit à tarifer.</Empty>}
    </section>}

    {section === "commandes" && <section><SectionTitle title="Commandes, préparation et livraison" description="Les quantités sont réservées à la commande. Le paiement affiché est un statut local, pas une confirmation opérateur." action={<Button asChild variant="outline"><Link to="/ecom/vendeur?tab=orders">Ouvrir toutes les commandes<ArrowUpRight /></Link></Button>} />
      <div className="space-y-5">{myOrders.map(order => <article key={order.id} className="rounded-lg border bg-card p-4 sm:p-5"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs text-muted-foreground">{order.ref} · {formatDate(order.createdAt)}</p><h3 className="mt-1 font-semibold">{order.address.fullName}</h3><p className="text-sm text-muted-foreground">{order.items.map(item => `${item.productName} · ${item.quantity} kg`).join(", ")}</p></div><div className="text-right"><Badge>{orderLabels[order.status]}</Badge><p className="mt-2 font-bold">{money(order.total)}</p><p className="text-xs text-muted-foreground">Paiement : {order.paymentStatus}</p></div></div>
        {order.status === "en_attente" && <div className="mt-4 flex flex-wrap gap-2"><Button onClick={() => setOrderStatus(order.id, "en_preparation", "Commande acceptée, pesée et préparation lancées")}><Check />Accepter et préparer</Button><Button variant="outline" onClick={() => setOrderStatus(order.id, "annulee", "Commande refusée par le mareyeur")}>Refuser</Button></div>}
        {order.status === "en_preparation" && <Button asChild variant="outline" className="mt-4"><Link to={`/trouver-transporteur?commande=${order.id}`}>Planifier la livraison<ArrowUpRight /></Link></Button>}
        <div className="mt-4"><OrderTracking order={order} seller /></div>
      </article>)}</div>{!myOrders.length && <Empty>Aucune commande client pour le moment.</Empty>}
    </section>}

    {section === "preparation" && <section><SectionTitle title="Nettoyage, vidage, filetage et découpe" description="La préparation utilise uniquement le stock disponible. Les pertes de poids sont consignées comme mouvements, jamais effacées." />
      <div className="grid gap-4 md:grid-cols-2">{myProducts.map(product => <article key={product.id} className="rounded-lg border p-5"><h3 className="font-semibold">{product.name}</h3><p className="mt-1 text-sm text-muted-foreground">{availableStock(product)} kg disponibles · {product.freshness}</p><Button className="mt-4" variant="outline" disabled={!availableStock(product)} onClick={() => openDialog(`preparer:${product.id}`)}><Scissors />Enregistrer une préparation</Button></article>)}</div>{!myProducts.length && <Empty>Aucun stock à préparer.</Empty>}
    </section>}

    {section === "comptabilite" && <section><SectionTitle title="Comptabilité commerciale" description="Estimations locales basées sur les ventes confirmées, les coûts des lots vendus et vos dépenses saisies." action={<Button onClick={() => openDialog("depense")}><Plus />Ajouter une dépense</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[{ label: "Ventes confirmées", value: revenue }, { label: "Achats réceptionnés", value: purchases }, { label: "Coût des lots vendus", value: costOfGoods }, { label: "Marge après dépenses", value: revenue - costOfGoods - manualExpenses }].map(item => <div key={item.label} className="rounded-lg border bg-card p-5"><p className="text-sm text-muted-foreground">{item.label}</p><p className="mt-2 break-words text-xl font-bold">{money(item.value)}</p></div>)}</div>
      <div className="mt-8"><h3 className="mb-4 font-semibold">Règlements et historique</h3>{myOrders.map(order => <div key={order.id} className="flex flex-wrap justify-between gap-3 border-b py-4 text-sm"><div><b>{order.ref}</b><p className="text-muted-foreground">{order.address.fullName} · {order.status}</p></div><div className="text-right"><b>{money(order.subtotal)}</b><p className="text-muted-foreground">{order.paymentStatus === "confirme" ? "Confirmation enregistrée localement" : "Non confirmé"}</p></div></div>)}{!myOrders.length && <Empty>Aucun règlement enregistré.</Empty>}</div>
      <div className="mt-8"><h3 className="mb-4 font-semibold">Dépenses manuelles · {money(manualExpenses)}</h3>{business.expenses.map(expense => <div key={expense.id} className="flex justify-between gap-3 border-b py-3 text-sm"><span>{expense.label}<small className="block text-muted-foreground">{expense.category} · {formatDate(expense.at)}</small></span><b>{money(expense.amount)}</b></div>)}{!business.expenses.length && <p className="text-sm text-muted-foreground">Aucune dépense manuelle.</p>}</div>
      <p className="mt-6 text-xs text-muted-foreground">Ces écritures ne constituent ni une comptabilité certifiée, ni un paiement ou un versement bancaire.</p>
    </section>}

    {section === "equipe" && <section><SectionTitle title="Vendeurs, magasiniers et livreurs" description="Annuaire opérationnel local ; il ne crée pas de comptes ni de permissions de connexion." action={<Button onClick={() => openDialog("employe")}><Plus />Ajouter un membre</Button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{business.employees.map(employee => <article key={employee.id} className="rounded-lg border p-5"><div className="flex items-start justify-between gap-2"><Users className="h-6 w-6 text-primary" /><Badge variant="secondary">{employee.role}</Badge></div><h3 className="mt-4 font-semibold">{employee.name}</h3><p className="text-sm text-muted-foreground">{employee.phone}</p><p className="mt-2 text-sm">{employee.outlet || "Affectation non renseignée"}</p></article>)}</div>{!business.employees.length && <Empty>Aucun membre dans l’annuaire.</Empty>}
    </section>}

    <Dialog open={!!dialog} onOpenChange={open => { if (!open) setDialog(null); }}><DialogContent className="max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto"><DialogHeader><DialogTitle>{dialog === "entreprise" ? "Entreprise" : dialog === "point-vente" ? "Nouveau point de vente" : dialog === "employe" ? "Nouveau membre" : dialog === "depense" ? "Nouvelle dépense" : dialog?.startsWith("offre:") ? `Offre · ${selectedLot?.ref ?? ""}` : dialog?.startsWith("transaction:") ? "Confirmation de transaction externe" : dialog?.startsWith("reception:") ? "Réception en stock" : "Préparation du stock"}</DialogTitle>{dialog?.startsWith("transaction:") && <DialogDescription>Enregistrez une référence réellement fournie par votre prestataire. Cette application ne vérifie ni ne déclenche le paiement.</DialogDescription>}</DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        {dialog === "entreprise" && <><Field label="Nom de l’entreprise" name="company" defaultValue={business.company || user.company} /><Field label="NINEA / immatriculation (si applicable)" name="registration" required={false} defaultValue={business.registration} /></>}
        {dialog === "point-vente" && <><Field label="Nom du point de vente" name="name" /><Field label="Adresse" name="address" /></>}
        {dialog === "employe" && <><Field label="Nom complet" name="name" /><div className="space-y-2"><Label htmlFor="role">Fonction</Label><select id="role" name="role" className="h-10 w-full rounded-md border bg-background px-3 text-sm"><option>Vendeur</option><option>Magasinier</option><option>Livreur</option></select></div><Field label="Téléphone" name="phone" type="tel" /><div className="space-y-2"><Label htmlFor="outlet">Point de vente</Label><select id="outlet" name="outlet" className="h-10 w-full rounded-md border bg-background px-3 text-sm"><option value="">Non affecté</option>{business.outlets.map(outlet => <option key={outlet.id}>{outlet.name}</option>)}</select></div></>}
        {dialog === "depense" && <><Field label="Libellé" name="label" /><Field label="Catégorie" name="category" defaultValue="Transport" /><Field label="Montant (FCFA)" name="amount" type="number" min={1} step="any" /></>}
        {dialog?.startsWith("offre:") && selectedLot && <><p className="rounded-md bg-muted p-3 text-sm">{lotQuantities(selectedLot, offers).available} kg disponibles · prix demandé {money(selectedLot.pricePerKg)}/kg</p><Field label="Quantité à acheter (kg)" name="quantity" type="number" min={0.01} max={lotQuantities(selectedLot, offers).available} step="any" defaultValue={lotQuantities(selectedLot, offers).available} /><Field label="Prix proposé (FCFA/kg)" name="pricePerKg" type="number" min={1} step="any" defaultValue={selectedLot.pricePerKg} /></>}
        {dialog?.startsWith("transaction:") && <><Field label="Référence du prestataire" name="reference" /><p className="text-xs text-muted-foreground">Ne saisissez aucun code secret ou PIN. Une simple référence de transaction suffit.</p></>}
        {dialog?.startsWith("reception:") && selectedOffer && <><p className="rounded-md bg-muted p-3 text-sm">{selectedOffer.quantity} kg · référence externe {selectedOffer.transaction?.reference}</p><Field label="Emplacement de stockage" name="storageLocation" defaultValue={business.outlets[0]?.name ?? "Chambre froide principale"} /><div className="space-y-2"><Label htmlFor="condition">État constaté et température</Label><Textarea id="condition" name="condition" required placeholder="Ex. produit frais, glace présente, 2 °C, emballage intact" /></div></>}
        {dialog?.startsWith("preparer:") && selectedProduct && <><p className="rounded-md bg-muted p-3 text-sm">{availableStock(selectedProduct)} kg disponibles. Le poids de sortie ne peut pas dépasser le poids d’entrée.</p><div className="space-y-2"><Label htmlFor="operation">Opération</Label><select id="operation" name="operation" className="h-10 w-full rounded-md border bg-background px-3 text-sm"><option>Nettoyage</option><option>Vidage</option><option>Filetage</option><option>Découpe</option></select></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Poids d’entrée (kg)" name="input" type="number" min={0.01} max={availableStock(selectedProduct)} step="any" /><Field label="Poids de sortie (kg)" name="output" type="number" min={0} step="any" /></div></>}
        <Button type="submit" className="w-full"><Save />Enregistrer</Button>
      </form>
    </DialogContent></Dialog>
  </main>;
}
