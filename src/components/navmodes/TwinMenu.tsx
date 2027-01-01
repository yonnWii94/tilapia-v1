import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text, Float, Html, Sky } from "@react-three/drei";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import * as THREE from "three";

const gradientToColor = (g: string): string => {
  if (g.includes("cyan") || g.includes("blue")) return "#0ea5e9";
  if (g.includes("emerald") || g.includes("green")) return "#10b981";
  if (g.includes("orange") || g.includes("amber") || g.includes("yellow")) return "#f59e0b";
  if (g.includes("slate") || g.includes("zinc")) return "#64748b";
  if (g.includes("violet") || g.includes("purple") || g.includes("fuchsia") || g.includes("pink")) return "#a855f7";
  if (g.includes("sky")) return "#38bdf8";
  if (g.includes("rose")) return "#f43f5e";
  if (g.includes("indigo")) return "#6366f1";
  if (g.includes("teal")) return "#14b8a6";
  return "#3b82f6";
};

/** WASD + mouse-look walker (third-person top-down). Space = jump. */
function WalkerRig({ posRef, headingRef, onProximity }: {
  posRef: React.MutableRefObject<THREE.Vector3>;
  headingRef: React.MutableRefObject<number>;
  onProximity: (pos: THREE.Vector3) => void;
}) {
  const { camera } = useThree();
  const pos = posRef;
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const d = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const u = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", d);
    window.addEventListener("keyup", u);
    return () => { window.removeEventListener("keydown", d); window.removeEventListener("keyup", u); };
  }, []);

  useFrame((_, delta) => {
    const speed = (keys.current["shift"] ? 8 : 4) * delta;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
    const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize();
    if (keys.current["w"] || keys.current["arrowup"]) pos.current.addScaledVector(dir, speed);
    if (keys.current["s"] || keys.current["arrowdown"]) pos.current.addScaledVector(dir, -speed);
    if (keys.current["a"] || keys.current["arrowleft"]) pos.current.addScaledVector(right, -speed);
    if (keys.current["d"] || keys.current["arrowright"]) pos.current.addScaledVector(right, speed);
    // clamp inside island
    pos.current.x = Math.max(-15, Math.min(15, pos.current.x));
    pos.current.z = Math.max(-15, Math.min(15, pos.current.z));
    pos.current.y = 1.6;
    camera.position.lerp(pos.current, 0.25);
    headingRef.current = Math.atan2(dir.x, -dir.z);
    onProximity(pos.current);
  });

  return null;
}

function ModuleBuilding({
  position, color, label, emoji, badge, height, onClick, active,
}: {
  position: [number, number, number]; color: string; label: string; emoji: string;
  badge?: number; height: number; onClick: () => void; active: boolean;
}) {
  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.15} floatIntensity={0.2}>
        <mesh
          onClick={onClick}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { document.body.style.cursor = "auto"; }}
          castShadow receiveShadow
        >
          <boxGeometry args={[1.4, height, 1.4]} />
          <meshStandardMaterial color={color} metalness={0.35} roughness={0.4}
            emissive={color} emissiveIntensity={active ? 0.8 : 0.25} />
        </mesh>
        <mesh position={[0, height / 2 + 0.4, 0]}>
          <coneGeometry args={[1, 0.7, 4]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
        </mesh>
        {active && (
          <mesh position={[0, height + 1, 0]}>
            <ringGeometry args={[0.6, 0.8, 32]} />
            <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
          </mesh>
        )}
        <Html center position={[0, height / 2 + 1.4, 0]} distanceFactor={10} occlude={false}>
          <div onClick={onClick} className="cursor-pointer flex flex-col items-center pointer-events-auto select-none" style={{ transform: "translate(-50%,0)" }}>
            <div className="text-2xl drop-shadow-md">{emoji}</div>
            <div className="text-[10px] font-bold text-white bg-black/60 rounded px-1.5 py-0.5 whitespace-nowrap">{label}</div>
            {badge && badge > 0 ? (
              <div className="mt-0.5 text-[9px] font-bold bg-red-500 text-white rounded-full px-1.5 py-0.5">{badge}</div>
            ) : null}
          </div>
        </Html>
      </Float>
    </group>
  );
}

function Ocean() {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (mesh.current) {
      const geo = mesh.current.geometry as THREE.PlaneGeometry;
      const pos = geo.attributes.position;
      const t = state.clock.elapsedTime;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        pos.setZ(i, Math.sin(x * 0.4 + t) * 0.15 + Math.cos(y * 0.4 + t * 0.8) * 0.15);
      }
      pos.needsUpdate = true;
    }
  });
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
      <planeGeometry args={[80, 80, 60, 60]} />
      <meshStandardMaterial color="#0369a1" metalness={0.6} roughness={0.25} transparent opacity={0.9} />
    </mesh>
  );
}

function Island() {
  return (
    <mesh position={[0, -0.5, 0]} receiveShadow>
      <cylinderGeometry args={[18, 20, 1, 48]} />
      <meshStandardMaterial color="#c2b280" roughness={0.9} />
    </mesh>
  );
}

/** Landmarks: fixed points of interest to help orientation. */
const LANDMARKS: { id: string; emoji: string; label: string; pos: [number, number]; color: string }[] = [
  { id: "port", emoji: "⚓", label: "Port principal", pos: [0, -14], color: "#38bdf8" },
  { id: "quai", emoji: "🏗️", label: "Quai de débarquement", pos: [13, 0], color: "#f59e0b" },
  { id: "froid", emoji: "❄️", label: "Zone chaîne du froid", pos: [-13, 0], color: "#22d3ee" },
  { id: "marche", emoji: "🐟", label: "Marché aux poissons", pos: [0, 14], color: "#10b981" },
  { id: "phare", emoji: "🗼", label: "Phare des Mamelles", pos: [-10, -10], color: "#f43f5e" },
];

function Landmark({ lm, onGo }: { lm: typeof LANDMARKS[number]; onGo: () => void }) {
  return (
    <group position={[lm.pos[0], 0, lm.pos[1]]}>
      <mesh position={[0, 1.4, 0]} castShadow onClick={onGo}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { document.body.style.cursor = "auto"; }}>
        <cylinderGeometry args={[0.18, 0.3, 2.8, 12]} />
        <meshStandardMaterial color={lm.color} emissive={lm.color} emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 3.1, 0]}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color={lm.color} emissive={lm.color} emissiveIntensity={1} />
      </mesh>
      <Html center position={[0, 3.9, 0]} distanceFactor={12} occlude={false}>
        <div className="pointer-events-none flex flex-col items-center select-none">
          <span className="text-xl">{lm.emoji}</span>
          <span className="text-[9px] font-bold text-white bg-black/60 rounded px-1.5 py-0.5 whitespace-nowrap">{lm.label}</span>
        </div>
      </Html>
    </group>
  );
}

function Minimap({
  playerRef, items, colors, heading,
}: {
  playerRef: React.MutableRefObject<THREE.Vector3>;
  items: { id: string; label: string; emoji: string; pos: [number, number, number] }[];
  colors: Record<string, string>;
  heading: React.MutableRefObject<number>;
}) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 100);
    return () => clearInterval(t);
  }, []);
  const R = 78; // px radius
  const world = 20;
  const toPx = (x: number, z: number) => ({ left: R + (x / world) * R, top: R + (z / world) * R });
  const p = toPx(playerRef.current.x, playerRef.current.z);

  return (
    <div className="absolute top-4 right-4 z-10 select-none" data-tick={tick}>
      <div className="relative rounded-full bg-slate-900/70 backdrop-blur border-2 border-cyan-400/40 shadow-xl overflow-hidden" style={{ width: R * 2, height: R * 2 }}>
        <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle at 50% 50%, rgba(14,165,233,0.25), transparent 70%)" }} />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-400/20" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-400/20" />
        {LANDMARKS.map((lm) => {
          const c = toPx(lm.pos[0], lm.pos[1]);
          return (
            <div key={lm.id} title={lm.label} className="absolute text-[10px] -translate-x-1/2 -translate-y-1/2" style={{ left: c.left, top: c.top }}>
              {lm.emoji}
            </div>
          );
        })}
        {items.map((it) => {
          const c = toPx(it.pos[0], it.pos[2]);
          return (
            <div key={it.id} title={it.label} className="absolute h-2 w-2 rounded-sm -translate-x-1/2 -translate-y-1/2"
              style={{ left: c.left, top: c.top, background: colors[it.id] || "#38bdf8" }} />
          );
        })}
        <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: p.left, top: p.top }}>
          <div className="h-0 w-0 border-x-[5px] border-x-transparent border-b-[10px] border-b-amber-400"
            style={{ transform: `rotate(${(heading.current * 180) / Math.PI}deg)` }} />
        </div>
        <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-cyan-200">N</span>
      </div>
      <p className="text-[10px] text-white/80 text-center mt-1 font-semibold">Minimap · repères</p>
    </div>
  );
}

export function TwinMenu({ onSelect }: { onSelect: () => void }) {
  const modules = useVisibleModules();
  const badges = useNavBadges();
  const navigate = useNavigate();
  const proximity = useRef(new THREE.Vector3(0, 1.6, 8));
  const heading = useRef(0);
  const activeRef = useRef<string | null>(null);
  const [nearLabel, setNearLabel] = useState<string | null>(null);

  const items = useMemo(() => modules.slice(0, 14).map((m, i, arr) => {
    const angle = (i / arr.length) * Math.PI * 2;
    const radius = arr.length <= 6 ? 6 : 10;
    return {
      m,
      pos: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius] as [number, number, number],
      height: 1.6 + ((i * 37) % 100) / 100 * 2,
    };
  }), [modules]);

  const colors = useMemo(() => Object.fromEntries(items.map((it) => [it.m.id, gradientToColor(it.m.gradient)])), [items]);

  const onProximity = (p: THREE.Vector3) => {
    let nearest: string | null = null; let dist = 3;
    let label: string | null = null;
    for (const it of items) {
      const d = Math.hypot(p.x - it.pos[0], p.z - it.pos[2]);
      if (d < dist) { dist = d; nearest = it.m.id; label = `${it.m.emoji} ${it.m.label} — ⏎ pour entrer`; }
    }
    if (!nearest) {
      let ld = 4;
      for (const lm of LANDMARKS) {
        const d = Math.hypot(p.x - lm.pos[0], p.z - lm.pos[1]);
        if (d < ld) { ld = d; label = `${lm.emoji} ${lm.label}`; }
      }
    }
    activeRef.current = nearest;
    setNearLabel((cur) => (cur === label ? cur : label));
  };

  const goTo = (x: number, z: number) => {
    proximity.current.set(x, 1.6, z + 3);
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Enter" && activeRef.current) {
        const it = items.find((x) => x.m.id === activeRef.current);
        if (it) { onSelect(); navigate(it.m.to); }
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [items, navigate, onSelect]);

  return (
    <div className="w-full h-full">
      <Canvas shadows camera={{ position: [0, 1.6, 8], fov: 65 }}>
        <Sky sunPosition={[100, 20, 100]} />
        <fog attach="fog" args={["#87ceeb", 20, 60]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[8, 12, 6]} intensity={1.2} castShadow />
        <pointLight position={[-8, 4, -8]} intensity={0.6} color="#38bdf8" />
        <pointLight position={[8, 4, 8]} intensity={0.6} color="#a855f7" />

        <Suspense fallback={null}>
          <Ocean />
          <Island />

          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.5, 1.8, 0.6, 32]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
          </mesh>
          <Text position={[0, 0.7, 0]} fontSize={0.5} color="#38bdf8" anchorX="center" anchorY="middle">HUB</Text>

          {items.map((it) => (
            <ModuleBuilding
              key={it.m.id}
              position={it.pos}
              color={gradientToColor(it.m.gradient)}
              label={it.m.label}
              emoji={it.m.emoji}
              badge={badges[it.m.id]}
              height={it.height}
              active={activeRef.current === it.m.id}
              onClick={() => { onSelect(); navigate(it.m.to); }}
            />
          ))}

          {LANDMARKS.map((lm) => (
            <Landmark key={lm.id} lm={lm} onGo={() => goTo(lm.pos[0], lm.pos[1])} />
          ))}

          <WalkerRig posRef={proximity} headingRef={heading} onProximity={onProximity} />
          <OrbitControls
            enablePan={false} enableZoom={true}
            minDistance={2} maxDistance={30}
            makeDefault
          />
        </Suspense>
      </Canvas>

      <Minimap playerRef={proximity} heading={heading} colors={colors}
        items={items.map((it) => ({ id: it.m.id, label: it.m.label, emoji: it.m.emoji, pos: it.pos }))} />

      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 max-w-[170px]">
        <p className="text-[10px] font-bold text-white/80 uppercase tracking-wide">Repères</p>
        {LANDMARKS.map((lm) => (
          <button key={lm.id} onClick={() => goTo(lm.pos[0], lm.pos[1])}
            className="text-left text-[11px] font-semibold text-white bg-black/50 hover:bg-black/70 backdrop-blur rounded-full px-2.5 py-1 transition">
            {lm.emoji} {lm.label}
          </button>
        ))}
      </div>

      {nearLabel && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-white text-sm font-bold bg-primary/80 backdrop-blur px-4 py-1.5 rounded-full">
          {nearLabel}
        </div>
      )}

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/90 text-xs font-bold bg-black/50 backdrop-blur px-4 py-2 rounded-full flex items-center gap-3">
        <span>🚶 WASD/flèches : marcher</span>
        <span>·</span>
        <span>🖱️ Souris : orbiter</span>
        <span>·</span>
        <span>⚡ Shift : courir</span>
        <span>·</span>
        <span>⏎ Entrée : entrer</span>
      </div>
    </div>
  );
}
