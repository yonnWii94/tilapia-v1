export interface Cooperative {
  id: string;
  name: string;
  type: "GIE" | "cooperative";
  location: string;
  members: number;
  createdAt: string;
  president: string;
  balance: number;
  monthlyContribution: number;
}

export interface Member {
  id: string;
  name: string;
  role: "president" | "tresorier" | "secretaire" | "membre";
  phone: string;
  joinedAt: string;
  contributions: number;
  loansReceived: number;
  status: "actif" | "inactif";
}

export interface GroupPurchase {
  id: string;
  item: string;
  category: "carburant" | "glace" | "materiel" | "filets";
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  supplier: string;
  date: string;
  status: "planifie" | "commande" | "livre";
  participants: number;
}

export interface SolidarityFund {
  id: string;
  type: "pret" | "aide" | "cotisation";
  member: string;
  amount: number;
  date: string;
  reason: string;
  status: "rembourse" | "en_cours" | "approuve" | "refuse";
  dueDate?: string;
}

export const cooperativeInfo: Cooperative = {
  id: "1",
  name: "GIE Pêcheurs de Thiaroye",
  type: "GIE",
  location: "Thiaroye-sur-Mer, Dakar",
  members: 45,
  createdAt: "2019-03-15",
  president: "Modou Fall",
  balance: 2850000,
  monthlyContribution: 15000,
};

export const members: Member[] = [
  {
    id: "1",
    name: "Modou Fall",
    role: "president",
    phone: "+221 77 123 45 67",
    joinedAt: "2019-03-15",
    contributions: 450000,
    loansReceived: 0,
    status: "actif",
  },
  {
    id: "2",
    name: "Fatou Sarr",
    role: "tresorier",
    phone: "+221 78 234 56 78",
    joinedAt: "2019-03-15",
    contributions: 450000,
    loansReceived: 150000,
    status: "actif",
  },
  {
    id: "3",
    name: "Ibrahima Diallo",
    role: "secretaire",
    phone: "+221 76 345 67 89",
    joinedAt: "2019-06-20",
    contributions: 420000,
    loansReceived: 0,
    status: "actif",
  },
  {
    id: "4",
    name: "Amadou Diop",
    role: "membre",
    phone: "+221 77 456 78 90",
    joinedAt: "2020-01-10",
    contributions: 360000,
    loansReceived: 200000,
    status: "actif",
  },
  {
    id: "5",
    name: "Ousmane Ndiaye",
    role: "membre",
    phone: "+221 78 567 89 01",
    joinedAt: "2020-05-15",
    contributions: 330000,
    loansReceived: 0,
    status: "actif",
  },
];

export const groupPurchases: GroupPurchase[] = [
  {
    id: "1",
    item: "Carburant (Essence)",
    category: "carburant",
    quantity: 500,
    unit: "litres",
    unitPrice: 800,
    totalPrice: 400000,
    supplier: "Total Sénégal",
    date: "2024-01-20",
    status: "livre",
    participants: 12,
  },
  {
    id: "2",
    item: "Glace en blocs",
    category: "glace",
    quantity: 200,
    unit: "blocs",
    unitPrice: 1500,
    totalPrice: 300000,
    supplier: "Glacière du Port",
    date: "2024-01-22",
    status: "commande",
    participants: 8,
  },
  {
    id: "3",
    item: "Filets maillants 100m",
    category: "filets",
    quantity: 10,
    unit: "unités",
    unitPrice: 85000,
    totalPrice: 850000,
    supplier: "Pêche Pro Sénégal",
    date: "2024-02-01",
    status: "planifie",
    participants: 15,
  },
];

export const solidarityFunds: SolidarityFund[] = [
  {
    id: "1",
    type: "pret",
    member: "Amadou Diop",
    amount: 200000,
    date: "2024-01-05",
    reason: "Réparation moteur",
    status: "en_cours",
    dueDate: "2024-04-05",
  },
  {
    id: "2",
    type: "aide",
    member: "Cheikh Sy",
    amount: 75000,
    date: "2024-01-10",
    reason: "Frais médicaux famille",
    status: "approuve",
  },
  {
    id: "3",
    type: "pret",
    member: "Fatou Sarr",
    amount: 150000,
    date: "2023-11-15",
    reason: "Achat équipement",
    status: "rembourse",
    dueDate: "2024-02-15",
  },
];

export const roleLabels: Record<string, string> = {
  president: "Président",
  tresorier: "Trésorier",
  secretaire: "Secrétaire",
  membre: "Membre",
};
