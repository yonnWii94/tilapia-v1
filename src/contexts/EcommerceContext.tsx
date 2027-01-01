import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { toast } from "@/hooks/use-toast";
import { commerceSellerId, useAuth } from "@/contexts/AuthContext";
import { receiptAllowed, validRatings, type ReceiptOutcome } from "@/lib/deliveryRules";
import { salePrice, canRequestReturn } from "@/lib/commerceRules";
import { notifyCommerce, orderLinks, SELLER_ROLES, type NotifKind } from "@/lib/commerceActivity";
import { availableStock, deliverStock, preparationResult, releaseStock, reserveStock, type StockMovement } from "@/lib/stockRules";

export type EcomCategory = "poissons_frais" | "crustaces" | "mollusques" | "transformes" | "algues";
export type FreshnessState = "frais" | "surgele" | "fume" | "seche" | "transforme";
export type StockState = "en_stock" | "sur_commande" | "rupture";

export interface EcomProduct {
  id: string;
  name: string;
  species: string;
  category: EcomCategory;
  description: string;
  price: number; // FCFA
  promotion?: { percent: number; endsAt: string };
  priceUnit: string; // ex: "FCFA/kg"
  stock: number;
  reservedStock?: number;
  stockState: StockState;
  stockMovements?: StockMovement[];
  wholesalePrice?: number;
  procurement?: {
    offerId: string;
    fishermanId: string;
    fishermanName: string;
    purchasePricePerKg: number;
    receivedAt: string;
    storageLocation: string;
    condition: string;
  };
  origin: string; // zone de pêche
  fishingMethod?: string;
  freshness: FreshnessState;
  weight?: string;
  nutrition?: string;
  allergens?: string[];
  packaging?: string[];
  certifications?: string[];
  traceability?: { lotId: string; vessel?: string; capturedAt?: string };
  images: string[];
  sellerId: string;
  active: boolean;
  createdAt: string;
}

export interface EcomSeller {
  id: string;
  name: string;
  location: string;
  rating: number; // 0-5
  reviewsCount: number;
  deliveryZones: string[];
  description?: string;
}

export interface EcomReview {
  id: string;
  productId: string;
  orderId: string;
  author: string;
  criteria?: number[];
  rating: number;
  comment: string;
  date: string;
  sellerReply?: string;
}

export interface EcomAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string;
  isDefault?: boolean;
}

export interface EcomCartItem {
  productId: string;
  quantity: number;
  packaging?: string;
}

export type EcomOrderStatus =
  | "en_attente"
  | "en_preparation"
  | "expediee"
  | "livree"
  | "annulee";
export type PaymentStatus = "en_attente" | "confirme" | "echec" | "rembourse";

export interface EcomOrder {
  id: string;
  ref: string;
  buyerId: string;
  sellerId: string;
  items: { productId: string; productName: string; quantity: number; price: number; packaging?: string }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  address: EcomAddress;
  deliveryMode: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: EcomOrderStatus;
  instructions?: string;
  createdAt: string;
  history: { at: string; status: EcomOrderStatus; note?: string }[];
  estimatedDelivery?: string;
  carrier?: { id: string; name: string };
  receiptToken?: string;
  receipt?: {at: string; outcome: ReceiptOutcome; quantities: Record<string, number>; packaging: string; note: string; qrScanned: boolean};
  evaluation?: {ratings: number[]; comment: string; at: string};
  returns?: { id: string; reason: string; status: "demande" | "accepte" | "refuse" | "termine"; at: string; history?: { status: string; at: string }[] }[];
}

interface EcomCtx {
  products: EcomProduct[];
  sellers: EcomSeller[];
  reviews: EcomReview[];
  addresses: EcomAddress[];
  orders: EcomOrder[];
  cart: EcomCartItem[];
  currentBuyerId: string;
  currentSellerId: string;
  // products CRUD
  createProduct: (p: Omit<EcomProduct, "id" | "createdAt">) => string;
  updateProduct: (id: string, patch: Partial<EcomProduct>) => void;
  prepareStock: (id: string, input: number, output: number, operation: string) => boolean;
  deleteProduct: (id: string) => void;
  // cart
  addToCart: (productId: string, qty?: number, packaging?: string) => void;
  setCartQty: (productId: string, qty: number) => void;
  removeCart: (productId: string) => void;
  clearCart: () => void;
  // addresses
  saveAddress: (a: Omit<EcomAddress, "id">) => string;
  deleteAddress: (id: string) => void;
  // orders
  placeOrder: (payload: {
    addressId: string;
    deliveryMode: string;
    deliveryFee: number;
    paymentMethod: string;
    instructions?: string;
  }) => EcomOrder | null;
  cancelOrder: (id: string) => void;
  setOrderStatus: (id: string, status: EcomOrderStatus, note?: string) => void;
  setPaymentStatus: (id: string, status: PaymentStatus) => void;
  refundOrder: (id: string) => void;
  updateDelivery: (id: string, estimatedDelivery: string, carrier?: EcomOrder["carrier"]) => void;
  requestReturn: (id: string, reason: string) => void;
  resolveReturn: (id: string, status: "accepte" | "refuse" | "termine") => void;
  confirmReceipt: (id: string, receipt: NonNullable<EcomOrder["receipt"]>) => void;
  evaluateOrder: (id: string, ratings: number[], comment: string) => void;
  // reviews
  addReview: (r: Omit<EcomReview, "id" | "date">) => void;
  replyReview: (id: string, reply: string) => void;
}

const Ctx = createContext<EcomCtx | undefined>(undefined);

const LS_KEY = "ecom_v1";

const seedSellers: EcomSeller[] = [
  { id: "s1", name: "Coopérative Mbour Pêche", location: "Mbour", rating: 4.7, reviewsCount: 124, deliveryZones: ["Dakar", "Mbour", "Thiès"], description: "Pêche artisanale quotidienne" },
  { id: "s2", name: "Joal Marée Fraîche", location: "Joal-Fadiouth", rating: 4.5, reviewsCount: 88, deliveryZones: ["Dakar", "Mbour"], description: "Spécialiste crustacés" },
  { id: "s3", name: "AquaCasamance", location: "Ziguinchor", rating: 4.8, reviewsCount: 56, deliveryZones: ["Dakar", "Ziguinchor"], description: "Algues & aquaculture durable" },
];

const seedProducts: EcomProduct[] = [
  {
    id: "p1", name: "Thiof (Mérou blanc)", species: "Epinephelus aeneus", category: "poissons_frais",
    description: "Mérou blanc pêché à la ligne, qualité premium. Chair ferme et délicate.",
    price: 8500, priceUnit: "FCFA/kg", stock: 120, stockState: "en_stock",
    origin: "ZEE Mbour - 12 nm", fishingMethod: "Ligne artisanale", freshness: "frais",
    weight: "1.5-3 kg", nutrition: "Protéines 22g/100g, Oméga-3 1.2g",
    allergens: ["poisson"], packaging: ["Glace 5kg", "Sous-vide 1kg", "Caisse polystyrène"],
    certifications: ["HACCP", "Pêche durable"],
    traceability: { lotId: "LOT-MB-2026-0531", vessel: "Pirogue Diadji", capturedAt: "2026-05-29" },
    images: ["/src/assets/fish-merou.jpg"],
    sellerId: "s1", active: true, createdAt: new Date().toISOString(),
  },
  {
    id: "p2", name: "Crevettes tigrées", species: "Penaeus monodon", category: "crustaces",
    description: "Crevettes tigrées calibre 16/20, glacées sur le bateau.",
    price: 14500, priceUnit: "FCFA/kg", stock: 60, stockState: "en_stock",
    origin: "Estuaire Casamance", fishingMethod: "Casier", freshness: "frais",
    weight: "Calibre 16/20", allergens: ["crustacés"], packaging: ["Boîte 2kg", "Sachet 500g"],
    certifications: ["HACCP", "Export"],
    traceability: { lotId: "LOT-CA-2026-0530", capturedAt: "2026-05-28" },
    images: ["/src/assets/fish-crevettes.jpg"],
    sellerId: "s2", active: true, createdAt: new Date().toISOString(),
  },
  {
    id: "p3", name: "Poulpe entier", species: "Octopus vulgaris", category: "mollusques",
    description: "Poulpe entier capturé au pot, environ 1.5 kg pièce.",
    price: 4200, priceUnit: "FCFA/kg", stock: 35, stockState: "en_stock",
    origin: "Quai de Joal", fishingMethod: "Pot artisanal", freshness: "frais",
    weight: "~1.5 kg", allergens: ["mollusques"], packaging: ["Pièce", "Carton 10kg"],
    certifications: ["HACCP"],
    images: ["/src/assets/fish-poulpe.jpg"],
    sellerId: "s2", active: true, createdAt: new Date().toISOString(),
  },
  {
    id: "p4", name: "Filet de thon fumé", species: "Thunnus albacares", category: "transformes",
    description: "Filets de thon albacore fumés à froid, prêts à consommer.",
    price: 12000, priceUnit: "FCFA/kg", stock: 0, stockState: "sur_commande",
    origin: "Soumbédioune", fishingMethod: "Senne", freshness: "fume",
    weight: "Sachets 250g/500g", allergens: ["poisson"], packaging: ["Sous-vide 250g", "Sous-vide 500g"],
    certifications: ["HACCP", "ISO 22000"],
    images: ["/src/assets/fish-thon.jpg"],
    sellerId: "s1", active: true, createdAt: new Date().toISOString(),
  },
  {
    id: "p5", name: "Algues Spiruline locale", species: "Arthrospira platensis", category: "algues",
    description: "Spiruline cultivée en Casamance, complément alimentaire bio.",
    price: 9000, priceUnit: "FCFA/200g", stock: 80, stockState: "en_stock",
    origin: "Casamance", freshness: "seche",
    weight: "200g / 500g", nutrition: "Protéines 65g/100g",
    packaging: ["Pot 200g", "Sachet 500g"], certifications: ["Bio"],
    images: ["/src/assets/fish-dorade.jpg"],
    sellerId: "s3", active: true, createdAt: new Date().toISOString(),
  },
];

interface Persist {
  products: EcomProduct[];
  sellers: EcomSeller[];
  reviews: EcomReview[];
  addresses: EcomAddress[];
  orders: EcomOrder[];
  cart: EcomCartItem[];
}

function load(): Persist {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Persist;
      return { ...saved, products: saved.products.map(product => product.reservedStock !== undefined ? product : {
        ...product,
        reservedStock: saved.orders.filter(order => !["livree", "annulee"].includes(order.status)).reduce((total, order) => total + order.items.filter(item => item.productId === product.id).reduce((sum, item) => sum + item.quantity, 0), 0),
      }) };
    }
  } catch {}
  return {
    products: seedProducts,
    sellers: seedSellers,
    reviews: [],
    addresses: [
      { id: "a1", label: "Domicile", fullName: "Aliou Ndiaye", phone: "+221 77 123 45 67", street: "Rue 12, Médina", city: "Dakar", region: "Dakar", isDefault: true },
    ],
    orders: [],
    cart: [],
  };
}

export function EcommerceProvider({ children }: { children: ReactNode }) {
  const [state, setStoredState] = useState<Persist>(() => load());
  const setState = (update: Persist | ((current: Persist) => Persist)) => {
    const current = load();
    const next = typeof update === "function" ? update(current) : update;
    localStorage.setItem(LS_KEY, JSON.stringify(next));
    setStoredState(next);
  };
  const { user } = useAuth();
  const currentBuyerId = user?.id ?? "signed-out";
  const currentSellerId = commerceSellerId(user);
  const emit = (input: Omit<Parameters<typeof notifyCommerce>[0], "actor">) => {
    if (user) notifyCommerce({ ...input, actor: { id: user.id, name: user.name, role: user.role } });
  };
  const emitOrder = (order: EcomOrder, title: string, message: string, kind: NotifKind = "info", adminSection = "transactions") => emit({
    title, message, kind, orderId: order.id,
    audience: {
      roles: [...SELLER_ROLES, "admin_central", ...(order.carrier ? ["transporteur" as const] : [])],
      userIds: [order.buyerId], sellerId: order.sellerId, carrierId: order.carrier?.id,
    },
    links: { ...orderLinks(order.id), admin_central: `/administration-centrale/${adminSection}` },
  });

  useEffect(() => {
    const sync = (event: StorageEvent) => { if (event.key === LS_KEY && event.newValue) { try { const next = JSON.parse(event.newValue); setStoredState(next); } catch {} } };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);



  const createProduct: EcomCtx["createProduct"] = (p) => {
    if (!user || !["pecheur", "mareyeur", "vendeur", "usine", "marches", "entreprise"].includes(user.role) || p.sellerId !== currentSellerId || !Number.isFinite(p.stock) || p.stock < 0 || !Number.isFinite(p.price) || p.price <= 0 || !p.name.trim()) {
      toast({ title: "Produit non créé", description: "Vérifiez votre profil vendeur, le nom, le prix et le stock.", variant: "destructive" });
      return "";
    }
    const id = `p-${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();
    const product: EcomProduct = {
      ...p,
      id,
      createdAt,
      reservedStock: p.reservedStock ?? 0,
      stockMovements: p.stockMovements ?? (p.stock > 0 ? [{ id: crypto.randomUUID(), at: createdAt, type: "creation", reference: id, physicalDelta: p.stock, reservedDelta: 0, note: `Stock initial de ${p.stock} kg` }] : []),
    };
    setState((s) => ({ ...s, products: [product, ...s.products] }));
    emit({ title: product.active ? "Nouveau produit au catalogue" : "Nouveau stock réceptionné", message: `${product.name} · ${product.price.toLocaleString("fr-FR")} FCFA`, audience: { roles: [...(product.active ? ["client" as const] : []), ...SELLER_ROLES, "admin_central"], sellerId: product.sellerId }, links: { client: `/ecom/produit/${id}`, vendeur: "/ecom/vendeur?tab=products", mareyeur: "/espace-mareyeur/stocks", pecheur: "/espace-pecheur/catalogue" } });
    toast({ title: product.active ? "Produit créé" : "Stock réceptionné", description: product.name });
    return id;
  };
  const updateProduct: EcomCtx["updateProduct"] = (id, patch) => {
    const product = load().products.find(p => p.id === id);
    if (!product || product.sellerId !== currentSellerId || !user || !["pecheur", "mareyeur", "vendeur", "usine", "marches", "entreprise"].includes(user.role)) return;
    if (patch.stock !== undefined && (!Number.isFinite(patch.stock) || patch.stock < (product.reservedStock ?? 0))) {
      toast({ title: "Stock non modifié", description: `Le stock physique ne peut pas être inférieur aux ${product.reservedStock ?? 0} kg réservés.`, variant: "destructive" });
      return;
    }
    const safePatch = { ...patch };
    delete safePatch.reservedStock;
    delete safePatch.stockMovements;
    delete safePatch.sellerId;
    delete safePatch.id;
    setState((s) => ({ ...s, products: s.products.map((p) => {
      if (p.id !== id || (safePatch.stock !== undefined && safePatch.stock < (p.reservedStock ?? 0))) return p;
      const stockChanged = patch.stock !== undefined && patch.stock !== p.stock ;
      const movement: StockMovement | null = stockChanged ? { id: crypto.randomUUID(), at: new Date().toISOString(), type: "ajustement", reference: id, physicalDelta: Number(patch.stock) - p.stock, reservedDelta: 0, note: `Ajustement manuel de ${p.stock} à ${patch.stock} kg` } : null;
      return { ...p, ...safePatch, stockMovements: movement ? [...(p.stockMovements ?? []), movement] : p.stockMovements };
    }) }));
    emit({ title: "Catalogue actualisé", message: `${product.name} : ${patch.stock !== undefined ? `stock ${patch.stock}` : "informations mises à jour"}`, audience: { roles: [...SELLER_ROLES, "admin_central"], sellerId: product.sellerId }, links: { vendeur: "/ecom/vendeur?tab=stocks", mareyeur: "/espace-mareyeur/stocks", pecheur: "/espace-pecheur/catalogue" } });
    toast({ title: "Produit mis à jour" });
  };
  const prepareStock: EcomCtx["prepareStock"] = (id, input, output, operation) => {
    const product = load().products.find(p => p.id === id && p.sellerId === currentSellerId);
    if (!product || !user || !["pecheur", "mareyeur", "vendeur", "usine", "marches", "entreprise"].includes(user.role) || !operation.trim() || !preparationResult(product.stock, product.reservedStock ?? 0, input, output)) {
      toast({ title: "Préparation impossible", description: "Utilisez le stock disponible et un poids de sortie inférieur ou égal au poids d’entrée.", variant: "destructive" });
      return false;
    }
    const at = new Date().toISOString();
    const movement: StockMovement = { id: crypto.randomUUID(), at, type: "preparation", reference: id, physicalDelta: output - input, reservedDelta: 0, note: `${operation.trim()} · ${input} kg en entrée, ${output} kg en sortie` };
    setState(s => ({ ...s, products: s.products.map(p => p.id === id && preparationResult(p.stock, p.reservedStock ?? 0, input, output) ? { ...p, stock: p.stock - input + output, stockState: p.stock - input + output - (p.reservedStock ?? 0) > 0 ? "en_stock" : "rupture", stockMovements: [...(p.stockMovements ?? []), movement] } : p) }));
    emit({ title: "Préparation enregistrée", message: `${product.name} · ${operation.trim()} · ${input} → ${output} kg`, audience: { roles: [...SELLER_ROLES, "admin_central"], sellerId: product.sellerId }, links: { mareyeur: "/espace-mareyeur/preparation", vendeur: "/ecom/vendeur?tab=stocks", pecheur: "/espace-pecheur/historique" } });
    toast({ title: "Préparation enregistrée", description: `${input} kg → ${output} kg` });
    return true;
  };
  const deleteProduct: EcomCtx["deleteProduct"] = (id) => {
    const current = load();
    const product = current.products.find(p => p.id === id && p.sellerId === currentSellerId);
    if (!product || !user || !["pecheur", "mareyeur", "vendeur", "usine", "marches", "entreprise"].includes(user.role)) return;
    if ((product.reservedStock ?? 0) > 0 || current.orders.some(o => o.items.some(i => i.productId === id)) || product.procurement) {
      toast({ title: "Historique conservé", description: "Ce produit est lié à un achat ou une commande. Masquez-le plutôt que de le supprimer.", variant: "destructive" });
      return;
    }
    setState(s => ({ ...s, products: s.products.filter(p => p.id !== id) }));
    toast({ title: "Produit supprimé" });
  };

  const addToCart: EcomCtx["addToCart"] = (productId, qty = 1, packaging) => {
    setState((s) => {
      const existing = s.cart.find((i) => i.productId === productId);
      const cart = existing
        ? s.cart.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + qty, packaging: packaging ?? i.packaging } : i))
        : [...s.cart, { productId, quantity: qty, packaging }];
      return { ...s, cart };
    });
    toast({ title: "Ajouté au panier" });
  };
  const setCartQty: EcomCtx["setCartQty"] = (productId, qty) => {
    setState((s) => ({
      ...s,
      cart: qty <= 0 ? s.cart.filter((i) => i.productId !== productId) : s.cart.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)),
    }));
  };
  const removeCart: EcomCtx["removeCart"] = (productId) => {
    setState((s) => ({ ...s, cart: s.cart.filter((i) => i.productId !== productId) }));
  };
  const clearCart = () => setState((s) => ({ ...s, cart: [] }));

  const saveAddress: EcomCtx["saveAddress"] = (a) => {
    const id = `a${Date.now()}`;
    setState((s) => ({
      ...s,
      addresses: [...s.addresses.map((x) => (a.isDefault ? { ...x, isDefault: false } : x)), { ...a, id }],
    }));
    toast({ title: "Adresse enregistrée" });
    return id;
  };
  const deleteAddress: EcomCtx["deleteAddress"] = (id) => {
    setState((s) => ({ ...s, addresses: s.addresses.filter((a) => a.id !== id) }));
  };

  const placeOrder: EcomCtx["placeOrder"] = ({ addressId, deliveryMode, deliveryFee, paymentMethod, instructions }) => {
    const latest = load();
    const address = latest.addresses.find((a) => a.id === addressId);
    if (!address || latest.cart.length === 0) {
      toast({ title: "Commande impossible", description: "Panier vide ou adresse manquante", variant: "destructive" });
      return null;
    }
    // Each order owns stock from exactly one seller.
    const items = latest.cart.flatMap((ci) => {
      const p = latest.products.find((p) => p.id === ci.productId);
      return p ? [{ productId: p.id, productName: p.name, quantity: ci.quantity, price: salePrice(p), packaging: ci.packaging }] : [];
    });
    if (!user || items.length !== latest.cart.length) return null;
    if (items.some(item => !latest.products.find(p => p.id === item.productId)?.active)) {
      toast({ title: "Commande impossible", description: "Un produit du panier n’est plus publié.", variant: "destructive" });
      return null;
    }
    const sellerIds = new Set(items.map(item => latest.products.find(p => p.id === item.productId)?.sellerId));
    if (sellerIds.size !== 1) {
      toast({ title: "Commande par vendeur", description: "Validez séparément les produits de chaque vendeur.", variant: "destructive" });
      return null;
    }
    const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const sellerId = latest.products.find((p) => p.id === latest.cart[0].productId)?.sellerId ?? "s1";
    const createdAt = new Date().toISOString();
    const order: EcomOrder = {
      id: `o-${crypto.randomUUID()}`,
      ref: `CMD-${Date.now().toString().slice(-8)}`,
      receiptToken: crypto.randomUUID(),
      buyerId: currentBuyerId,
      sellerId,
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      address,
      deliveryMode,
      paymentMethod,
      paymentStatus: "en_attente",
      status: "en_attente",
      instructions,
      createdAt,
      estimatedDelivery: new Date(Date.now() + (deliveryMode === "express" ? 4 : 24) * 3600000).toISOString(),
      history: [{ at: createdAt, status: "en_attente", note: "Commande créée et stock réservé" }],
    };
    if (!reserveStock(latest.products, items, order.id, createdAt)) {
      const unavailable = items.find(item => {
        const product = latest.products.find(p => p.id === item.productId);
        return !product || availableStock(product) < item.quantity;
      });
      const product = latest.products.find(p => p.id === unavailable?.productId);
      toast({ title: "Stock disponible insuffisant", description: product ? `${product.name} : ${availableStock(product)} kg disponible(s).` : "Un produit est introuvable.", variant: "destructive" });
      return null;
    }
    setState((s) => {
      const reservedProducts = reserveStock(s.products, items, order.id, createdAt);
      return reservedProducts ? { ...s, products: reservedProducts, orders: [order, ...s.orders], cart: [] } : s;
    });
    emitOrder(order, "Nouvelle commande", `${order.ref} · ${order.items.map(i => `${i.quantity} × ${i.productName}`).join(", ")} · ${order.total.toLocaleString("fr-FR")} FCFA`, "success");
    toast({ title: "Commande validée", description: `Référence ${order.ref}` });
    return order;
  };

  const setOrderStatus: EcomCtx["setOrderStatus"] = (id, status, note) => {
    const latest = load();
    const order = latest.orders.find(o => o.id === id);
    if (!order || !user || order.status === status) return;
    const seller = ["pecheur", "mareyeur", "vendeur", "usine", "marches", "entreprise"].includes(user.role) && order.sellerId === currentSellerId;
    const buyerCancellation = user.id === order.buyerId && status === "annulee" && order.status === "en_attente";
    let operator = "";
    try { operator = JSON.parse(localStorage.getItem(`driver_operator_${user.id}`) || '""'); } catch { /* No assigned operator. */ }
    const assignedDriver = user.role === "transporteur" && !!operator && order.carrier?.id === operator && ["expediee", "livree"].includes(status);
    if (!seller && !buyerCancellation && !assignedDriver) return;
    if (["livree", "annulee"].includes(order.status)) {
      toast({ title: "Statut non modifié", description: "Une commande livrée ou annulée conserve son historique final.", variant: "destructive" });
      return;
    }
    const at = new Date().toISOString();
    if (status === "livree" && !deliverStock(latest.products, order.items, order.id, at)) {
      toast({ title: "Livraison impossible", description: "Le stock réservé ne correspond plus aux quantités de la commande.", variant: "destructive" });
      return;
    }
    setState((s) => {
      const current = s.orders.find(o => o.id === id);
      if (!current || ["livree", "annulee"].includes(current.status)) return s;
      let nextProducts = s.products;
      if (status === "annulee") nextProducts = releaseStock(s.products, current.items, id, at);
      if (status === "livree") {
        const delivered = deliverStock(s.products, current.items, id, at);
        if (!delivered) return s;
        nextProducts = delivered;
      }
      return {
        ...s,
        products: nextProducts,
        orders: s.orders.map((o) => o.id === id ? { ...o, status, history: [...o.history, { at, status, note }] } : o),
      };
    });
    if (user?.role !== "transporteur") emitOrder(order, `Commande ${status === "livree" ? "livrée" : status === "expediee" ? "en route" : status === "annulee" ? "annulée" : "actualisée"}`, `${order.ref} · ${note ?? status}`, status === "livree" ? "success" : status === "annulee" ? "warning" : "info");
    toast({ title: "Statut mis à jour" });
  };
  const cancelOrder: EcomCtx["cancelOrder"] = (id) => setOrderStatus(id, "annulee", "Annulée par utilisateur");
  const setPaymentStatus: EcomCtx["setPaymentStatus"] = (id, status) => {
    if (status === "confirme" || status === "rembourse") {
      toast({ title: "Confirmation opérateur requise", description: "Aucun paiement ni remboursement ne peut être confirmé manuellement dans cette démonstration.", variant: "destructive" });
      return;
    }
    const order = state.orders.find(o => o.id === id);
    setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, paymentStatus: status } : o)) }));
    if (order) emitOrder(order, "Paiement actualisé", `${order.ref} · ${status}`, status === "echec" ? "warning" : "info");
  };
  const refundOrder: EcomCtx["refundOrder"] = (id) => {
    setPaymentStatus(id, "rembourse");

  };

  const updateDelivery: EcomCtx["updateDelivery"] = (id, estimatedDelivery, carrier) => {
    const order = state.orders.find(o => o.id === id);
    setState(s => ({ ...s, orders: s.orders.map(o => o.id === id && o.sellerId === currentSellerId ? { ...o, estimatedDelivery, carrier: carrier ?? o.carrier, history: [...o.history, { at: new Date().toISOString(), status: o.status, note: carrier ? `Transport confié à ${carrier.name}` : "Date estimée actualisée" }] } : o) }));
    if (order) emitOrder({ ...order, carrier: carrier ?? order.carrier }, "Transport planifié", `${order.ref} · ${carrier?.name ?? "Livraison"} · arrivée estimée ${new Date(estimatedDelivery).toLocaleString("fr-FR")}`, "success");
  };
  const requestReturn: EcomCtx["requestReturn"] = (id, reason) => {
    if (reason.trim().length < 5) return;
    const order = state.orders.find(o => o.id === id && o.buyerId === currentBuyerId && canRequestReturn(o.status, !!o.returns?.length));
    setState(s => ({ ...s, orders: s.orders.map(o => o.id === id && o.buyerId === currentBuyerId && canRequestReturn(o.status, !!o.returns?.length) ? { ...o, returns: [{ id: crypto.randomUUID(), reason: reason.trim(), status: "demande", at: new Date().toISOString() }] } : o) }));
    if (order) emitOrder(order, "Retour demandé", `${order.ref} · ${reason.trim()}`, "warning", "litiges");
  };
  const resolveReturn: EcomCtx["resolveReturn"] = (id, status) => {
    const order = state.orders.find(o => o.id === id && o.sellerId === currentSellerId);
    setState(s => ({ ...s, orders: s.orders.map(o => o.id === id && o.sellerId === currentSellerId ? { ...o, returns: o.returns?.map(r => ({ ...r, status, history: [...(r.history ?? [{ status: "demande", at: r.at }]), { status, at: new Date().toISOString() }] })) } : o) }));
    if (order) emitOrder(order, "Retour traité par le vendeur", `${order.ref} · ${status}`, status === "refuse" ? "warning" : "success", "litiges");
  };

  const confirmReceipt: EcomCtx["confirmReceipt"] = (id, receipt) => {
    const order = state.orders.find(o => o.id === id && receiptAllowed(o, currentBuyerId));
    setState(s => ({...s, orders: s.orders.map(o => {
      if(o.id !== id || !receiptAllowed(o,currentBuyerId)) return o;
      const at = new Date().toISOString();
      return {...o, receipt: {...receipt,at}, history:[...o.history,{at,status:o.status,note:receipt.outcome}], returns:receipt.outcome !== "Commande conforme" && !o.returns?.length ? [{id:crypto.randomUUID(),reason:`${receipt.outcome} — ${receipt.note}`,status:"demande" as const,at}] : o.returns};
    })}));
    if (order) emitOrder(order, receipt.outcome === "Commande conforme" ? "Réception confirmée" : "Problème signalé à la réception", `${order.ref} · ${receipt.outcome}${receipt.qrScanned ? " · QR vérifié" : " · contrôle manuel"}`, receipt.outcome === "Commande conforme" ? "success" : "warning", receipt.outcome === "Commande conforme" ? "transactions" : "litiges");
  };
  const evaluateOrder: EcomCtx["evaluateOrder"] = (id, ratings, comment) => {
    if(!validRatings(ratings) || comment.trim().length < 5) return;
    const order = state.orders.find(o => o.id === id && o.buyerId === currentBuyerId && o.status === "livree" && o.receipt && !o.evaluation);
    setState(s => {
      const o=s.orders.find(o=>o.id===id && o.buyerId===currentBuyerId && o.status==="livree" && o.receipt && !o.evaluation);
      if(!o) return s;
      const at=new Date().toISOString();
      const reviews=o.items.filter(i=>!s.reviews.some(r=>r.orderId===id && r.productId===i.productId)).map(i=>({id:crypto.randomUUID(),productId:i.productId,orderId:id,author:user?.name ?? "Client",rating:ratings[1],criteria:ratings,comment:comment.trim(),date:at}));
      return {...s,orders:s.orders.map(x=>x.id===id?{...x,evaluation:{ratings,comment:comment.trim(),at}}:x),reviews:[...reviews,...s.reviews]};
    });
    if (order) emitOrder(order, "Nouvelle évaluation client", `${order.ref} · vendeur ${ratings[0]}/5 · produit ${ratings[1]}/5 · livraison ${ratings[4]}/5`, "success", "qualite");
  };
  const addReview: EcomCtx["addReview"] = (r) => {
    if(!state.orders.some(o=>o.id===r.orderId && o.buyerId===currentBuyerId && o.status==="livree" && o.items.some(i=>i.productId===r.productId)) || state.reviews.some(x=>x.orderId===r.orderId && x.productId===r.productId)) return;
    const review: EcomReview = { ...r, id: `r${Date.now()}`, date: new Date().toISOString() };
    setState((s) => ({ ...s, reviews: [review, ...s.reviews] }));
    toast({ title: "Avis publié" });
  };
  const replyReview: EcomCtx["replyReview"] = (id, reply) => {
    const review = state.reviews.find(r => r.id === id);
    const order = state.orders.find(o => o.id === review?.orderId);
    setState((s) => ({ ...s, reviews: s.reviews.map((r) => (r.id === id ? { ...r, sellerReply: reply } : r)) }));
    if (order) emitOrder(order, "Le vendeur a répondu à votre avis", `${order.ref} · ${reply.trim()}`, "success", "qualite");
  };

  return (
    <Ctx.Provider
      value={{
        ...state,
        currentBuyerId,
        currentSellerId,
        createProduct, updateProduct, prepareStock, deleteProduct,
        addToCart, setCartQty, removeCart, clearCart,
        saveAddress, deleteAddress,
        placeOrder, cancelOrder, setOrderStatus, setPaymentStatus, refundOrder,
        updateDelivery, requestReturn, resolveReturn,
        confirmReceipt, evaluateOrder, addReview, replyReview,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useEcommerce() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useEcommerce must be used within EcommerceProvider");
  return ctx;
}
