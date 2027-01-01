export interface Certification {
  id: string;
  name: string;
  domain: "technique" | "securite" | "business" | "legal";
  status: "completed" | "in_progress" | "expired";
  completedDate?: string;
  expiryDate?: string;
  icon: string;
}

export interface CertificationStats {
  certificatesObtained: number;
  coursesInProgress: number;
  hoursCompleted: number;
}

export interface RecommendedCourse {
  id: string;
  title: string;
  duration: string;
  image: string;
  category: string;
}

export const certificationStats: CertificationStats = {
  certificatesObtained: 12,
  coursesInProgress: 2,
  hoursCompleted: 145,
};

export const certifications: Certification[] = [
  {
    id: "1",
    name: "Navigation GPS & Radar",
    domain: "technique",
    status: "completed",
    completedDate: "12 Oct 2023",
    icon: "navigation",
  },
  {
    id: "2",
    name: "Hygiène Sanitaire (Produits de la mer)",
    domain: "securite",
    status: "in_progress",
    icon: "shield-check",
  },
  {
    id: "3",
    name: "Gestion de Micro-entreprise",
    domain: "business",
    status: "completed",
    completedDate: "05 Jan 2023",
    icon: "briefcase",
  },
  {
    id: "4",
    name: "Certificat de Matelotage Pont",
    domain: "legal",
    status: "expired",
    expiryDate: "01/01/24",
    icon: "file-badge",
  },
  {
    id: "5",
    name: "Sécurité Maritime de Base (STCW)",
    domain: "securite",
    status: "completed",
    completedDate: "15 Mars 2023",
    icon: "anchor",
  },
  {
    id: "6",
    name: "Premiers Secours en Mer",
    domain: "securite",
    status: "completed",
    completedDate: "20 Fév 2023",
    icon: "heart-pulse",
  },
];

export const domainLabels: Record<string, { label: string; color: string }> = {
  technique: { label: "Technique", color: "bg-blue-100 text-blue-700" },
  securite: { label: "Sécurité", color: "bg-green-100 text-green-700" },
  business: { label: "Business", color: "bg-purple-100 text-purple-700" },
  legal: { label: "Légal", color: "bg-orange-100 text-orange-700" },
};

export const recommendedCourses: RecommendedCourse[] = [
  {
    id: "1",
    title: "Maintenance Moteur Hors-bord",
    duration: "8h",
    image: "/placeholder.svg",
    category: "Technique",
  },
  {
    id: "2",
    title: "Réglementations HACCP 2024",
    duration: "4h",
    image: "/placeholder.svg",
    category: "Sécurité",
  },
  {
    id: "3",
    title: "Export International",
    duration: "12h",
    image: "/placeholder.svg",
    category: "Business",
  },
];
