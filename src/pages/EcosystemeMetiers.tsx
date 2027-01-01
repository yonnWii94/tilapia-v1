import { useState, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Float, Environment } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Fish, Truck, Store, Building2, Anchor, Factory, Users, ShoppingCart, Ship,
  Warehouse, Shield, Award, BarChart3, Globe,
} from "lucide-react";
import { motion } from "framer-motion";

// ─── Types ───────────────────────────────────────────────────
interface Metier {
  id: string;
  name: string;
  icon: string;
  category: "production" | "collecte" | "logistique" | "commercialisation";
  description: string;
  donnees: string[];
  color: string;
  position3D: [number, number, number];
}

const metiers: Metier[] = [
  // A. Production
  { id: "pecheur", name: "Pêcheur Artisanal", icon: "🎣", category: "production", description: "Pêche à la pirogue sur les côtes sénégalaises", donnees: ["Captures quotidiennes", "Zones de pêche GPS", "Temps en mer"], color: "#3b82f6", position3D: [-8, 3, -5] },
  { id: "capitaine", name: "Capitaine Industriel", icon: "⚓", category: "production", description: "Commande des navires de pêche industrielle dans la ZEE", donnees: ["Tonnage capturé", "Routes maritimes", "Données VMS"], color: "#2563eb", position3D: [-12, 5, -8] },
  { id: "equipage", name: "Équipage", icon: "👥", category: "production", description: "Marins-pêcheurs constituant l'équipage des navires", donnees: ["Heures de travail", "Postes occupés", "Formations suivies"], color: "#60a5fa", position3D: [-6, 1, -3] },
  { id: "cooperative", name: "Coopérative de Pêche", icon: "🤝", category: "production", description: "Organisation collective des pêcheurs artisanaux", donnees: ["Membres actifs", "Volume collectif", "Fonds solidarité"], color: "#1d4ed8", position3D: [-10, 2, -1] },
  { id: "armateur", name: "Armateur", icon: "🚢", category: "production", description: "Propriétaire et gestionnaire de navires de pêche", donnees: ["Flotte gérée", "Investissements", "ROI par navire"], color: "#1e40af", position3D: [-14, 4, -6] },

  // B. Collecte & Transformation
  { id: "mareyeur", name: "Mareyeur", icon: "🐟", category: "collecte", description: "Intermédiaire entre pêcheurs et marchés", donnees: ["Volume acheté/vendu", "Marge commerciale", "Réseau clients"], color: "#22c55e", position3D: [-3, 3, 5] },
  { id: "usinier", name: "Usinier", icon: "🏭", category: "collecte", description: "Transformation industrielle : filetage, congélation", donnees: ["Capacité traitement", "Rendement matière", "Certification HACCP"], color: "#16a34a", position3D: [-1, 5, 8] },
  { id: "farine", name: "Usine Farine de Poisson", icon: "⚙️", category: "collecte", description: "Production de farine et huile de poisson pour l'export", donnees: ["Tonnage transformé", "Qualité protéine", "Destination export"], color: "#15803d", position3D: [1, 4, 6] },
  { id: "conditionneur", name: "Conditionneur", icon: "📦", category: "collecte", description: "Emballage et conditionnement des produits finis", donnees: ["Lots conditionnés", "Normes emballage", "Traçabilité"], color: "#4ade80", position3D: [3, 2, 9] },
  { id: "qualite", name: "Contrôleur Qualité", icon: "🔬", category: "collecte", description: "Vérification sanitaire et conformité des produits", donnees: ["Analyses bactério", "Taux de rejet", "Conformité CE"], color: "#86efac", position3D: [5, 3, 7] },

  // C. Logistique
  { id: "transporteur", name: "Transporteur Frigorifique", icon: "🚛", category: "logistique", description: "Transport sous chaîne du froid du quai à l'usine/export", donnees: ["Température en continu", "Itinéraires", "Délais livraison"], color: "#f59e0b", position3D: [8, 3, -2] },
  { id: "entrepot", name: "Gestionnaire Entrepôt", icon: "🏗️", category: "logistique", description: "Gestion des stocks et de la chaîne du froid en entrepôt", donnees: ["Stock en temps réel", "Rotation produits", "Énergie frigo"], color: "#d97706", position3D: [10, 5, 0] },
  { id: "exportateur", name: "Exportateur", icon: "✈️", category: "logistique", description: "Organisation des expéditions vers les marchés internationaux", donnees: ["Volumes export", "Destinations", "Certifications"], color: "#b45309", position3D: [12, 4, -4] },
  { id: "douane", name: "Douanes", icon: "🛃", category: "logistique", description: "Contrôle et certification à l'export/import", donnees: ["Déclarations", "Inspections", "Conformité"], color: "#92400e", position3D: [14, 2, -1] },
  { id: "distributeur", name: "Distributeur Local", icon: "🏪", category: "logistique", description: "Distribution vers marchés et supermarchés locaux", donnees: ["Points de vente", "Volume distribué", "Zone couverture"], color: "#fbbf24", position3D: [9, 1, 2] },

  // D. Commercialisation
  { id: "acheteur_pro", name: "Acheteur Professionnel", icon: "💼", category: "commercialisation", description: "Achat en gros pour la revente ou l'industrie", donnees: ["Commandes B2B", "Contrats cadres", "Volume annuel"], color: "#ec4899", position3D: [3, 3, -8] },
  { id: "restaurant", name: "Restaurant / Hôtel", icon: "🍽️", category: "commercialisation", description: "Approvisionnement en produits frais premium", donnees: ["Menu du jour", "Fournisseurs", "Budget poisson"], color: "#db2777", position3D: [5, 5, -10] },
  { id: "grossiste", name: "Grossiste", icon: "📊", category: "commercialisation", description: "Distribution en volume vers les détaillants", donnees: ["Catalogue produits", "Prix de gros", "Réseau détail"], color: "#be185d", position3D: [1, 4, -12] },
  { id: "encheres", name: "Plateforme d'Enchères", icon: "🔨", category: "commercialisation", description: "Vente aux enchères en ligne de lots de poisson", donnees: ["Lots en vente", "Prix adjudication", "Acheteurs actifs"], color: "#9d174d", position3D: [7, 2, -7] },
  { id: "particulier", name: "Client Particulier", icon: "🛒", category: "commercialisation", description: "Consommateur final au marché ou en ligne", donnees: ["Panier moyen", "Espèces préférées", "Fréquence achat"], color: "#f472b6", position3D: [4, 1, -6] },
];

const categoryInfo = {
  production: { label: "🎣 Production (Amont)", color: "#3b82f6", description: "Pêcheurs, capitaines, armateurs et coopératives" },
  collecte: { label: "🐟 Collecte & Transformation", color: "#22c55e", description: "Mareyeurs, usiniers, contrôleurs qualité" },
  logistique: { label: "🚛 Logistique & Distribution", color: "#f59e0b", description: "Transporteurs, entrepôts, douanes, export" },
  commercialisation: { label: "💰 Commercialisation", color: "#ec4899", description: "Acheteurs, restaurants, grossistes, enchères" },
};

// ─── 3D Node ─────────────────────────────────────────────────
function MetierNode({ metier, selected, onClick }: { metier: Metier; selected: boolean; onClick: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = metier.position3D[1] + Math.sin(clock.getElapsedTime() * 0.5 + metier.position3D[0]) * 0.2;
    if (meshRef.current && selected) {
      (meshRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + Math.sin(clock.getElapsedTime() * 3) * 0.3;
    }
  });
  return (
    <group ref={ref} position={metier.position3D} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[selected ? 0.8 : 0.6, 16, 16]} />
        <meshStandardMaterial color={metier.color} emissive={metier.color} emissiveIntensity={selected ? 0.5 : 0.1} transparent opacity={0.9} />
      </mesh>
      <Float speed={1} floatIntensity={0.2}>
        <Text position={[0, 1.2, 0]} fontSize={0.25} color={metier.color} font={undefined} anchorX="center" maxWidth={4}>
          {metier.icon} {metier.name}
        </Text>
      </Float>
    </group>
  );
}

// ─── Connection Lines ────────────────────────────────────────
function ConnectionLine({ from, to, color }: { from: [number, number, number]; to: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Line>(null);
  const points = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
  const lineMaterial = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.3 });
  return <primitive ref={ref} object={new THREE.Line(lineGeometry, lineMaterial)} />;
}

// ─── Category Platform ───────────────────────────────────────
function CategoryPlatform({ category, position, color }: { category: string; position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[8, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.1} />
      </mesh>
      <Text position={[0, 0.1, 0]} fontSize={0.4} color={color} font={undefined} rotation={[-Math.PI / 2, 0, 0]} anchorX="center">
        {category}
      </Text>
    </group>
  );
}

// ─── 3D Scene ────────────────────────────────────────────────
function EcosystemScene3D({ selectedMetier, onSelectMetier }: { selectedMetier: string | null; onSelectMetier: (id: string) => void }) {
  // Generate connections between categories
  const connections: { from: Metier; to: Metier }[] = [];
  const categories = ["production", "collecte", "logistique", "commercialisation"] as const;
  for (let c = 0; c < categories.length - 1; c++) {
    const fromMetiers = metiers.filter(m => m.category === categories[c]);
    const toMetiers = metiers.filter(m => m.category === categories[c + 1]);
    fromMetiers.forEach(f => {
      toMetiers.slice(0, 2).forEach(t => {
        connections.push({ from: f, to: t });
      });
    });
  }

  return (
    <Canvas camera={{ position: [0, 15, 20], fov: 55 }} shadows>
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={0.7} castShadow />
      
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[50, 40]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.9} />
      </mesh>
      {/* Category platforms */}
      <CategoryPlatform category="PRODUCTION" position={[-10, 0, -3]} color="#3b82f6" />
      <CategoryPlatform category="TRANSFORMATION" position={[1, 0, 7]} color="#22c55e" />
      <CategoryPlatform category="LOGISTIQUE" position={[10, 0, -1]} color="#f59e0b" />
      <CategoryPlatform category="COMMERCIALISATION" position={[4, 0, -9]} color="#ec4899" />
      {/* Connections */}
      {connections.map((c, i) => (
        <ConnectionLine key={i} from={c.from.position3D} to={c.to.position3D} color="#666" />
      ))}
      {/* Metier nodes */}
      {metiers.map((m) => (
        <MetierNode key={m.id} metier={m} selected={selectedMetier === m.id} onClick={() => onSelectMetier(m.id)} />
      ))}
      <OrbitControls target={[0, 2, 0]} maxPolarAngle={Math.PI / 2.2} minDistance={5} maxDistance={35} />
    </Canvas>
  );
}

// ─── Main Component ──────────────────────────────────────────
export default function EcosystemeMetiers() {
  const [selectedMetier, setSelectedMetier] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const selected = metiers.find(m => m.id === selectedMetier);
  const filtered = activeCategory === "all" ? metiers : metiers.filter(m => m.category === activeCategory);

  return (
    <div className="p-4 md:p-6 space-y-4 bg-background min-h-screen">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
          <Globe className="h-6 w-6 text-primary" />Écosystème des Métiers Halieutiques 3D
        </h1>
        <p className="text-sm text-muted-foreground">Cartographie complète et connectée de la filière — {metiers.length} métiers</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 3D Scene */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div style={{ height: "450px" }}>
                <EcosystemScene3D selectedMetier={selectedMetier} onSelectMetier={setSelectedMetier} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right panel */}
        <div className="space-y-3">
          {/* Category filter */}
          <Card>
            <CardHeader className="pb-2 px-3 pt-3"><CardTitle className="text-xs">Filière</CardTitle></CardHeader>
            <CardContent className="px-3 pb-3 space-y-1">
              <Button size="sm" variant={activeCategory === "all" ? "default" : "ghost"} className="w-full justify-start text-xs" onClick={() => setActiveCategory("all")}>
                🌐 Tous les métiers ({metiers.length})
              </Button>
              {Object.entries(categoryInfo).map(([key, info]) => (
                <Button key={key} size="sm" variant={activeCategory === key ? "default" : "ghost"} className="w-full justify-start text-xs" onClick={() => setActiveCategory(key)}>
                  {info.label} ({metiers.filter(m => m.category === key).length})
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Selected detail */}
          {selected ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="border-primary/50">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">{selected.icon}</span>
                    <div>
                      <h3 className="font-bold text-foreground">{selected.name}</h3>
                      <Badge variant="outline" className="text-[10px]" style={{ borderColor: selected.color, color: selected.color }}>
                        {categoryInfo[selected.category].label}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{selected.description}</p>
                  <div>
                    <p className="text-xs font-medium text-foreground mb-1">📊 Données générées :</p>
                    {selected.donnees.map((d, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: selected.color }} />
                        {d}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <Card>
              <CardContent className="p-4 text-center text-sm text-muted-foreground">
                <Globe className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                Cliquez sur un nœud 3D pour voir les détails du métier
              </CardContent>
            </Card>
          )}

          {/* Métiers list */}
          <Card>
            <CardHeader className="pb-1 px-3 pt-3"><CardTitle className="text-xs">Liste ({filtered.length})</CardTitle></CardHeader>
            <CardContent className="px-3 pb-3 max-h-[200px] overflow-y-auto space-y-1">
              {filtered.map((m) => (
                <button key={m.id} onClick={() => setSelectedMetier(m.id)}
                  className={`w-full text-left rounded-lg border p-2 transition-colors text-[11px] flex items-center gap-2 ${selectedMetier === m.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}>
                  <span>{m.icon}</span>
                  <span className="font-medium text-foreground">{m.name}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Category overview cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {Object.entries(categoryInfo).map(([key, info]) => {
          const count = metiers.filter(m => m.category === key).length;
          return (
            <Card key={key} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setActiveCategory(key)}>
              <CardContent className="p-4">
                <p className="text-lg font-bold" style={{ color: info.color }}>{info.label.split(" ")[0]}</p>
                <p className="text-sm font-medium text-foreground">{info.label.substring(info.label.indexOf(" ") + 1)}</p>
                <p className="text-xs text-muted-foreground mt-1">{info.description}</p>
                <Badge variant="outline" className="mt-2">{count} métiers</Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
