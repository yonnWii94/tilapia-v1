export interface ForumPost {
  id: string;
  author: string;
  authorRole?: string;
  authorBadge?: string;
  avatar: string;
  content: string;
  image?: string;
  likes: number;
  replies: number;
  time: string;
  location?: string;
}

export interface ForumCategory {
  id: string;
  label: string;
  icon: string;
}

export interface LocationFilter {
  id: string;
  label: string;
}

export interface WeatherAlert {
  id: string;
  type: "houle" | "migration";
  title: string;
  description: string;
}

export interface TrendingTopic {
  id: string;
  hashtag: string;
  participants: number;
}

export interface HonorMember {
  id: string;
  name: string;
  title: string;
  avatar: string;
}

export const forumCategories: ForumCategory[] = [
  { id: "astuces", label: "Astuces de Pêche", icon: "lightbulb" },
  { id: "alertes", label: "Alertes Zones", icon: "alert-triangle" },
  { id: "entraide", label: "Entraide Mécanique", icon: "wrench" },
  { id: "histoires", label: "Histoires de Mer", icon: "anchor" },
];

export const locationFilters: LocationFilter[] = [
  { id: "all", label: "Tout" },
  { id: "kayar", label: "Kayar" },
  { id: "mbour", label: "Mbour" },
  { id: "saint-louis", label: "Saint-Louis" },
  { id: "dakar", label: "Dakar" },
];

export const forumPosts: ForumPost[] = [
  {
    id: "1",
    author: "Lamine Ndiaye",
    authorBadge: "Expert Moteur",
    avatar: "/placeholder.svg",
    content: "Bonjour les gars ! J'ai remarqué que beaucoup ont des soucis de démarrage avec les moteurs Yamaha 40CH ces jours-ci à cause de l'humidité. N'oubliez pas de purger vos filtres à essence avant de prendre le large. Sécurité d'abord ! 🌊☀️",
    likes: 24,
    replies: 8,
    time: "2h",
  },
  {
    id: "2",
    author: "Abdoulaye Faye",
    authorRole: "Kayar",
    avatar: "/placeholder.svg",
    content: "La mer a été généreuse aujourd'hui ! Belle prise de Thiofs à 10 miles au large. Conditions parfaites.",
    image: "/placeholder.svg",
    likes: 142,
    replies: 15,
    time: "5h",
    location: "Kayar",
  },
  {
    id: "3",
    author: "Fatou Sarr",
    authorRole: "Mbour",
    avatar: "/placeholder.svg",
    content: "Attention aux pêcheurs de la zone sud ! Présence de filets dérivants abandonnés au large de Joal. Coordonnées GPS partagées en commentaire. Prudence !",
    likes: 89,
    replies: 23,
    time: "8h",
    location: "Mbour",
  },
];

export const weatherAlerts: WeatherAlert[] = [
  {
    id: "1",
    type: "houle",
    title: "Avis de forte houle",
    description: "Zone Saint-Louis à Dakar. Sorties déconseillées aux pirogues jusqu'à demain 10h.",
  },
  {
    id: "2",
    type: "migration",
    title: "Migration Thiof",
    description: "Forte présence signalée au Sud de Mbour. Bonne visibilité.",
  },
];

export const trendingTopics: TrendingTopic[] = [
  { id: "1", hashtag: "#EntretienMoteur", participants: 56 },
  { id: "2", hashtag: "#PrixDuCarburant", participants: 128 },
  { id: "3", hashtag: "#NouvellesFilets", participants: 32 },
];

export const honorMembers: HonorMember[] = [
  { id: "1", name: "Modou S.", title: "Maître Pêcheur de Kayar", avatar: "/placeholder.svg" },
  { id: "2", name: "Amadou Diop", title: "Expert Moteur 2T", avatar: "/placeholder.svg" },
];

export const forumInfo = {
  title: "La Voix des Pêcheurs",
  subtitle: "Dalal ak jamm (Bienvenue)",
  description: "Partagez votre expertise et restez connectés à la mer.",
};
