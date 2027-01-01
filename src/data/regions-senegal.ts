export interface RegionPole {
  id: string;
  region: string;
  ville: string;
  position: [number, number];
  phase: 1 | 2 | 3;
  poles: {
    peche: boolean;
    stockage: boolean;
    logistique: boolean;
    formation: boolean;
    financier: boolean;
    iaData: boolean;
    environnement: boolean;
  };
  ambassadeurs: number;
  description: string;
}

export const regionsSenegal: RegionPole[] = [
  {
    id: "dakar", region: "Dakar", ville: "Dakar", position: [14.6928, -17.4467], phase: 1,
    poles: { peche: true, stockage: true, logistique: true, formation: true, financier: true, iaData: true, environnement: true },
    ambassadeurs: 24,
    description: "Pôle national: siège, centre logistique principal, hub IA & Data.",
  },
  {
    id: "mbour", region: "Thiès", ville: "Mbour", position: [14.4, -16.97], phase: 1,
    poles: { peche: true, stockage: true, logistique: true, formation: true, financier: true, iaData: false, environnement: true },
    ambassadeurs: 12,
    description: "Quai de pêche majeur, transformation et export.",
  },
  {
    id: "saint-louis", region: "Saint-Louis", ville: "Saint-Louis", position: [16.0179, -16.4896], phase: 1,
    poles: { peche: true, stockage: true, logistique: false, formation: true, financier: true, iaData: false, environnement: true },
    ambassadeurs: 10,
    description: "Zone nord, pêche artisanale historique, gestion ZEE.",
  },
  {
    id: "joal", region: "Thiès", ville: "Joal-Fadiouth", position: [14.165, -16.85], phase: 1,
    poles: { peche: true, stockage: true, logistique: true, formation: true, financier: false, iaData: false, environnement: true },
    ambassadeurs: 8,
    description: "Centre de transformation traditionnelle et fumage.",
  },
  {
    id: "ziguinchor", region: "Ziguinchor", ville: "Ziguinchor", position: [12.5681, -16.2719], phase: 1,
    poles: { peche: true, stockage: true, logistique: false, formation: true, financier: true, iaData: false, environnement: true },
    ambassadeurs: 9,
    description: "Casamance: aquaculture, mangroves, biodiversité.",
  },
  {
    id: "kayar", region: "Thiès", ville: "Kayar", position: [14.92, -17.12], phase: 2,
    poles: { peche: true, stockage: true, logistique: false, formation: false, financier: false, iaData: false, environnement: true },
    ambassadeurs: 5, description: "Quai stratégique - Phase 2",
  },
  {
    id: "kafountine", region: "Ziguinchor", ville: "Kafountine", position: [12.92, -16.81], phase: 2,
    poles: { peche: true, stockage: false, logistique: false, formation: false, financier: false, iaData: false, environnement: true },
    ambassadeurs: 4, description: "Pôle régional Phase 2",
  },
  {
    id: "louga", region: "Louga", ville: "Louga", position: [15.6173, -16.2253], phase: 3,
    poles: { peche: false, stockage: true, logistique: true, formation: false, financier: false, iaData: false, environnement: false },
    ambassadeurs: 2, description: "Phase 3: nationalisation",
  },
];
