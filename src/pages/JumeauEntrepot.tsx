import { useState, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Float } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Thermometer, Droplets, AlertTriangle, Eye, Box, Truck, Activity, Wifi,
  RefreshCw, Maximize, BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";

// ─── Rack / Shelving ─────────────────────────────────────────
function Rack({ position, lots }: { position: [number, number, number]; lots: { id: string; zone: string; selected?: boolean }[] }) {
  return (
    <group position={position}>
      {/* Uprights */}
      {[[-1.5, 0, -1], [1.5, 0, -1], [-1.5, 0, 1], [1.5, 0, 1]].map((p, i) => (
        <mesh key={`up-${i}`} position={[p[0], 2, p[2]]}>
          <boxGeometry args={[0.08, 4, 0.08]} />
          <meshStandardMaterial color="#4a5568" metalness={0.5} />
        </mesh>
      ))}
      {/* Shelves */}
      {[0, 1.3, 2.6].map((y, level) => (
        <group key={level}>
          <mesh position={[0, y + 0.5, 0]}>
            <boxGeometry args={[3.2, 0.08, 2.2]} />
            <meshStandardMaterial color="#718096" metalness={0.3} />
          </mesh>
          {/* Boxes on shelves */}
          {lots.slice(level * 2, level * 2 + 2).map((lot, i) => (
            <mesh key={lot.id} position={[i === 0 ? -0.7 : 0.7, y + 1, 0]}>
              <boxGeometry args={[1.2, 0.9, 1.5]} />
              <meshStandardMaterial
                color={lot.selected ? "#22c55e" : lot.zone === "A" ? "#2563eb" : lot.zone === "B" ? "#7c3aed" : "#64748b"}
                emissive={lot.selected ? "#22c55e" : "#000000"}
                emissiveIntensity={lot.selected ? 0.3 : 0}
                transparent
                opacity={0.85}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// ─── Forklift ──────────────────────────────────────────────
function Forklift({ position, active }: { position: [number, number, number]; active: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && active) {
      ref.current.position.x = position[0] + Math.sin(clock.getElapsedTime() * 0.3) * 3;
      ref.current.position.z = position[2] + Math.cos(clock.getElapsedTime() * 0.2) * 2;
    }
  });

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.8, 0.6, 1.2]} />
        <meshStandardMaterial color={active ? "#f59e0b" : "#666"} />
      </mesh>
      <mesh position={[0, 0.15, 0.7]}>
        <boxGeometry args={[0.6, 0.05, 0.3]} />
        <meshStandardMaterial color="#333" metalness={0.6} />
      </mesh>
      {/* Status light */}
      <mesh position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color={active ? "#22c55e" : "#ef4444"} emissive={active ? "#22c55e" : "#ef4444"} emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

// ─── Floor grid ─────────────────────────────────────────────
function WarehouseFloor() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      <gridHelper args={[30, 30, "#1e293b", "#1e293b"]} position={[0, 0.01, 0]} />
    </group>
  );
}

// ─── Airflow particles ──────────────────────────────────────
function AirflowParticles({ visible }: { visible: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(300);
    for (let i = 0; i < 300; i++) arr[i] = (Math.random() - 0.5) * 20;
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current || !visible) return;
    const pos = ref.current.geometry.attributes.position;
    for (let i = 1; i < pos.count * 3; i += 3) {
      const v = pos.array as Float32Array;
      v[i] += 0.02;
      if (v[i] > 5) v[i] = 0;
    }
    pos.needsUpdate = true;
  });

  if (!visible) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={100} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#22d3ee" size={0.08} transparent opacity={0.6} />
    </points>
  );
}

interface LotData {
  id: string;
  name: string;
  weight: string;
  zone: string;
  temp: number;
}

const lotsData: LotData[] = [
  { id: "#8820", name: "Thon Albacore", weight: "85kg", zone: "A", temp: -22.1 },
  { id: "#8821", name: "Produits Laitiers", weight: "45kg", zone: "A", temp: -24.5 },
  { id: "#8822", name: "Crevettes Roses", weight: "60kg", zone: "B", temp: -20.8 },
  { id: "#8823", name: "Dorade Royale", weight: "75kg", zone: "A", temp: -23.2 },
  { id: "#8824", name: "Poulpe Dakar", weight: "55kg", zone: "B", temp: -21.5 },
  { id: "#8825", name: "Viandes Surgelées", weight: "120kg", zone: "B", temp: -18.4 },
  { id: "#8826", name: "Langouste", weight: "35kg", zone: "C", temp: -25.1 },
  { id: "#8827", name: "Mérou Thiof", weight: "90kg", zone: "A", temp: -22.8 },
  { id: "#8828", name: "Filets de Sole", weight: "40kg", zone: "C", temp: -24.0 },
  { id: "#8829", name: "Sardines", weight: "100kg", zone: "B", temp: -19.5 },
  { id: "#8830", name: "Légumes BIOS", weight: "22kg", zone: "C", temp: -15.2 },
  { id: "#8831", name: "Barracuda", weight: "68kg", zone: "A", temp: -23.8 },
];

const alerts = [
  { time: "14:22", text: "Capteur Zone C-04 : Déviation de calibration détectée." },
  { time: "13:45", text: "Chariot-02 en recharge — batterie faible." },
  { time: "12:10", text: "Porte SAS-2 ouverte > 30s — alerte énergie." },
];

export default function JumeauEntrepot() {
  const [selectedLot, setSelectedLot] = useState<string>("#8825");
  const [showAirflow, setShowAirflow] = useState(false);
  const [viewMode, setViewMode] = useState<"rotation" | "eclate" | "flux">("rotation");

  const avgTemp = (lotsData.reduce((s, l) => s + l.temp, 0) / lotsData.length).toFixed(1);

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-cyan-50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-900/30">
        <div className="border border-cyan-700/50 rounded-lg px-4 py-2">
          <h1 className="text-lg font-bold text-cyan-400 tracking-wider">HALI-DIGITAL TWIN V2.4</h1>
          <p className="text-[10px] text-cyan-600 tracking-widest">ENTREPÔT INTELLIGENT - SECTEUR HALIEUTIQUE</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right text-[10px]">
            <p className="text-cyan-600">TEMPÉRATURE MOY.</p>
            <p className="text-xl font-mono font-bold text-cyan-300">{avgTemp}°C</p>
          </div>
          <div className="text-right text-[10px]">
            <p className="text-cyan-600">HUMIDITÉ</p>
            <p className="text-xl font-mono font-bold text-cyan-300">88%</p>
          </div>
          <div className="border border-cyan-700/50 rounded-lg px-3 py-1.5 flex items-center gap-2">
            <span className="text-[10px] text-cyan-600">ÉTAT SYSTÈME</span>
            <span className="text-sm font-bold text-emerald-400 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />OPÉRATIONNEL
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-4 p-4">
        {/* Left Panel */}
        <div className="w-64 shrink-0 space-y-4">
          {/* Conditions */}
          <div className="border border-cyan-900/30 rounded-lg p-3">
            <h3 className="text-xs font-bold text-cyan-400 border-l-2 border-cyan-400 pl-2 mb-3">CONDITIONS AMBIANTES</h3>
            <div className="space-y-2 text-[10px]">
              <div className="flex justify-between"><span className="text-cyan-600">TEMPÉRATURE MOY.</span></div>
              <p className="text-2xl font-mono font-bold text-cyan-300">{avgTemp}°C</p>
              <Progress value={75} className="h-1.5 bg-cyan-900/30" />
              <div className="flex justify-between mt-2"><span className="text-cyan-600">HUMIDITÉ</span></div>
              <p className="text-xl font-mono font-bold text-cyan-300">88%</p>
              <Progress value={88} className="h-1.5 bg-cyan-900/30" />
            </div>
          </div>

          {/* Logistics */}
          <div className="border border-cyan-900/30 rounded-lg p-3">
            <h3 className="text-xs font-bold text-cyan-400 border-l-2 border-cyan-400 pl-2 mb-3">LOGISTIQUE TEMPS RÉEL</h3>
            {[
              { name: "CHARIOT-01 (LOD-H)", status: "ACTIF", color: "text-emerald-400", progress: 72 },
              { name: "CHARIOT-02 (LOD-M)", status: "RECHARGE", color: "text-amber-400", progress: 35 },
              { name: "CHARIOT-03 (LOD-L)", status: "ACTIF", color: "text-emerald-400", progress: 88 },
            ].map((c) => (
              <div key={c.name} className="border border-cyan-900/30 rounded p-2 mb-2">
                <div className="flex justify-between text-[10px]">
                  <span className="text-cyan-300">{c.name}</span>
                  <span className={`font-bold ${c.color}`}>{c.status}</span>
                </div>
                <Progress value={c.progress} className="h-1 mt-1 bg-cyan-900/30" />
              </div>
            ))}
          </div>

          {/* Lots */}
          <div className="border border-cyan-900/30 rounded-lg p-3">
            <h3 className="text-xs font-bold text-cyan-400 border-l-2 border-cyan-400 pl-2 mb-3">LOTS EN STOCK</h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {lotsData.map((lot) => (
                <button key={lot.id} onClick={() => setSelectedLot(lot.id)}
                  className={`w-full text-left rounded p-2 text-[10px] border transition-colors ${selectedLot === lot.id ? "border-cyan-400 bg-cyan-900/20" : "border-cyan-900/30 hover:border-cyan-700/50"}`}
                >
                  <div className="flex justify-between">
                    <span className="font-bold text-cyan-300">LOT {lot.id}</span>
                    <Badge className="text-[8px] px-1 py-0 bg-cyan-900/50 text-cyan-400 border-cyan-700/50">ZONE {lot.zone}</Badge>
                  </div>
                  <p className="text-cyan-600">{lot.name} - {lot.weight}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3D View */}
        <div className="flex-1">
          <div className="border border-cyan-900/30 rounded-lg overflow-hidden">
            {/* View Controls */}
            <div className="flex gap-2 p-2 bg-cyan-900/10">
              {(["rotation", "eclate", "flux"] as const).map((v) => (
                <button key={v} onClick={() => { setViewMode(v); if (v === "flux") setShowAirflow(true); else setShowAirflow(false); }}
                  className={`px-3 py-1 rounded text-[10px] font-bold tracking-wider ${viewMode === v ? "bg-cyan-400 text-cyan-950" : "text-cyan-400 border border-cyan-700/50"}`}
                >
                  {v === "rotation" ? "ROTATION" : v === "eclate" ? "VUE ÉCLATÉE" : "FLUX D'AIR ON"}
                </button>
              ))}
            </div>

            <div style={{ height: "min(450px, 55vh)" }}>
              <Canvas camera={{ position: [12, 10, 12], fov: 50 }} shadows>
                <ambientLight intensity={0.2} color="#22d3ee" />
                <directionalLight position={[10, 15, 5]} intensity={0.4} color="#e0f2fe" />
                <pointLight position={[0, 8, 0]} intensity={0.3} color="#22d3ee" />
                <fog attach="fog" args={["#0a0e1a", 20, 50]} />
                <WarehouseFloor />
                <Rack
                  position={[-4, 0, -3]}
                  lots={lotsData.slice(0, 6).map((l) => ({ ...l, selected: l.id === selectedLot }))}
                />
                <Rack
                  position={[4, 0, -3]}
                  lots={lotsData.slice(6, 12).map((l) => ({ ...l, selected: l.id === selectedLot }))}
                />
                <Rack
                  position={[0, 0, 3]}
                  lots={lotsData.slice(0, 6).map((l) => ({ ...l, selected: false }))}
                />
                <Forklift position={[-2, 0, 0]} active={true} />
                <Forklift position={[3, 0, 2]} active={true} />
                <Forklift position={[6, 0, -1]} active={false} />
                <AirflowParticles visible={showAirflow} />
                <OrbitControls autoRotate={viewMode === "rotation"} autoRotateSpeed={0.5} />
              </Canvas>
            </div>
          </div>

          {/* Selected lot details */}
          {selectedLot && (
            <div className="mt-3 border border-cyan-900/30 rounded-lg p-3 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-cyan-400">DÉTAILS DE L'EMPLACEMENT</h4>
                <p className="text-[10px] text-cyan-600 mt-1">LOT {selectedLot} — {lotsData.find((l) => l.id === selectedLot)?.name}</p>
              </div>
              <div className="grid grid-cols-3 gap-4 text-[10px]">
                <div><span className="text-cyan-600">Coordonnées:</span><span className="text-cyan-300 font-mono ml-2">X:12, Y:02, Z:04</span></div>
                <div><span className="text-cyan-600">Pression Air:</span><span className="text-cyan-300 font-mono ml-2">1013.2 hPa</span></div>
                <div><span className="text-cyan-600">Dernière Scan:</span><span className="text-cyan-300 font-mono ml-2">14:22:10</span></div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="w-60 shrink-0 space-y-4">
          {/* Alerts */}
          <div className="border border-red-900/50 rounded-lg p-3">
            <h3 className="text-xs font-bold text-red-400 mb-2">ALRT. MAINTENANCE</h3>
            {alerts.map((a, i) => (
              <p key={i} className="text-[10px] text-red-300 mb-1">[{a.time}] {a.text}</p>
            ))}
          </div>

          {/* Cameras */}
          <div className="border border-cyan-900/30 rounded-lg p-3">
            <h3 className="text-xs font-bold text-cyan-400 mb-2">VUES CAMÉRAS</h3>
            <div className="grid grid-cols-2 gap-2">
              {["CAM_01_DOCK", "CAM_02_RACK", "CAM_03_DOOR", "CAM_04_SAS"].map((cam) => (
                <div key={cam} className="aspect-video rounded bg-cyan-900/20 border border-cyan-900/30 flex items-end p-1">
                  <span className="text-[7px] text-cyan-600 font-mono">{cam}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Airflow analysis */}
          <div className="border border-cyan-900/30 rounded-lg p-3">
            <p className="text-[10px] text-cyan-600 mb-1">ANALYSE DE L'AIRFLOW</p>
            <Progress value={88} className="h-1.5 bg-cyan-900/30" />
            <p className="text-[10px] text-cyan-400 mt-1">Efficacité 88%</p>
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
