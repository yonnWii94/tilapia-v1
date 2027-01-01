import { Recycle, Wrench, Snowflake, Sun, Package, type LucideIcon } from "lucide-react";

export type IndustryId = "recyclage" | "mecanique" | "froid" | "energie" | "emballage";

export interface IndustryProduct {
  name: string;
  price: number;
  unit: string;
  image: string;
  rating: number;
  reviews: number;
  badge?: string;
}

export interface IndustryDef {
  id: IndustryId;
  name: string;
  tagline: string;
  partner: string;
  location: string;
  icon: LucideIcon;
  color: string;
  gradient: string; // tailwind gradient
  hero: string;
  bienTypes: string[];
  serviceTypes: string[];
  trocAccepted: string[];
  trocOffered: string[];
  showcase: IndustryProduct[];
}

export const INDUSTRIES: IndustryDef[] = [
  {
    id: "recyclage",
    name: "Recyclage Marin",
    tagline: "Économie circulaire des déchets marins",
    partner: "EcoMarine Sénégal",
    location: "Hann Bel-Air",
    icon: Recycle,
    color: "text-emerald-600",
    gradient: "from-emerald-500/90 via-teal-500/80 to-cyan-500/70",
    hero: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80",
    bienTypes: ["Plastique revalorisé", "Filets recyclés", "Bacs upcyclés"],
    serviceTypes: ["Collecte déchets marins", "Tri spécialisé", "Audit environnemental"],
    trocAccepted: ["Filets usagés (kg)", "Plastiques collectés (kg)", "Polystyrène (kg)"],
    trocOffered: ["Points fidélité", "Bons d'achat matériel", "Kits sécurité"],
    showcase: [
      { name: "Bac upcyclé 60L (filets recyclés)", price: 8500, unit: "pièce", rating: 4.8, reviews: 132, badge: "Eco",
        image: "https://images.unsplash.com/photo-1558640476-437a2b9438a2?auto=format&fit=crop&w=600&q=80" },
      { name: "Plaque polymère marine 100x50cm", price: 12000, unit: "plaque", rating: 4.6, reviews: 58,
        image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=600&q=80" },
      { name: "Cordage recyclé 10m", price: 4500, unit: "rouleau", rating: 4.9, reviews: 214, badge: "Top",
        image: "https://images.unsplash.com/photo-1520206444322-d8df14338e54?auto=format&fit=crop&w=600&q=80" },
    ],
  },
  {
    id: "mecanique",
    name: "Mécanique Marine",
    tagline: "Moteurs, pièces détachées et entretien",
    partner: "AtelierMer Mbour",
    location: "Mbour",
    icon: Wrench,
    color: "text-blue-600",
    gradient: "from-blue-600/90 via-indigo-500/80 to-slate-600/70",
    hero: "https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&w=1200&q=80",
    bienTypes: ["Moteur hors-bord", "Hélice", "Pièces moteur", "Lubrifiants"],
    serviceTypes: ["Révision complète", "Réparation urgente", "Diagnostic"],
    trocAccepted: ["Captures fraîches (kg)", "Pièces récupérées"],
    trocOffered: ["Heures de main-d'œuvre", "Pièces d'occasion", "Forfait entretien"],
    showcase: [
      { name: "Moteur hors-bord 15CV", price: 950000, unit: "unité", rating: 4.7, reviews: 41, badge: "Pro",
        image: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=600&q=80" },
      { name: "Hélice inox 3 pales", price: 65000, unit: "pièce", rating: 4.5, reviews: 88,
        image: "https://images.unsplash.com/photo-1605557202138-cb13f3a89cbb?auto=format&fit=crop&w=600&q=80" },
      { name: "Kit révision annuelle", price: 35000, unit: "forfait", rating: 4.9, reviews: 156,
        image: "https://images.unsplash.com/photo-1632823469850-2f77dd9c7f93?auto=format&fit=crop&w=600&q=80" },
    ],
  },
  {
    id: "froid",
    name: "Chaîne du Froid",
    tagline: "Glace, conservation et chambres froides",
    partner: "Glacière du Port",
    location: "Soumbédioune",
    icon: Snowflake,
    color: "text-cyan-600",
    gradient: "from-cyan-500/90 via-sky-500/80 to-blue-600/70",
    hero: "https://images.unsplash.com/photo-1601651197-3a4f7ca1e7e9?auto=format&fit=crop&w=1200&q=80",
    bienTypes: ["Bloc de glace 25kg", "Bac isotherme", "Sondes température"],
    serviceTypes: ["Location chambre froide (jour)", "Transport frigorifique", "Stockage rapide"],
    trocAccepted: ["Surplus de captures", "Heures de pêche"],
    trocOffered: ["Blocs de glace", "Jours de stockage", "Trajet frigorifique"],
    showcase: [
      { name: "Bloc de glace 25kg", price: 1500, unit: "bloc", rating: 4.8, reviews: 540, badge: "Frais",
        image: "https://images.unsplash.com/photo-1551244072-5d12893278ab?auto=format&fit=crop&w=600&q=80" },
      { name: "Bac isotherme 120L", price: 28000, unit: "pièce", rating: 4.7, reviews: 92,
        image: "https://images.unsplash.com/photo-1571167530149-c1105dac0d65?auto=format&fit=crop&w=600&q=80" },
      { name: "Sonde IoT température", price: 18000, unit: "kit", rating: 4.6, reviews: 33,
        image: "https://images.unsplash.com/photo-1535378620166-273708d44e4c?auto=format&fit=crop&w=600&q=80" },
    ],
  },
  {
    id: "energie",
    name: "Énergie Solaire",
    tagline: "Kits solaires & autonomie maritime",
    partner: "SolarPêche SA",
    location: "Dakar",
    icon: Sun,
    color: "text-amber-600",
    gradient: "from-amber-500/90 via-orange-500/80 to-rose-500/70",
    hero: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
    bienTypes: ["Kit solaire pirogue", "Batterie LiFePO4", "Panneau 100W"],
    serviceTypes: ["Installation à quai", "Maintenance annuelle", "Audit énergétique"],
    trocAccepted: ["Batteries usagées", "Vieux panneaux"],
    trocOffered: ["Points fidélité", "Crédits d'énergie", "Maintenance offerte"],
    showcase: [
      { name: "Kit solaire pirogue 200W", price: 185000, unit: "kit", rating: 4.9, reviews: 76, badge: "Best",
        image: "https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=600&q=80" },
      { name: "Batterie LiFePO4 100Ah", price: 245000, unit: "unité", rating: 4.8, reviews: 44,
        image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=600&q=80" },
      { name: "Panneau monocristallin 100W", price: 42000, unit: "panneau", rating: 4.7, reviews: 128,
        image: "https://images.unsplash.com/photo-1559302504-64aae6ca6b6d?auto=format&fit=crop&w=600&q=80" },
    ],
  },
  {
    id: "emballage",
    name: "Emballage Halieutique",
    tagline: "Caisses, sachets et étiquetage traçable",
    partner: "PackMer Industries",
    location: "Rufisque",
    icon: Package,
    color: "text-rose-600",
    gradient: "from-rose-500/90 via-pink-500/80 to-fuchsia-500/70",
    hero: "https://images.unsplash.com/photo-1530989241008-08b66ce11192?auto=format&fit=crop&w=1200&q=80",
    bienTypes: ["Caisse polystyrène 20L", "Sachet sous-vide", "Étiquettes QR"],
    serviceTypes: ["Personnalisation logo", "Étiquetage HACCP", "Conditionnement"],
    trocAccepted: ["Caisses retournées", "Services logistiques"],
    trocOffered: ["Lots d'emballage", "Étiquettes traçables", "Réductions"],
    showcase: [
      { name: "Caisse polystyrène 20L (lot 10)", price: 9500, unit: "lot", rating: 4.7, reviews: 312,
        image: "https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=600&q=80" },
      { name: "Sachets sous-vide 200x300 (x100)", price: 7800, unit: "paquet", rating: 4.6, reviews: 88,
        image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80" },
      { name: "Étiquettes QR HACCP (x500)", price: 12500, unit: "rouleau", rating: 4.9, reviews: 47, badge: "Tracé",
        image: "https://images.unsplash.com/photo-1601933470928-c2adeae44a6c?auto=format&fit=crop&w=600&q=80" },
    ],
  },
];

export function getIndustry(id: string): IndustryDef | undefined {
  return INDUSTRIES.find((i) => i.id === id);
}
