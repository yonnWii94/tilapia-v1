import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Sky, Text, Float, Environment } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Navigation, Wind, Gauge, Compass, Eye, Thermometer, Battery, Wifi, MapPin,
  Camera, Video, Settings, AlertTriangle, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  RotateCcw, Maximize, Play, Square, Target, Radio, Zap,
} from "lucide-react";
import { motion } from "framer-motion";

// ─── Terrain ─────────────────────────────────────────────────
function Terrain() {
  const meshRef = useRef<THREE.Mesh>(null);
  useEffect(() => {
    if (!meshRef.current) return;
    const geo = meshRef.current.geometry as THREE.PlaneGeometry;
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, (Math.sin(x * 0.05) * Math.cos(y * 0.05)) * 2 + Math.random() * 0.3);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }, []);
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[500, 500, 100, 100]} />
      <meshStandardMaterial color="#3a7d44" roughness={0.9} />
    </mesh>
  );
}

// ─── Water ───────────────────────────────────────────────────
function Water() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      (ref.current.material as THREE.MeshStandardMaterial).opacity = 0.7 + Math.sin(clock.getElapsedTime()) * 0.1;
    }
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -40]}>
      <planeGeometry args={[300, 150]} />
      <meshStandardMaterial color="#0e6b8a" transparent opacity={0.8} roughness={0.2} metalness={0.1} />
    </mesh>
  );
}

// ─── Port Scene ──────────────────────────────────────────────
function PortScene() {
  return (
    <group>
      <mesh position={[0, 0.5, -20]}><boxGeometry args={[60, 1.5, 8]} /><meshStandardMaterial color="#8b8b8b" roughness={0.8} /></mesh>
      <mesh position={[-15, 3, -25]}><boxGeometry args={[12, 6, 10]} /><meshStandardMaterial color="#d4d4d8" roughness={0.6} /></mesh>
      <mesh position={[-15, 6.5, -25]} rotation={[0, 0, Math.PI / 12]}><boxGeometry args={[13, 0.5, 11]} /><meshStandardMaterial color="#ef4444" /></mesh>
      <mesh position={[10, 2.5, -25]}><boxGeometry args={[8, 5, 8]} /><meshStandardMaterial color="#60a5fa" roughness={0.3} metalness={0.2} /></mesh>
      <Text position={[10, 5.5, -20.9]} fontSize={0.8} color="#1e40af" font={undefined}>CHAMBRE FROIDE</Text>
      {[[-8, 1, -12], [-5, 1, -12], [-2, 1, -12], [-8, 3, -12], [-5, 3, -12]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={[2.5, 1.8, 5]} />
          <meshStandardMaterial color={["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#8b5cf6"][i]} />
        </mesh>
      ))}
      {/* Pirogues */}
      {[[0, -0.3, -15, 0.3], [5, -0.3, -14, -0.2], [-5, -0.3, -16, 0.1], [8, -0.3, -13, -0.4]].map(([x, y, z, r], i) => (
        <mesh key={`p${i}`} position={[x, y, z]} rotation={[0, r, 0]}>
          <boxGeometry args={[1, 0.3, 5]} />
          <meshStandardMaterial color={["#8B4513", "#A0522D", "#6B3A2A", "#DEB887"][i]} />
        </mesh>
      ))}
      {/* Lighthouse */}
      <mesh position={[25, 5, -20]}>
        <cylinderGeometry args={[0.8, 1.2, 10, 8]} />
        <meshStandardMaterial color="#f5f5f0" />
      </mesh>
      <mesh position={[25, 10.5, -20]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1} />
      </mesh>
      {/* Fishing nets */}
      {[[-20, 1, -8], [-17, 1, -8], [-14, 1, -8]].map((p, i) => (
        <mesh key={`n${i}`} position={p as [number, number, number]}>
          <boxGeometry args={[2, 2, 0.1]} />
          <meshStandardMaterial color="#8B7355" transparent opacity={0.6} wireframe />
        </mesh>
      ))}
    </group>
  );
}

// ─── Drone ──────────────────────────────────────────────────
function Drone({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const propRefs = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => {
    propRefs.current.forEach((prop) => { if (prop) prop.rotation.y = clock.getElapsedTime() * 30; });
    if (groupRef.current) groupRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2) * 0.05;
  });
  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <mesh><boxGeometry args={[0.6, 0.15, 0.6]} /><meshStandardMaterial color="#1a1a2e" metalness={0.7} roughness={0.3} /></mesh>
      {[[-0.5, 0, -0.5], [0.5, 0, -0.5], [-0.5, 0, 0.5], [0.5, 0, 0.5]].map((armPos, i) => (
        <group key={i}>
          <mesh position={armPos as [number, number, number]}><cylinderGeometry args={[0.03, 0.03, 0.1]} /><meshStandardMaterial color="#333" /></mesh>
          <mesh ref={(el) => { if (el) propRefs.current[i] = el; }} position={[armPos[0], armPos[1] + 0.08, armPos[2]]}>
            <boxGeometry args={[0.4, 0.01, 0.05]} /><meshStandardMaterial color="#666" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.12, 0.15]}><sphereGeometry args={[0.06, 8, 8]} /><meshStandardMaterial color="#333" metalness={0.8} /></mesh>
      <mesh position={[0, 0, 0.32]}><sphereGeometry args={[0.02, 8, 8]} /><meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={2} /></mesh>
      <mesh position={[0, 0, -0.32]}><sphereGeometry args={[0.02, 8, 8]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} /></mesh>
    </group>
  );
}

function Waypoint({ position, label, active }: { position: [number, number, number]; label: string; active?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2) * 0.3; });
  return (
    <group>
      <mesh ref={ref} position={position}>
        <coneGeometry args={[0.3, 0.8, 4]} />
        <meshStandardMaterial color={active ? "#22c55e" : "#f59e0b"} emissive={active ? "#22c55e" : "#f59e0b"} emissiveIntensity={0.3} transparent opacity={0.8} />
      </mesh>
      <Float speed={1}>
        <Text position={[position[0], position[1] + 1.5, position[2]]} fontSize={0.4} color={active ? "#22c55e" : "#f59e0b"} font={undefined}>{label}</Text>
      </Float>
    </group>
  );
}

// ─── Birds flock ─────────────────────────────────────────────
function Birds() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.x = Math.sin(clock.getElapsedTime() * 0.3) * 30;
      ref.current.position.z = Math.cos(clock.getElapsedTime() * 0.2) * 20 - 30;
    }
  });
  return (
    <group ref={ref} position={[0, 20, -30]}>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[Math.random() * 6 - 3, Math.random() * 2, Math.random() * 4 - 2]}>
          <coneGeometry args={[0.1, 0.4, 3]} />
          <meshStandardMaterial color="#333" />
        </mesh>
      ))}
    </group>
  );
}

interface Mission {
  id: string;
  name: string;
  location: string;
  description: string;
  difficulty: string;
  category: string;
  objectives: string[];
  waypoints: { pos: [number, number, number]; label: string }[];
}

const missions: Mission[] = [
  {
    id: "inspection", name: "Inspection Port de Dakar", location: "Port de Dakar", category: "Inspection",
    description: "Survolez le port pour inspecter les installations, les chambres froides et les pirogues.", difficulty: "Débutant",
    objectives: ["Décoller à 10m", "Survoler la chambre froide", "Photographier les conteneurs", "Retour au point de départ"],
    waypoints: [{ pos: [10, 8, -25], label: "Chambre Froide" }, { pos: [-8, 6, -12], label: "Conteneurs" }, { pos: [0, 5, -15], label: "Quai" }],
  },
  {
    id: "surveillance", name: "Surveillance Côtière Mbour", location: "Petite Côte", category: "Surveillance",
    description: "Patrouille pour surveiller les activités de pêche et détecter les filets illégaux.", difficulty: "Intermédiaire",
    objectives: ["Altitude 15m constante", "Longer la côte sur 2km", "Identifier 3 pirogues", "Documenter les zones"],
    waypoints: [{ pos: [-20, 12, -5], label: "Zone A" }, { pos: [0, 12, -30], label: "Zone B" }, { pos: [20, 12, -10], label: "Zone C" }],
  },
  {
    id: "urgence", name: "Recherche & Sauvetage", location: "Au large de Saint-Louis", category: "Urgence",
    description: "Mission de recherche d'une pirogue en détresse. Conditions de vent fort.", difficulty: "Expert",
    objectives: ["Décollage rapide", "Suivre les coordonnées GPS", "Localiser la pirogue", "Transmettre la position"],
    waypoints: [{ pos: [-15, 15, -20], label: "Dernier signal" }, { pos: [10, 10, -35], label: "Zone recherche" }, { pos: [0, 8, -40], label: "Pirogue ?" }],
  },
  {
    id: "cartographie", name: "Cartographie Mangrove Casamance", location: "Embouchure du Casamance", category: "Cartographie",
    description: "Cartographiez l'écosystème de mangrove pour le suivi environnemental.", difficulty: "Intermédiaire",
    objectives: ["Altitude 20m stable", "Quadrillage systématique", "Capturer 50 photos HD", "Retour automatique"],
    waypoints: [{ pos: [-25, 18, -15], label: "Départ grille" }, { pos: [25, 18, -15], label: "Virage 1" }, { pos: [25, 18, -45], label: "Virage 2" }, { pos: [-25, 18, -45], label: "Fin grille" }],
  },
  {
    id: "livraison", name: "Livraison Médicale Île", location: "Îles du Saloum", category: "Logistique",
    description: "Livraison urgente de matériel médical vers une île isolée du delta du Saloum.", difficulty: "Avancé",
    objectives: ["Chargement cargo 2kg", "Navigation par GPS", "Atterrissage précis", "Confirmation livraison"],
    waypoints: [{ pos: [0, 5, 0], label: "Base" }, { pos: [-30, 12, -25], label: "Point intermédiaire" }, { pos: [-20, 3, -50], label: "Île Betanti" }],
  },
  {
    id: "nuit", name: "Patrouille Nocturne Anti-INN", location: "ZEE Sénégal", category: "Sécurité",
    description: "Surveillance nocturne de la Zone Économique Exclusive pour détecter la pêche illégale.", difficulty: "Expert",
    objectives: ["Activation infrarouge", "Balayage sectoriel", "Identifier chalutiers suspects", "Relayer aux gardes-côtes"],
    waypoints: [{ pos: [0, 20, -10], label: "Altitude opéra." }, { pos: [-30, 20, -30], label: "Secteur Alpha" }, { pos: [30, 20, -40], label: "Secteur Bravo" }],
  },
];

export default function SimulateurDrone() {
  const [selectedMission, setSelectedMission] = useState(missions[0]);
  const [altitude, setAltitude] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [heading, setHeading] = useState(0);
  const [battery, setBattery] = useState(100);
  const [isFlying, setIsFlying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [mode, setMode] = useState<"MANUAL" | "AUTO" | "FLY HOME">("MANUAL");
  const [completedObj, setCompletedObj] = useState<boolean[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [dronePos, setDronePos] = useState<[number, number, number]>([0, 1, 5]);
  const [droneRot] = useState<[number, number, number]>([0, 0, 0]);
  const [activeWaypoint, setActiveWaypoint] = useState(0);
  const [windSpeed, setWindSpeed] = useState(14);

  useEffect(() => {
    setCompletedObj(selectedMission.objectives.map(() => false));
    setAltitude(0); setSpeed(0); setHeading(0); setBattery(100);
    setIsFlying(false); setElapsed(0); setDronePos([0, 1, 5]); setMode("MANUAL"); setActiveWaypoint(0);
    setWindSpeed(selectedMission.difficulty === "Expert" ? 25 : selectedMission.difficulty === "Avancé" ? 20 : 14);
  }, [selectedMission]);

  useEffect(() => {
    if (!isFlying) return;
    const interval = setInterval(() => {
      setElapsed((p) => p + 1);
      setBattery((p) => Math.max(0, p - 0.05));
    }, 1000);
    return () => clearInterval(interval);
  }, [isFlying]);

  useEffect(() => {
    if (!isFlying) return;
    const timer = setTimeout(() => {
      setCompletedObj((prev) => {
        const next = [...prev];
        const idx = next.findIndex((v) => !v);
        if (idx >= 0) { next[idx] = true; setActiveWaypoint(Math.min(idx + 1, selectedMission.waypoints.length - 1)); }
        return next;
      });
    }, 4000 + Math.random() * 4000);
    return () => clearTimeout(timer);
  }, [isFlying, completedObj, selectedMission]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isFlying) return;
      const windFactor = windSpeed > 20 ? 0.7 : 1;
      switch (e.key) {
        case "w": case "ArrowUp": setDronePos((p) => [p[0], p[1], p[2] - 0.5 * windFactor]); setSpeed((s) => Math.min(82, s + 2)); break;
        case "s": case "ArrowDown": setDronePos((p) => [p[0], p[1], p[2] + 0.5 * windFactor]); setSpeed((s) => Math.max(0, s - 2)); break;
        case "a": case "ArrowLeft": setDronePos((p) => [p[0] - 0.5 * windFactor, p[1], p[2]]); setHeading((h) => (h - 5 + 360) % 360); break;
        case "d": case "ArrowRight": setDronePos((p) => [p[0] + 0.5 * windFactor, p[1], p[2]]); setHeading((h) => (h + 5) % 360); break;
        case "q": setDronePos((p) => [p[0], Math.max(1, p[1] - 0.5), p[2]]); setAltitude((a) => Math.max(0, a - 1)); break;
        case "e": setDronePos((p) => [p[0], Math.min(30, p[1] + 0.5), p[2]]); setAltitude((a) => Math.min(157, a + 1)); break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFlying, windSpeed]);

  const completedCount = completedObj.filter(Boolean).length;
  const progressPct = completedObj.length > 0 ? (completedCount / completedObj.length) * 100 : 0;

  return (
    <div className="p-3 md:p-6 space-y-4 bg-background min-h-screen">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-2xl font-bold text-foreground flex items-center gap-2">
            <Navigation className="h-5 w-5 text-primary" />Simulateur de Drone Maritime 3D
          </h1>
          <p className="text-xs text-muted-foreground">Surveillance et inspection aérienne — WASD + Q/E altitude — {missions.length} missions</p>
        </div>
        <div className="flex gap-2">
          {["MANUAL", "AUTO", "FLY HOME"].map((m) => (
            <Button key={m} size="sm" variant={mode === m ? "default" : "outline"} onClick={() => setMode(m as typeof mode)}>{m}</Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* 3D Viewport */}
        <div className="lg:col-span-3">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div className="relative" style={{ height: "min(500px, 60vh)" }}>
                <Canvas camera={{ position: [0, 15, 25], fov: 55 }} shadows>
                  <ambientLight intensity={0.6} />
                  <directionalLight position={[20, 30, 10]} intensity={1} castShadow />
                  <Sky sunPosition={selectedMission.id === "nuit" ? [0, -10, 0] : [100, 50, 100]} />
                  <fog attach="fog" args={[selectedMission.id === "nuit" ? "#1a1a2e" : "#87CEEB", 50, 200]} />
                  <Terrain />
                  <Water />
                  <PortScene />
                  <Birds />
                  <Drone position={dronePos} rotation={droneRot} />
                  {selectedMission.waypoints.map((wp, i) => (
                    <Waypoint key={i} position={wp.pos} label={wp.label} active={i <= activeWaypoint} />
                  ))}
                  <OrbitControls maxPolarAngle={Math.PI / 2.2} minDistance={3} maxDistance={50} />
                </Canvas>

                {/* HUD Top */}
                <div className="absolute top-0 left-0 right-0 bg-card/80 backdrop-blur-sm border-b border-border px-3 py-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><Wifi className="h-3 w-3" />5G</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />GPS</span>
                    <span className="flex items-center gap-1"><Thermometer className="h-3 w-3" />23°C</span>
                    <span className="flex items-center gap-1"><Wind className="h-3 w-3" />{windSpeed} MPS</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><Battery className={`h-3 w-3 ${battery < 20 ? "text-destructive" : "text-emerald-500"}`} />{battery.toFixed(0)}%</span>
                    <span>{Math.floor(elapsed / 60)}:{(elapsed % 60).toString().padStart(2, "0")}</span>
                  </div>
                </div>

                {/* Speed */}
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 text-center">
                  <p className="text-4xl font-bold text-foreground/80">{speed}</p>
                  <p className="text-xs text-muted-foreground">MPH</p>
                </div>

                {/* Altitude */}
                <div className="absolute right-3 top-1/3 flex flex-col items-center gap-1 text-[10px] text-muted-foreground">
                  <span className="text-blue-500 font-bold">{altitude}M</span>
                  <div className="h-20 w-0.5 bg-muted-foreground/30" />
                  <span className="text-red-500 font-bold">0M</span>
                </div>

                {/* Compass */}
                <div className="absolute top-14 left-3">
                  <div className="h-16 w-16 rounded-full border-2 border-muted-foreground/30 bg-card/50 backdrop-blur-sm flex items-center justify-center relative">
                    {["N", "E", "S", "O"].map((d, i) => (
                      <span key={d} className="absolute text-[8px] font-bold text-muted-foreground" style={{
                        top: i === 0 ? 2 : i === 2 ? undefined : "50%", bottom: i === 2 ? 2 : undefined,
                        left: i === 3 ? 2 : i === 1 ? undefined : "50%", right: i === 1 ? 2 : undefined,
                        transform: (i === 0 || i === 2) ? "translateX(-50%)" : "translateY(-50%)",
                      }}>{d}</span>
                    ))}
                    <div className="h-1 w-1 rounded-full bg-primary" />
                  </div>
                </div>

                {recording && (
                  <div className="absolute top-14 right-3 flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" /><span className="text-[10px] text-destructive font-bold">REC</span>
                  </div>
                )}

                {/* Bottom controls */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-card/80 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-3">
                  <Button size="icon" variant="ghost" className="h-8 w-8"><Settings className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8"><Video className="h-4 w-4" /></Button>
                  <Button size="icon" variant={isFlying ? "default" : "secondary"} className="h-10 w-10 rounded-full" onClick={() => setIsFlying(!isFlying)}>
                    {isFlying ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant={recording ? "destructive" : "ghost"} className="h-8 w-8 rounded-full" onClick={() => setRecording(!recording)}>
                    <Camera className="h-4 w-4" />
                  </Button>
                  <span className="text-xs text-muted-foreground">{Math.floor(elapsed / 60)}:{(elapsed % 60).toString().padStart(2, "0")}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right panel */}
        <div className="space-y-3">
          <Card>
            <CardHeader className="pb-1 px-3 pt-3"><CardTitle className="text-xs">🎯 Missions ({missions.length})</CardTitle></CardHeader>
            <CardContent className="px-3 pb-3 space-y-1.5 max-h-[200px] overflow-y-auto">
              {missions.map((m) => (
                <button key={m.id} onClick={() => setSelectedMission(m)}
                  className={`w-full text-left rounded-lg border p-2 transition-colors text-[10px] ${selectedMission.id === m.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}>
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-foreground">{m.name}</span>
                    <Badge variant="outline" className="text-[8px] h-4">{m.category}</Badge>
                  </div>
                  <span className={`text-[8px] ${m.difficulty === "Débutant" ? "text-emerald-600" : m.difficulty === "Expert" ? "text-red-600" : "text-amber-600"}`}>{m.difficulty}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1 px-3 pt-3"><CardTitle className="text-xs">📋 Objectifs</CardTitle></CardHeader>
            <CardContent className="px-3 pb-3">
              <Progress value={progressPct} className="h-1.5 mb-2" />
              <div className="space-y-1">
                {selectedMission.objectives.map((obj, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[10px]">
                    <div className={`h-3 w-3 rounded-full border flex items-center justify-center ${completedObj[i] ? "bg-emerald-500 border-emerald-500 text-white" : "border-muted-foreground"}`}>
                      {completedObj[i] && <span className="text-[6px]">✓</span>}
                    </div>
                    <span className={completedObj[i] ? "line-through text-muted-foreground" : "text-foreground"}>{obj}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1 px-3 pt-3"><CardTitle className="text-xs">📊 Télémétrie</CardTitle></CardHeader>
            <CardContent className="px-3 pb-3 grid grid-cols-2 gap-2">
              {[
                { label: "Altitude", value: `${altitude}m`, icon: ChevronUp },
                { label: "Vitesse", value: `${speed} mph`, icon: Gauge },
                { label: "Cap", value: `${heading}°`, icon: Compass },
                { label: "Vent", value: `${windSpeed} mps`, icon: Wind },
                { label: "Batterie", value: `${battery.toFixed(0)}%`, icon: Battery },
                { label: "Signal", value: "5/5", icon: Radio },
              ].map((t, i) => (
                <div key={i} className="bg-muted/50 rounded p-1.5 text-center">
                  <t.icon className="h-3 w-3 mx-auto text-primary mb-0.5" />
                  <p className="text-[9px] text-muted-foreground">{t.label}</p>
                  <p className="text-xs font-bold text-foreground">{t.value}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
