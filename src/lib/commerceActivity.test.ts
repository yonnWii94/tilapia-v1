import { describe, expect, it } from "vitest";
import { notificationVisibleFor } from "./commerceActivity";

const audience = { roles: ["client", "vendeur", "mareyeur", "pecheur", "transporteur", "admin_central"] as const, userIds: ["10"], sellerId: "s1", carrierId: "paps" };
const notification = { audience: { ...audience, roles: [...audience.roles] } };

describe("Notifications commerciales par profil", () => {
  it("montre la commande au client concerné, pas à un autre client", () => {
    expect(notificationVisibleFor(notification, { id: "10", role: "client" }, "signed-out")).toBe(true);
    expect(notificationVisibleFor(notification, { id: "99", role: "client" }, "signed-out")).toBe(false);
  });
  it("partage la même vente entre vendeur, mareyeur et pêcheur de la boutique", () => {
    for (const role of ["vendeur", "mareyeur", "pecheur"] as const) {
      expect(notificationVisibleFor(notification, { id: role, role }, "s1")).toBe(true);
      expect(notificationVisibleFor(notification, { id: role, role }, "s2")).toBe(false);
    }
  });
  it("cible le transporteur choisi et l’administration", () => {
    expect(notificationVisibleFor(notification, { id: "11", role: "transporteur" }, "signed-out", "paps")).toBe(true);
    expect(notificationVisibleFor(notification, { id: "11", role: "transporteur" }, "signed-out", "cosama")).toBe(false);
    expect(notificationVisibleFor(notification, { id: "13", role: "admin_central" }, "signed-out")).toBe(true);
  });
  it("permet de masquer une notification sans la supprimer pour les autres profils", () => {
    expect(notificationVisibleFor({ ...notification, dismissedBy: ["10"] }, { id: "10", role: "client" }, "signed-out")).toBe(false);
    expect(notificationVisibleFor({ ...notification, dismissedBy: ["10"] }, { id: "12", role: "vendeur" }, "s1")).toBe(true);
  });
});
