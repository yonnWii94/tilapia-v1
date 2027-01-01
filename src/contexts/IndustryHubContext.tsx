import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { toast } from "@/hooks/use-toast";
import { INDUSTRIES, IndustryId } from "@/data/industriesHub";

export type ItemKind = "bien" | "service";
export interface HubItem {
  id: string;
  industryId: IndustryId;
  kind: ItemKind;
  name: string;
  category: string;
  description?: string;
  price: number; // FCFA
  unit: string; // ex: "pièce", "kg", "jour"
  stock: number;
  available: boolean;
  location: string;
  createdAt: string;
}

export interface HubOrder {
  id: string;
  ref: string;
  industryId: IndustryId;
  itemId: string;
  itemName: string;
  qty: number;
  total: number;
  paymentMethod: "wave" | "orange_money" | "free_money" | "cash";
  paymentStatus: "en_attente" | "confirme" | "echec";
  status: "en_attente" | "en_preparation" | "expediee" | "livree" | "annulee";
  buyer: string;
  createdAt: string;
}

export interface TrocOffer {
  id: string;
  industryId: IndustryId;
  resourceGiven: string; // ce que l'utilisateur donne
  qtyGiven: number;
  unitGiven: string;
  rewardRequested: string; // ce que l'utilisateur reçoit
  estimatedPoints: number;
  status: "en_attente" | "accepte" | "refuse" | "complete";
  author: string;
  createdAt: string;
}

interface Ctx {
  items: HubItem[];
  orders: HubOrder[];
  trocs: TrocOffer[];
  points: Record<IndustryId, number>;
  // CRUD biens / services
  createItem: (i: Omit<HubItem, "id" | "createdAt">) => void;
  updateItem: (id: string, patch: Partial<HubItem>) => void;
  deleteItem: (id: string) => void;
  // commerce
  placeOrder: (o: Omit<HubOrder, "id" | "ref" | "createdAt" | "paymentStatus" | "status">) => HubOrder;
  setOrderStatus: (id: string, status: HubOrder["status"]) => void;
  // troc
  proposeTroc: (t: Omit<TrocOffer, "id" | "createdAt" | "status" | "estimatedPoints"> & { estimatedPoints?: number }) => void;
  setTrocStatus: (id: string, status: TrocOffer["status"]) => void;
}

const Ctx = createContext<Ctx | undefined>(undefined);
const LS = "industry_hub_v1";

interface Persist {
  items: HubItem[];
  orders: HubOrder[];
  trocs: TrocOffer[];
  points: Record<IndustryId, number>;
}

const seedItems: HubItem[] = [
  { id: "ri1", industryId: "recyclage", kind: "bien", name: "Bac upcyclé 30L", category: "Plastique revalorisé", price: 4500, unit: "pièce", stock: 24, available: true, location: "Hann Bel-Air", description: "Issu de filets recyclés", createdAt: new Date().toISOString() },
  { id: "ri2", industryId: "recyclage", kind: "service", name: "Collecte déchets marins", category: "Collecte déchets marins", price: 15000, unit: "intervention", stock: 99, available: true, location: "Côte Petite-Côte", createdAt: new Date().toISOString() },
  { id: "mi1", industryId: "mecanique", kind: "bien", name: "Hélice inox Ø235", category: "Hélice", price: 38000, unit: "pièce", stock: 8, available: true, location: "Mbour", createdAt: new Date().toISOString() },
  { id: "mi2", industryId: "mecanique", kind: "service", name: "Révision moteur 40CV", category: "Révision complète", price: 65000, unit: "forfait", stock: 99, available: true, location: "Mbour", createdAt: new Date().toISOString() },
  { id: "fi1", industryId: "froid", kind: "bien", name: "Bloc de glace 25kg", category: "Bloc de glace 25kg", price: 2500, unit: "bloc", stock: 200, available: true, location: "Soumbédioune", createdAt: new Date().toISOString() },
  { id: "fi2", industryId: "froid", kind: "service", name: "Chambre froide 24h", category: "Location chambre froide (jour)", price: 18000, unit: "jour", stock: 12, available: true, location: "Soumbédioune", createdAt: new Date().toISOString() },
  { id: "ei1", industryId: "energie", kind: "bien", name: "Kit solaire pirogue 200W", category: "Kit solaire pirogue", price: 320000, unit: "kit", stock: 6, available: true, location: "Dakar", createdAt: new Date().toISOString() },
  { id: "ei2", industryId: "energie", kind: "service", name: "Installation à quai", category: "Installation à quai", price: 25000, unit: "intervention", stock: 99, available: true, location: "Dakar", createdAt: new Date().toISOString() },
  { id: "pi1", industryId: "emballage", kind: "bien", name: "Caisse polystyrène 20L", category: "Caisse polystyrène 20L", price: 1800, unit: "pièce", stock: 500, available: true, location: "Rufisque", createdAt: new Date().toISOString() },
  { id: "pi2", industryId: "emballage", kind: "service", name: "Étiquetage HACCP lot 100", category: "Étiquetage HACCP", price: 12000, unit: "lot", stock: 99, available: true, location: "Rufisque", createdAt: new Date().toISOString() },
];

const emptyPoints = INDUSTRIES.reduce((acc, i) => ({ ...acc, [i.id]: 0 }), {} as Record<IndustryId, number>);

function load(): Persist {
  try {
    const raw = localStorage.getItem(LS);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { items: seedItems, orders: [], trocs: [], points: emptyPoints };
}

export function IndustryHubProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persist>(() => load());

  useEffect(() => {
    localStorage.setItem(LS, JSON.stringify(state));
  }, [state]);

  const createItem: Ctx["createItem"] = (i) => {
    const item: HubItem = { ...i, id: `it${Date.now()}`, createdAt: new Date().toISOString() };
    setState((s) => ({ ...s, items: [item, ...s.items] }));
    toast({ title: `${i.kind === "bien" ? "Bien" : "Service"} ajouté`, description: i.name });
  };
  const updateItem: Ctx["updateItem"] = (id, patch) => {
    setState((s) => ({ ...s, items: s.items.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
    toast({ title: "Élément mis à jour" });
  };
  const deleteItem: Ctx["deleteItem"] = (id) => {
    setState((s) => ({ ...s, items: s.items.filter((x) => x.id !== id) }));
    toast({ title: "Élément supprimé" });
  };

  const placeOrder: Ctx["placeOrder"] = (o) => {
    const order: HubOrder = {
      ...o,
      id: `ho${Date.now()}`,
      ref: `IND-${Date.now().toString().slice(-7)}`,
      paymentStatus: o.paymentMethod === "cash" ? "en_attente" : "confirme",
      status: "en_attente",
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({
      ...s,
      orders: [order, ...s.orders],
      items: s.items.map((it) => (it.id === o.itemId ? { ...it, stock: Math.max(0, it.stock - o.qty) } : it)),
    }));
    toast({ title: "Commande passée", description: `Référence ${order.ref}` });
    return order;
  };

  const setOrderStatus: Ctx["setOrderStatus"] = (id, status) => {
    setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
    toast({ title: "Statut commande mis à jour" });
  };

  const proposeTroc: Ctx["proposeTroc"] = (t) => {
    const points = t.estimatedPoints ?? Math.round(t.qtyGiven * 5);
    const troc: TrocOffer = {
      ...t,
      id: `tr${Date.now()}`,
      estimatedPoints: points,
      status: "en_attente",
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({ ...s, trocs: [troc, ...s.trocs] }));
    toast({ title: "Proposition de troc envoyée", description: `~${points} points estimés` });
  };

  const setTrocStatus: Ctx["setTrocStatus"] = (id, status) => {
    setState((s) => {
      const troc = s.trocs.find((x) => x.id === id);
      const trocs = s.trocs.map((x) => (x.id === id ? { ...x, status } : x));
      let points = s.points;
      if (troc && status === "complete") {
        points = { ...points, [troc.industryId]: (points[troc.industryId] || 0) + troc.estimatedPoints };
      }
      return { ...s, trocs, points };
    });
    toast({ title: "Statut troc mis à jour" });
  };

  return (
    <Ctx.Provider value={{ ...state, createItem, updateItem, deleteItem, placeOrder, setOrderStatus, proposeTroc, setTrocStatus }}>
      {children}
    </Ctx.Provider>
  );
}

export function useIndustryHub() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useIndustryHub must be used within IndustryHubProvider");
  return ctx;
}
