import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Box, Boxes, AlertTriangle, Sparkles, TrendingDown, Thermometer } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function StockBox({ position, color, height, label }: { position: [number, number, number]; color: string; height: number; label: string }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[1, height, 1]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

const zones = [
  { nom: "Chambre froide A", remplissage: 87, temp: -18, alerte: false, valeur: "8.4M FCFA", color: "#0ea5e9" },
  { nom: "Chambre froide B", remplissage: 62, temp: -19, alerte: false, valeur: "6.1M FCFA", color: "#06b6d4" },
  { nom: "Zone fraîche", remplissage: 94, temp: 4, alerte: true, valeur: "3.2M FCFA", color: "#f59e0b" },
  { nom: "Stock sec", remplissage: 41, temp: 22, alerte: false, valeur: "1.8M FCFA", color: "#10b981" },
];

const pertes = [
  { mois: "J-30", qte: 145 }, { mois: "J-20", qte: 89 }, { mois: "J-10", qte: 52 }, { mois: "Aujourd'hui", qte: 18 },
];

export default function JumeauStock3D() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-slate-800 via-blue-800 to-cyan-700 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Digital Twin 3D</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Boxes className="h-8 w-8" /> Jumeau Numérique du Stock</h1>
            <p className="text-white/90 max-w-2xl">Visualisation 3D temps réel des stocks frigorifiques, simulation des pertes et alertes prédictives.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <Card className="bg-white lg:col-span-2 overflow-hidden">
            <CardHeader><CardTitle className="flex items-center gap-2"><Box className="h-5 w-5" /> Visualisation 3D</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="h-[420px] bg-gradient-to-b from-slate-100 to-slate-200">
                <Canvas camera={{ position: [6, 5, 6], fov: 50 }}>
                  <ambientLight intensity={0.6} />
                  <directionalLight position={[5, 10, 5]} intensity={1} />
                  <gridHelper args={[10, 10]} />
                  {zones.map((z, i) => (
                    <StockBox key={z.nom} position={[i * 2 - 3, 0, 0]} color={z.color} height={z.remplissage / 25} label={z.nom} />
                  ))}
                  <OrbitControls />
                </Canvas>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader><CardTitle>Zones de stockage</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {zones.map((z) => (
                <div key={z.nom} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-sm">{z.nom}</p>
                    {z.alerte && <AlertTriangle className="h-4 w-4 text-amber-500" />}
                  </div>
                  <Progress value={z.remplissage} className="h-2 mb-1" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Thermometer className="h-3 w-3" />{z.temp}°C</span>
                    <span>{z.remplissage}% • {z.valeur}</span>
                  </div>
                </div>
              ))}
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2">
                <TrendingDown className="h-4 w-4 text-emerald-600 mt-0.5" />
                <p className="text-xs text-emerald-900"><strong>-87%</strong> de pertes vs mois dernier grâce aux alertes prédictives du jumeau.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
