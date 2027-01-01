export interface SuccessStory {
  id: string;
  name: string;
  role: string;
  region: "kayar" | "saint-louis" | "casamance" | "mbour" | "joal";
  experience: string;
  challenge: string;
  impact: string;
  testimonial: string;
  image: string;
}

export interface ImpactStat {
  id: string;
  label: string;
  value: string;
  description: string;
  icon: "users" | "trending-up" | "shield";
}

export const impactStats: ImpactStat[] = [
  {
    id: "1",
    label: "Connectés",
    value: "5,000+",
    description: "Pêcheurs actifs sur le réseau",
    icon: "users",
  },
  {
    id: "2",
    label: "Revenus",
    value: "+30%",
    description: "Augmentation moyenne annuelle",
    icon: "trending-up",
  },
  {
    id: "3",
    label: "Sécurité",
    value: "1,200+",
    description: "Alertes SOS traitées avec succès",
    icon: "shield",
  },
];

export const regions = [
  { id: "all", label: "Toutes les régions" },
  { id: "kayar", label: "Kayar" },
  { id: "saint-louis", label: "Saint-Louis" },
  { id: "casamance", label: "Casamance" },
  { id: "mbour", label: "Mbour" },
  { id: "joal", label: "Joal" },
];

export const successStories: SuccessStory[] = [
  {
    id: "1",
    name: "Moussa Diop",
    role: "Capitaine de Pirogue, 15 ans d'expérience",
    region: "kayar",
    experience: "15 ans",
    challenge: "Je ne savais jamais où se trouvait le poisson, on perdait beaucoup de carburant.",
    impact: "+40% de marge nette grâce au GPS et aux zones de pêche partagées.",
    testimonial: "Grâce aux alertes en temps réel, Moussa a pu optimiser ses sorties en mer. Il investit désormais dans de nouveaux équipements pour son fils.",
    image: "/placeholder.svg",
  },
  {
    id: "2",
    name: "Aminata Fall",
    role: "Transformatrice & Vendeuse",
    region: "saint-louis",
    experience: "8 ans",
    challenge: "Les intermédiaires prenaient toute notre marge. On travaillait pour rien.",
    impact: "Vente directe via la plateforme : revenu doublé en 6 mois.",
    testimonial: "Aminata gère désormais ses commandes directement sur son smartphone. Elle a pu scolariser ses deux filles dans une école privée.",
    image: "/placeholder.svg",
  },
  {
    id: "3",
    name: "Ousmane Sané",
    role: "Pêcheur Artisan",
    region: "casamance",
    experience: "20 ans",
    challenge: "La peur des tempêtes. Nous sortions sans aucune information météo.",
    impact: "0 accident en mer grâce au système d'alertes SMS & SOS intégré.",
    testimonial: "En recevant les alertes météo 12h à l'avance, Ousmane et ses compagnons ne prennent plus de risques inutiles en haute mer.",
    image: "/placeholder.svg",
  },
  {
    id: "4",
    name: "Ibrahima Ndiaye",
    role: "Mareyeur professionnel",
    region: "mbour",
    experience: "12 ans",
    challenge: "Difficile de trouver des acheteurs fiables et de négocier de bons prix.",
    impact: "Réseau de 50+ acheteurs réguliers via la marketplace B2B.",
    testimonial: "La plateforme m'a connecté avec des restaurants et hôtels de Dakar. Mes revenus ont triplé en un an.",
    image: "/placeholder.svg",
  },
  {
    id: "5",
    name: "Fatou Sarr",
    role: "Présidente de Coopérative",
    region: "joal",
    experience: "10 ans",
    challenge: "Gérer les membres et les fonds de la coopérative était chaotique.",
    impact: "Gestion transparente de 120 membres et 5M FCFA de fonds mutualisés.",
    testimonial: "Avec le module coopératives, tout est clair et transparent. Les conflits ont diminué et la confiance s'est renforcée.",
    image: "/placeholder.svg",
  },
];

export const featuredQuote = {
  text: "Cette plateforme n'est pas juste un outil numérique, c'est notre nouveau gilet de sauvetage économique et physique.",
  author: "Collectif des Pêcheurs Artisans du Sénégal",
};
