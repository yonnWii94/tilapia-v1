export interface Innovation {
  id: string;
  title: string;
  inventor: string;
  inventorType: "individual" | "cooperative" | "startup" | "laboratory";
  image: string;
  status: "validated" | "pending" | "open_source";
  badges: string[];
  refOAPI?: string;
  protection?: string;
  impact?: string;
  license?: string;
  compatibility?: string;
  category: "pirogues" | "fumage" | "apps" | "filets";
}

export interface InnovationStats {
  validated: number;
  validatedChange: string;
  pending: number;
  pendingChange: string;
  fundingFCFA: string;
  fundingChange: string;
}

export interface CallForProjects {
  title: string;
  description: string;
  deadline: string;
  budget: string;
}

export interface OAPIResource {
  id: string;
  title: string;
}

export const innovationStats: InnovationStats = {
  validated: 128,
  validatedChange: "+12% vs année dernière",
  pending: 45,
  pendingChange: "+5 nouveaux ce mois",
  fundingFCFA: "250M",
  fundingChange: "+20% d'investissement",
};

export const innovations: Innovation[] = [
  {
    id: "1",
    title: "Pirogue Insubmersible NG1",
    inventor: "M. Diop, Saint-Louis",
    inventorType: "individual",
    image: "/placeholder.svg",
    status: "validated",
    badges: ["VALIDÉ OAPI", "MÉDAILLE D'OR"],
    refOAPI: "SN-2023-4592",
    protection: "20 Ans",
    category: "pirogues",
  },
  {
    id: "2",
    title: "Fumoir Solaire Eco-Gueule",
    inventor: "Coopérative des Femmes, Mbour",
    inventorType: "cooperative",
    image: "/placeholder.svg",
    status: "pending",
    badges: ["DÉPOSÉ"],
    refOAPI: "En cours d'examen",
    impact: "-40% Bois",
    category: "fumage",
  },
  {
    id: "3",
    title: "Système Traçabilité Thon",
    inventor: "Start-up Halieutic-Tech, Dakar",
    inventorType: "startup",
    image: "/placeholder.svg",
    status: "open_source",
    badges: ["OPEN SOURCE"],
    license: "MIT / Libre",
    compatibility: "Android/iOS",
    category: "apps",
  },
  {
    id: "4",
    title: 'Filet Bio-Dégradable "Vert"',
    inventor: "Laboratoire IFAN, Dakar",
    inventorType: "laboratory",
    image: "/placeholder.svg",
    status: "validated",
    badges: ["VALIDÉ OAPI"],
    refOAPI: "SN-2024-1102",
    impact: "Industriel",
    category: "filets",
  },
];

export const categoryFilters = [
  { id: "all", label: "Toutes les innovations" },
  { id: "pirogues", label: "Pirogues & Coques" },
  { id: "fumage", label: "Techniques de Fumage" },
  { id: "apps", label: "App. Mobiles & IoT" },
];

export const callForProjects: CallForProjects = {
  title: "Appel à Projets 2024",
  description: "Nous finançons les projets innovants dans la transformation des produits halieutiques.",
  deadline: "15 Décembre",
  budget: "50M FCFA",
};

export const oapiResources: OAPIResource[] = [
  { id: "1", title: "Guide du Déposant" },
  { id: "2", title: "Formulaire B1" },
  { id: "3", title: "Loi sur la PI 2023" },
];
