import { useState, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Float, RoundedBox } from "@react-three/drei";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  FileText, Download, CheckCircle2, AlertTriangle, Sparkles, Activity,
  MapPin, Shield, Box
} from "lucide-react";
import * as THREE from "three";

function FishModel({ rotation }: { rotation?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current && rotation) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <group ref={ref}>
      <Float speed={1.5} floatIntensity={0.3}>
        {/* Body */}
        <mesh castShadow>
          <capsuleGeometry args={[0.2, 0.8, 12, 24]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Eye */}
        <mesh position={[0.15, 0.08, 0.3]}>
          <sphereGeometry args={[0.03]} />
          <meshStandardMaterial color="#111" metalness={1} />
        </mesh>
        {/* Tail */}
        <mesh position={[0, 0, -0.55]} rotation={[0, 0, Math.PI / 4]}>
          <coneGeometry args={[0.2, 0.3, 4]} />
          <meshStandardMaterial color="#a0a0a0" metalness={0.4} roughness={0.5} />
        </mesh>
        {/* Inspection zone ring */}
        <mesh position={[0, -0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.5, 0.005, 16, 64]} />
          <meshStandardMaterial color="#4fc3f7" emissive="#4fc3f7" emissiveIntensity={2} transparent opacity={0.6} />
        </mesh>
      </Float>
    </group>
  );
}

const lots = [
  { id: "SN-4290", species: "Mérou", weight: 14.5, time: "08:00", status: "conforme" },
  { id: "SN-4291", species: "Thon Alalunga", weight: 28.2, time: "09:30", status: "en_cours" },
  { id: "SN-4102", species: "Capitaine", weight: 0, time: "12/10/2023", status: "historique" },
];

const timeline = [
  { label: "Capture en mer", detail: "Zone A1 • 08:00", icon: <Download className="h-4 w-4" /> },
  { label: "Débarquement", detail: "Quai Dakar • 14:30", icon: <Box className="h-4 w-4" /> },
  { label: "Transport Frigo", detail: "Chaîne du froid OK • 16:00", icon: <Shield className="h-4 w-4" /> },
  { label: "Inspection Hall", detail: "Phase Analyse • En cours", icon: <Activity className="h-4 w-4" />, active: true },
];

export default function Inspection3D() {
  const [selectedLot, setSelectedLot] = useState(lots[0]);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="flex h-[calc(100vh-56px)]">
        {/* Left panel - Lots */}
        <div className="w-64 border-r border-slate-700 p-4 flex flex-col gap-4 bg-slate-900/95">
          <div>
            <h2 className="font-bold">Gestion des Lots</h2>
            <p className="text-xs text-slate-400">MARCHÉ MODULAIRE DAKAR</p>
          </div>
          {lots.map(lot => (
            <button
              key={lot.id}
              onClick={() => setSelectedLot(lot)}
              className={`text-left p-3 rounded-lg border transition-all ${selectedLot.id === lot.id ? "border-primary bg-primary/10" : "border-slate-700 hover:border-slate-500"}`}
            >
              <div className="flex items-center justify-between">
                <Box className="h-4 w-4 text-slate-400" />
                <Badge className={`text-[10px] ${lot.status === "conforme" ? "bg-emerald-500/20 text-emerald-400" : lot.status === "en_cours" ? "bg-primary/20 text-primary" : "bg-slate-600 text-slate-300"}`}>
                  {lot.status === "conforme" ? "CONFORME" : lot.status === "en_cours" ? "EN COURS" : "HISTORIQUE"}
                </Badge>
              </div>
              <p className="text-sm font-semibold mt-1">Lot #{lot.id} - {lot.species}</p>
              <p className="text-xs text-slate-400">
                {lot.weight > 0 ? `Poids: ${lot.weight}kg • Capturé: ${lot.time}` : `Traité le ${lot.time}`}
              </p>
              {lot.status !== "historique" && <Progress value={lot.status === "conforme" ? 100 : 60} className="mt-2 h-1" />}
            </button>
          ))}
          <div className="mt-auto">
            <div className="flex items-center gap-2 text-xs text-slate-400 p-2 rounded bg-slate-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <div>
                <p className="font-medium text-slate-300">Algorithme Vision v2.4</p>
                <p>Analyse thermique active</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Viewport */}
        <div className="flex-1 flex flex-col">
          <div className="p-4 border-b border-slate-700">
            <h1 className="text-xl font-bold">Inspection 3D & Traçabilité</h1>
            <p className="text-sm text-slate-400">Visualisation interactive et analyse biométrique en temps réel</p>
            <div className="flex gap-3 mt-3">
              <Button size="sm" className="bg-primary"><FileText className="h-4 w-4 mr-2" />Certificat Sanitaire</Button>
              <Button size="sm" variant="outline" className="border-slate-600 text-slate-300"><Download className="h-4 w-4 mr-2" />Données JSON</Button>
            </div>
          </div>

          <div className="flex-1 relative">
            <Canvas shadows camera={{ position: [0, 0.5, 2.5], fov: 45 }}>
              <Suspense fallback={null}>
                <ambientLight intensity={0.2} />
                <directionalLight position={[3, 5, 3]} intensity={0.6} castShadow />
                <spotLight position={[0, 3, 0]} intensity={1} angle={0.4} penumbra={0.5} color="#4fc3f7" />
                <fog attach="fog" args={["#0d1b2a", 4, 12]} />
                <FishModel rotation />
                <OrbitControls minDistance={1.5} maxDistance={5} />
              </Suspense>
            </Canvas>
            {/* Telemetry overlay */}
            <div className="absolute top-4 right-4 text-xs space-y-1 bg-slate-800/80 p-2 rounded border border-slate-600">
              <div className="flex justify-between gap-4"><span className="text-slate-400">Humidité</span><span>92%</span></div>
              <div className="flex justify-between gap-4"><span className="text-slate-400">Temp. Surface</span><span>2.4°C</span></div>
              <div className="flex justify-between gap-4"><span className="text-slate-400">Indice Fraîcheur</span><span className="font-bold">Excellent</span></div>
            </div>
          </div>

          {/* Timeline */}
          <div className="border-t border-slate-700 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm"><Sparkles className="h-4 w-4 text-primary" /> CHRONOLOGIE DU PRODUIT</div>
              <div className="flex items-center gap-2 text-xs"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Direct Temps Réel</div>
            </div>
            <div className="flex items-center justify-between">
              {timeline.map((t, i) => (
                <div key={i} className="flex flex-col items-center gap-1 text-center">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${t.active ? "bg-primary" : "bg-slate-700"}`}>
                    {t.icon}
                  </div>
                  <p className={`text-xs font-semibold ${t.active ? "text-primary" : ""}`}>{t.label}</p>
                  <p className="text-[10px] text-slate-400">{t.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="w-64 border-l border-slate-700 p-4 space-y-4 bg-slate-900/95">
          <div className="flex items-center gap-2"><Activity className="h-5 w-5 text-primary" /> <h3 className="font-bold">Analyse Prédictive</h3></div>
          <Card className="bg-primary/10 border-primary/30">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase text-primary">Qualité Organoleptique</p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-3xl font-bold">9.8</span>
                <Badge className="bg-emerald-500/20 text-emerald-400">Excellent</Badge>
              </div>
              <div className="flex gap-1 mt-2">{[...Array(5)].map((_, i) => <div key={i} className="flex-1 h-1.5 rounded bg-primary" />)}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-3 space-y-2">
              <p className="text-[10px] uppercase text-slate-400">Conformité Sanitaire</p>
              {[
                { label: "Parasites", value: "NÉGATIF", ok: true },
                { label: "Lésions cutanées", value: "AUCUNE", ok: true },
                { label: "Oxygénation branchiale", value: "LIMITE", ok: false },
              ].map(c => (
                <div key={c.label} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    {c.ok ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <AlertTriangle className="h-3 w-3 text-amber-400" />}
                    <span>{c.label}</span>
                  </div>
                  <span className="text-xs font-semibold">{c.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2"><Sparkles className="h-4 w-4 text-primary" /><p className="text-xs uppercase text-slate-400 font-semibold">Recommandation IA</p></div>
              <p className="text-sm">Produit de haute qualité. Recommandé pour le segment <strong>Export Premium</strong>. Durée de conservation estimée : <strong>5 jours à 0°C</strong>.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
