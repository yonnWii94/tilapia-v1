import { useState, useRef, useEffect, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin, Volume2, VolumeX, Info, Compass, Eye, ChevronLeft, ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PanoLocation {
  id: string;
  name: string;
  region: string;
  category: string;
  description: string;
  audioText: string;
  imageUrl: string;
  hotspots: { targetId: string; label: string; position: [number, number, number] }[];
}

const locations: PanoLocation[] = [
  // DAKAR
  { id: "port-dakar", region: "Dakar", category: "port", name: "Port de Pêche de Dakar", description: "Le plus grand port de pêche artisanale du Sénégal avec plus de 500 pirogues actives à Soumbédioune.", audioText: "Bienvenue au port de Dakar-Soumbédioune, centre névralgique de la pêche artisanale.", imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=2048", hotspots: [{ targetId: "quai-dakar", label: "Quai de débarquement →", position: [4, 0, -2] }, { targetId: "marche-dakar", label: "Marché Soumbédioune →", position: [-3, -1, 3] }] },
  { id: "quai-dakar", region: "Dakar", category: "quai", name: "Quai de Débarquement Dakar", description: "Zone de tri, pesée et négociation des captures entre pêcheurs et mareyeurs. Équipé de balances certifiées.", audioText: "Sur ce quai, les captures sont triées et pesées avant la vente aux mareyeurs.", imageUrl: "https://images.unsplash.com/photo-1498654200943-1088dd4438ae?w=2048", hotspots: [{ targetId: "port-dakar", label: "← Port", position: [-4, 0, 2] }, { targetId: "chambre-froide-dakar", label: "Chambre froide →", position: [0, -1, -4] }] },
  { id: "marche-dakar", region: "Dakar", category: "marche", name: "Marché aux Poissons Soumbédioune", description: "Marché historique de Soumbédioune, point de vente directe du poisson frais aux habitants de Dakar.", audioText: "Le marché de Soumbédioune est l'un des plus célèbres de Dakar pour le poisson frais.", imageUrl: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=2048", hotspots: [{ targetId: "quai-dakar", label: "← Quai", position: [-4, 0, -1] }, { targetId: "chambre-froide-dakar", label: "Chambre froide →", position: [4, 0, 1] }] },
  { id: "chambre-froide-dakar", region: "Dakar", category: "chambre_froide", name: "Centre de Conservation Dakar", description: "Infrastructure de chaîne du froid à -18°C, capacité 80 tonnes. Certifié normes internationales HACCP.", audioText: "Ce centre de conservation permet de maintenir la qualité des produits et d'allonger la durée de stockage.", imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=2048", hotspots: [{ targetId: "marche-dakar", label: "← Marché", position: [-3, 0, 3] }, { targetId: "foire-dakar", label: "Foire FIDAK →", position: [3, 1, -3] }] },
  { id: "foire-dakar", region: "Dakar", category: "foire", name: "FIDAK - Foire Internationale de Dakar", description: "La Foire Internationale de Dakar accueille chaque année des exposants du secteur halieutique sénégalais et international.", audioText: "La FIDAK est le plus grand événement commercial du Sénégal, avec un pavillon dédié à la pêche.", imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=2048", hotspots: [{ targetId: "chambre-froide-dakar", label: "← Chambre froide", position: [-4, 0, 1] }, { targetId: "port-dakar", label: "← Port Dakar", position: [3, 0, 3] }] },

  // SAINT-LOUIS
  { id: "port-saint-louis", region: "Saint-Louis", category: "port", name: "Port de Pêche de Saint-Louis", description: "Port légendaire de la Langue de Barbarie. Les grandes pirogues colorées partent pour des campagnes de plusieurs jours.", audioText: "Le port de Saint-Louis est réputé pour ses pirogues colorées et ses pêcheurs intrépides.", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=2048", hotspots: [{ targetId: "quai-saint-louis", label: "Quai Guet Ndar →", position: [4, 0, -2] }, { targetId: "chambre-froide-stlouis", label: "Chambre froide →", position: [-3, -1, 3] }] },
  { id: "quai-saint-louis", region: "Saint-Louis", category: "quai", name: "Quai de Guet Ndar", description: "Le quartier emblématique des pêcheurs de Saint-Louis. Des milliers de familles vivent de la pêche ici.", audioText: "Guet Ndar est le cœur battant de la pêche saint-louisienne, un quartier entièrement dédié à la mer.", imageUrl: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=2048", hotspots: [{ targetId: "port-saint-louis", label: "← Port", position: [-4, 0, 2] }, { targetId: "foire-stlouis", label: "Foire →", position: [3, 0, -3] }] },
  { id: "chambre-froide-stlouis", region: "Saint-Louis", category: "chambre_froide", name: "Entrepôt Frigorifique Saint-Louis", description: "Complexe frigorifique moderne de 40 tonnes financé par la coopération japonaise (JICA).", audioText: "Cet entrepôt permet aux pêcheurs de Saint-Louis de stocker leurs prises à des températures contrôlées.", imageUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=2048", hotspots: [{ targetId: "port-saint-louis", label: "← Port", position: [-3, 0, 3] }] },
  { id: "foire-stlouis", region: "Saint-Louis", category: "foire", name: "Festival du Jazz & Foire Halieutique", description: "Événement annuel couplant culture et économie bleue. Stands de produits transformés et dégustations.", audioText: "La foire halieutique de Saint-Louis valorise les produits de la pêche locale lors du festival de jazz.", imageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=2048", hotspots: [{ targetId: "quai-saint-louis", label: "← Quai", position: [-4, 0, 1] }] },

  // CASAMANCE (ZIGUINCHOR)
  { id: "port-ziguinchor", region: "Casamance", category: "port", name: "Port de Ziguinchor", description: "Port fluvial de la Casamance. Pêche en eau douce et maritime dans les bolongs et l'embouchure du fleuve.", audioText: "Le port de Ziguinchor est le point d'entrée de la pêche en Casamance, entre fleuve et océan.", imageUrl: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=2048", hotspots: [{ targetId: "marche-ziguinchor", label: "Marché →", position: [4, 0, -2] }, { targetId: "chambre-froide-ziguin", label: "Chambre froide →", position: [-3, 0, 3] }] },
  { id: "marche-ziguinchor", region: "Casamance", category: "marche", name: "Marché Saint-Maur Ziguinchor", description: "Grand marché central de Ziguinchor où le poisson frais du fleuve Casamance est vendu chaque matin.", audioText: "Le marché Saint-Maur est le centre commercial le plus actif de Ziguinchor.", imageUrl: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=2048", hotspots: [{ targetId: "port-ziguinchor", label: "← Port", position: [-4, 0, 1] }] },
  { id: "chambre-froide-ziguin", region: "Casamance", category: "chambre_froide", name: "Chambre Froide de Kafountine", description: "Installation frigorifique communautaire de Kafountine, village de pêcheurs majeur de Casamance.", audioText: "Cette chambre froide aide les pêcheurs de Kafountine à conserver leurs prises pour une meilleure vente.", imageUrl: "https://images.unsplash.com/photo-1574118058-d5e55a7de530?w=2048", hotspots: [{ targetId: "port-ziguinchor", label: "← Port", position: [-3, 0, 3] }] },

  // THIÈS (MBOUR / JOAL)
  { id: "port-mbour", region: "Thiès", category: "port", name: "Port de Pêche de Mbour", description: "L'un des ports les plus productifs du Sénégal. Mbour fournit une grande partie du poisson consommé à Dakar.", audioText: "Le port de Mbour est le deuxième plus grand port de pêche artisanale du Sénégal.", imageUrl: "https://images.unsplash.com/photo-1534126416832-a88fdf2911c2?w=2048", hotspots: [{ targetId: "marche-mbour", label: "Marché de Mbour →", position: [4, 0, -2] }, { targetId: "foire-mbour", label: "Foire →", position: [-3, -1, 3] }] },
  { id: "marche-mbour", region: "Thiès", category: "marche", name: "Marché aux Poissons de Mbour", description: "Marché vibrant où se croisent pêcheurs, mareyeurs, restaurateurs et ménagères dans une ambiance unique.", audioText: "Ce marché de Mbour est réputé pour l'effervescence de ses transactions de poisson frais.", imageUrl: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=2048", hotspots: [{ targetId: "port-mbour", label: "← Port", position: [-4, 0, 1] }, { targetId: "chambre-froide-mbour", label: "Chambre froide →", position: [3, 0, -3] }] },
  { id: "chambre-froide-mbour", region: "Thiès", category: "chambre_froide", name: "Complexe Frigorifique de Joal-Fadiouth", description: "Centre de conservation de Joal desservant toute la Petite Côte. Capacité de 60 tonnes.", audioText: "Ce complexe frigorifique de Joal sécurise la chaîne du froid pour la Petite Côte.", imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=2048", hotspots: [{ targetId: "marche-mbour", label: "← Marché", position: [-3, 0, 3] }] },
  { id: "foire-mbour", region: "Thiès", category: "foire", name: "Foire Agricole & Halieutique de Mbour", description: "Salon annuel réunissant les acteurs de la pêche de la Petite Côte avec démonstrations et ventes.", audioText: "Cette foire met en valeur les innovations et les produits de la pêche sur la Petite Côte.", imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=2048", hotspots: [{ targetId: "port-mbour", label: "← Port", position: [-4, 0, 2] }] },

  // FATICK (FOUNDIOUGNE)
  { id: "port-foundiougne", region: "Fatick", category: "port", name: "Port de Foundiougne", description: "Port du delta du Saloum, carrefour de la pêche dans les îles et bolongs du parc national.", audioText: "Le port de Foundiougne est la porte d'entrée du delta du Saloum et de ses richesses halieutiques.", imageUrl: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=2048", hotspots: [{ targetId: "chambre-froide-fatick", label: "Chambre froide →", position: [4, 0, -2] }] },
  { id: "chambre-froide-fatick", region: "Fatick", category: "chambre_froide", name: "Entrepôt du Sine-Saloum", description: "Installation de conservation pour les crevettes et huîtres du delta du Saloum.", audioText: "Cet entrepôt conserve les crevettes et huîtres récoltées dans les bolongs du Saloum.", imageUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=2048", hotspots: [{ targetId: "port-foundiougne", label: "← Port", position: [-3, 0, 3] }] },

  // LOUGA
  { id: "port-louga", region: "Louga", category: "port", name: "Débarcadère de Potou", description: "Point de débarquement côtier de la région de Louga. Pêche artisanale de subsistance.", audioText: "Le débarcadère de Potou dessert les communautés de pêcheurs de la région de Louga.", imageUrl: "https://images.unsplash.com/photo-1534126416832-a88fdf2911c2?w=2048", hotspots: [] },

  // KAOLACK
  { id: "marche-kaolack", region: "Kaolack", category: "marche", name: "Marché Central de Kaolack", description: "Le plus grand marché d'Afrique de l'Ouest. Section poisson avec produits frais et séchés.", audioText: "Le marché de Kaolack est un carrefour commercial majeur avec une importante section halieutique.", imageUrl: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=2048", hotspots: [] },
];

const regions = ["Toutes", "Dakar", "Saint-Louis", "Casamance", "Thiès", "Fatick", "Louga", "Kaolack"];
const categories = [
  { key: "all", label: "Tout" },
  { key: "port", label: "Ports" },
  { key: "quai", label: "Quais" },
  { key: "marche", label: "Marchés" },
  { key: "chambre_froide", label: "Chambres Froides" },
  { key: "foire", label: "Foires" },
];

function PanoramaSphere({ imageUrl, onHotspotClick, hotspots }: {
  imageUrl: string;
  onHotspotClick: (id: string) => void;
  hotspots: PanoLocation["hotspots"];
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.crossOrigin = "anonymous";
    loader.load(
      imageUrl,
      (tex) => {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        setTexture(tex);
      },
      undefined,
      () => {
        // Fallback: create a gradient texture
        const canvas = document.createElement("canvas");
        canvas.width = 2048;
        canvas.height = 1024;
        const ctx = canvas.getContext("2d")!;
        const grad = ctx.createLinearGradient(0, 0, 0, 1024);
        grad.addColorStop(0, "#1a3a5c");
        grad.addColorStop(0.5, "#2d6a9f");
        grad.addColorStop(1, "#0a1628");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 2048, 1024);
        ctx.fillStyle = "#ffffff";
        ctx.font = "48px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🌊 Vue panoramique", 1024, 512);
        const fallback = new THREE.CanvasTexture(canvas);
        fallback.mapping = THREE.EquirectangularReflectionMapping;
        setTexture(fallback);
      }
    );
    return () => { if (texture) texture.dispose(); };
  }, [imageUrl]);

  return (
    <>
      <mesh ref={meshRef} scale={[-1, 1, 1]}>
        <sphereGeometry args={[50, 64, 32]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>
      {hotspots.map((hs) => (
        <mesh
          key={hs.targetId}
          position={hs.position}
          onClick={() => onHotspotClick(hs.targetId)}
          onPointerOver={(e) => { (e.object as any).scale.set(1.3, 1.3, 1.3); document.body.style.cursor = "pointer"; }}
          onPointerOut={(e) => { (e.object as any).scale.set(1, 1, 1); document.body.style.cursor = "default"; }}
        >
          <coneGeometry args={[0.3, 0.6, 4]} />
          <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </>
  );
}

export default function PanoramaViewer() {
  const [currentLocationId, setCurrentLocationId] = useState("port-dakar");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState("Toutes");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const currentLocation = locations.find((l) => l.id === currentLocationId)!;

  const filteredLocations = locations.filter((l) => {
    const regionMatch = selectedRegion === "Toutes" || l.region === selectedRegion;
    const catMatch = selectedCategory === "all" || l.category === selectedCategory;
    return regionMatch && catMatch;
  });

  const handleNavigate = useCallback((targetId: string) => {
    setCurrentLocationId(targetId);
    setShowInfo(true);
  }, []);

  return (
    <div className="relative h-[calc(100vh-3.5rem)] bg-black overflow-hidden">
      <Canvas camera={{ fov: 75, position: [0, 0, 0.1] }}>
        <ambientLight intensity={1} />
        <pointLight position={[0, 5, 0]} intensity={0.5} />
        <PanoramaSphere key={currentLocationId} imageUrl={currentLocation.imageUrl} hotspots={currentLocation.hotspots} onHotspotClick={handleNavigate} />
        <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={-0.3} target={[0, 0, 0]} />
      </Canvas>

      {/* Top bar */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className="bg-primary/90 text-primary-foreground backdrop-blur-sm">
            <Compass className="h-3 w-3 mr-1" />Visite 360°
          </Badge>
          <Badge variant="outline" className="bg-black/50 text-white border-white/20 backdrop-blur-sm">
            <MapPin className="h-3 w-3 mr-1" />{currentLocation.region}
          </Badge>
          <Badge variant="outline" className="bg-black/50 text-white border-white/20 backdrop-blur-sm">
            {currentLocation.name}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button size="icon" variant="ghost" className="bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm" onClick={() => setAudioEnabled(!audioEnabled)}>
            {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
          <Button size="icon" variant="ghost" className="bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm" onClick={() => setShowInfo(!showInfo)}>
            <Info className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="absolute top-16 left-4 z-10 flex flex-col gap-2">
        <div className="flex gap-1 flex-wrap">
          {regions.map((r) => (
            <button key={r} onClick={() => setSelectedRegion(r)} className={`px-2 py-1 rounded-full text-[10px] font-medium backdrop-blur-sm transition-all ${selectedRegion === r ? "bg-primary text-primary-foreground" : "bg-black/40 text-white/80 hover:bg-black/60"}`}>
              {r}
            </button>
          ))}
        </div>
        <div className="flex gap-1 flex-wrap">
          {categories.map((c) => (
            <button key={c.key} onClick={() => setSelectedCategory(c.key)} className={`px-2 py-1 rounded-full text-[10px] font-medium backdrop-blur-sm transition-all ${selectedCategory === c.key ? "bg-accent text-accent-foreground" : "bg-black/40 text-white/80 hover:bg-black/60"}`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Info panel */}
      <AnimatePresence>
        {showInfo && (
          <motion.div initial={{ x: -300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -300, opacity: 0 }} className="absolute top-36 left-4 z-10 w-80">
            <Card className="bg-black/70 border-white/10 backdrop-blur-xl text-white">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px] border-white/30 text-white/80">{currentLocation.category.replace("_", " ")}</Badge>
                  <Badge variant="outline" className="text-[10px] border-white/30 text-white/80">{currentLocation.region}</Badge>
                </div>
                <h3 className="font-bold text-lg">{currentLocation.name}</h3>
                <p className="text-sm text-white/80">{currentLocation.description}</p>
                {audioEnabled && (
                  <div className="p-3 rounded-lg bg-primary/20 border border-primary/30">
                    <p className="text-xs text-primary-foreground/90 italic">🎙️ "{currentLocation.audioText}"</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom navigation thumbnails */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {filteredLocations.map((loc) => (
            <button key={loc.id} onClick={() => handleNavigate(loc.id)} className={`flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${currentLocationId === loc.id ? "border-primary shadow-lg shadow-primary/30 scale-105" : "border-white/20 hover:border-white/50 opacity-70 hover:opacity-100"}`}>
              <div className="relative w-28 h-16">
                <img src={loc.imageUrl} alt={loc.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <p className="absolute bottom-0.5 left-1 right-1 text-[8px] text-white font-medium truncate">{loc.name}</p>
                <span className="absolute top-0.5 right-0.5 text-[7px] bg-black/60 text-white/80 px-1 rounded">{loc.region}</span>
              </div>
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-white/50 mt-1">
          <Eye className="inline h-3 w-3 mr-1" />
          Cliquez et glissez pour explorer • {filteredLocations.length} lieux disponibles
        </p>
      </div>
    </div>
  );
}
