export interface SubventionProgram {
  id: string;
  name: string;
  description: string;
  ministry: string;
  maxAmount: number;
  deadline?: string;
  requirements: string[];
  status: "ouvert" | "ferme" | "permanent";
  category: "carburant" | "equipement" | "formation" | "infrastructure";
}

export interface SubventionRequest {
  id: string;
  programId: string;
  programName: string;
  requestedAmount: number;
  approvedAmount?: number;
  submittedAt: string;
  status: "brouillon" | "soumis" | "en_revision" | "approuve" | "refuse" | "verse";
  documents: string[];
  notes?: string;
}

export interface Payment {
  id: string;
  programName: string;
  amount: number;
  date: string;
  method: "virement" | "cheque" | "especes";
  bank?: string;
  reference: string;
}

export const programs: SubventionProgram[] = [
  {
    id: "1",
    name: "Subvention Carburant (Pirogues)",
    description: "Aide directe à la consommation de carburant pour les pêcheurs artisanaux enregistrés.",
    ministry: "Ministère de la Pêche",
    maxAmount: 500000,
    requirements: ["Carte de pêcheur valide", "Immatriculation pirogue", "Justificatif carburant"],
    status: "ouvert",
    category: "carburant",
  },
  {
    id: "2",
    name: "Moteurs Hors-bord",
    description: "Soutien au renouvellement du matériel pour une motorisation plus propre et efficace.",
    ministry: "Ministère de la Pêche",
    maxAmount: 1500000,
    deadline: "31 Mars 2024",
    requirements: ["Devis fournisseur agréé", "Preuve propriété pirogue", "Plan financement"],
    status: "ouvert",
    category: "equipement",
  },
  {
    id: "3",
    name: "Fonds Soutien Post-capture",
    description: "Financement des infrastructures de stockage à froid et de transformation locale.",
    ministry: "Ministère de l'Économie Maritime",
    maxAmount: 2000000,
    requirements: ["Business plan", "Étude d'impact", "Autorisations locales"],
    status: "ouvert",
    category: "infrastructure",
  },
  {
    id: "4",
    name: "Formation Continue Pêcheurs",
    description: "Prise en charge des formations en sécurité maritime et techniques de pêche durable.",
    ministry: "Ministère de la Pêche",
    maxAmount: 250000,
    requirements: ["Inscription formation agréée", "Carte pêcheur"],
    status: "permanent",
    category: "formation",
  },
];

export const userRequests: SubventionRequest[] = [
  {
    id: "1",
    programId: "1",
    programName: "Subvention Carburant (Pirogues)",
    requestedAmount: 500000,
    approvedAmount: 500000,
    submittedAt: "2023-09-15",
    status: "approuve",
    documents: ["carte_pecheur.pdf", "immatriculation.pdf", "factures_carburant.pdf"],
  },
  {
    id: "2",
    programId: "2",
    programName: "Moteurs Hors-bord",
    requestedAmount: 1500000,
    submittedAt: "2024-01-10",
    status: "en_revision",
    documents: ["devis_yamaha.pdf", "titre_propriete.pdf"],
    notes: "Dossier complet, en attente validation commission",
  },
  {
    id: "3",
    programId: "3",
    programName: "Fonds Soutien Post-capture",
    requestedAmount: 2000000,
    submittedAt: "",
    status: "brouillon",
    documents: [],
  },
];

export const paymentHistory: Payment[] = [
  {
    id: "1",
    programName: "Carburant Pirogues",
    amount: 450000,
    date: "12 Octobre 2023",
    method: "virement",
    bank: "BOA",
    reference: "VIR-2023-10-4521",
  },
  {
    id: "2",
    programName: "Carburant Pirogues",
    amount: 450000,
    date: "05 Juillet 2023",
    method: "virement",
    bank: "BOA",
    reference: "VIR-2023-07-3245",
  },
  {
    id: "3",
    programName: "Aide Entretien",
    amount: 350000,
    date: "15 Mars 2023",
    method: "especes",
    reference: "ESP-2023-03-1122",
  },
];

export const userStats = {
  totalReceived: 1250000,
  pendingRequests: 2,
  nextPayment: 450000,
  nextPaymentDate: "15 Février 2024",
};

export const statusLabels: Record<string, { label: string; color: string }> = {
  brouillon: { label: "Brouillon", color: "secondary" },
  soumis: { label: "Soumis", color: "default" },
  en_revision: { label: "En révision", color: "warning" },
  approuve: { label: "Approuvé", color: "success" },
  refuse: { label: "Refusé", color: "destructive" },
  verse: { label: "Versé", color: "success" },
};
