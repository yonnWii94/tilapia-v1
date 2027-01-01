import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text, Float } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Gamepad2, RotateCcw, Timer, Medal } from "lucide-react";
import { toast } from "sonner";
import { awardPoints } from "@/lib/rewards";
import { addScore, getScores, type Difficulty, type ScoreEntry } from "@/lib/leaderboard";
import { useAuth } from "@/contexts/AuthContext";

// 1=wall, 0=free, 2=goal
const MAZE_EASY = [
  [1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,0,1],
  [1,0,1,0,0,1,0,1],
  [1,0,1,0,1,1,0,1],
  [1,0,0,0,0,0,0,1],
  [1,0,1,1,1,1,2,1],
  [1,1,1,1,1,1,1,1],
];

const MAZE_NORMAL = [
  [1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,1,0,0,0,0,1],
  [1,0,1,0,1,0,1,1,0,1],
  [1,0,1,0,0,0,1,0,0,1],
  [1,0,1,1,1,0,1,0,1,1],
  [1,0,0,0,1,0,0,0,1,1],
  [1,1,1,0,1,1,1,0,0,1],
  [1,0,0,0,0,0,1,1,0,1],
  [1,0,1,1,1,0,0,0,2,1],
  [1,1,1,1,1,1,1,1,1,1],
];

const MAZE_HARD = [
  [1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,1,0,0,0,0,1,0,1],
  [1,1,1,0,1,0,1,1,0,1,0,1],
  [1,0,0,0,0,0,1,0,0,0,0,1],
  [1,0,1,1,1,1,1,0,1,1,0,1],
  [1,0,1,0,0,0,0,0,0,1,0,1],
  [1,0,1,0,1,1,1,1,0,1,0,1],
  [1,0,0,0,1,0,0,1,0,0,0,1],
  [1,1,1,1,1,0,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,1,0,1],
  [1,0,1,1,1,1,1,1,0,0,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1],
];

const LEVELS: Record<Difficulty, { maze: number[][]; label: string; speed: number; base: number; mult: number; target: number; start: [number, number] }> = {
  facile:    { maze: MAZE_EASY,   label: "Facile",    speed: 3.4, base: 120, mult: 1,   target: 40, start: [-2.5, -2.5] },
  normal:    { maze: MAZE_NORMAL, label: "Normal",    speed: 3.0, base: 200, mult: 1.5, target: 55, start: [-4, -4] },
  difficile: { maze: MAZE_HARD,   label: "Difficile", speed: 2.7, base: 300, mult: 2.2, target: 80, start: [-5, -5] },
};

function makeHelpers(MAZE: number[][]) {
  const isWall = (x: number, z: number) => {
    const gx = Math.floor(x + MAZE[0].length / 2);
    const gz = Math.floor(z + MAZE.length / 2);
    if (gx < 0 || gz < 0 || gx >= MAZE[0].length || gz >= MAZE.length) return true;
    return MAZE[gz][gx] === 1;
  };
  const isGoal = (x: number, z: number) => {
    const gx = Math.floor(x + MAZE[0].length / 2);
    const gz = Math.floor(z + MAZE.length / 2);
    return MAZE[gz]?.[gx] === 2;
  };
  return { isWall, isGoal };
}

function Player({ maze, speedFactor, start, onWin }: { maze: number[][]; speedFactor: number; start: [number, number]; onWin: () => void }) {
  const ref = useRef<THREE.Mesh>(null);
  const keys = useRef<Record<string, boolean>>({});
  const { camera } = useThree();
  const { isWall, isGoal } = useMemo(() => makeHelpers(maze), [maze]);

  useEffect(() => {
    const dn = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", dn);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); };
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const speed = speedFactor * delta;
    let dx = 0, dz = 0;
    if (keys.current["w"] || keys.current["arrowup"]) dz -= speed;
    if (keys.current["s"] || keys.current["arrowdown"]) dz += speed;
    if (keys.current["a"] || keys.current["arrowleft"]) dx -= speed;
    if (keys.current["d"] || keys.current["arrowright"]) dx += speed;
    const nx = ref.current.position.x + dx;
    const nz = ref.current.position.z + dz;
    if (!isWall(nx, ref.current.position.z)) ref.current.position.x = nx;
    if (!isWall(ref.current.position.x, nz)) ref.current.position.z = nz;
    ref.current.rotation.y += delta * 2;

    camera.position.lerp(new THREE.Vector3(ref.current.position.x, 9, ref.current.position.z + 7), 0.1);
    camera.lookAt(ref.current.position);

    if (isGoal(ref.current.position.x, ref.current.position.z)) onWin();
  });

  return (
    <Float speed={3} floatIntensity={0.3}>
      <mesh ref={ref} position={[start[0], 0.4, start[1]]} castShadow>
        <sphereGeometry args={[0.3, 24, 24]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.5} metalness={0.5} roughness={0.2} />
      </mesh>
    </Float>
  );
}

function MazeScene({ maze }: { maze: number[][] }) {
  const walls: JSX.Element[] = [];
  maze.forEach((row, z) => row.forEach((v, x) => {
    const px = x - maze[0].length / 2 + 0.5;
    const pz = z - maze.length / 2 + 0.5;
    if (v === 1) walls.push(
      <mesh key={`${x}-${z}`} position={[px, 0.5, pz]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0ea5e9" metalness={0.4} roughness={0.5} />
      </mesh>
    );
    if (v === 2) walls.push(
      <group key={`g-${x}-${z}`} position={[px, 0.5, pz]}>
        <mesh castShadow>
          <torusGeometry args={[0.35, 0.1, 16, 32]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.8} />
        </mesh>
        <pointLight color="#fbbf24" intensity={1.5} distance={4} />
      </group>
    );
  }));
  return (
    <>
      {walls}
      <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </>
  );
}

export default function JeuLabyrinthe() {
  const { user } = useAuth();
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [won, setWon] = useState(false);
  const [key, setKey] = useState(0);
  const [start, setStart] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [lastResult, setLastResult] = useState<{ pts: number; bonus: number; seconds: number } | null>(null);
  const [scores, setScores] = useState<ScoreEntry[]>(() => getScores());
  const level = LEVELS[difficulty];

  useEffect(() => {
    if (won) return;
    const t = setInterval(() => setElapsed(Math.round((Date.now() - start) / 1000)), 500);
    return () => clearInterval(t);
  }, [start, won]);

  const onWin = () => {
    if (won) return;
    setWon(true);
    const seconds = Math.round((Date.now() - start) / 1000);
    const base = Math.max(50, level.base - seconds * 2);
    const bonus = seconds <= level.target ? Math.round(base * 0.5) : 0;
    const pts = Math.round((base + bonus) * level.mult);
    awardPoints(pts, `Labyrinthe ${level.label} (${seconds}s)${bonus ? " · bonus performance" : ""}`);
    setScores(addScore({ name: user?.name || "Joueur", difficulty, seconds, points: pts }));
    setLastResult({ pts, bonus: Math.round(bonus * level.mult), seconds });
    toast.success(`🏆 +${pts} points${bonus ? " (bonus performance inclus)" : ""}`);
  };

  const restart = (d: Difficulty = difficulty) => {
    setDifficulty(d); setWon(false); setLastResult(null);
    setKey((k) => k + 1); setStart(Date.now()); setElapsed(0);
  };

  return (
    <div className="p-4 md:p-6 space-y-4 bg-white min-h-screen">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Gamepad2 className="h-6 w-6 text-primary" />Jeu labyrinthe halieutique</h1>
          <p className="text-sm text-muted-foreground">Guidez le poisson doré jusqu'à l'anneau — WASD ou flèches. Points crédités automatiquement.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="gap-1"><Timer className="h-3 w-3" />{elapsed}s · objectif {level.target}s</Badge>
          <Badge variant="outline" className="gap-1"><Trophy className="h-3 w-3" />x{level.mult} points</Badge>
          <Button size="sm" variant="outline" onClick={() => restart()}><RotateCcw className="h-4 w-4 mr-1" />Rejouer</Button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(Object.keys(LEVELS) as Difficulty[]).map((d) => (
          <Button key={d} size="sm" variant={d === difficulty ? "default" : "outline"} onClick={() => restart(d)}>
            {LEVELS[d].label}
          </Button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="overflow-hidden h-[70vh] relative lg:col-span-2">
          <Canvas key={`${key}-${difficulty}`} shadows camera={{ position: [0, 11, 9], fov: 60 }}>
            <color attach="background" args={["#020617"]} />
            <fog attach="fog" args={["#020617", 10, 26]} />
            <ambientLight intensity={0.4} />
            <directionalLight position={[5, 10, 5]} intensity={1} castShadow />
            <Suspense fallback={null}>
              <MazeScene maze={level.maze} />
              <Player maze={level.maze} speedFactor={level.speed} start={level.start} onWin={onWin} />
              <Text position={[0, 4, -7]} fontSize={0.6} color="#38bdf8">🎣 Trouvez la sortie</Text>
            </Suspense>
          </Canvas>
          {won && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur">
              <Card className="p-6 text-center max-w-sm">
                <Trophy className="h-12 w-12 mx-auto text-amber-500 mb-2" />
                <p className="text-xl font-bold">Bravo !</p>
                <p className="text-sm text-muted-foreground">
                  {lastResult?.seconds}s · +{lastResult?.pts} points
                  {lastResult?.bonus ? ` (dont +${lastResult.bonus} bonus performance)` : ""}
                </p>
                <div className="flex gap-2 justify-center mt-4">
                  <Button onClick={() => restart()}>Rejouer</Button>
                  <Button variant="outline" onClick={() => restart(difficulty === "facile" ? "normal" : "difficile")}>Niveau supérieur</Button>
                </div>
              </Card>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Medal className="h-4 w-4 text-amber-500" />Classement</CardTitle></CardHeader>
          <CardContent className="space-y-2 max-h-[62vh] overflow-auto">
            {scores.length === 0 && <p className="text-sm text-muted-foreground">Aucun score enregistré — jouez une partie !</p>}
            {scores.map((s, i) => (
              <div key={s.id} className="flex items-center justify-between border-b pb-2 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 text-center font-bold text-muted-foreground">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground">{LEVELS[s.difficulty].label} · {s.seconds}s · {new Date(s.ts).toLocaleDateString("fr-FR")}</p>
                  </div>
                </div>
                <span className="font-semibold text-emerald-600">{s.points} pts</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
