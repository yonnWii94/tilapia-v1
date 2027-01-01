export interface DonItem {
  id: string;
  title: string;
  description: string;
  condition: "bon" | "correct" | "a_reparer";
  category: string;
  location: string;
  price: "gratuit" | "solidaire";
  image?: string;
}

export interface EntraideRequest {
  id: string;
  type: "urgent" | "demande";
  title: string;
  description: string;
  author: string;
  location: string;
  timeAgo: string;
}

export const impactStats = {
  objetsDonnes: 124,
  moteursRepares: 42,
};

export const locationFilters = ["Tous les Quais", "Saint-Louis", "Kayar", "Joal-Fadiouth", "Mbour"];
export const categoryFilters = ["Tout le matériel", "Moteurs hors-bord", "Filets à réparer", "Gilets & Sécurité", "Glacières"];

export const donItems: DonItem[] = [
  { id: "1", title: "Moteur Yamaha 15cv", description: "Besoin d'un petit réglage carbu. Idéal pour pièces ou réparation rapide.", condition: "a_reparer", category: "Moteurs hors-bord", location: "Quai Saint-Louis", price: "solidaire" },
  { id: "2", title: "Filets à mailles fines", description: "200m de filets. Quelques trous à boucher, bon état général du fil.", condition: "correct", category: "Filets à réparer", location: "Quai Kayar", price: "gratuit" },
  { id: "3", title: "Lot de 5 Gilets de Sauvetage", description: "Matériel de sécurité aux normes. Un peu décoloré mais flotte parfaitement.", condition: "bon", category: "Gilets & Sécurité", location: "Quai Joal", price: "gratuit" },
  { id: "4", title: "Glacière Isotherme 60L", description: "Parfait pour la conservation en pirogue. Poignées renforcées.", condition: "correct", category: "Glacières", location: "Quai Saint-Louis", price: "solidaire" },
];

export const entraideRequests: EntraideRequest[] = [
  { id: "1", type: "urgent", title: "Cherche hélice Yamaha 40cv", description: "Moussa à Kayar : 'En panne depuis 3 jours, si quelqu'un a une pièce d'occasion...'", author: "Moussa", location: "Kayar", timeAgo: "Il y a 2h" },
  { id: "2", type: "demande", title: "Aiguilles pour filets", description: "Amadou à Joal : 'Besoin d'aiguilles de rechange pour réparer nos sennes tournantes.'", author: "Amadou", location: "Joal", timeAgo: "Il y a 1j" },
];
