import {
  LayoutDashboard, ShoppingCart, Ship, BookOpen, Cloud, GraduationCap, MessageSquare,
  Anchor, Truck, Award, Gavel, Lightbulb, Users, Wallet, Waves, MapPin, Building2,
  Store, Factory, Hotel, Briefcase, BarChart3, Fish, Sailboat, Shield, Heart, Box,
  Search, Sparkles, Map, Eye, ClipboardList, Joystick, FileText, LifeBuoy, Trophy,
  Navigation, Warehouse, Container, Globe, Handshake, Database, CreditCard, Package,
  Thermometer, Code, Brain, DollarSign, AlertTriangle, Network, Route, Leaf, Recycle,
  Wind, Radio, Plane, ShieldCheck, Flame, ScanEye, Boxes,
  ChefHat, QrCode, CalendarClock, PartyPopper, CalendarRange, ShieldAlert, PackagePlus,
  Wrench, Snowflake, Sun, UserPlus, Landmark, ScrollText, CircleUserRound, ShoppingBag, Gift, Star, Tag,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/contexts/AuthContext";

export interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  badge?: number;
}

export interface NavGroup {
  id: string;
  label: string;
  icon: LucideIcon;
  items: NavItem[];
  defaultOpen?: boolean;
}

export interface ProfileConfig {
  title: string;
  subtitle: string;
  groups: NavGroup[];
}

// ====== Groupes communs réutilisables ======
const grpCommerce: NavGroup = {
  id: "commerce",
  label: "Commerce & Vente",
  icon: ShoppingCart,
  items: [
    { to: "/marketplace", icon: ShoppingCart, label: "Marketplace" },
    { to: "/ecom", icon: Store, label: "E-Commerce" },
    { to: "/ecom/vendeur", icon: Briefcase, label: "Espace Vendeur" },
    { to: "/trouver-transporteur", icon: Truck, label: "Trouver un transporteur" },
    { to: "/ecom/mes-commandes", icon: Package, label: "Mes Commandes" },
    { to: "/marketplace-avance", icon: Store, label: "Marketplace+" },
    { to: "/marche-algues", icon: Leaf, label: "Marché Algues" },
    { to: "/encheres", icon: Gavel, label: "Enchères" },
    { to: "/encheres-3d", icon: Sparkles, label: "Enchères 3D" },
    { to: "/portail-acheteurs", icon: Building2, label: "Portail B2B" },
    { to: "/prix-temps-reel", icon: DollarSign, label: "Prix Temps Réel" },
    { to: "/industries", icon: Factory, label: "Hub Industries" },
  ],
};

const grpOperations: NavGroup = {
  id: "operations",
  label: "Opérations Maritimes",
  icon: Ship,
  items: [
    { to: "/vms", icon: Ship, label: "VMS / GPS" },
    { to: "/logbook", icon: BookOpen, label: "Journal de bord" },
    { to: "/meteo", icon: Cloud, label: "Météo" },
    { to: "/planification", icon: MapPin, label: "Planification" },
    { to: "/equipements", icon: Anchor, label: "Équipements" },
    { to: "/peche-sportive", icon: Sailboat, label: "Pêche Sportive" },
    { to: "/aquaculture", icon: Waves, label: "Aquaculture" },
    { to: "/ressources-quai", icon: Anchor, label: "Ressources Quai" },
    { to: "/repos-biologique", icon: Shield, label: "Repos Biologique" },
  ],
};

const grpLogistique: NavGroup = {
  id: "logistique",
  label: "Logistique & Transport",
  icon: Truck,
  items: [
    { to: "/logistique", icon: Truck, label: "Logistique TMS" },
    { to: "/conducteur", icon: Truck, label: "Espace Conducteur" },
    { to: "/tms", icon: Thermometer, label: "TMS & Froid" },
    { to: "/service-hub", icon: Handshake, label: "Service Hub" },
    { to: "/demandes-distribuees", icon: Radio, label: "Demandes Distribuées" },
  ],
};

const grpFintech: NavGroup = {
  id: "fintech",
  label: "Finance & Assurance",
  icon: CreditCard,
  items: [
    { to: "/fintech", icon: CreditCard, label: "Fintech" },
    { to: "/microcredit", icon: Wallet, label: "Microcrédit" },
    { to: "/assurance-climat", icon: Shield, label: "Assurance Climat" },
    { to: "/credits-carbone", icon: Wind, label: "Crédits Carbone" },
    { to: "/subventions", icon: Wallet, label: "Subventions" },
  ],
};

const grpFormation: NavGroup = {
  id: "formation",
  label: "Formation & Métiers",
  icon: GraduationCap,
  items: [
    { to: "/formation", icon: GraduationCap, label: "Formation" },
    { to: "/formation-scene", icon: GraduationCap, label: "Formation 3D" },
    { to: "/avatars-lipsync", icon: MessageSquare, label: "Avatars Lipsync" },
    { to: "/cartographie-formation", icon: Map, label: "Cartographie" },
    { to: "/gestion-formations", icon: ClipboardList, label: "Gestion Form." },
    { to: "/permis-maritimes", icon: Award, label: "Permis Maritimes" },
    { to: "/certifications", icon: Award, label: "Certifications" },
    { to: "/ecosysteme-metiers", icon: Globe, label: "Écosystème Métiers" },
    { to: "/simulateur-entretien", icon: Briefcase, label: "Entretien 3D" },
  ],
};

const grpJumeaux: NavGroup = {
  id: "jumeaux",
  label: "Jumeaux Numériques 3D",
  icon: Container,
  items: [
    { to: "/jumeau-entrepot", icon: Warehouse, label: "Jumeau Entrepôt" },
    { to: "/jumeau-conteneur", icon: Container, label: "Jumeau Conteneur" },
    { to: "/jumeau-flotte", icon: Route, label: "Jumeau Flotte" },
    { to: "/jumeau-navire", icon: Ship, label: "Jumeau Navire" },
    { to: "/maintenance-predictive", icon: Brain, label: "Maintenance Préd." },
    { to: "/port-3d", icon: Box, label: "Port 3D" },
    { to: "/inspection-3d", icon: Search, label: "Inspection 3D" },
    { to: "/simulateur-3d", icon: Joystick, label: "Simulateur Nav." },
    { to: "/simulateur-drone", icon: Navigation, label: "Drone Simul." },
    { to: "/panorama", icon: Eye, label: "Visite 360°" },
    { to: "/jumeau-stock-3d", icon: Boxes, label: "Jumeau Stock 3D" },
  ],
};

const grpUrgences: NavGroup = {
  id: "urgences",
  label: "Urgences & Surveillance",
  icon: AlertTriangle,
  items: [
    { to: "/sos-maritime", icon: LifeBuoy, label: "SOS Maritime" },
    { to: "/anti-pertes", icon: Brain, label: "Anti-Pertes IA" },
    { to: "/detection-inn", icon: AlertTriangle, label: "Détection INN" },
    { to: "/recyclage-marin", icon: Recycle, label: "Recyclage Marin" },
    { to: "/drones-peche", icon: Plane, label: "Drones Pêche IA" },
    { to: "/drones-logistique", icon: Plane, label: "Drones Logistique" },
    { to: "/drones-surveillance", icon: ShieldCheck, label: "Drones Surveillance" },
    { to: "/ia-anti-gaspillage", icon: Brain, label: "IA Anti-Gaspillage" },
    { to: "/conversion-auto", icon: Flame, label: "Conversion Auto" },
    { to: "/analyse-qualite-ia", icon: ScanEye, label: "Analyse Qualité IA" },
  ],
};

const grpCommunaute: NavGroup = {
  id: "communaute",
  label: "Communauté & Réseau",
  icon: Users,
  items: [
    { to: "/reseau-pro", icon: Network, label: "Réseau Pro" },
    { to: "/cooperatives", icon: Users, label: "Coopératives" },
    { to: "/forum", icon: MessageSquare, label: "Forum", badge: 3 },
    { to: "/solidarite", icon: Heart, label: "Solidarité" },
    { to: "/temoignages", icon: MessageSquare, label: "Témoignages" },
    { to: "/badges", icon: Trophy, label: "Badges & Classement" },
    { to: "/innovations", icon: Lightbulb, label: "Innovations" },
  ],
};

const grpUsine: NavGroup = {
  id: "usine",
  label: "Usine & Transformation",
  icon: Factory,
  items: [
    { to: "/usine-production", icon: Factory, label: "Production" },
    { to: "/usine-qualite-haccp", icon: ShieldCheck, label: "Qualité HACCP" },
    { to: "/usine-tracabilite", icon: QrCode, label: "Traçabilité Lots" },
    { to: "/conversion-auto", icon: Flame, label: "Conversion Auto" },
    { to: "/analyse-qualite-ia", icon: ScanEye, label: "Analyse Qualité IA" },
    { to: "/industries", icon: Store, label: "Hub Industries" },
    { to: "/diamniadio-hub", icon: Landmark, label: "Diamniadio Hub" },
    { to: "/recrutement-rh", icon: UserPlus, label: "Recrutement RH" },
    { to: "/heritage-transmission", icon: ScrollText, label: "Héritage & Transmission" },
  ],
};

const grpHotel: NavGroup = {
  id: "hotel",
  label: "Hôtel & Restaurant",
  icon: Hotel,
  items: [
    { to: "/hotel-menu", icon: ChefHat, label: "Ingénierie Menu" },
    { to: "/hotel-prevision-menu", icon: CalendarRange, label: "Prévision Menus 14j" },
    { to: "/hotel-tracabilite-haccp", icon: ShieldAlert, label: "Traçabilité HACCP" },
    { to: "/hotel-commandes-fournisseurs", icon: PackagePlus, label: "Commandes Fourn." },
    { to: "/hotel-approvisionnement", icon: CalendarClock, label: "Approvisionnement" },
    { to: "/hotel-evenements", icon: PartyPopper, label: "Événementiel" },
    { to: "/portail-acheteurs", icon: Building2, label: "Portail B2B" },
  ],
};

const grpIndustries: NavGroup = {
  id: "industries",
  label: "Hub Industries",
  icon: Factory,
  items: [
    { to: "/industries", icon: Factory, label: "Tous les partenaires" },
    { to: "/industries-boutique", icon: Store, label: "Boutique Industries" },
    { to: "/industries/recyclage", icon: Recycle, label: "Recyclage Marin" },
    { to: "/industries/mecanique", icon: Wrench, label: "Mécanique Marine" },
    { to: "/industries/froid", icon: Snowflake, label: "Chaîne du Froid" },
    { to: "/industries/energie", icon: Sun, label: "Énergie Solaire" },
    { to: "/industries/emballage", icon: Package, label: "Emballage" },
    { to: "/diamniadio-hub", icon: Landmark, label: "Diamniadio Hub" },
    { to: "/recrutement-rh", icon: UserPlus, label: "Recrutement RH" },
    { to: "/heritage-transmission", icon: ScrollText, label: "Héritage & Transmission" },
  ],
};

const grpAdmin: NavGroup = {
  id: "admin",
  label: "Administration & Data",
  icon: FileText,
  items: [
    { to: "/administration", icon: FileText, label: "Administration" },
    { to: "/admin-moderation", icon: ShieldCheck, label: "Modération & RH" },
    { to: "/erp", icon: Fish, label: "ERP Halieutique" },
    { to: "/open-data", icon: Database, label: "Open Data" },
    { to: "/dashboard-etat", icon: BarChart3, label: "Pilotage National" },
  ],
};

const grpReseau: NavGroup = {
  id: "reseau",
  label: "Réseau National",
  icon: MapPin,
  items: [
    { to: "/reseau-regional", icon: Map, label: "Pôles régionaux" },
    { to: "/ambassadeurs", icon: Radio, label: "Ambassadeurs" },
    { to: "/parrainage", icon: Handshake, label: "Parrainage" },
    { to: "/recompenses", icon: Trophy, label: "Récompenses" },
    { to: "/vendeurs-ambulants", icon: Users, label: "Vendeurs ambulants" },
    { to: "/camion-frigorifique", icon: Truck, label: "Camions frigo mobiles" },
    { to: "/livraison-instantanee", icon: Sparkles, label: "Livraison instantanée" },
    { to: "/talents", icon: UserPlus, label: "Annuaire Talents" },
    { to: "/audit-log", icon: ShieldCheck, label: "Journal d'audit" },
    { to: "/geofence-alerts", icon: ShieldAlert, label: "Alertes Géorepérage" },
    { to: "/facturation", icon: FileText, label: "Facturation & Stocks" },
    { to: "/tontine", icon: Wallet, label: "Tontine Solidaire" },
  ],
};

// ====== Construction commune des groupes ======
function buildGroups(homeItems: NavItem[], extra: NavGroup[] = []): NavGroup[] {
  return [
    {
      id: "main",
      label: "Accueil",
      icon: LayoutDashboard,
      defaultOpen: true,
      items: [...homeItems, { to: "/mon-compte", icon: CircleUserRound, label: "Mon compte" }],
    },
    ...extra,
    grpCommerce,
    grpReseau,
    grpOperations,
    grpLogistique,
    grpFintech,
    grpFormation,
    grpJumeaux,
    grpUrgences,
    grpCommunaute,
    grpAdmin,
  ];
}

const clientGroups: NavGroup[] = [
  { id: "main", label: "Accueil", icon: LayoutDashboard, defaultOpen: true, items: [
    { to: "/espace-client", icon: LayoutDashboard, label: "Espace client" },
    { to: "/conseiller-ia", icon: Sparkles, label: "Conseiller IA" },
    { to: "/mon-compte", icon: CircleUserRound, label: "Mon compte" },
  ]},
  { id: "achats", label: "Mes achats", icon: ShoppingBag, defaultOpen: true, items: [
    { to: "/ecom", icon: ShoppingBag, label: "E-Commerce Halieutique" },
    { to: "/marketplace", icon: ShoppingCart, label: "Marketplace" },
    { to: "/encheres", icon: Gavel, label: "Enchères" },
    { to: "/vendeurs-ambulants", icon: Users, label: "Vendeurs ambulants" },
    { to: "/ecom/panier", icon: ShoppingCart, label: "Mon panier" },
    { to: "/ecom/mes-commandes", icon: Package, label: "Mes commandes" },
    { to: "/favoris", icon: Heart, label: "Mes favoris" },
  ]},
  { id: "services", label: "Services utiles", icon: Sparkles, items: [
    { to: "/prix-temps-reel", icon: DollarSign, label: "Prix du jour" },
    { to: "/livraison-instantanee", icon: Truck, label: "Livraison instantanée" },
    { to: "/preparation-culinaire", icon: ChefHat, label: "Recettes & préparation" },
    { to: "/meteo", icon: Cloud, label: "Météo marine" },
  ]},
  { id: "fidelite", label: "Fidélité", icon: Gift, items: [
    { to: "/recompenses", icon: Trophy, label: "Récompenses" },
    { to: "/parrainage", icon: Handshake, label: "Parrainage" },
    { to: "/alertes", icon: AlertTriangle, label: "Mes alertes" },
  ]},
];

const professionalGroups = (title:string, root:string, items:{id:string;label:string;icon:LucideIcon}[]):NavGroup[] => [
 {id:"main",label:"Accueil",icon:LayoutDashboard,defaultOpen:true,items:[{to:root,icon:LayoutDashboard,label:title},{to:"/mon-compte",icon:CircleUserRound,label:"Mon compte"}]},
 {id:"professional",label:title,icon:Briefcase,defaultOpen:true,items:items.map(i=>({to:`${root}${root.includes("?")?"":"/"}${i.id}`,icon:i.icon,label:i.label}))}
];
const profileConfigs: Record<UserRole, ProfileConfig> = {
 transporteur:{title:"Espace Transporteur",subtitle:"Missions & livraisons",groups:professionalGroups("Transport","/espace-transporteur",[{id:"missions",label:"Missions",icon:ClipboardList},{id:"itineraires",label:"Itinéraires",icon:Route},{id:"gps",label:"GPS",icon:MapPin},{id:"livraisons",label:"Livraisons",icon:Truck},{id:"revenus",label:"Revenus",icon:Wallet}])},
 vendeur:{title:"Espace Vendeur",subtitle:"Boutique & revenus",groups:professionalGroups("Boutique","/ecom/vendeur?tab=",[{id:"boutique",label:"Boutique",icon:Store},{id:"products",label:"Produits",icon:Fish},{id:"stocks",label:"Stocks",icon:Boxes},{id:"orders",label:"Commandes",icon:Package},{id:"sales",label:"Ventes",icon:BarChart3},{id:"revenus",label:"Revenus",icon:Wallet},{id:"customers",label:"Clients",icon:Users},{id:"promotions",label:"Promotions",icon:Tag}]).concat([{id:"delivery",label:"Livraison",icon:Truck,items:[{to:"/espace-mareyeur",label:"Approvisionnement & gestion",icon:Store},{to:"/trouver-transporteur",label:"Trouver un transporteur",icon:Truck},{to:"/encheres",label:"Enchères",icon:Gavel}]}])},
 admin_central:{title:"Administration centrale",subtitle:"Vue commerciale locale",groups:professionalGroups("Administration","/administration-centrale",[{id:"utilisateurs",label:"Utilisateurs",icon:Users},{id:"transactions",label:"Transactions",icon:CreditCard},{id:"commissions",label:"Commissions",icon:Wallet},{id:"litiges",label:"Litiges",icon:ShieldAlert},{id:"qualite",label:"Qualité",icon:ShieldCheck},{id:"statistiques",label:"Statistiques",icon:BarChart3}])},
  client: { title: "Espace Client", subtitle: "Achats & fidélité", groups: clientGroups },
  pecheur: {
    title: "Pêcheur / Armateur",
    subtitle: "De la mer au marché",
    groups: buildGroups([{ to: "/espace-pecheur", icon: LayoutDashboard, label: "Tableau de bord" }], [{
      id: "pecheur-metier", label: "Mon activité", icon: Anchor, defaultOpen: true, items: [
        { to: "/espace-pecheur/profil", icon: CircleUserRound, label: "Profil professionnel" },
        { to: "/espace-pecheur/embarcations", icon: Ship, label: "Embarcations" },
        { to: "/espace-pecheur/sorties", icon: Navigation, label: "Sorties en mer" },
        { to: "/espace-pecheur/debarquements", icon: Fish, label: "Débarquements" },
        { to: "/espace-pecheur/offres", icon: Handshake, label: "Lots & offres mareyeurs" },
        { to: "/espace-pecheur/catalogue", icon: Store, label: "Catalogue de vente" },
        { to: "/espace-pecheur/commandes", icon: Package, label: "Commandes" },
        { to: "/espace-pecheur/paiements", icon: Wallet, label: "Paiements" },
        { to: "/espace-pecheur/securite", icon: LifeBuoy, label: "Sécurité maritime" },
        { to: "/espace-pecheur/historique", icon: BookOpen, label: "Historique" },
      ],
    }]),
  },
  mareyeur: {
    title: "Espace Mareyeur",
    subtitle: "Grossiste poisson",
    groups: buildGroups([{ to: "/espace-mareyeur", icon: LayoutDashboard, label: "Tableau de bord" }], [{
      id: "mareyeur-metier", label: "Gestion commerciale", icon: Store, defaultOpen: true, items: [
        { to: "/espace-mareyeur/entreprise", icon: Building2, label: "Entreprise" },
        { to: "/espace-mareyeur/approvisionnement", icon: Fish, label: "Approvisionnement" },
        { to: "/espace-mareyeur/stocks", icon: Boxes, label: "Stocks & lots" },
        { to: "/espace-mareyeur/catalogue", icon: Store, label: "Catalogue" },
        { to: "/espace-mareyeur/tarification", icon: Tag, label: "Tarification" },
        { to: "/espace-mareyeur/commandes", icon: Package, label: "Commandes" },
        { to: "/espace-mareyeur/preparation", icon: ChefHat, label: "Préparation" },
        { to: "/espace-mareyeur/comptabilite", icon: Wallet, label: "Comptabilité" },
        { to: "/espace-mareyeur/equipe", icon: Users, label: "Équipe" },
      ],
    }]),
  },
  chef_quai: {
    title: "Espace Chef Quai",
    subtitle: "Gestionnaire portuaire",
    groups: buildGroups([{ to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" }]),
  },
  expert: {
    title: "Espace Expert",
    subtitle: "Analyste halieutique",
    groups: buildGroups([{ to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" }]),
  },
  usine: {
    title: "Espace Usine",
    subtitle: "Transformation industrielle",
    groups: buildGroups(
      [{ to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" }],
      [grpUsine]
    ),
  },
  hotel: {
    title: "Espace Hôtel/Restaurant",
    subtitle: "Approvisionnement premium",
    groups: buildGroups(
      [{ to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" }],
      [grpHotel]
    ),
  },
  marches: {
    title: "Espace Marchés",
    subtitle: "Distribution locale",
    groups: buildGroups([{ to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" }]),
  },
  entreprise: {
    title: "Espace Entreprise",
    subtitle: "Partenaire industriel",
    groups: buildGroups(
      [{ to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
       { to: "/entreprise-b2b/compte", icon: Building2, label: "Compte entreprise" },
       { to: "/entreprise-b2b/devis", icon: FileText, label: "Devis B2B" },
       { to: "/entreprise-b2b/commandes-groupees", icon: Users, label: "Commandes groupées" },
       { to: "/entreprise-b2b/factures", icon: FileText, label: "Factures entreprise" },
       { to: "/entreprise-b2b/livraisons", icon: Truck, label: "Livraisons entreprise" }],
      [grpIndustries]
    ),
  },
  erp: {
    title: "Espace ERP",
    subtitle: "Gestion intégrée halieutique",
    groups: buildGroups([{ to: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord" }]),
  },
};

export function getProfileConfig(role: UserRole): ProfileConfig {
  return profileConfigs[role];
}
