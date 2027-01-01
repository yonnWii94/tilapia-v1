export interface Talent {
  id: string;
  nom: string;
  photo: string;
  metier: string;
  competences: string[];
  certifications: string[];
  ville: string;
  region: string;
  experienceAns: number;
  note: number;
  disponible: boolean;
  bio: string;
  langues: string[];
  email: string;
  tel: string;
  realisations: { titre: string; annee: number; description: string }[];
}

export const talentsData: Talent[] = [
  {
    id: "t1", nom: "Ibrahima Fall", photo: "https://i.pravatar.cc/200?img=12",
    metier: "Mécanicien marin", competences: ["Moteurs hors-bord", "Diagnostic", "Soudure"],
    certifications: ["DPM-2022", "ISO 9001"], ville: "Dakar", region: "Dakar",
    experienceAns: 12, note: 4.8, disponible: true,
    bio: "Spécialiste Yamaha & Suzuki, 12 ans d'expérience sur les pirogues motorisées.",
    langues: ["Français", "Wolof"], email: "i.fall@mail.sn", tel: "+221 77 000 00 00",
    realisations: [{ titre: "Refit flottille Mbour", annee: 2024, description: "Révision de 25 moteurs en 3 mois." }],
  },
  {
    id: "t2", nom: "Fatou Diop", photo: "https://i.pravatar.cc/200?img=45",
    metier: "Transformatrice HACCP", competences: ["Fumage", "Séchage", "Conditionnement"],
    certifications: ["HACCP-2023", "DITP-Export"], ville: "Joal", region: "Thiès",
    experienceAns: 8, note: 4.9, disponible: true,
    bio: "Experte transformation poisson, conforme normes UE.",
    langues: ["Français", "Sérère"], email: "f.diop@mail.sn", tel: "+221 77 111 11 11",
    realisations: [],
  },
  {
    id: "t3", nom: "Moussa Sow", photo: "https://i.pravatar.cc/200?img=33",
    metier: "Capitaine pirogue", competences: ["Navigation", "VMS", "Sécurité"],
    certifications: ["Permis Capitaine 200", "PSMER"], ville: "Saint-Louis", region: "Saint-Louis",
    experienceAns: 18, note: 4.7, disponible: false,
    bio: "Capitaine certifié, expert zones nord.",
    langues: ["Français", "Wolof", "Pulaar"], email: "m.sow@mail.sn", tel: "+221 77 222 22 22",
    realisations: [],
  },
  {
    id: "t4", nom: "Awa Ba", photo: "https://i.pravatar.cc/200?img=47",
    metier: "Aquacultrice", competences: ["Tilapia", "Cages flottantes", "Alimentation"],
    certifications: ["ANA-2023"], ville: "Ziguinchor", region: "Ziguinchor",
    experienceAns: 6, note: 4.6, disponible: true,
    bio: "Pionnière aquaculture en Casamance.",
    langues: ["Français", "Diola"], email: "a.ba@mail.sn", tel: "+221 77 333 33 33",
    realisations: [],
  },
  {
    id: "t5", nom: "Cheikh Ndoye", photo: "https://i.pravatar.cc/200?img=15",
    metier: "Logisticien froid", competences: ["Chaîne froid", "TMS", "Export"],
    certifications: ["ATP", "ISO 22000"], ville: "Mbour", region: "Thiès",
    experienceAns: 10, note: 4.5, disponible: true,
    bio: "Optimisation logistique frigorifique sur axe Mbour-Dakar.",
    langues: ["Français", "Anglais"], email: "c.ndoye@mail.sn", tel: "+221 77 444 44 44",
    realisations: [],
  },
];
