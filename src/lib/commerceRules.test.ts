import { describe, it, expect } from "vitest";
import { commissionFor, validBid, salePrice, carrierMatches, canCreateAuction, canRequestReturn } from "./commerceRules";
describe("Commerce rules", () => {
  it("publishes wholesaler lots of 500 kg with an eligible truck", () => expect(carrierMatches({ capacity: 1000, regions: ["Dakar"], available: true }, 500, "Dakar", false)).toBe(true));
  it("computes the chosen percentage commission", () => expect(commissionFor(100000, "percentage", 4)).toBe(4000));
  it("computes the chosen flat commission", () => expect(commissionFor(100000, "fixed", 2500)).toBe(2500));
  it("rejects bids after closing", () => expect(validBid(2000, 1000, "2026-01-01", Date.parse("2026-01-02"))).toBe(false));
  it("rejects a bid below the current offer", () => expect(validBid(500, 1000, "2030-01-01", Date.parse("2026-01-02"))).toBe(false));
  it("applies an active seller promotion", () => expect(salePrice({ price: 10000, promotion: { percent: 20, endsAt: "2030-01-01" } }, Date.parse("2026-01-01"))).toBe(8000));
  it("ignores an expired promotion", () => expect(salePrice({ price: 10000, promotion: { percent: 20, endsAt: "2025-01-01" } }, Date.parse("2026-01-01"))).toBe(10000));
  it("excludes maritime transport unless relevant", () => expect(carrierMatches({ capacity: 1000, regions: ["Dakar"], available: true, maritime: true }, 500, "Dakar", false)).toBe(false));
  it("lets wholesalers publish but not clients", () => { expect(canCreateAuction("mareyeur")).toBe(true); expect(canCreateAuction("client")).toBe(false); });
  it("allows a single return only after delivery", () => { expect(canRequestReturn("livree", false)).toBe(true); expect(canRequestReturn("expediee", false)).toBe(false); expect(canRequestReturn("livree", true)).toBe(false); });
});
import { dutchPrice, auctionWinner, settle, deliveryRate, carrierQuote } from "./commerceRules";
describe("enchères avancées", () => {
  it("prix hollandais à mi-parcours", () => { expect(dutchPrice(200000, 100000, "2026-01-01T00:00:00Z", "2026-01-01T01:00:00Z", Date.parse("2026-01-01T00:30:00Z"))).toBe(150000); });
  it("hollandaise : la première offre gagne", () => { expect(auctionWinner("hollandaise", [{ amount: 150000, at: "2" }, { amount: 140000, at: "1" }])?.amount).toBe(140000); });
  it("scellée : la plus haute offre gagne", () => { expect(auctionWinner("scellee", [{ amount: 150000, at: "2" }, { amount: 180000, at: "3" }])?.amount).toBe(180000); });
  it("commission 5 % prélevée, vendeur crédité du net", () => { expect(settle(500000, "percentage", 5)).toEqual({ gross: 500000, fee: 25000, net: 475000 }); });
  it("taux de livraison hors annulées", () => { expect(deliveryRate([{ status: "livree" }, { status: "en_attente" }, { status: "annulee" }])).toBe(50); });
  it("devis transporteur = base + kg", () => { expect(carrierQuote({ base: 15000, perKg: 20 }, 500)).toBe(25000); });
});
