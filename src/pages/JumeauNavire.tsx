import { useState, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Float, Sky } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Ship, Navigation, Fuel, Thermometer, Anchor, AlertTriangle, MapPin,
  Compass, Wind, Waves, Clock, Eye, BarChart3, Radio,
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// ─── 3D Ocean ──────────────────────────────────────────────
function Ocean() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      const geo = ref.current.geometry as THREE.PlaneGeometry;
      const pos = geo.attributes.position;
      const t = clock.getElapsedTime();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        pos.setZ(i, Math.sin(x * 0.5 + t) * 0.3 + Math.cos(y * 0.3 + t * 0.7) * 0.2);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <planeGeometry args={[60, 60, 40, 40]} />
      <meshStandardMaterial color="#1e40af" transparent opacity={0.7} side={THREE.DoubleSide} />
    </mesh>
  );
}

// ─── 3D Boat ────────────────────────────────────────────────
function Boat({ position, selected }: { position: [number, number, number]; selected: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.5) * 0.05;
      ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2) * 0.1;
    }
  });

  return (
    <group ref={ref} position={position}>
      {/* Hull */}
      <mesh>
        <boxGeometry args={[1.5, 0.4, 4]} />
        <meshStandardMaterial color={selected ? "#3b82f6" : "#1e3a5f"} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 0.5, -0.5]}>
        <boxGeometry args={[1, 0.6, 1.5]} />
        <meshStandardMaterial color="#e0f2fe" />
      </mesh>
      {/* Mast */}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.5]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      {/* Light */}
      <mesh position={[0, 2, 0]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial color={selected ? "#22c55e" : "#ef4444"} emissive={selected ? "#22c55e" : "#ef4444"} emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

// ─── Wake Trail ──────────────────────────────────────────────
function WakeTrail({ boatPosition }: { boatPosition: [number, number, number] }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(300);
    for (let i = 0; i < 300; i += 3) {
      arr[i] = boatPosition[0] + (Math.random() - 0.5) * 0.5;
      arr[i + 1] = -0.3;
      arr[i + 2] = boatPosition[2] + Math.random() * 8;
    }
    return arr;
  }, [boatPosition]);

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={100} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.1} transparent opacity={0.3} />
    </points>
  );
}

const navires = [
  { id: "SN-001", nom: "Pirogue Guet Ndar", type: "Pirogue artisanale", capitaine: "Mamadou Diop", mmsi: "663001001", lat: 15.95, lng: -16.50, vitesse: 6.2, cap: 245, carburant: 68, tempMoteur: 82, cargaison: 1.2, capacite: 2.0, statut: "en_mer" },
  { id: "SN-002", nom: "Thonier Dakar Star", type: "Thonier senneur", capitaine: "Ibrahima Fall", mmsi: "663002001", lat: 14.80, lng: -17.80, vitesse: 12.5, cap: 180, carburant: 45, tempMoteur: 88, cargaison: 15.8, capacite: 25.0, statut: "peche" },
  { id: "SN-003", nom: "Cargo Teranga", type: "Cargo frigorifique", capitaine: "Cheikh Ndiaye", mmsi: "663003001", lat: 14.69, lng: -17.44, vitesse: 0, cap: 90, carburant: 92, tempMoteur: 35, cargaison: 45.0, capacite: 60.0, statut: "quai" },
  { id: "SN-004", nom: "Pirogue Casamance", type: "Pirogue motorisée", capitaine: "Ousmane Badji", mmsi: "663004001", lat: 12.58, lng: -16.72, vitesse: 8.1, cap: 310, carburant: 55, tempMoteur: 76, cargaison: 0.8, capacite: 1.5, statut: "en_mer" },
];

const historiquePositions = [
  { t: "06:00", lat: 15.90, lng: -16.40, vitesse: 5 },
  { t: "08:00", lat: 15.92, lng: -16.45, vitesse: 6 },
  { t: "10:00", lat: 15.94, lng: -16.48, vitesse: 7 },
  { t: "12:00", lat: 15.95, lng: -16.50, vitesse: 6 },
  { t: "14:00", lat: 15.96, lng: -16.52, vitesse: 5 },
];

const consoData = [
  { h: "06h", conso: 4.2 }, { h: "08h", conso: 5.1 }, { h: "10h", conso: 6.8 },
  { h: "12h", conso: 5.5 }, { h: "14h", conso: 4.8 }, { h: "16h", conso: 3.9 },
];

const statutColor: Record<string, string> = {
  en_mer: "bg-blue-100 text-blue-700",
  peche: "bg-emerald-100 text-emerald-700",
  quai: "bg-amber-100 text-amber-700",
};

export default function JumeauNavire() {
  const [selectedNavire, setSelectedNavire] = useState("SN-001");
  const selected = navires.find((n) => n.id === selectedNavire)!;

  return (
    <div className="min-h-screen bg-white">
      <div className="p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Ship className="h-7 w-7 text-primary" /> Jumeau Numérique — Navire
          </h1>
          <p className="text-sm text-muted-foreground">Suivi temps réel AIS, optimisation routes et consommation</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Navires en mer", value: "3/4", icon: Ship },
            { label: "Vitesse moy.", value: "8.9 nds", icon: Navigation },
            { label: "Cargaison totale", value: "62.8 T", icon: Anchor },
            { label: "Alertes", value: "1", icon: AlertTriangle },
            { label: "Zone couverte", value: "1 250 km²", icon: Compass },
          ].map((kpi) => (
            <Card key={kpi.label} className="bg-white border">
              <CardContent className="p-3 flex items-center gap-3">
                <kpi.icon className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-lg font-bold text-foreground">{kpi.value}</p>
                  <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Liste navires */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm text-foreground">Flotte</h3>
            {navires.map((n) => (
              <button key={n.id} onClick={() => setSelectedNavire(n.id)}
                className={`w-full text-left rounded-lg p-3 border transition-colors ${selectedNavire === n.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{n.nom}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statutColor[n.statut]}`}>{n.statut}</span>
                </div>
                <p className="text-[10px] text-muted-foreground">{n.type} · {n.capitaine}</p>
                <div className="flex gap-3 mt-1 text-[10px] text-muted-foreground">
                  <span>{n.vitesse} nds</span>
                  <span>Cap {n.cap}°</span>
                  <span>⛽ {n.carburant}%</span>
                </div>
              </button>
            ))}
          </div>

          {/* 3D Vue */}
          <div className="lg:col-span-2">
            <div className="rounded-lg border overflow-hidden" style={{ height: 380 }}>
              <Canvas camera={{ position: [8, 6, 12], fov: 50 }}>
                <ambientLight intensity={0.4} />
                <directionalLight position={[10, 15, 5]} intensity={0.8} />
                <Sky sunPosition={[100, 20, 100]} />
                <Ocean />
                {navires.map((n, i) => (
                  <Boat key={n.id} position={[(i - 1.5) * 5, 0, (i % 2) * 4 - 2]} selected={n.id === selectedNavire} />
                ))}
                <WakeTrail boatPosition={[0, 0, 0]} />
                <OrbitControls maxPolarAngle={Math.PI / 2.2} />
              </Canvas>
            </div>

            {/* Détails */}
            <Card className="mt-3 bg-white border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-foreground">{selected.nom}</h4>
                    <p className="text-xs text-muted-foreground">{selected.type} · MMSI: {selected.mmsi}</p>
                  </div>
                  <Badge variant="outline">{selected.id}</Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <p className="text-[10px] text-muted-foreground">Position</p>
                    <p className="font-mono text-xs">{selected.lat.toFixed(2)}°N, {Math.abs(selected.lng).toFixed(2)}°W</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Vitesse / Cap</p>
                    <p className="font-medium">{selected.vitesse} nds / {selected.cap}°</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Cargaison</p>
                    <Progress value={(selected.cargaison / selected.capacite) * 100} className="h-2 mt-1" />
                    <p className="text-[10px]">{selected.cargaison}T / {selected.capacite}T</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">Moteur</p>
                    <p className={`font-bold ${selected.tempMoteur > 85 ? "text-red-600" : "text-foreground"}`}>{selected.tempMoteur}°C</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Panel droit */}
          <div className="space-y-3">
            <Card className="bg-white border">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Fuel className="h-4 w-4" />Consommation</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={140}>
                  <LineChart data={consoData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="h" tick={{ fontSize: 9 }} />
                    <YAxis tick={{ fontSize: 9 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="conso" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
                <div className="flex justify-between text-[10px] mt-2">
                  <span className="text-muted-foreground">Moy: 5.1 L/h</span>
                  <span className="text-muted-foreground">Restant: ~{Math.round(selected.carburant * 0.8)}h</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border">
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Wind className="h-4 w-4" />Conditions</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">Vent</span><span className="font-medium">NE 15 nds</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Houle</span><span className="font-medium">1.2m</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Courant</span><span className="font-medium">S 0.8 nds</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Visibilité</span><div className="flex justify-between"><span className="text-muted-foreground">Visibilité</span><span className="font-medium">Bonne (&gt;10km)</span></div></div>
              </CardContent>
            </Card>

            <Card className="border-red-200 bg-red-50 border">
              <CardContent className="p-3">
                <p className="text-xs font-semibold text-red-700 flex items-center gap-1"><AlertTriangle className="h-4 w-4" />Alerte Zone</p>
                <p className="text-[10px] text-red-600 mt-1">SN-002 approche de la limite ZEE mauritanienne. Distance: 8.2 NM.</p>
                <Button size="sm" variant="destructive" className="mt-2 w-full text-xs">Notifier capitaine</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
