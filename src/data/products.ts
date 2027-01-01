import fishMerou from "@/assets/fish-merou.jpg";
import fishCrevettes from "@/assets/fish-crevettes.jpg";
import fishPoulpe from "@/assets/fish-poulpe.jpg";
import fishDorade from "@/assets/fish-dorade.jpg";
import fishThon from "@/assets/fish-thon.jpg";
import fishLangouste from "@/assets/fish-langouste.jpg";

export interface Product {
  id: string;
  name: string;
  category: "pelagiques" | "crustaces" | "cephalopodes" | "transformes";
  price: number;
  unit: string;
  stock: number;
  quality: "A" | "B" | "C";
  origin: string;
  image: string;
  certified: boolean;
  details?: string;
}

export const categories = [
  { id: "pelagiques", label: "Pélagiques", icon: "🐟" },
  { id: "crustaces", label: "Crustacés", icon: "🦐" },
  { id: "cephalopodes", label: "Céphalopodes", icon: "🐙" },
  { id: "transformes", label: "Transformés", icon: "🏭" },
] as const;

export const origins = [
  "Quai de Mbour",
  "Quai de Joal",
  "Dakar - Soumbédioune",
  "Saint-Louis",
  "Cap Skirring",
  "Ziguinchor",
];

export const products: Product[] = [
  {
    id: "1",
    name: "Mérou Blanc (Thiof)",
    category: "pelagiques",
    price: 8500,
    unit: "FCFA/kg",
    stock: 450,
    quality: "A",
    origin: "Quai de Mbour",
    image: fishMerou,
    certified: true,
    details: "Premium",
  },
  {
    id: "2",
    name: "Crevettes de Casamance",
    category: "crustaces",
    price: 12000,
    unit: "FCFA/kg",
    stock: 1200,
    quality: "A",
    origin: "Ziguinchor",
    image: fishCrevettes,
    certified: true,
    details: "Calibre 20/30",
  },
  {
    id: "3",
    name: "Poulpe (Octopus)",
    category: "cephalopodes",
    price: 4200,
    unit: "FCFA/kg",
    stock: 85,
    quality: "B",
    origin: "Quai de Joal",
    image: fishPoulpe,
    certified: true,
    details: "~1.5kg",
  },
  {
    id: "4",
    name: "Dorade Royale",
    category: "pelagiques",
    price: 5750,
    unit: "FCFA/kg",
    stock: 150,
    quality: "A",
    origin: "Quai de Joal",
    image: fishDorade,
    certified: true,
    details: "Artisanale",
  },
  {
    id: "5",
    name: "Thon Albacore",
    category: "pelagiques",
    price: 6500,
    unit: "FCFA/kg",
    stock: 210,
    quality: "A",
    origin: "Dakar - Soumbédioune",
    image: fishThon,
    certified: true,
    details: "Entier / Éviscéré",
  },
  {
    id: "6",
    name: "Langouste Rose",
    category: "crustaces",
    price: 18000,
    unit: "FCFA/kg",
    stock: 40,
    quality: "A",
    origin: "Cap Skirring",
    image: fishLangouste,
    certified: true,
    details: "Vivante",
  },
];
