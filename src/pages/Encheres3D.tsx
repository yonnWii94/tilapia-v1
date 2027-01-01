import { useState, useRef, Suspense, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Float, MeshDistortMaterial } from "@react-three/drei";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sparkles, ZoomIn, RotateCcw, Eye, Send, Settings, Bell, TrendingUp
} from "lucide-react";
import * as THREE from "three";

function HologramFish() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  return (
    <group>
      <Float speed={2} floatIntensity={0.2}>
        <mesh ref={ref} castShadow>
          <capsuleGeometry args={[0.25, 1, 12, 24]} />
          <MeshDistortMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={0.5} wireframe transparent opacity={0.7} distort={0.1} speed={2} />
        </mesh>
      </Float>
      {/* Hologram base ring */}
      <mesh position={[0, -0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, 0.02, 16, 64]} />
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={3} transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, -0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.01, 16, 64]} />
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1} transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

function Particles({ count = 100 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      pos[i] = (Math.random() - 0.5) * 6;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#00e5ff" size={0.02} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

const bidders = [
  { id: "#104", location: "Dakar-Port", amount: 75000, top: true },
  { id: "#082", location: "Mbour-Marée", amount: 74500 },
  { id: "#211", location: "Saint-Louis", amount: 73000 },
  { id: "#014", location: "Kaolack", amount: 72500 },
];

const logEntries = [
  "[LOG] Lot #445 adjugé à 420,000 FCFA",
  "[LOG] Arrivée massive de Capitaine à Saint-Louis",
  "[SYS] WebSocket stable - Ping 24ms",
  "[SYS] 142 acheteurs connectés",
];

export default function Encheres3D() {
  const [currentBid, setCurrentBid] = useState(75000);
  const [timeLeft] = useState({ min: 0, sec: 45 });
  const [bidInput, setBidInput] = useState("");

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-slate-700">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h1 className="font-bold">SALLE 3D : LÉBOU-MBIAYE</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-destructive"><span className="h-2 w-2 rounded-full bg-destructive animate-pulse" /> EN DIRECT DE SAINT-LOUIS</div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon"><Settings className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon"><Bell className="h-5 w-5" /></Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <div className="w-72 border-r border-slate-700 p-4 space-y-4">
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <p className="text-sm text-slate-400">Prix Actuel</p>
              <p className="text-4xl font-bold">{currentBid.toLocaleString()} <span className="text-lg text-slate-400">FCFA</span></p>
              <Badge className="bg-emerald-500/20 text-emerald-400 mt-2"><TrendingUp className="h-3 w-3 mr-1" />+15% vs départ</Badge>
            </CardContent>
          </Card>
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <p className="text-sm text-slate-400 mb-2">Temps Restant</p>
              <div className="flex gap-3">
                <div className="flex-1 bg-slate-700 rounded-lg p-3 text-center">
                  <p className="text-2xl font-mono font-bold">{String(timeLeft.min).padStart(2, "0")}</p>
                  <p className="text-[10px] text-slate-400">MIN</p>
                </div>
                <div className="flex-1 bg-slate-700 rounded-lg p-3 text-center">
                  <p className="text-2xl font-mono font-bold text-primary">{String(timeLeft.sec).padStart(2, "0")}</p>
                  <p className="text-[10px] text-slate-400">SEC</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-3 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center"><Eye className="h-5 w-5 text-primary" /></div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase">Meilleur Enchérisseur</p>
                <p className="font-bold">ACHETEUR #104</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 3D viewport */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 relative">
            <Canvas shadows camera={{ position: [0, 1, 4], fov: 40 }}>
              <Suspense fallback={null}>
                <ambientLight intensity={0.1} />
                <pointLight position={[0, 3, 0]} intensity={1} color="#00e5ff" />
                <spotLight position={[2, 4, 2]} intensity={0.5} angle={0.3} />
                <fog attach="fog" args={["#0a1628", 5, 15]} />
                <HologramFish />
                <Particles />
                <OrbitControls minDistance={2} maxDistance={6} />
                
              </Suspense>
            </Canvas>
          </div>

          {/* Product info */}
          <div className="flex items-center justify-center gap-6 py-3 border-t border-slate-700">
            {[
              { label: "POIDS", value: "4.2 KG" },
              { label: "ESPÈCE", value: "THIOF" },
              { label: "QUALITÉ", value: "A+" },
            ].map(d => (
              <div key={d.label} className="border border-slate-600 rounded-lg px-6 py-2 text-center">
                <p className="text-[10px] text-primary">{d.label}</p>
                <p className="text-lg font-bold">{d.value}</p>
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 py-3 border-t border-slate-700">
            <div className="flex gap-2 border border-slate-600 rounded-lg p-1">
              <Button variant="ghost" size="icon" className="h-10 w-10"><ZoomIn className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-10 w-10"><RotateCcw className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-10 w-10"><Eye className="h-4 w-4" /></Button>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-primary text-primary">▶ ORBIT</Button>
              <Button variant="outline" size="sm" className="border-slate-600 text-slate-300">✦ DRONE</Button>
            </div>
            <div className="flex gap-2 items-center">
              <Input value={bidInput} onChange={(e) => setBidInput(e.target.value)} placeholder="Entrez votre offre FCFA" className="bg-slate-800 border-slate-600 w-48" />
              <Button className="bg-destructive hover:bg-destructive/90">MISER MAINTENANT<br />+1,000 FCFA</Button>
              <Button variant="ghost" size="icon" className="border border-slate-600"><Send className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>

        {/* Right panel - bids */}
        <div className="w-64 border-l border-slate-700 p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Flux de Mises</p>
          {bidders.map((b, i) => (
            <div key={b.id} className={`p-3 rounded-lg border transition-all ${b.top ? "border-primary bg-primary/10" : "border-slate-700"}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Acheteur {b.id}</p>
                  <p className="text-xs text-slate-400">{b.location}</p>
                </div>
                <span className={`text-sm font-bold ${b.top ? "text-primary" : ""}`}>{b.amount.toLocaleString()} FCFA</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom ticker */}
      <div className="border-t border-slate-700 px-6 py-2 flex items-center gap-8 text-xs text-slate-400 overflow-hidden">
        <span className="text-primary font-semibold whitespace-nowrap">DERNIÈRES INFOS :</span>
        {logEntries.map((e, i) => <span key={i} className="whitespace-nowrap">{e}</span>)}
      </div>
    </div>
  );
}
