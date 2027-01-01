import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EcommerceProvider, useEcommerce, type EcomProduct } from "./EcommerceContext";
import type { User } from "./AuthContext";
const identity = vi.hoisted(() => ({ user: null as User | null }));
vi.mock("./AuthContext", () => ({ useAuth: () => ({ user: identity.user }), commerceSellerId: (user: User | null) => user && ["pecheur", "mareyeur", "vendeur"].includes(user.role) ? "s1" : user?.id ?? "signed-out" }));
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
const product: EcomProduct = { id: "p1", name: "Thiof", species: "Thiof", category: "poissons_frais", description: "Frais", price: 4500, priceUnit: "FCFA/kg", stock: 80, reservedStock: 0, stockState: "en_stock", origin: "Mbour", freshness: "frais", images: [], sellerId: "s1", active: true, createdAt: "2026-12-15T16:00:00Z" };
const payload = { addressId: "a1", deliveryMode: "pickup", deliveryFee: 0, paymentMethod: "wave" };
function stored() { return JSON.parse(localStorage.getItem("ecom_v1")!); }
function setUser(role: User["role"], id = role === "client" ? "10" : "2") { identity.user = { id, role, name: "Test", phone: "", email: "test@example.sn" }; }
beforeEach(() => {
  localStorage.clear(); setUser("client");
  localStorage.setItem("ecom_v1", JSON.stringify({ products: [product], sellers: [], reviews: [], addresses: [{ id: "a1", label: "Quai", fullName: "Client", phone: "", street: "Quai", city: "Mbour", region: "Thiès" }], orders: [], cart: [{ productId: "p1", quantity: 30 }] }));
});
afterEach(cleanup);
describe("Réservations et confirmations commerciales", () => {
  it("évite la double commande lors de deux validations sans nouveau rendu", () => {
    const { result } = renderHook(useEcommerce, { wrapper: EcommerceProvider });
    let first: ReturnType<typeof result.current.placeOrder>, second: ReturnType<typeof result.current.placeOrder>;
    act(() => { first = result.current.placeOrder(payload); second = result.current.placeOrder(payload); });
    expect(first!).not.toBeNull(); expect(second!).toBeNull();
    expect(stored().orders).toHaveLength(1); expect(stored().products[0].reservedStock).toBe(30); expect(stored().products[0].stock).toBe(80);
  });
  it("refuse une commande au-delà du stock disponible sans réservation partielle", () => {
    const data = stored(); data.cart[0].quantity = 81; localStorage.setItem("ecom_v1", JSON.stringify(data));
    const { result } = renderHook(useEcommerce, { wrapper: EcommerceProvider });
    act(() => { expect(result.current.placeOrder(payload)).toBeNull(); });
    expect(stored().orders).toHaveLength(0); expect(stored().products[0].reservedStock).toBe(0);
  });
  it("libère le stock lorsque l’acheteur annule sa commande en attente", () => {
    const { result } = renderHook(useEcommerce, { wrapper: EcommerceProvider });
    act(() => { result.current.placeOrder(payload); });
    const id = stored().orders[0].id;
    act(() => { result.current.cancelOrder(id); });
    expect(stored().orders[0].status).toBe("annulee"); expect(stored().products[0].reservedStock).toBe(0); expect(stored().products[0].stock).toBe(80);
  });
  it("sort une seule fois 30 kg à la livraison par le vendeur", () => {
    const { result, rerender } = renderHook(useEcommerce, { wrapper: EcommerceProvider });
    act(() => { result.current.placeOrder(payload); }); const id = stored().orders[0].id;
    setUser("mareyeur"); rerender();
    act(() => { result.current.setOrderStatus(id, "livree"); });
    act(() => { result.current.setOrderStatus(id, "livree"); });
    expect(stored().products[0].stock).toBe(50); expect(stored().products[0].reservedStock).toBe(0);
    expect(stored().products[0].stockMovements.filter((m: { type: string }) => m.type === "livraison")).toHaveLength(1);
  });
  it("ne permet ni paiement confirmé ni remboursement simulé", () => {
    const { result } = renderHook(useEcommerce, { wrapper: EcommerceProvider });
    act(() => { result.current.placeOrder(payload); }); const id = stored().orders[0].id;
    act(() => { result.current.setPaymentStatus(id, "confirme"); result.current.refundOrder(id); });
    expect(stored().orders[0].paymentStatus).toBe("en_attente");
  });
  it("ne permet pas au client de livrer sa propre commande ou modifier les stocks", () => {
    const { result } = renderHook(useEcommerce, { wrapper: EcommerceProvider });
    act(() => { result.current.placeOrder(payload); }); const id = stored().orders[0].id;
    act(() => { result.current.setOrderStatus(id, "livree"); result.current.updateProduct("p1", { stock: 1 }); });
    expect(stored().orders[0].status).toBe("en_attente"); expect(stored().products[0].stock).toBe(80);
  });
  it("conserve les réservations et mouvements quand une fiche produit est modifiée", () => {
    const { result, rerender } = renderHook(useEcommerce, { wrapper: EcommerceProvider });
    act(() => { result.current.placeOrder(payload); }); setUser("mareyeur"); rerender();
    act(() => { result.current.updateProduct("p1", { price: 5000, stockMovements: [], reservedStock: 0 }); });
    expect(stored().products[0].price).toBe(5000); expect(stored().products[0].reservedStock).toBe(30); expect(stored().products[0].stockMovements).toHaveLength(1);
  });
});
