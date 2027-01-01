import {
  Fish, ShoppingCart, Truck, Factory, Package, BarChart3, Bot, Waves,
  GraduationCap, Anchor, Users, Lightbulb, Gamepad2, ChefHat, Gavel,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/contexts/AuthContext";

export interface NavModule {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  emoji: string;
  gradient: string;
  category: "core" | "logistics" | "data" | "extra";
  /** Roles for which this module is recommended. Undefined = visible to all. */
  roles?: UserRole[];
}

export const NAV_MODULES: NavModule[] = [
  {id:"pecheur-metier",label:"Pêcheur / Armateur",to:"/espace-pecheur",icon:Fish,emoji:"🎣",gradient:"from-primary to-accent",category:"core",roles:["pecheur"]},
  {id:"transporteur",label:"Missions transport",to:"/espace-transporteur/missions",icon:Truck,emoji:"🚚",gradient:"from-primary to-accent",category:"core",roles:["transporteur"]},
  {id:"vendeur",label:"Espace vendeur",to:"/ecom/vendeur",icon:ShoppingCart,emoji:"🛍️",gradient:"from-primary to-accent",category:"core",roles:["vendeur"]},
  {id:"central",label:"Administration centrale",to:"/administration-centrale/statistiques",icon:BarChart3,emoji:"📊",gradient:"from-primary to-accent",category:"data",roles:["admin_central"]},
  { id: "peche", label: "Pêche", to: "/vms", icon: Fish, emoji: "🎣", gradient: "from-cyan-500 to-blue-500", category: "core", roles: ["pecheur", "chef_quai", "expert"] },
  { id: "marche", label: "Marché", to: "/marketplace", icon: ShoppingCart, emoji: "🐟", gradient: "from-emerald-500 to-green-500", category: "core", roles: ["pecheur", "mareyeur", "marches", "hotel", "entreprise", "client"] },
  { id: "logistique", label: "Logistique", to: "/logistique", icon: Truck, emoji: "🚛", gradient: "from-orange-500 to-amber-500", category: "logistics", roles: ["mareyeur", "entreprise", "erp", "chef_quai"] },
  { id: "usines", label: "Usines", to: "/industries", icon: Factory, emoji: "🏭", gradient: "from-slate-500 to-zinc-600", category: "core", roles: ["usine", "erp", "entreprise"] },
  { id: "stocks", label: "Stocks", to: "/ressources-quai", icon: Package, emoji: "📦", gradient: "from-yellow-500 to-orange-500", category: "logistics", roles: ["chef_quai", "mareyeur", "usine", "erp"] },
  { id: "analytics", label: "Analytics", to: "/dashboard-etat", icon: BarChart3, emoji: "📊", gradient: "from-violet-500 to-purple-500", category: "data", roles: ["erp", "expert", "entreprise"] },
  { id: "ia", label: "IA", to: "/analyse-qualite-ia", icon: Bot, emoji: "🤖", gradient: "from-fuchsia-500 to-pink-500", category: "data", roles: ["expert", "erp", "entreprise"] },
  { id: "carte", label: "Carte maritime", to: "/reseau-regional", icon: Waves, emoji: "🌊", gradient: "from-sky-500 to-cyan-500", category: "extra" },
  { id: "formation", label: "Formation", to: "/formation", icon: GraduationCap, emoji: "📚", gradient: "from-pink-500 to-rose-500", category: "extra" },
  { id: "equip", label: "Équipements", to: "/equipements", icon: Anchor, emoji: "⚓", gradient: "from-indigo-500 to-blue-600", category: "extra", roles: ["pecheur", "mareyeur", "entreprise"] },
  { id: "talents", label: "Talents", to: "/talents", icon: Users, emoji: "👥", gradient: "from-teal-500 to-emerald-500", category: "extra", roles: ["erp", "entreprise", "expert"] },
  { id: "innov", label: "Innovations", to: "/innovations", icon: Lightbulb, emoji: "💡", gradient: "from-amber-500 to-yellow-400", category: "extra" },
  { id: "culinaire", label: "Préparation culinaire", to: "/preparation-culinaire", icon: ChefHat, emoji: "🍳", gradient: "from-rose-500 to-orange-500", category: "extra" },
  { id: "jeu", label: "Jeu labyrinthe", to: "/jeu-labyrinthe", icon: Gamepad2, emoji: "🎮", gradient: "from-purple-500 to-fuchsia-500", category: "extra" },
  { id: "boutique", label: "Boutique", to: "/ecom", icon: ShoppingCart, emoji: "🛍️", gradient: "from-emerald-500 to-teal-500", category: "core", roles: ["client"] },
  { id: "encheres", label: "Enchères", to: "/encheres", icon: Gavel, emoji: "🔨", gradient: "from-amber-500 to-red-500", category: "core", roles: ["client"] },
];

export function modulesForRole(role?: UserRole): NavModule[] {
  if (!role) return NAV_MODULES;
  return NAV_MODULES.filter((m) => !m.roles || m.roles.includes(role));
}
