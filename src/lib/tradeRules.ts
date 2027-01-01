export type OfferStatus = "en_attente" | "acceptee" | "refusee" | "recue";

export interface FishLot {
  id: string;
  ref: string;
  fishermanId: string;
  fishermanName: string;
  landingId: string;
  vessel?: string;
  species: string;
  weight: number;
  pricePerKg: number;
  capturedAt: string;
  landedAt: string;
  place: string;
  photos: string[];
  conservation: string;
  quality: string;
  createdAt: string;
}

export interface PurchaseOffer {
  id: string;
  lotId: string;
  buyerId: string;
  buyerName: string;
  quantity: number;
  pricePerKg: number;
  status: OfferStatus;
  createdAt: string;
  transaction?: { reference: string; confirmedAt: string; declaredBy: string; verified?: boolean };
  inventoryProductId?: string;
  receivedAt?: string;
  storageLocation?: string;
  condition?: string;
}

export interface TradeEvent {
  id: string;
  at: string;
  lotId: string;
  offerId?: string;
  type: "creation" | "offre" | "reservation" | "refus" | "confirmation_externe" | "reception";
  actorId: string;
  actorName: string;
  detail: string;
}

export interface FishTradeState {
  lots: FishLot[];
  offers: PurchaseOffer[];
  events: TradeEvent[];
}

export const emptyFishTrade: FishTradeState = { lots: [], offers: [], events: [] };

export function nextLotRef(lots: Pick<FishLot, "ref">[], species: string) {
  const prefix = species.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z]/g, "").slice(0, 6).toUpperCase() || "POISSON";
  const count = lots.filter(lot => lot.ref.startsWith(`LOT-${prefix}-`)).length + 1;
  return `LOT-${prefix}-${String(count).padStart(3, "0")}`;
}

export function lotQuantities(lot: Pick<FishLot, "id" | "weight">, offers: Pick<PurchaseOffer, "lotId" | "quantity" | "status" | "transaction">[]) {
  const relevant = offers.filter(offer => offer.lotId === lot.id);
  const reserved = relevant.filter(offer => (offer.status === "acceptee" || (offer.status === "recue" && !offer.transaction?.verified))).reduce((sum, offer) => sum + offer.quantity, 0);
  const sold = relevant.filter(offer => offer.status === "recue" && offer.transaction?.verified).reduce((sum, offer) => sum + offer.quantity, 0);
  const available = Math.max(0, lot.weight - reserved - sold);
  const status = available === 0 && sold === lot.weight ? "vendu" : reserved > 0 ? "reserve" : "disponible";
  return { reserved, sold, available, status } as const;
}

export function validOffer(lot: FishLot, offers: PurchaseOffer[], quantity: number, pricePerKg: number) {
  if (!Number.isFinite(quantity) || !Number.isFinite(pricePerKg) || quantity <= 0 || pricePerKg <= 0) return false;
  return quantity <= lotQuantities(lot, offers).available;
}

export function canAcceptOffer(lot: FishLot, offers: PurchaseOffer[], offer: PurchaseOffer) {
  return offer.status === "en_attente" && validOffer(lot, offers, offer.quantity, offer.pricePerKg);
}

export function canReceiveOffer(offer: PurchaseOffer) {
  return offer.status === "acceptee" && !!offer.transaction?.reference.trim();
}
