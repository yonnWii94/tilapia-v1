import { Suspense, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Html, Lightformer, OrbitControls, Environment, Sky, useGLTF } from "@react-three/drei";
import { ArrowLeft, Award, MapPin, Wallet } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import * as THREE from "three";
import { regionsSenegal } from "@/data/regions-senegal";
import { distanceKm } from "@/lib/geo";
import { awardPoints } from "@/lib/rewards";
import { TOPUP_TAG, recordTestPayment } from "@/lib/financeStore";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const SUPPORTED = ["dakar", "mbour", "saint-louis"];
type Spot = { id: string; title: string; detail: string; position: [number, number, number] };

const sceneProfiles = {
  dakar: {
    title: "Port autonome de Dakar",
    subtitle: "Terminal à conteneurs, môle de pêche, froid industriel et usines de transformation",
    tone: "#59737b",
    water: "#1f6d86",
    boats: [[9, -9], [12, -12], [-4, -10]] as Array<[number, number]>,
    spots: [
      { id: "port", title: "Port · Terminal Môle 10", detail: "Terminal à conteneurs et navires industriels", position: [3, 3.2, -1] },
      { id: "quai", title: "Quai de pêche de Soumbédioune", detail: "Débarquement, pesée et lots tracés", position: [-2, 2.8, -4.4] },
      { id: "froid", title: "Chambre froide du môle", detail: "Stockage contrôlé · -18 °C", position: [-9.5, 5.4, 4] },
      { id: "usine", title: "Usine de transformation", detail: "Filetage, conserve et contrôle HACCP", position: [8, 6, 4] },
    ] as Spot[],
  },
  mbour: {
    title: "Quai de pêche de Mbour",
    subtitle: "Débarquement artisanal, marché aux poissons et plateforme logistique vers Dakar",
    tone: "#6f8a72",
    water: "#2a7f93",
    boats: [[5, -8], [2, -11], [8, -7]] as Array<[number, number]>,
    spots: [
      { id: "port", title: "Port artisanal", detail: "Flotte de pirogues et remorqueur d'assistance", position: [4, 3, -2] },
      { id: "quai", title: "Quai de débarquement", detail: "Criée du matin et pesée instantanée", position: [-2, 2.8, -4.4] },
      { id: "froid", title: "Chambre froide coopérative", detail: "Glace et conservation des lots", position: [-9.5, 5.4, 4] },
      { id: "usine", title: "Unité de transformation", detail: "Fumage, séchage et export", position: [8, 6, 4] },
    ] as Spot[],
  },
  "saint-louis": {
    title: "Port de Saint-Louis (Ndar)",
    subtitle: "Pêche artisanale du fleuve, surveillance de la zone nord et pôle environnement",
    tone: "#8a7f63",
    water: "#2b7288",
    boats: [[-7, -6], [-10, -9], [3, -9]] as Array<[number, number]>,
    spots: [
      { id: "port", title: "Port de Ndar", detail: "Embouchure du fleuve Sénégal, accès pirogues", position: [3, 3.2, -1.5] },
      { id: "quai", title: "Quai de Guet Ndar", detail: "Débarquement artisanal historique", position: [-2, 2.8, -4.4] },
      { id: "froid", title: "Chambre froide du quai", detail: "Chaîne du froid pour l'export nord", position: [-9.5, 5.4, 4] },
      { id: "usine", title: "Usine et station environnement", detail: "Transformation et suivi de la biodiversité", position: [8, 6, 4] },
    ] as Spot[],
  },
};

function Model({ url, position, scale = 1, rotation = 0 }: { url: string; position: [number, number, number]; scale?: number; rotation?: number }) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);
  return <primitive object={clone} position={position} scale={scale} rotation-y={rotation} />;
}

function SpotLabel({ spot, visited, onVisit }: { spot: Spot; visited: boolean; onVisit: () => void }) {
  return (
    <Html center position={spot.position} distanceFactor={13}>
      <button
        onClick={onVisit}
        className={`whitespace-nowrap rounded-md border px-2 py-1 text-left shadow-md transition ${visited ? "border-primary bg-primary text-primary-foreground" : "bg-background/90 hover:bg-primary/10"}`}
      >
        <p className="text-xs font-bold">{visited ? "✔ " : ""}{spot.title}</p>
        <p className="text-[10px] opacity-80">{spot.detail}</p>
      </button>
    </Html>
  );
}

function Crane({ x }: { x: number }) {
  return (
    <group position={[x, 0, -3.2]}>
      <mesh position={[0, 3, 0]} castShadow><boxGeometry args={[0.4, 6, 0.4]} /><meshStandardMaterial color="#c7532f" /></mesh>
      <mesh position={[0, 6, -1.6]} castShadow><boxGeometry args={[0.35, 0.35, 5]} /><meshStandardMaterial color="#c7532f" /></mesh>
      <mesh position={[0, 0.4, 0]} castShadow><boxGeometry args={[1.8, 0.8, 1.8]} /><meshStandardMaterial color="#4c4c4c" /></mesh>
    </group>
  );
}

function Harbor({ regionId, visited, onVisit }: { regionId: keyof typeof sceneProfiles; visited: string[]; onVisit: (spot: Spot) => void }) {
  const profile = sceneProfiles[regionId];
  return <>
    <Sky sunPosition={[80, 35, 60]} />
    <fog attach="fog" args={["#b8d8df", 34, 95]} />
    <ambientLight intensity={0.8} />
    <directionalLight castShadow position={[12, 20, 8]} intensity={2} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <Environment>
      <Lightformer intensity={2} position={[0, 8, 0]} scale={[20, 20, 1]} />
      <Lightformer intensity={1} color="#d8f3f5" position={[-8, 3, -5]} rotation-y={Math.PI / 2} scale={[20, 2, 1]} />
    </Environment>

    <mesh rotation-x={-Math.PI / 2} position={[0, -0.08, 4]} receiveShadow><planeGeometry args={[48, 30]} /><meshStandardMaterial color={profile.tone} roughness={0.92} /></mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.16, -14]} receiveShadow><planeGeometry args={[90, 24, 32, 8]} /><meshStandardMaterial color={profile.water} metalness={0.25} roughness={0.35} /></mesh>
    <mesh position={[0, 0.25, -4.8]} receiveShadow><boxGeometry args={[33, 0.5, 4.4]} /><meshStandardMaterial color="#a29d91" roughness={0.88} /></mesh>
    {[-14, -8, -2, 4, 10, 14].map((x) => <mesh key={x} position={[x, -0.5, -5]}><cylinderGeometry args={[0.24, 0.3, 1.5, 12]} /><meshStandardMaterial color="#545454" /></mesh>)}

    <Model url="/models/port/cold-store.glb" position={[-9.5, 0, 4]} scale={1.6} rotation={Math.PI / 2} />
    <Model url="/models/port/cold-store.glb" position={[-14, 0, 7]} scale={1.15} rotation={Math.PI / 2} />
    <Model url="/models/port/factory.glb" position={[7, 0, 4]} scale={1.5} rotation={-Math.PI / 2} />
    <Model url="/models/port/chimney.glb" position={[11, 0, 6]} scale={1.3} />
    <Model url="/models/port/chimney.glb" position={[12.6, 0, 8]} scale={1} />
    {[[-1.5, 0.2, 0.5], [0.8, 0.2, 0.5], [-0.4, 1.3, 0.5], [3.4, 0.2, 1.4], [5, 0.2, 1.4]].map((p, i) => (
      <Model key={i} url="/models/port/container.glb" position={p as [number, number, number]} scale={1.05} rotation={i % 2 ? Math.PI / 2 : 0} />
    ))}
    <Crane x={-6} />
    <Crane x={2.5} />
    {profile.boats.map((b, i) => (
      <Model key={i} url={i === 0 ? "/models/port/fishing-boat.glb" : i === 1 ? "/models/port/tug.glb" : "/models/port/fishing-boat.glb"} position={[b[0], 0.05, b[1] - 3]} scale={1.1} rotation={i % 2 ? -Math.PI / 2 : Math.PI / 2} />
    ))}
    {regionId === "saint-louis" && (
      <group position={[-16, 0, -3]}>
        <mesh position={[0, 3, 0]} castShadow><cylinderGeometry args={[0.7, 1, 6, 16]} /><meshStandardMaterial color="#f2efe6" /></mesh>
        <mesh position={[0, 6.4, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 1, 16]} /><meshStandardMaterial color="#b4372c" /></mesh>
      </group>
    )}
    {regionId === "mbour" && (
      <group position={[-4.5, 0, 8]}>
        {[0, 2.4, 4.8].map((x) => <mesh key={x} position={[x, 1.4, 0]} castShadow><boxGeometry args={[2, 0.15, 3]} /><meshStandardMaterial color="#d9c79a" /></mesh>)}
      </group>
    )}

    {profile.spots.map((spot) => <SpotLabel key={spot.id} spot={spot} visited={visited.includes(spot.id)} onVisit={() => onVisit(spot)} />)}
    <OrbitControls makeDefault enableDamping minDistance={9} maxDistance={46} maxPolarAngle={Math.PI / 2.05} target={[0, 1, 0]} />
  </>;
}

export default function Region3D() {
  const { regionId } = useParams();
  const { user } = useAuth();
  const { push } = useNotifications();
  const [visited, setVisited] = useState<string[]>([]);
  const region = regionsSenegal.find((item) => item.id === regionId);
  if (!region || !SUPPORTED.includes(region.id)) return <Navigate to="/reseau-regional" replace />;
  const profile = sceneProfiles[region.id as keyof typeof sceneProfiles];
  const distances = regionsSenegal.filter((item) => SUPPORTED.includes(item.id) && item.id !== region.id).map((item) => ({ ...item, km: distanceKm(region.position, item.position) }));

  const handleVisit = (spot: Spot) => {
    if (visited.includes(spot.id)) return;
    const next = [...visited, spot.id];
    setVisited(next);
    awardPoints(40, `Visite ${spot.title} · ${profile.title}`);
    toast.success(`${spot.title} exploré`, { description: "+40 points de parcours" });
    if (next.length === profile.spots.length) {
      if (user) {
        recordTestPayment(user.id, {
          provider: "wave",
          amountFCFA: 1000,
          feesFCFA: 0,
          status: "paid",
          description: `${TOPUP_TAG} · bonus parcours ${region.ville}`,
          paidAt: new Date().toISOString(),
        });
      }
      awardPoints(120, `Parcours complet ${region.ville}`);
      push({ title: "Parcours complété", message: `${region.ville} : +160 points et 1 000 FCFA de bonus sur votre solde`, kind: "success", link: "/mon-compte" });
      toast.success("Parcours complet !", { description: "Bonus de 1 000 FCFA ajouté à votre solde" });
    }
  };

  return <main className="relative h-[calc(100vh-1rem)] min-h-[620px] overflow-hidden bg-muted">
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [22, 15, 24], fov: 48 }}>
      <Suspense fallback={<Html center><div className="rounded-md bg-background px-4 py-2 text-sm font-medium">Chargement du port…</div></Html>}>
        <Harbor regionId={region.id as keyof typeof sceneProfiles} visited={visited} onVisit={handleVisit} />
      </Suspense>
    </Canvas>
    <section className="absolute left-4 top-4 max-w-sm rounded-md border bg-background/90 p-4 shadow-xl backdrop-blur">
      <Button asChild variant="ghost" size="sm" className="mb-2"><Link to="/reseau-regional"><ArrowLeft className="mr-2 h-4 w-4" />Réseau national</Link></Button>
      <div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /><h1 className="text-xl font-bold">{profile.title}</h1></div>
      <p className="mt-1 text-sm text-muted-foreground">{profile.subtitle}</p>
      <div className="mt-3 flex flex-wrap gap-2">{distances.map((item) => <Badge key={item.id} variant="secondary">{item.ville} · {item.km.toFixed(0)} km</Badge>)}</div>
      <div className="mt-3 rounded-md border bg-muted/40 p-2">
        <p className="flex items-center gap-2 text-xs font-semibold"><Award className="h-4 w-4 text-primary" />Parcours : {visited.length}/{profile.spots.length} sites visités</p>
        <p className="mt-1 text-[11px] text-muted-foreground">Cliquez sur le port, le quai, la chambre froide et l'usine pour gagner des points ; le parcours complet crédite votre solde.</p>
        {visited.length === profile.spots.length && <Button asChild size="sm" className="mt-2 w-full"><Link to="/mon-compte"><Wallet className="mr-2 h-4 w-4" />Voir mon solde et mes badges</Link></Button>}
      </div>
    </section>
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-background/85 px-4 py-2 text-xs font-medium shadow-lg">Glisser pour explorer · Molette pour zoomer · Cliquer les repères</div>
  </main>;
}

useGLTF.preload("/models/port/cold-store.glb");
useGLTF.preload("/models/port/factory.glb");
useGLTF.preload("/models/port/chimney.glb");
useGLTF.preload("/models/port/fishing-boat.glb");
useGLTF.preload("/models/port/tug.glb");
useGLTF.preload("/models/port/container.glb");
