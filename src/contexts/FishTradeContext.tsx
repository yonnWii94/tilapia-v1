import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useEcommerce } from "@/contexts/EcommerceContext";
import { notifyCommerce } from "@/lib/commerceActivity";
import {
  canAcceptOffer,
  canReceiveOffer,
  emptyFishTrade,
  lotQuantities,
  nextLotRef,
  validOffer,
  type FishLot,
  type FishTradeState,
  type PurchaseOffer,
  type TradeEvent,
} from "@/lib/tradeRules";

const STORAGE_KEY = "fish_trade_v1";

type LotInput = Omit<FishLot, "id" | "ref" | "fishermanId" | "fishermanName" | "createdAt">;

interface FishTradeContextValue extends FishTradeState {
  createLot: (input: LotInput) => string | null;
  makeOffer: (lotId: string, quantity: number, pricePerKg: number) => boolean;
  acceptOffer: (offerId: string) => boolean;
  refuseOffer: (offerId: string) => boolean;
  recordTransaction: (offerId: string, reference: string) => boolean;
  receiveOffer: (offerId: string, storageLocation: string, condition: string) => string | null;
}

const FishTradeContext = createContext<FishTradeContextValue | undefined>(undefined);

function loadTrade(): FishTradeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...emptyFishTrade, ...JSON.parse(raw) } : emptyFishTrade;
  } catch {
    return emptyFishTrade;
  }
}

export function FishTradeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { currentSellerId, createProduct, updateProduct } = useEcommerce();
  const [state, setState] = useState<FishTradeState>(loadTrade);

  useEffect(() => {
    const sync = (event: Event) => {
      if (event instanceof StorageEvent ? event.key === STORAGE_KEY : (event as CustomEvent).detail === STORAGE_KEY) setState(loadTrade());
    };
    window.addEventListener("storage", sync);
    window.addEventListener("commerce-sync", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("commerce-sync", sync);
    };
  }, []);

  const commit = (mutate: (current: FishTradeState) => FishTradeState | null) => {
    const next = mutate(loadTrade());
    if (!next) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setState(next);
      window.dispatchEvent(new CustomEvent("commerce-sync", { detail: STORAGE_KEY }));
      return true;
    } catch {
      toast.error("Le navigateur n’a pas pu enregistrer cette opération.");
      return false;
    }
  };

  const event = (input: Omit<TradeEvent, "id" | "at" | "actorId" | "actorName">): TradeEvent => ({
    ...input,
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    actorId: user?.id ?? "signed-out",
    actorName: user?.name ?? "Utilisateur",
  });

  const createLot: FishTradeContextValue["createLot"] = input => {
    if (!user || user.role !== "pecheur" || !input.species.trim() || !Number.isFinite(input.weight) || input.weight <= 0 || !Number.isFinite(input.pricePerKg) || input.pricePerKg <= 0 || !Number.isFinite(Date.parse(input.capturedAt)) || Date.parse(input.capturedAt) > Date.parse(input.landedAt) || !input.conservation.trim()) {
      toast.error("Vérifiez l’espèce, le poids, le prix et la conservation du lot.");
      return null;
    }
    const id = crypto.randomUUID();
    const lot: FishLot = {
      ...input,
      id,
      ref: nextLotRef(state.lots, input.species),
      fishermanId: user.id,
      fishermanName: user.name,
      createdAt: new Date().toISOString(),
    };
    const saved = commit(current => current.lots.some(l => l.landingId === input.landingId && l.fishermanId === user.id) ? null : ({
      lots: [{ ...lot, ref: nextLotRef(current.lots, input.species) }, ...current.lots],
      offers: current.offers,
      events: [event({ lotId: id, type: "creation", detail: `${lot.weight} kg de ${lot.species} publié(s) à ${lot.place}` }), ...current.events],
    }));
    if (!saved) return null;
    notifyCommerce({
      actor: user,
      title: "Nouveau lot au débarquement",
      message: `${lot.ref} · ${lot.weight} kg de ${lot.species} · ${lot.place}`,
      kind: "success",
      audience: { roles: ["mareyeur", "vendeur"] },
      links: { mareyeur: "/espace-mareyeur/approvisionnement", vendeur: "/espace-mareyeur/approvisionnement" },
    });
    toast.success(`${lot.ref} publié auprès des mareyeurs`);
    return id;
  };

  const makeOffer: FishTradeContextValue["makeOffer"] = (lotId, quantity, pricePerKg) => {
    if (!user || !["mareyeur", "vendeur"].includes(user.role)) return false;
    const lot = state.lots.find(item => item.id === lotId);
    if (!lot || !validOffer(lot, state.offers, quantity, pricePerKg) || state.offers.some(offer => offer.lotId === lotId && offer.buyerId === user.id && ["en_attente", "acceptee"].includes(offer.status))) {
      toast.error("Offre impossible : vérifiez le disponible ou votre offre déjà active.");
      return false;
    }
    const offer: PurchaseOffer = {
      id: crypto.randomUUID(), lotId, buyerId: user.id, buyerName: user.name,
      quantity, pricePerKg, status: "en_attente", createdAt: new Date().toISOString(),
    };
    const saved = commit(current => {
      const currentLot = current.lots.find(item => item.id === lotId);
      if (!currentLot || !validOffer(currentLot, current.offers, quantity, pricePerKg) || current.offers.some(item => item.lotId === lotId && item.buyerId === user.id && ["en_attente", "acceptee"].includes(item.status))) return null;
      return {
        ...current,
        offers: [offer, ...current.offers],
        events: [event({ lotId, offerId: offer.id, type: "offre", detail: `${quantity} kg proposé(s) à ${pricePerKg.toLocaleString("fr-FR")} FCFA/kg par ${user.name}` }), ...current.events],
      };
    });
    if (!saved) return false;
    notifyCommerce({
      actor: user,
      title: "Offre d’achat reçue",
      message: `${lot.ref} · ${quantity} kg à ${pricePerKg.toLocaleString("fr-FR")} FCFA/kg · ${user.name}`,
      kind: "info",
      audience: { userIds: [lot.fishermanId] },
      links: { pecheur: "/espace-pecheur/offres" },
    });
    toast.success("Offre envoyée au pêcheur");
    return true;
  };

  const acceptOffer: FishTradeContextValue["acceptOffer"] = offerId => {
    if (!user || user.role !== "pecheur") return false;
    const latest = loadTrade();
    const offer = latest.offers.find(item => item.id === offerId);
    const lot = latest.lots.find(item => item.id === offer?.lotId);
    if (!offer || !lot || lot.fishermanId !== user.id || !canAcceptOffer(lot, latest.offers, offer)) {
      toast.error("Cette offre ne peut plus être acceptée avec le stock disponible.");
      return false;
    }
    const saved = commit(current => {
      const currentOffer = current.offers.find(item => item.id === offerId);
      const currentLot = current.lots.find(item => item.id === offer.lotId);
      if (!currentOffer || !currentLot || !canAcceptOffer(currentLot, current.offers, currentOffer)) return null;
      return {
        ...current,
        offers: current.offers.map(item => item.id === offerId ? { ...item, status: "acceptee" } : item),
        events: [event({ lotId: lot.id, offerId, type: "reservation", detail: `${offer.quantity} kg réservé(s) pour ${offer.buyerName}` }), ...current.events],
      };
    });
    if (!saved) return false;
    notifyCommerce({
      actor: user,
      title: "Offre acceptée · lot réservé",
      message: `${lot.ref} · ${offer.quantity} kg · ${(offer.quantity * offer.pricePerKg).toLocaleString("fr-FR")} FCFA`,
      kind: "success",
      audience: { userIds: [offer.buyerId] },
      links: { mareyeur: "/espace-mareyeur/approvisionnement", vendeur: "/espace-mareyeur/approvisionnement" },
    });
    toast.success("Offre acceptée, quantité réservée");
    return true;
  };

  const refuseOffer: FishTradeContextValue["refuseOffer"] = offerId => {
    if (!user || user.role !== "pecheur") return false;
    const latest = loadTrade();
    const offer = latest.offers.find(item => item.id === offerId);
    const lot = latest.lots.find(item => item.id === offer?.lotId);
    if (!offer || !lot || lot.fishermanId !== user.id || offer.status !== "en_attente") return false;
    const saved = commit(current => ({
      ...current,
      offers: current.offers.map(item => item.id === offerId && item.status === "en_attente" ? { ...item, status: "refusee" } : item),
      events: [event({ lotId: lot.id, offerId, type: "refus", detail: `Offre de ${offer.buyerName} refusée` }), ...current.events],
    }));
    if (saved) {
      notifyCommerce({ actor: user, title: "Offre refusée", message: `${lot.ref} · ${offer.quantity} kg`, kind: "warning", audience: { userIds: [offer.buyerId] }, links: { mareyeur: "/espace-mareyeur/approvisionnement", vendeur: "/espace-mareyeur/approvisionnement" } });
      toast.success("Offre refusée");
    }
    return saved;
  };

  const recordTransaction: FishTradeContextValue["recordTransaction"] = (offerId, reference) => {
    if (!user || reference.trim().length < 4) {
      toast.error("Saisissez la référence fournie par le prestataire de paiement.");
      return false;
    }
    const latest = loadTrade();
    const offer = latest.offers.find(item => item.id === offerId);
    const lot = latest.lots.find(item => item.id === offer?.lotId);
    if (!offer || !lot || offer.buyerId !== user.id || offer.status !== "acceptee" || offer.transaction) {
      toast.error("Cette offre n’attend pas de confirmation externe.");
      return false;
    }
    const saved = commit(current => ({
      ...current,
      offers: current.offers.map(item => item.id === offerId && item.status === "acceptee" && !item.transaction ? { ...item, transaction: { reference: reference.trim(), confirmedAt: new Date().toISOString(), declaredBy: user.id } } : item),
      events: [event({ lotId: lot.id, offerId, type: "confirmation_externe", detail: `Confirmation externe déclarée · référence ${reference.trim()}` }), ...current.events],
    }));
    if (!saved) return false;
    notifyCommerce({ actor: user, title: "Confirmation de transaction enregistrée", message: `${lot.ref} · référence ${reference.trim()} · vérification locale non bancaire`, kind: "success", audience: { userIds: [lot.fishermanId] }, links: { pecheur: "/espace-pecheur/offres" } });
    toast.success("Référence externe enregistrée — aucun paiement n’a été traité ici");
    return true;
  };

  const receiveOffer: FishTradeContextValue["receiveOffer"] = (offerId, storageLocation, condition) => {
    if (!user || !storageLocation.trim() || !condition.trim()) {
      toast.error("Renseignez l’emplacement et l’état constaté à la réception.");
      return null;
    }
    const latest = loadTrade();
    const offer = latest.offers.find(item => item.id === offerId);
    const lot = latest.lots.find(item => item.id === offer?.lotId);
    if (!offer || !lot || offer.buyerId !== user.id || !canReceiveOffer(offer)) {
      toast.error("Une confirmation de transaction externe est requise avant la réception.");
      return null;
    }
    const receivedAt = new Date().toISOString();
    const productId = createProduct({
      name: lot.species,
      species: lot.species,
      category: "poissons_frais",
      description: `${lot.quality}. Lot ${lot.ref} acheté à ${lot.fishermanName}.`,
      price: offer.pricePerKg,
      wholesalePrice: offer.pricePerKg,
      priceUnit: "FCFA/kg",
      stock: offer.quantity,
      reservedStock: 0,
      stockState: "en_stock",
      origin: lot.place,
      freshness: /congel|surgel/i.test(lot.conservation) ? "surgele" : "frais",
      images: lot.photos.length ? lot.photos : ["/src/assets/fish-merou.jpg"],
      sellerId: currentSellerId,
      active: false,
      traceability: { lotId: lot.ref, vessel: lot.vessel, capturedAt: lot.capturedAt },
      procurement: {
        offerId: offer.id,
        fishermanId: lot.fishermanId,
        fishermanName: lot.fishermanName,
        purchasePricePerKg: offer.pricePerKg,
        receivedAt,
        storageLocation: storageLocation.trim(),
        condition: condition.trim(),
      },
      stockMovements: [{ id: crypto.randomUUID(), at: receivedAt, type: "reception", reference: lot.ref, physicalDelta: offer.quantity, reservedDelta: 0, note: `${offer.quantity} kg réceptionné(s) auprès de ${lot.fishermanName} · ${condition.trim()}` }],
    });
    if (!productId) return null;
    const saved = commit(current => {
      const currentOffer = current.offers.find(item => item.id === offerId);
      if (!currentOffer || !canReceiveOffer(currentOffer)) return null;
      return {
        ...current,
        offers: current.offers.map(item => item.id === offerId ? { ...item, status: "recue", inventoryProductId: productId, receivedAt, storageLocation: storageLocation.trim(), condition: condition.trim() } : item),
        events: [event({ lotId: lot.id, offerId, type: "reception", detail: `${offer.quantity} kg réceptionné(s) dans le stock · ${storageLocation.trim()} · produit ${productId}` }), ...current.events],
      };
    });
    if (!saved) {
      updateProduct(productId, { active: false, description: "Réception à réconcilier : l’enregistrement du lot a échoué. Ne pas publier ce stock." });
      toast.error("Réception incomplète : le stock interne doit être réconcilié avant publication.");
      return null;
    }
    notifyCommerce({ actor: user, title: "Lot réceptionné dans le stock", message: `${lot.ref} · ${offer.quantity} kg · ${storageLocation.trim()}`, kind: "success", audience: { userIds: [lot.fishermanId] }, links: { pecheur: "/espace-pecheur/offres" } });
    toast.success("Réception déclarée : stock créé, vente en attente de vérification du paiement");
    return productId;
  };

  return <FishTradeContext.Provider value={{ ...state, createLot, makeOffer, acceptOffer, refuseOffer, recordTransaction, receiveOffer }}>
    {children}
  </FishTradeContext.Provider>;
}

export function useFishTrade() {
  const context = useContext(FishTradeContext);
  if (!context) throw new Error("useFishTrade must be used within FishTradeProvider");
  return context;
}

export { lotQuantities };
