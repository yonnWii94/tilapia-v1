import { describe, expect, it } from "vitest";
import { canAcceptOffer, canReceiveOffer, lotQuantities, nextLotRef, validOffer, type FishLot, type PurchaseOffer } from "./tradeRules";

const lot: FishLot = {
  id: "l1", ref: "LOT-THIOF-001", fishermanId: "1", fishermanName: "Moussa Diop", landingId: "d1",
  species: "Thiof", weight: 80, pricePerKg: 4500, capturedAt: "2026-12-15T05:00:00Z",
  landedAt: "2026-12-15T16:00:00Z", place: "Quai de Mbour", photos: [], conservation: "Glace 0–4 °C",
  quality: "Extra", createdAt: "2026-12-15T16:10:00Z",
};
const offer: PurchaseOffer = {
  id: "of1", lotId: "l1", buyerId: "2", buyerName: "Aminata Sow", quantity: 80,
  pricePerKg: 4500, status: "en_attente", createdAt: "2026-12-15T16:20:00Z",
};

describe("Circuit des lots du pêcheur au mareyeur", () => {
  it("crée une référence lisible et incrémentale", () => {
    expect(nextLotRef([], "Thiof")).toBe("LOT-THIOF-001");
    expect(nextLotRef([{ ref: "LOT-THIOF-001" }], "Thiof")).toBe("LOT-THIOF-002");
  });

  it("empêche une offre supérieure au poids encore disponible", () => {
    expect(validOffer(lot, [], 80, 4500)).toBe(true);
    expect(validOffer(lot, [], 81, 4500)).toBe(false);
  });

  it("réserve le lot à l’acceptation puis le passe à vendu après réception", () => {
    expect(canAcceptOffer(lot, [offer], offer)).toBe(true);
    const accepted = { ...offer, status: "acceptee" as const };
    expect(lotQuantities(lot, [accepted])).toEqual({ reserved: 80, sold: 0, available: 0, status: "reserve" });
    expect(canReceiveOffer(accepted)).toBe(false);
    const received = { ...accepted, status: "recue" as const, transaction: { reference: "WAVE-1234", confirmedAt: "2026-12-15T17:00:00Z", declaredBy: "2", verified: true } };
    expect(lotQuantities(lot, [received])).toEqual({ reserved: 0, sold: 80, available: 0, status: "vendu" });
  });

  it("ne confond pas réception déclarée et vente payée vérifiée", () => {
    const received = { ...offer, status: "recue" as const, transaction: { reference: "OM-001", confirmedAt: "2026-12-15T17:00:00Z", declaredBy: "2" } };
    expect(lotQuantities(lot, [received])).toEqual({ reserved: 80, sold: 0, available: 0, status: "reserve" });
  });

  it("exige une référence de transaction externe avant la réception", () => {
    const accepted = { ...offer, status: "acceptee" as const };
    expect(canReceiveOffer(accepted)).toBe(false);
    expect(canReceiveOffer({ ...accepted, transaction: { reference: "OM-2026-001", confirmedAt: "2026-12-15T17:00:00Z", declaredBy: "2" } })).toBe(true);
  });
});
