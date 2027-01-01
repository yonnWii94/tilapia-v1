import { describe, expect, it } from "vitest";
import { availableStock, deliverStock, preparationResult, releaseStock, reserveStock, type StockProductLike } from "./stockRules";

const product: StockProductLike = { id: "p1", stock: 80, reservedStock: 0, stockState: "en_stock" };
const order = [{ productId: "p1", quantity: 30 }];

describe("Stocks physiques, réservés et disponibles", () => {
  it("réserve tout le panier sans diminuer immédiatement le stock physique", () => {
    const result = reserveStock([product], order, "o1", "2026-12-15T10:00:00Z");
    expect(result?.[0].stock).toBe(80);
    expect(result?.[0].reservedStock).toBe(30);
    expect(availableStock(result![0])).toBe(50);
  });

  it("refuse toute la réservation si une ligne dépasse le disponible", () => {
    const other: StockProductLike = { id: "p2", stock: 5, stockState: "en_stock" };
    const result = reserveStock([product, other], [...order, { productId: "p2", quantity: 6 }], "o2", "2026-12-15T10:00:00Z");
    expect(result).toBeNull();
    expect(product.reservedStock).toBe(0);
  });

  it("libère une réservation annulée sans créer de stock physique", () => {
    const reserved = reserveStock([product], order, "o1", "2026-12-15T10:00:00Z")!;
    const released = releaseStock(reserved, order, "o1", "2026-12-15T11:00:00Z");
    expect(released[0].stock).toBe(80);
    expect(availableStock(released[0])).toBe(80);
    expect(released[0].stockMovements).toHaveLength(2);
  });

  it("sort une seule fois le stock physique à la livraison", () => {
    const reserved = reserveStock([product], order, "o1", "2026-12-15T10:00:00Z")!;
    const delivered = deliverStock(reserved, order, "o1", "2026-12-15T12:00:00Z")!;
    expect(delivered[0].stock).toBe(50);
    expect(delivered[0].reservedStock).toBe(0);
    expect(deliverStock(delivered, order, "o1", "2026-12-15T13:00:00Z")).toBeNull();
  });

  it("empêche une préparation sur des quantités réservées et valide le rendement", () => {
    expect(preparationResult(80, 30, 50, 42)).toBe(true);
    expect(preparationResult(80, 30, 51, 42)).toBe(false);
    expect(preparationResult(80, 0, 30, 31)).toBe(false);
  });
});
