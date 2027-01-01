export interface VideoTutorial {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: "maintenance" | "hygiene" | "navigation" | "reglementation" | "numerique";
  thumbnail: string;
  targetAudience: "pecheurs" | "mareyeurs" | "usiniers" | "tous";
  views: number;
}

export interface PDFGuide {
  id: string;
  title: string;
  size: string;
  updatedAt: string;
  downloads: number;
}

export interface Webinar {
  id: string;
  title: string;
  date: string;
  time: string;
  speaker: string;
  speakerRole: string;
  registered: number;
  maxParticipants: number;
}

export const videoTutorials: VideoTutorial[] = [
  {
    id: "1",
    title: "Entretien courant des moteurs hors-bord",
    description: "Apprenez les gestes essentiels pour prolonger la vie de votre équipement.",
    duration: "12:45",
    category: "maintenance",
    thumbnail: "/placeholder.svg",
    targetAudience: "pecheurs",
    views: 1250,
  },
  {
    id: "2",
    title: "Meilleures pratiques de conservation",
    description: "Optimisez la chaîne du froid dès la capture du poisson.",
    duration: "08:20",
    category: "hygiene",
    thumbnail: "/placeholder.svg",
    targetAudience: "tous",
    views: 890,
  },
  {
    id: "3",
    title: "Navigation GPS et sondeur",
    description: "Maîtrisez votre équipement électronique pour une pêche efficace.",
    duration: "15:30",
    category: "navigation",
    thumbnail: "/placeholder.svg",
    targetAudience: "pecheurs",
    views: 650,
  },
  {
    id: "4",
    title: "Réglementation des zones de pêche",
    description: "Comprendre les zones autorisées et les périodes de repos biologique.",
    duration: "10:15",
    category: "reglementation",
    thumbnail: "/placeholder.svg",
    targetAudience: "tous",
    views: 2100,
  },
];

export const pdfGuides: PDFGuide[] = [
  {
    id: "1",
    title: "Guide Utilisateur Plateforme (V2.0)",
    size: "4.5 MB",
    updatedAt: "12 Oct 2023",
    downloads: 3500,
  },
  {
    id: "2",
    title: "Réglementation Pêche Artisanale 2024",
    size: "2.1 MB",
    updatedAt: "05 Jan 2024",
    downloads: 2800,
  },
  {
    id: "3",
    title: "Manuel de sécurité en mer",
    size: "3.2 MB",
    updatedAt: "20 Nov 2023",
    downloads: 1950,
  },
];

export const upcomingWebinars: Webinar[] = [
  {
    id: "1",
    title: "Innovations dans la chaîne du froid au Sénégal",
    date: "15 Mars",
    time: "14:00",
    speaker: "Dr. Amadou Diop",
    speakerRole: "Expert Halieutique",
    registered: 45,
    maxParticipants: 100,
  },
  {
    id: "2",
    title: "Gestion financière pour mareyeurs débutants",
    date: "22 Mars",
    time: "10:30",
    speaker: "Fatou Sow",
    speakerRole: "Conseillère Gestion",
    registered: 32,
    maxParticipants: 80,
  },
];

export const categoryLabels: Record<string, string> = {
  maintenance: "Maintenance",
  hygiene: "Hygiène",
  navigation: "Navigation",
  reglementation: "Réglementation",
  numerique: "Numérique",
};
