import { useState, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Thermometer, Droplets, Box, AlertTriangle, CheckCircle2, Eye, BarChart3, RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";

// ─── Container shell ─────────────────────────────────────────
function ContainerShell({ open }: { open: boolean }) {
  return (
    <group>
      {/* Floor */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[6, 0.15, 2.5]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.4} roughness={0.6} />
      </mesh>
      {/* Back wall */}
      <mesh position={[3, 1.25, 0]}>
        <boxGeometry args={[0.1, 2.5, 2.5]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.3} />
      </mesh>
      {/* Side walls */}
      {[-1.25, 1.25].map((z) => (
        <mesh key={z} position={[0, 1.25, z]}>
          <boxGeometry args={[6, 2.5, 0.1]} />
          <meshStandardMaterial color="#1e3a5f" metalness={0.3} transparent opacity={z === 1.25 ? 0.3 : 1} />
        </mesh>
      ))}
      {/* Ceiling */}
      <mesh position={[0, 2.5, 0]}>
        <boxGeometry args={[6, 0.1, 2.5]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.3} />
      </mesh>
      {/* Doors */}
      <mesh position={[-3, 1.25, open ? -1.3 : 0]} rotation={[0, open ? Math.PI / 3 : 0, 0]}>
        <boxGeometry args={[0.1, 2.5, 2.5]} />
        <meshStandardMaterial color="#2563eb" metalness={0.4} />
      </mesh>
      {/* Insulation lining (visible) */}
      <mesh position={[0, 1.25, 0]}>
        <boxGeometry args={[5.8, 2.3, 2.3]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.05} wireframe />
      </mesh>
    </group>
  );
}

// ─── Cargo Lots ──────────────────────────────────────────────
function CargoLot({ position, id, selected, zone, onClick }: {
  position: [number, number, number]; id: string; selected: boolean; zone: string; onClick: () => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const color = zone === "A" ? "#3b82f6" : zone === "B" ? "#8b5cf6" : "#64748b";

  return (
    <mesh ref={ref} position={position} onClick={onClick}>
      <boxGeometry args={[1.4, 0.9, 0.9]} />
      <meshStandardMaterial
        color={selected ? "#22d3ee" : color}
        emissive={selected ? "#22d3ee" : "#000"}
        emissiveIntensity={selected ? 0.4 : 0}
        transparent
        opacity={0.85}
      />
    </mesh>
  );
}

// ─── Cold chain indicator ───────────────────────────────────
function ColdIndicator({ position, temp }: { position: [number, number, number]; temp: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) (ref.current.material as THREE.MeshStandardMaterial).opacity = 0.3 + Math.sin(clock.getElapsedTime() * 2) * 0.15;
  });

  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.15, 8, 8]} />
      <meshStandardMaterial
        color={temp < -20 ? "#22d3ee" : temp < -15 ? "#f59e0b" : "#ef4444"}
        emissive={temp < -20 ? "#22d3ee" : temp < -15 ? "#f59e0b" : "#ef4444"}
        emissiveIntensity={0.5}
        transparent
      />
    </mesh>
  );
}

// ─── Airflow viz ────────────────────────────────────────────
function AirflowViz({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(150);
    for (let i = 0; i < 150; i += 3) {
      arr[i] = (Math.random() - 0.5) * 5;
      arr[i + 1] = Math.random() * 2 + 0.3;
      arr[i + 2] = (Math.random() - 0.5) * 2;
    }
    return arr;
  }, []);

  useFrame(() => {
    if (!ref.current || !visible) return;
    const pos = ref.current.geometry.attributes.position;
    const v = pos.array as Float32Array;
    for (let i = 0; i < v.length; i += 3) {
      v[i] -= 0.02;
      if (v[i] < -3) v[i] = 3;
    }
    pos.needsUpdate = true;
  });

  if (!visible) return null;
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" count={50} array={positions} itemSize={3} /></bufferGeometry>
      <pointsMaterial color="#22d3ee" size={0.06} transparent opacity={0.5} />
    </points>
  );
}

interface Lot {
  id: string;
  name: string;
  weight: string;
  zone: string;
  temp: number;
  position: [number, number, number];
}

const lots: Lot[] = [
  { id: "#8820", name: "Thon Albacore", weight: "85kg", zone: "A", temp: -22.1, position: [-1.5, 0.6, -0.5] },
  { id: "#8821", name: "Crevettes Roses", weight: "60kg", zone: "A", temp: -24.5, position: [-1.5, 0.6, 0.5] },
  { id: "#8822", name: "Dorade Royale", weight: "75kg", zone: "B", temp: -20.8, position: [0, 0.6, -0.5] },
  { id: "#8823", name: "Poulpe Dakar", weight: "55kg", zone: "B", temp: -21.5, position: [0, 0.6, 0.5] },
  { id: "#8824", name: "Langouste Casamance", weight: "35kg", zone: "A", temp: -25.1, position: [1.5, 0.6, -0.5] },
  { id: "#8825", name: "Mérou Thiof", weight: "90kg", zone: "C", temp: -18.4, position: [1.5, 0.6, 0.5] },
  { id: "#8826", name: "Sardines Mbour", weight: "100kg", zone: "A", temp: -23.8, position: [-1.5, 1.6, -0.5] },
  { id: "#8827", name: "Barracuda", weight: "68kg", zone: "B", temp: -22.0, position: [-1.5, 1.6, 0.5] },
  { id: "#8828", name: "Filets de Sole", weight: "40kg", zone: "C", temp: -19.5, position: [0, 1.6, -0.5] },
  { id: "#8829", name: "Huîtres Joal", weight: "30kg", zone: "A", temp: -24.2, position: [0, 1.6, 0.5] },
];

export default function JumeauConteneur() {
  const [selectedLot, setSelectedLot] = useState<string>("#8822");
  const [showAirflow, setShowAirflow] = useState(false);
  const [doorOpen, setDoorOpen] = useState(true);

  const selected = lots.find((l) => l.id === selectedLot);
  const avgTemp = (lots.reduce((s, l) => s + l.temp, 0) / lots.length).toFixed(1);
  const cargoStatus = lots.every((l) => l.temp < -18) ? "OPTIMISÉ" : "ALERTE";

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-cyan-50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-900/30">
        <div>
          <h1 className="text-lg font-bold">
            <span className="text-cyan-400">JUMEAU NUMÉRIQUE</span>
            <span className="text-cyan-200 font-normal ml-2">v2.4</span>
          </h1>
          <p className="text-[10px] text-cyan-600 tracking-widest">VISUALISATION 3D & FLUX D'AIR OPTIMISÉS PAR IA</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[10px] text-cyan-600">TEMPÉRATURE INTERNE</p>
            <p className="text-2xl font-mono font-bold text-cyan-300">{avgTemp}°C</p>
          </div>
          <div className="border border-cyan-700/50 rounded px-3 py-1.5">
            <p className="text-[10px] text-cyan-600">STATUT CARGAISON</p>
            <p className={`text-sm font-bold ${cargoStatus === "OPTIMISÉ" ? "text-emerald-400" : "text-amber-400"}`}>{cargoStatus}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 p-4">
        {/* Left: Lots */}
        <div className="w-56 shrink-0 space-y-3">
          <h3 className="text-xs font-bold text-cyan-400 border-l-2 border-cyan-400 pl-2">LOTS EN STOCK</h3>
          <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
            {lots.map((lot) => (
              <button key={lot.id} onClick={() => setSelectedLot(lot.id)}
                className={`w-full text-left rounded p-2 text-[10px] border transition-colors ${selectedLot === lot.id ? "border-cyan-400 bg-cyan-900/30" : "border-cyan-900/30 hover:border-cyan-700/50"}`}
              >
                <div className="flex justify-between">
                  <span className="font-bold text-cyan-300">LOT {lot.id}</span>
                  {selectedLot === lot.id && <Badge className="text-[8px] px-1 py-0 bg-emerald-500/20 text-emerald-400 border-emerald-500/30">SÉLECTIONNÉ</Badge>}
                  <Badge className="text-[8px] px-1 py-0 bg-cyan-900/50 text-cyan-400 border-cyan-700/50">ZONE {lot.zone}</Badge>
                </div>
                <p className="text-cyan-600 mt-0.5">{lot.name} - {lot.weight}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Center: 3D */}
        <div className="flex-1">
          {/* Controls */}
          <div className="flex gap-2 mb-2">
            <button onClick={() => setDoorOpen(!doorOpen)} className="px-3 py-1 rounded text-[10px] font-bold border border-cyan-700/50 text-cyan-400 hover:bg-cyan-900/20">
              {doorOpen ? "FERMER PORTE" : "OUVRIR PORTE"}
            </button>
            <button onClick={() => setShowAirflow(!showAirflow)}
              className={`px-3 py-1 rounded text-[10px] font-bold ${showAirflow ? "bg-cyan-400 text-cyan-950" : "border border-cyan-700/50 text-cyan-400"}`}
            >
              FLUX D'AIR {showAirflow ? "ON" : "OFF"}
            </button>
          </div>

          <div className="border border-cyan-900/30 rounded-lg overflow-hidden" style={{ height: "min(450px, 55vh)" }}>
            <Canvas camera={{ position: [-4, 3, 5], fov: 45 }} shadows>
              <ambientLight intensity={0.15} color="#22d3ee" />
              <directionalLight position={[5, 10, 5]} intensity={0.3} color="#e0f2fe" />
              <pointLight position={[0, 2, 0]} intensity={0.2} color="#22d3ee" distance={8} />
              <fog attach="fog" args={["#0a0e1a", 10, 25]} />
              {/* Floor */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
                <planeGeometry args={[20, 20]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <gridHelper args={[20, 20, "#1e293b", "#1e293b"]} position={[0, -0.49, 0]} />
              <ContainerShell open={doorOpen} />
              {lots.map((lot) => (
                <CargoLot
                  key={lot.id}
                  position={lot.position}
                  id={lot.id}
                  selected={selectedLot === lot.id}
                  zone={lot.zone}
                  onClick={() => setSelectedLot(lot.id)}
                />
              ))}
              {lots.map((lot) => (
                <ColdIndicator key={`t-${lot.id}`} position={[lot.position[0], lot.position[1] + 0.6, lot.position[2]]} temp={lot.temp} />
              ))}
              <AirflowViz visible={showAirflow} />
              <OrbitControls maxPolarAngle={Math.PI / 2.2} minDistance={3} maxDistance={15} />
            </Canvas>
          </div>

          {/* Detail bar */}
          {selected && (
            <div className="mt-3 border border-cyan-900/30 rounded-lg p-3 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-cyan-400">DÉTAILS DE L'EMPLACEMENT</h4>
                <p className="text-[10px] text-cyan-600 mt-0.5">LOT {selected.id} — {selected.name}</p>
              </div>
              <div className="grid grid-cols-3 gap-6 text-[10px]">
                <div><span className="text-cyan-600">Température:</span><span className="text-cyan-300 font-mono ml-2">{selected.temp}°C</span></div>
                <div><span className="text-cyan-600">Poids:</span><span className="text-cyan-300 font-mono ml-2">{selected.weight}</span></div>
                <div><span className="text-cyan-600">Zone:</span><span className="text-cyan-300 font-mono ml-2">{selected.zone}</span></div>
              </div>
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="w-52 shrink-0 space-y-3">
          <div className="border border-cyan-900/30 rounded-lg p-3">
            <h3 className="text-xs font-bold text-cyan-400 mb-2">CHAÎNE DU FROID</h3>
            {lots.slice(0, 5).map((lot) => (
              <div key={lot.id} className="flex items-center justify-between text-[10px] py-1 border-b border-cyan-900/20">
                <span className="text-cyan-600">{lot.name.substring(0, 12)}</span>
                <span className={`font-mono font-bold ${lot.temp < -20 ? "text-cyan-300" : lot.temp < -15 ? "text-amber-400" : "text-red-400"}`}>{lot.temp}°C</span>
              </div>
            ))}
          </div>

          <div className="border border-cyan-900/30 rounded-lg p-3">
            <h3 className="text-xs font-bold text-cyan-400 mb-2">ANALYSE AIRFLOW</h3>
            <Progress value={88} className="h-1.5 bg-cyan-900/30" />
            <p className="text-[10px] text-cyan-400 mt-1">Efficacité 88%</p>
            <div className="mt-2 text-[10px] text-cyan-600 space-y-0.5">
              <p>Pression Air: 1013.2 hPa</p>
              <p>Circulation: Optimale</p>
              <p>Dernière Scan: {new Date().toLocaleTimeString("fr-FR")}</p>
            </div>
          </div>

          <div className="border border-red-900/50 rounded-lg p-3">
            <h3 className="text-xs font-bold text-red-400 mb-2">ALERTES</h3>
            <p className="text-[10px] text-red-300">Lot #8825 — Temp. -18.4°C : seuil critique approché.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-cyan-900/30 text-[10px]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />IA SYSTEME OK</span>
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />CAPTEURS RF CONNECTÉS</span>
        </div>
        <span className="text-cyan-600 font-mono">DERNIÈRE ACTUALISATION : MARS 2026 - {new Date().toLocaleTimeString("fr-FR")}</span>
      </div>
    </div>
  );
}
