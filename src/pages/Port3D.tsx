import { useState, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Text, Float, MeshReflectorMaterial } from "@react-three/drei";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Anchor, Ship, Eye, Download, MapPin, BarChart3, Box, Layers
} from "lucide-react";
import * as THREE from "three";

function Pirogue({ position, onClick, name }: { position: [number, number, number]; onClick: () => void; name: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.05;
    }
  });

  return (
    <group ref={ref} position={position} onClick={onClick}>
      {/* Hull */}
      <mesh castShadow>
        <capsuleGeometry args={[0.08, 0.6, 8, 16]} />
        <meshStandardMaterial color="#5c3a1e" roughness={0.8} />
      </mesh>
      {/* Deck */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[0.15, 0.02, 0.5]} />
        <meshStandardMaterial color="#8B7355" roughness={0.6} />
      </mesh>
      {/* Mast */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.4]} />
        <meshStandardMaterial color="#4a3520" />
      </mesh>
    </group>
  );
}

function Ocean() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
      <planeGeometry args={[20, 20, 64, 64]} />
      <MeshReflectorMaterial
        mirror={0.4}
        blur={[300, 100]}
        resolution={1024}
        mixBlur={1}
        color="#1a5276"
        metalness={0.6}
        roughness={1}
      />
    </mesh>
  );
}

function Quai() {
  return (
    <group position={[0, 0, -1.5]}>
      <mesh receiveShadow>
        <boxGeometry args={[4, 0.2, 1]} />
        <meshStandardMaterial color="#7f8c8d" roughness={0.9} />
      </mesh>
      {/* Pillars */}
      {[-1.5, -0.5, 0.5, 1.5].map((x, i) => (
        <mesh key={i} position={[x, -0.3, 0.3]}>
          <cylinderGeometry args={[0.04, 0.04, 0.5]} />
          <meshStandardMaterial color="#5d6d7e" />
        </mesh>
      ))}
    </group>
  );
}

const pirogueData = [
  { id: "SN-203", name: "Galaï", species: "Sardinelle", weight: 1250, temp: 2.4, position: [-0.8, 0, 0.5] as [number, number, number] },
  { id: "SN-117", name: "Mame Diarra", species: "Thiof", weight: 340, temp: 3.1, position: [0.3, 0, 0.8] as [number, number, number] },
  { id: "SN-045", name: "Ndeye Fatou", species: "Thon", weight: 890, temp: 1.8, position: [1.2, 0, 0.3] as [number, number, number] },
  { id: "SN-312", name: "Kayar Star", species: "Crevette", weight: 560, temp: 2.0, position: [-0.2, 0, -0.3] as [number, number, number] },
];

export default function Port3D() {
  const [selected, setSelected] = useState<typeof pirogueData[0] | null>(null);
  const [layers, setLayers] = useState({ reflections: true, instancing: true, wireframe: false });

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="flex h-[calc(100vh-56px)]">
        {/* Left panel */}
        <div className="w-64 border-r border-slate-700 p-4 flex flex-col gap-4 bg-slate-900/95">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Anchor className="h-5 w-5 text-primary" />
              <h2 className="font-bold">Poste de Contrôle</h2>
            </div>
            <p className="text-xs text-slate-400">ID Station: SN-KYR-04</p>
          </div>
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase text-slate-400">Débarquement Jour</p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">42.5 T</p>
                <Badge className="bg-emerald-500/20 text-emerald-400">+12%</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Vaisseaux Actifs</p>
                  <p className="text-2xl font-bold">156</p>
                </div>
                <Badge className="bg-primary/20 text-primary">LIVE</Badge>
              </div>
            </CardContent>
          </Card>
          <Button className="w-full gap-2"><Eye className="h-4 w-4" /> Moniteur Temps Réel</Button>
          <div className="space-y-2 text-sm text-slate-300">
            <button className="flex items-center gap-2 w-full px-2 py-1.5 rounded hover:bg-slate-800"><Box className="h-4 w-4" /> Inventaire Caisses</button>
            <button className="flex items-center gap-2 w-full px-2 py-1.5 rounded hover:bg-slate-800"><Layers className="h-4 w-4" /> Paramètres Ocean</button>
            <button className="flex items-center gap-2 w-full px-2 py-1.5 rounded hover:bg-slate-800"><BarChart3 className="h-4 w-4" /> Logs WebSocket</button>
          </div>
          <div className="mt-auto">
            <div className="text-[10px] uppercase text-slate-500 mb-1">Render Engine</div>
            <div className="flex items-center justify-between text-xs">
              <span>FPS: 60</span>
              <Badge className="bg-emerald-500/20 text-emerald-400 text-[10px]">OPTIMIZED</Badge>
            </div>
          </div>
          <Button variant="outline" className="w-full border-slate-600 text-slate-300"><Download className="h-4 w-4 mr-2" />Exporter Données</Button>
        </div>

        {/* 3D Viewport */}
        <div className="flex-1 relative">
          <Canvas shadows camera={{ position: [2, 2, 4], fov: 50 }}>
            <Suspense fallback={null}>
              <ambientLight intensity={0.3} />
              <directionalLight position={[5, 5, 5]} intensity={0.8} castShadow />
              <pointLight position={[-2, 3, 2]} intensity={0.4} color="#4fc3f7" />
              <fog attach="fog" args={["#0d1b2a", 5, 15]} />
              <Ocean />
              <Quai />
              {pirogueData.map((p) => (
                <Pirogue key={p.id} position={p.position} name={p.name} onClick={() => setSelected(p)} />
              ))}
              <OrbitControls minPolarAngle={0.3} maxPolarAngle={Math.PI / 2.2} minDistance={2} maxDistance={8} />
              
            </Suspense>
          </Canvas>

          {/* Selected info popup */}
          {selected && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-800/95 backdrop-blur border border-slate-600 rounded-xl p-4 w-80">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-primary">LIVE - CAPTURE</Badge>
                <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white">✕</button>
              </div>
              <h3 className="text-lg font-bold">{selected.id} : "{selected.name}"</h3>
              <p className="text-xs text-emerald-400 uppercase">Espèce Dominante: {selected.species}</p>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="border border-slate-600 rounded p-2">
                  <p className="text-[10px] text-slate-400">POIDS ESTIMÉ</p>
                  <p className="font-bold">{selected.weight.toLocaleString()} KG</p>
                </div>
                <div className="border border-slate-600 rounded p-2">
                  <p className="text-[10px] text-slate-400">TEMPÉRATURE</p>
                  <p className="font-bold">{selected.temp} °C</p>
                </div>
              </div>
              <Button className="w-full mt-3" size="sm">Voir Télémétrie Complète</Button>
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="w-56 border-l border-slate-700 p-4 bg-slate-900/95 space-y-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
              <Layers className="h-4 w-4" /> Visual Layers (LOD)
            </div>
            <div className="mt-3 space-y-3">
              {[
                { label: "Reflets Shader", key: "reflections" as const },
                { label: "Instancing (Pirogues)", key: "instancing" as const },
                { label: "Fil de fer (Wireframe)", key: "wireframe" as const },
              ].map(l => (
                <div key={l.key} className="flex items-center justify-between text-sm">
                  <span>{l.label}</span>
                  <Switch checked={layers[l.key]} onCheckedChange={(v) => setLayers(prev => ({ ...prev, [l.key]: v }))} />
                </div>
              ))}
            </div>
          </div>
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-3">
              <div className="h-24 bg-slate-700 rounded flex items-center justify-center">
                <MapPin className="h-6 w-6 text-primary" />
              </div>
              <p className="text-[10px] uppercase text-slate-400 mt-2">Coordonnées GPS</p>
              <p className="text-xs font-mono">14° 55' 0" N, 17° 7' 0" W</p>
              <Badge className="bg-primary/20 text-primary text-[10px] mt-1">LIVE</Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
