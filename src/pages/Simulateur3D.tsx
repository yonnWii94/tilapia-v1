import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, Text, Float, Sky } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Compass, AlertTriangle, Anchor, Navigation, Wind, Waves, Gauge, CheckCircle2, XCircle, RotateCcw,
  Ship, Sailboat, Zap, Shield, Eye, Fuel, Thermometer, Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Ocean with realistic waves ────────────────────────────────
function Ocean({ waveIntensity = 1, color = "#0e6b8a" }: { waveIntensity?: number; color?: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(400, 400, 128, 128), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const wave1 = Math.sin(x * 0.03 + t * waveIntensity * 0.8) * waveIntensity;
      const wave2 = Math.cos(y * 0.05 + t * 0.6) * waveIntensity * 0.6;
      const wave3 = Math.sin((x + y) * 0.02 + t * 0.4) * waveIntensity * 0.3;
      pos.setZ(i, wave1 + wave2 + wave3);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} geometry={geo}>
      <meshStandardMaterial color={color} transparent opacity={0.88} roughness={0.2} metalness={0.15} side={THREE.DoubleSide} />
    </mesh>
  );
}

// ─── Pirogue Traditionnelle ────────────────────────────────────
function PirogueTraditionnelle({ heading, speed, waveIntensity, position: pos }: { heading: number; speed: number; waveIntensity: number; position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = THREE.MathUtils.degToRad(-heading);
    groupRef.current.position.y = pos[1] + Math.sin(t * waveIntensity) * waveIntensity * 0.4;
    groupRef.current.rotation.x = Math.sin(t * waveIntensity * 0.8) * 0.06 * waveIntensity;
    groupRef.current.rotation.z = Math.cos(t * waveIntensity * 0.6) * 0.04 * waveIntensity;
    // Simulate forward movement
    groupRef.current.position.z = pos[2] + Math.sin(t * 0.1) * speed * 0.5;
    groupRef.current.position.x = pos[0] + Math.cos(t * 0.08) * speed * 0.3;
  });

  return (
    <group ref={groupRef} position={pos}>
      {/* Hull - elongated wooden pirogue */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.0, 0.35, 5.5]} />
        <meshStandardMaterial color="#8B4513" roughness={0.85} />
      </mesh>
      {/* Bow - pointed */}
      <mesh position={[0, 0.05, 3]} rotation={[0.25, 0, 0]}>
        <coneGeometry args={[0.5, 2, 4]} />
        <meshStandardMaterial color="#A0522D" roughness={0.8} />
      </mesh>
      {/* Stern */}
      <mesh position={[0, 0.05, -2.8]} rotation={[-0.15, 0, 0]}>
        <coneGeometry args={[0.4, 1.2, 4]} />
        <meshStandardMaterial color="#8B4513" roughness={0.8} />
      </mesh>
      {/* Side rails */}
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.25, 0]}>
          <boxGeometry args={[0.08, 0.15, 5]} />
          <meshStandardMaterial color="#654321" />
        </mesh>
      ))}
      {/* Mast */}
      <mesh position={[0, 1.8, 0.5]}>
        <cylinderGeometry args={[0.04, 0.05, 3.5]} />
        <meshStandardMaterial color="#4a3728" />
      </mesh>
      {/* Sail - triangular look */}
      <mesh position={[0.6, 2, 0.5]} rotation={[0, 0.2, 0.1]}>
        <planeGeometry args={[1.8, 3]} />
        <meshStandardMaterial color="#F5E6D0" side={THREE.DoubleSide} transparent opacity={0.92} />
      </mesh>
      {/* Colored stripe */}
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[1.05, 0.06, 5.3]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      {/* Speed indicator */}
      <Float speed={2} floatIntensity={0.3}>
        <Text position={[0, 4, 0]} fontSize={0.35} color="#22c55e" anchorX="center" font={undefined}>
          {`${Math.round(speed)} nds`}
        </Text>
      </Float>
    </group>
  );
}

// ─── Pirogue Motorisée ─────────────────────────────────────────
function PirogueMotor({ heading, speed, waveIntensity, position: pos }: { heading: number; speed: number; waveIntensity: number; position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = THREE.MathUtils.degToRad(-heading);
    groupRef.current.position.y = pos[1] + Math.sin(t * waveIntensity) * waveIntensity * 0.35;
    groupRef.current.rotation.x = Math.sin(t * waveIntensity * 0.9) * 0.05 * waveIntensity;
    groupRef.current.rotation.z = Math.cos(t * waveIntensity * 0.7) * 0.035 * waveIntensity;
  });

  return (
    <group ref={groupRef} position={pos}>
      {/* Hull - wider, sturdier */}
      <mesh>
        <boxGeometry args={[1.5, 0.5, 6]} />
        <meshStandardMaterial color="#2d4a6f" roughness={0.6} />
      </mesh>
      {/* Bow */}
      <mesh position={[0, 0.1, 3.3]} rotation={[0.3, 0, 0]}>
        <coneGeometry args={[0.75, 2, 6]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.6} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 0.6, -0.5]}>
        <boxGeometry args={[1.2, 0.7, 2]} />
        <meshStandardMaterial color="#e0e0e0" roughness={0.4} />
      </mesh>
      {/* Motor */}
      <mesh position={[0, -0.1, -3.2]}>
        <boxGeometry args={[0.4, 0.6, 0.8]} />
        <meshStandardMaterial color="#333" metalness={0.6} />
      </mesh>
      {/* Propeller */}
      <mesh position={[0, -0.4, -3.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.05]} />
        <meshStandardMaterial color="#888" metalness={0.8} />
      </mesh>
      {/* Antenna */}
      <mesh position={[0, 1.5, -0.5]}>
        <cylinderGeometry args={[0.02, 0.02, 1.5]} />
        <meshStandardMaterial color="#333" />
      </mesh>
    </group>
  );
}

// ─── Grand Bateau / Cargo ──────────────────────────────────────
function CargoBoat({ heading, speed, waveIntensity, position: pos }: { heading: number; speed: number; waveIntensity: number; position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = THREE.MathUtils.degToRad(-heading);
    groupRef.current.position.y = pos[1] + Math.sin(t * waveIntensity * 0.5) * waveIntensity * 0.2;
    groupRef.current.rotation.x = Math.sin(t * waveIntensity * 0.4) * 0.02 * waveIntensity;
    groupRef.current.rotation.z = Math.cos(t * waveIntensity * 0.3) * 0.015 * waveIntensity;
  });

  return (
    <group ref={groupRef} position={pos}>
      {/* Hull */}
      <mesh>
        <boxGeometry args={[3, 1.2, 12]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.5} />
      </mesh>
      {/* Deck */}
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[2.8, 0.15, 11.5]} />
        <meshStandardMaterial color="#8b7355" roughness={0.7} />
      </mesh>
      {/* Bridge */}
      <mesh position={[0, 1.8, -3]}>
        <boxGeometry args={[2, 1.5, 3]} />
        <meshStandardMaterial color="#d4d4d8" roughness={0.3} />
      </mesh>
      {/* Windows */}
      <mesh position={[0, 2, -1.5]}>
        <boxGeometry args={[2.1, 0.4, 0.05]} />
        <meshStandardMaterial color="#60a5fa" metalness={0.3} />
      </mesh>
      {/* Chimney */}
      <mesh position={[0, 3.2, -3.5]}>
        <cylinderGeometry args={[0.3, 0.35, 1.5]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      {/* Containers */}
      {[[-0.8, 1.1, 2], [0.8, 1.1, 2], [0, 1.1, 4], [-0.8, 1.1, 4]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[1, 0.6, 1.5]} />
          <meshStandardMaterial color={["#ef4444", "#3b82f6", "#22c55e", "#f59e0b"][i]} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Obstacles ────────────────────────────────────────────────
function Buoy({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 1.5 + position[0]) * 0.25;
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.35, 16, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
    </mesh>
  );
}

function Rock({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position}>
      <dodecahedronGeometry args={[1.2, 0]} />
      <meshStandardMaterial color="#555" roughness={0.9} />
    </mesh>
  );
}

// ─── Compass Rose ──────────────────────────────────────────────
function CompassRose() {
  return (
    <group position={[0, -0.8, -12]}>
      {["N", "E", "S", "O"].map((dir, i) => {
        const angle = (i * Math.PI) / 2;
        return (
          <Text key={dir} position={[Math.sin(angle) * 4, 0, Math.cos(angle) * 4]} rotation={[-Math.PI / 2, 0, 0]} fontSize={1} color="#ffffff" anchorX="center" font={undefined}>
            {dir}
          </Text>
        );
      })}
    </group>
  );
}

// ─── Camera follower ───────────────────────────────────────────
function CameraFollower({ target, viewMode }: { target: React.RefObject<THREE.Group | null>; viewMode: string }) {
  const { camera } = useThree();
  useFrame(() => {
    if (viewMode === "cockpit") {
      camera.position.set(0, 2.5, -1);
      camera.lookAt(0, 1, 10);
    }
  });
  return null;
}

// ─── Boat types ───────────────────────────────────────────────
interface BoatType {
  id: string;
  name: string;
  description: string;
  maxSpeed: number;
  maniability: number;
  resistance: number;
  fuel: number;
  icon: any;
  passengers: number;
}

const boatTypes: BoatType[] = [
  { id: "traditionnelle", name: "Pirogue Traditionnelle", description: "Pirogue à voile en bois, typique de Saint-Louis et Kayar. Légère et maniable.", maxSpeed: 6, maniability: 90, resistance: 40, fuel: 0, icon: Sailboat, passengers: 4 },
  { id: "motorisee", name: "Pirogue Motorisée", description: "Pirogue artisanale équipée moteur Yamaha 40CV. Standard de la pêche sénégalaise.", maxSpeed: 12, maniability: 75, resistance: 65, fuel: 85, icon: Ship, passengers: 8 },
  { id: "cargo", name: "Chalutier / Cargo", description: "Grand navire pour la pêche industrielle ou le transport. Stable mais lent à manœuvrer.", maxSpeed: 18, maniability: 35, resistance: 95, fuel: 100, icon: Anchor, passengers: 20 },
];

// ─── Scenarios ────────────────────────────────────────────────
interface Scenario {
  id: string;
  name: string;
  location: string;
  description: string;
  difficulty: string;
  waveIntensity: number;
  windSpeed: number;
  windDir: string;
  currentSpeed: number;
  currentDir: string;
  visibility: string;
  temperature: number;
  objectives: string[];
  dangerZones: [number, number, number][];
  rocks: [number, number, number][];
}

const scenarios: Scenario[] = [
  {
    id: "calm", name: "Sortie Mer Calme", location: "Petite Côte, Saly",
    description: "Conditions idéales pour apprendre. Mer plate, vent faible. Parfait pour les débutants.",
    difficulty: "Débutant", waveIntensity: 0.4, windSpeed: 8, windDir: "N-NE",
    currentSpeed: 0.5, currentDir: "Sud", visibility: "Excellente", temperature: 28,
    objectives: ["Maintenir cap Nord 30s", "Atteindre 4 nœuds", "Contourner les bouées vertes"],
    dangerZones: [[8, -1, 5]],
    rocks: [],
  },
  {
    id: "fishing", name: "Campagne de Pêche", location: "Au large de Mbour",
    description: "Naviguez vers les zones de pêche. Gérez courants et vents pour atteindre les bancs de poissons.",
    difficulty: "Intermédiaire", waveIntensity: 1.3, windSpeed: 18, windDir: "O-SO",
    currentSpeed: 1.8, currentDir: "Nord-Ouest", visibility: "Bonne", temperature: 25,
    objectives: ["Atteindre zone pêche (cap 270°)", "Ralentir à 2 nds en zone", "Éviter les rochers"],
    dangerZones: [[10, -1, -3], [-8, -1, 6]],
    rocks: [[12, -1.8, 0], [-10, -1.8, -5]],
  },
  {
    id: "current", name: "Traversée du Courant", location: "Embouchure du Saloum",
    description: "Fort courant de marée à l'embouchure. Gérez la dérive et gardez votre trajectoire.",
    difficulty: "Intermédiaire", waveIntensity: 1.0, windSpeed: 12, windDir: "S",
    currentSpeed: 3.2, currentDir: "Ouest", visibility: "Moyenne", temperature: 26,
    objectives: ["Traverser sans dérive > 50m", "Maintenir vitesse 5 nds", "Rejoindre bouée verte"],
    dangerZones: [[6, -1, 3], [-5, -1, -5]],
    rocks: [[0, -1.8, 8]],
  },
  {
    id: "storm", name: "Retour par Tempête", location: "Au large de Dakar",
    description: "Tempête tropicale imminente ! Ramenez votre embarcation au port de Soumbédioune en urgence.",
    difficulty: "Expert", waveIntensity: 2.8, windSpeed: 40, windDir: "S-SO",
    currentSpeed: 2.5, currentDir: "Est", visibility: "Très faible", temperature: 22,
    objectives: ["Cap 90° vers le port", "Ne pas dépasser 7 nds", "Éviter tous les obstacles"],
    dangerZones: [[6, -1, 3], [-5, -1, -5], [0, -1, 8], [-10, -1, 2], [8, -1, -7]],
    rocks: [[-7, -1.8, 3], [5, -1.8, -8]],
  },
  {
    id: "night", name: "Navigation Nocturne", location: "Canal de la Casamance",
    description: "Navigation de nuit dans le chenal. Utilisez uniquement le balisage lumineux pour vous guider.",
    difficulty: "Expert", waveIntensity: 0.6, windSpeed: 10, windDir: "E",
    currentSpeed: 1.0, currentDir: "Sud", visibility: "Nuit", temperature: 24,
    objectives: ["Suivre le chenal balisé", "Vitesse < 5 nds", "Atteindre le mouillage"],
    dangerZones: [[4, -1, 2], [-3, -1, -4], [7, -1, -2]],
    rocks: [[-6, -1.8, 6], [8, -1.8, 4]],
  },
];

export default function Simulateur3D() {
  const [currentScenario, setCurrentScenario] = useState<Scenario>(scenarios[0]);
  const [selectedBoat, setSelectedBoat] = useState<BoatType>(boatTypes[0]);
  const [heading, setHeading] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [rudder, setRudder] = useState(0);
  const [throttle, setThrottle] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [score, setScore] = useState(100);
  const [completedObjectives, setCompletedObjectives] = useState<boolean[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [viewMode, setViewMode] = useState<"third" | "cockpit">("third");
  const [fuelLevel, setFuelLevel] = useState(100);

  // Apply rudder to heading
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setHeading((prev) => {
        let newH = prev + rudder * (selectedBoat.maniability / 100) * 2;
        if (newH < 0) newH += 360;
        if (newH >= 360) newH -= 360;
        return Math.round(newH);
      });
      // Apply throttle to speed with boat limits
      setSpeed((prev) => {
        const target = (throttle / 100) * selectedBoat.maxSpeed;
        return prev + (target - prev) * 0.05;
      });
      // Fuel consumption
      if (selectedBoat.fuel > 0) {
        setFuelLevel((prev) => Math.max(0, prev - throttle * 0.002));
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isRunning, rudder, throttle, selectedBoat]);

  useEffect(() => {
    setCompletedObjectives(currentScenario.objectives.map(() => false));
    setScore(100); setSpeed(0); setHeading(0); setElapsed(0); setIsRunning(false);
    setRudder(0); setThrottle(0); setFuelLevel(100);
  }, [currentScenario, selectedBoat]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => setElapsed((p) => p + 1), 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  // Simulated objective completion
  useEffect(() => {
    if (!isRunning) return;
    const timer = setTimeout(() => {
      setCompletedObjectives((prev) => {
        const next = [...prev];
        const idx = next.findIndex((v) => !v);
        if (idx >= 0) next[idx] = true;
        return next;
      });
    }, 6000 + Math.random() * 4000);
    return () => clearTimeout(timer);
  }, [isRunning, completedObjectives]);

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isRunning) return;
      switch (e.key) {
        case "ArrowLeft": case "a": setRudder((r) => Math.max(-5, r - 1)); break;
        case "ArrowRight": case "d": setRudder((r) => Math.min(5, r + 1)); break;
        case "ArrowUp": case "w": setThrottle((t) => Math.min(100, t + 5)); break;
        case "ArrowDown": case "s": setThrottle((t) => Math.max(0, t - 5)); break;
        case " ": setRudder(0); break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isRunning]);

  const allDone = completedObjectives.length > 0 && completedObjectives.every(Boolean);
  const isNight = currentScenario.id === "night";

  const BoatComponent = selectedBoat.id === "traditionnelle" ? PirogueTraditionnelle : selectedBoat.id === "motorisee" ? PirogueMotor : CargoBoat;

  return (
    <div className="p-3 md:p-6 space-y-4 bg-background min-h-screen">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-2xl font-bold text-foreground flex items-center gap-2">
            <Anchor className="h-5 w-5 md:h-6 md:w-6 text-primary" />Simulateur Maritime Réaliste
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground">Pilotez pirogues et navires dans les eaux sénégalaises — Clavier : WASD / Flèches</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant={viewMode === "third" ? "default" : "outline"} onClick={() => setViewMode("third")}>
            <Eye className="h-3 w-3 mr-1" />3e personne
          </Button>
          <Button size="sm" variant={viewMode === "cockpit" ? "default" : "outline"} onClick={() => setViewMode("cockpit")}>
            <Navigation className="h-3 w-3 mr-1" />Cockpit
          </Button>
        </div>
      </div>

      {/* Boat Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {boatTypes.map((boat) => (
          <motion.div key={boat.id} whileHover={{ scale: 1.02 }}
            onClick={() => setSelectedBoat(boat)}
            className={`cursor-pointer rounded-xl border p-3 transition-colors ${selectedBoat.id === boat.id ? "border-primary bg-primary/5" : "border-border bg-card"}`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <boat.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{boat.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">{boat.description}</p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1 mt-2">
              {[
                { label: "Vit.", value: boat.maxSpeed, max: 20 },
                { label: "Man.", value: boat.maniability, max: 100 },
                { label: "Rés.", value: boat.resistance, max: 100 },
                { label: "Pass.", value: boat.passengers, max: 20 },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-[9px] text-muted-foreground">{stat.label}</p>
                  <Progress value={(stat.value / stat.max) * 100} className="h-1 mt-0.5" />
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* 3D Viewport */}
        <div className="lg:col-span-3">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div className="relative" style={{ height: "min(500px, 60vh)" }}>
                <Canvas camera={{ position: viewMode === "cockpit" ? [0, 2.5, -1] : [0, 10, 16], fov: 55 }} shadows>
                  <ambientLight intensity={isNight ? 0.1 : currentScenario.waveIntensity > 2 ? 0.3 : 0.7} />
                  <directionalLight position={[10, 20, 10]} intensity={isNight ? 0.2 : 1} castShadow />
                  {isNight && <pointLight position={[0, 3, 0]} intensity={1} color="#ffd700" distance={15} />}
                  <fog attach="fog" args={[isNight ? "#0a0a2e" : currentScenario.waveIntensity > 2 ? "#374151" : "#87CEEB", 30, isNight ? 60 : 120]} />
                  {!isNight && <Sky sunPosition={currentScenario.waveIntensity > 2 ? [0, 0.1, -1] : [100, 50, 100]} />}
                  <Ocean waveIntensity={currentScenario.waveIntensity} color={isNight ? "#0a1628" : "#0e6b8a"} />
                  <BoatComponent heading={heading} speed={speed} waveIntensity={currentScenario.waveIntensity} position={[0, 0, 0]} />
                  <CompassRose />
                  {currentScenario.dangerZones.map((pos, i) => <Buoy key={`d-${i}`} position={pos} color="#ef4444" />)}
                  {currentScenario.rocks.map((pos, i) => <Rock key={`r-${i}`} position={pos} />)}
                  <Buoy position={[-4, -1, -4]} color="#22c55e" />
                  <Buoy position={[4, -1, -6]} color="#22c55e" />
                  <Buoy position={[0, -1, -10]} color="#22c55e" />
                  {viewMode === "third" && <OrbitControls maxPolarAngle={Math.PI / 2.2} minDistance={5} maxDistance={30} />}
                </Canvas>

                {/* HUD */}
                <div className="absolute top-2 left-2 flex flex-col gap-1.5">
                  <Badge className={`text-[10px] ${currentScenario.difficulty === "Expert" ? "bg-destructive" : currentScenario.difficulty === "Intermédiaire" ? "bg-amber-500" : "bg-emerald-500"} text-white`}>
                    {currentScenario.difficulty} — {currentScenario.location}
                  </Badge>
                  <Badge variant="outline" className="bg-black/50 text-white border-white/20 backdrop-blur-sm text-[10px]">
                    ⏱ {Math.floor(elapsed / 60)}:{(elapsed % 60).toString().padStart(2, "0")}
                  </Badge>
                </div>

                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm rounded-xl p-2.5 text-white text-[10px] md:text-xs space-y-0.5">
                  <div className="flex items-center gap-1.5"><Compass className="h-3 w-3" />Cap: {heading}°</div>
                  <div className="flex items-center gap-1.5"><Gauge className="h-3 w-3" />Vitesse: {speed.toFixed(1)} nds</div>
                  <div className="flex items-center gap-1.5"><Wind className="h-3 w-3" />Vent: {currentScenario.windSpeed} km/h {currentScenario.windDir}</div>
                  <div className="flex items-center gap-1.5"><Waves className="h-3 w-3" />Houle: {currentScenario.waveIntensity}m</div>
                  <div className="flex items-center gap-1.5"><Navigation className="h-3 w-3" />Courant: {currentScenario.currentSpeed} nds {currentScenario.currentDir}</div>
                  <div className="flex items-center gap-1.5"><Thermometer className="h-3 w-3" />Temp: {currentScenario.temperature}°C</div>
                  {selectedBoat.fuel > 0 && (
                    <div className="flex items-center gap-1.5"><Fuel className="h-3 w-3" />Carburant: {fuelLevel.toFixed(0)}%</div>
                  )}
                </div>

                {/* Rudder indicator */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-sm rounded-lg px-4 py-2 text-white text-[10px] flex items-center gap-3">
                  <span>◀ Barre: {rudder > 0 ? `+${rudder}` : rudder} ▶</span>
                  <span>⚡ Gaz: {throttle}%</span>
                </div>

                {allDone && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-emerald-600 text-white rounded-2xl p-6 text-center">
                      <CheckCircle2 className="h-12 w-12 mx-auto mb-3" />
                      <h3 className="text-xl font-bold">Scénario Réussi !</h3>
                      <p className="text-emerald-100">Score: {score}/100 — {selectedBoat.name}</p>
                    </div>
                  </motion.div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <Card className="mt-3">
            <CardContent className="p-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">🎮 Barre (gouvernail) : {rudder}</label>
                  <input type="range" min={-5} max={5} step={1} value={rudder} onChange={(e) => setRudder(Number(e.target.value))} className="w-full accent-primary" />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground mb-1 block">⚡ Gaz moteur : {throttle}%</label>
                  <input type="range" min={0} max={100} step={5} value={throttle} onChange={(e) => setThrottle(Number(e.target.value))} className="w-full accent-primary" />
                </div>
                <Button size="sm" onClick={() => setIsRunning(!isRunning)} variant={isRunning ? "destructive" : "default"}>
                  {isRunning ? "⏸ Pause" : "▶ Démarrer"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setCurrentScenario({ ...currentScenario })}>
                  <RotateCcw className="h-3 w-3 mr-1" />Reset
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Panel */}
        <div className="space-y-3">
          {/* Scenario selection */}
          <Card>
            <CardHeader className="pb-1 px-3 pt-3">
              <CardTitle className="text-xs">🌊 Scénarios</CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-3 space-y-1.5">
              {scenarios.map((s) => (
                <button key={s.id} onClick={() => setCurrentScenario(s)}
                  className={`w-full text-left rounded-lg border p-2 transition-colors text-[10px] ${currentScenario.id === s.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{s.name}</span>
                    <Badge variant="outline" className="text-[8px] px-1 py-0">{s.difficulty}</Badge>
                  </div>
                  <p className="text-muted-foreground mt-0.5">{s.location}</p>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1 px-3 pt-3">
              <CardTitle className="text-xs">🎯 Objectifs</CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-3 space-y-1.5">
              {currentScenario.objectives.map((obj, i) => (
                <div key={i} className={`flex items-start gap-1.5 p-1.5 rounded text-[10px] ${completedObjectives[i] ? "bg-emerald-50 text-emerald-700" : "bg-muted/50 text-muted-foreground"}`}>
                  {completedObjectives[i] ? <CheckCircle2 className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" /> : <XCircle className="h-3 w-3 mt-0.5 shrink-0" />}
                  {obj}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1 px-3 pt-3">
              <CardTitle className="text-xs">📊 Score</CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-3">
              <Progress value={score} className="h-2" />
              <p className="text-center font-bold text-foreground mt-1">{score}/100</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1 px-3 pt-3">
              <CardTitle className="text-xs flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-amber-500" />Aide</CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-3 text-[10px] text-muted-foreground space-y-0.5">
              <p>• <strong>WASD / Flèches</strong> : diriger et accélérer</p>
              <p>• <strong>Espace</strong> : centrer la barre</p>
              <p>• Bouées <span className="text-destructive font-bold">rouges</span> = danger</p>
              <p>• Bouées <span className="text-emerald-500 font-bold">vertes</span> = passage sûr</p>
              <p>• Rochers gris = hauts-fonds</p>
              <p>• Adaptez vitesse aux conditions !</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
