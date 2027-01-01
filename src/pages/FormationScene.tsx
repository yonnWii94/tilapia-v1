import { useState, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sky, Text, Float, Environment } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GraduationCap, Ship, Cloud, Shield, Award, ChevronRight, RotateCcw,
  CheckCircle2, BookOpen, Users, AlertTriangle, Compass, LifeBuoy,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ─── 3D Virtual Classroom ────────────────────────────────────
function ClassroomFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[25, 20]} />
      <meshStandardMaterial color="#c4b99a" roughness={0.8} />
    </mesh>
  );
}

function Whiteboard({ text }: { text: string }) {
  return (
    <group position={[0, 2.5, -6]}>
      <mesh><boxGeometry args={[8, 4, 0.1]} /><meshStandardMaterial color="#f5f5f5" /></mesh>
      <mesh position={[0, 0, 0.06]}>
        <boxGeometry args={[7.5, 3.5, 0.02]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <Text position={[0, 0.5, 0.1]} fontSize={0.3} color="#1a1a2e" font={undefined} maxWidth={6} textAlign="center">
        {text}
      </Text>
      {/* Frame */}
      <mesh position={[0, -2.1, 0]}><boxGeometry args={[8.2, 0.15, 0.2]} /><meshStandardMaterial color="#5c3d2e" /></mesh>
    </group>
  );
}

function StudentDesk({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[1.2, 0.04, 0.7]} /><meshStandardMaterial color="#8B7355" /></mesh>
      {[[-0.5, 0.25, -0.3], [0.5, 0.25, -0.3], [-0.5, 0.25, 0.3], [0.5, 0.25, 0.3]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}><cylinderGeometry args={[0.02, 0.02, 0.5]} /><meshStandardMaterial color="#333" /></mesh>
      ))}
      {/* Chair */}
      <mesh position={[0, 0.35, 0.8]}><boxGeometry args={[0.4, 0.04, 0.4]} /><meshStandardMaterial color="#2563eb" /></mesh>
      <mesh position={[0, 0.6, 1]}><boxGeometry args={[0.4, 0.5, 0.04]} /><meshStandardMaterial color="#2563eb" /></mesh>
    </group>
  );
}

function StudentAvatar({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 0.5 + position[0]) * 0.02;
  });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.9, 0.8]} castShadow><boxGeometry args={[0.3, 0.4, 0.2]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, 1.2, 0.8]} castShadow><sphereGeometry args={[0.12, 12, 12]} /><meshStandardMaterial color="#c68642" /></mesh>
    </group>
  );
}

function InstructorAvatar() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.x = Math.sin(clock.getElapsedTime() * 0.3) * 0.5;
  });
  return (
    <group ref={ref} position={[0, 0, -4.5]}>
      <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[0.4, 0.6, 0.25]} /><meshStandardMaterial color="#1e3a5f" /></mesh>
      <mesh position={[0, 1.4, 0]} castShadow><sphereGeometry args={[0.16, 16, 16]} /><meshStandardMaterial color="#c68642" /></mesh>
      <Float speed={1} floatIntensity={0.1}>
        <Text position={[0, 1.8, 0]} fontSize={0.12} color="#1e3a5f" font={undefined}>INSTRUCTEUR</Text>
      </Float>
    </group>
  );
}

function VirtualClassroom3D({ lessonTitle }: { lessonTitle: string }) {
  const studentColors = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#8b5cf6", "#ec4899"];
  const deskPositions: [number, number, number][] = [
    [-3, 0, -1], [-1, 0, -1], [1, 0, -1], [3, 0, -1],
    [-3, 0, 1.5], [-1, 0, 1.5], [1, 0, 1.5], [3, 0, 1.5],
  ];
  return (
    <Canvas camera={{ position: [0, 5, 8], fov: 50 }} shadows>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 5]} intensity={0.7} castShadow />
      <pointLight position={[0, 4, -4]} intensity={0.5} color="#ffd700" />
      <ClassroomFloor />
      <Whiteboard text={lessonTitle} />
      <InstructorAvatar />
      {deskPositions.map((pos, i) => (
        <group key={i}>
          <StudentDesk position={pos} />
          {i < 6 && <StudentAvatar position={pos} color={studentColors[i]} />}
        </group>
      ))}
      {/* Walls */}
      <mesh position={[0, 2.5, -6.5]}><boxGeometry args={[25, 5, 0.2]} /><meshStandardMaterial color="#e8e0d0" /></mesh>
      <mesh position={[-12, 2.5, 0]}><boxGeometry args={[0.2, 5, 14]} /><meshStandardMaterial color="#e0d8c8" /></mesh>
      <mesh position={[12, 2.5, 0]}><boxGeometry args={[0.2, 5, 14]} /><meshStandardMaterial color="#e0d8c8" /></mesh>
      <OrbitControls target={[0, 1.5, 0]} maxPolarAngle={Math.PI / 2.2} minDistance={3} maxDistance={15} />
    </Canvas>
  );
}

// ─── Boat Simulator 3D ──────────────────────────────────────
function Sea({ intensity = 1 }: { intensity?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const geo = ref.current.geometry as THREE.PlaneGeometry;
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, Math.sin(x * 0.3 + clock.getElapsedTime() * 2) * intensity * 0.5 + Math.cos(y * 0.2 + clock.getElapsedTime()) * intensity * 0.3);
    }
    pos.needsUpdate = true;
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <planeGeometry args={[100, 100, 30, 30]} />
      <meshStandardMaterial color="#0e6b8a" transparent opacity={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
}

function TrainingPirogue({ rocking }: { rocking: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.5) * rocking * 0.05;
      ref.current.rotation.x = Math.cos(clock.getElapsedTime() * 1.2) * rocking * 0.03;
      ref.current.position.y = Math.sin(clock.getElapsedTime() * 1.8) * rocking * 0.15;
    }
  });
  return (
    <group ref={ref} position={[0, 0.5, 0]}>
      <mesh castShadow><boxGeometry args={[1.5, 0.3, 6]} /><meshStandardMaterial color="#8B4513" /></mesh>
      {/* Mast */}
      <mesh position={[0, 2, -0.5]}><cylinderGeometry args={[0.04, 0.04, 4]} /><meshStandardMaterial color="#5c3d2e" /></mesh>
      {/* Sail */}
      <mesh position={[0.3, 2.5, -0.5]} rotation={[0, 0.2, 0]}>
        <planeGeometry args={[2, 3]} />
        <meshStandardMaterial color="#f5f5f0" side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>
      {/* Safety equipment */}
      <mesh position={[0.6, 0.4, 1]}><torusGeometry args={[0.15, 0.04, 8, 16]} /><meshStandardMaterial color="#ef4444" /></mesh>
      <mesh position={[-0.6, 0.4, 1]}><torusGeometry args={[0.15, 0.04, 8, 16]} /><meshStandardMaterial color="#f59e0b" /></mesh>
    </group>
  );
}

function BoatSimulator3D({ scenario }: { scenario: string }) {
  const intensity = scenario === "tempete" ? 3 : scenario === "houle" ? 2 : 1;
  return (
    <Canvas camera={{ position: [4, 3, 8], fov: 50 }} shadows>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 15, 5]} intensity={scenario === "tempete" ? 0.3 : 0.8} castShadow />
      <Sky sunPosition={scenario === "tempete" ? [0, 2, -50] : [100, 50, 100]} />
      <fog attach="fog" args={[scenario === "tempete" ? "#4a5568" : "#87CEEB", 20, 80]} />
      <Sea intensity={intensity} />
      <TrainingPirogue rocking={intensity} />
      <OrbitControls target={[0, 1, 0]} maxPolarAngle={Math.PI / 2.2} minDistance={3} maxDistance={20} />
    </Canvas>
  );
}

// ─── Training Steps Data ─────────────────────────────────────
interface TrainingModule {
  id: string;
  title: string;
  icon: string;
  category: "securite" | "navigation" | "certification";
  steps: { title: string; content: string; quiz?: { q: string; options: string[]; correct: number } }[];
}

const trainingModules: TrainingModule[] = [
  {
    id: "securite-mer", title: "Sécurité en Mer", icon: "🛟", category: "securite",
    steps: [
      { title: "Équipements de sécurité obligatoires", content: "Gilets de sauvetage (1 par personne), fusées de détresse, VHF canal 16, extincteur, trousse de premiers secours, GPS ou compas.", quiz: { q: "Quel canal VHF est dédié aux urgences ?", options: ["Canal 12", "Canal 16", "Canal 70", "Canal 1"], correct: 1 } },
      { title: "Protocole Homme à la Mer", content: "1. Crier « Homme à la mer ! » 2. Lancer la bouée 3. Désigner un veilleur 4. Manœuvre de Boutakov 5. Alerter le COSEM canal 16.", quiz: { q: "Quelle est la première action lors d'un homme à la mer ?", options: ["Plonger", "Crier l'alerte", "Appeler les secours", "Arrêter le moteur"], correct: 1 } },
      { title: "Lecture de la météo marine", content: "Comprendre les bulletins BMS : force du vent (Beaufort), état de la mer, visibilité. Ne jamais sortir au-dessus de force 6.", quiz: { q: "À partir de quelle force Beaufort est-il interdit de sortir ?", options: ["Force 4", "Force 5", "Force 6", "Force 8"], correct: 2 } },
    ],
  },
  {
    id: "navigation", title: "Navigation & Pilotage", icon: "🧭", category: "navigation",
    steps: [
      { title: "Lecture du compas et du GPS", content: "Le compas magnétique donne le cap. Le GPS donne la position. Toujours vérifier la déviation du compas avec des amers connus.", quiz: { q: "Que donne le compas magnétique ?", options: ["La vitesse", "La position", "Le cap", "La profondeur"], correct: 2 } },
      { title: "Navigation côtière", content: "Utiliser les amers (phares, caps, balises) pour se positionner par relèvement. La méthode des 3 relèvements donne une position fiable.", quiz: { q: "Combien de relèvements faut-il pour une position fiable ?", options: ["1", "2", "3", "5"], correct: 2 } },
      { title: "Gestion des courants", content: "Les courants du Sénégal : courant des Canaries (Nord-Sud, froid) et contre-courant équatorial. Impact direct sur la route et la consommation.", quiz: { q: "Le courant des Canaries va dans quelle direction ?", options: ["Sud-Nord", "Nord-Sud", "Est-Ouest", "Ouest-Est"], correct: 1 } },
    ],
  },
  {
    id: "certification", title: "Certification & Réglementation", icon: "📜", category: "certification",
    steps: [
      { title: "Permis de pêche artisanale", content: "Délivré par la DPSP. Nécessite : carte d'identité, certificat médical, formation ENFM ou équivalent, pirogue immatriculée.", quiz: { q: "Qui délivre le permis de pêche artisanale ?", options: ["La Mairie", "La DPSP", "L'ENFM", "Le Port"], correct: 1 } },
      { title: "Zones de pêche autorisées", content: "ZEE sénégalaise : 200 milles nautiques. Zone artisanale : jusqu'à 6 milles. Zone industrielle : au-delà de 6 milles. Zones de repos biologique.", quiz: { q: "La zone artisanale s'étend jusqu'à combien de milles ?", options: ["3 milles", "6 milles", "12 milles", "200 milles"], correct: 1 } },
      { title: "Tailles minimales de capture", content: "Thiof/Mérou : 40cm. Dorade : 18cm. Crevette : 6cm. Langouste : 20cm carapace. Amendes lourdes en cas de non-respect.", quiz: { q: "Quelle est la taille minimale du Thiof ?", options: ["20cm", "30cm", "40cm", "50cm"], correct: 2 } },
    ],
  },
];

// ─── Main Component ──────────────────────────────────────────
export default function FormationScene() {
  const [activeModule, setActiveModule] = useState<TrainingModule | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [totalQuizzes, setTotalQuizzes] = useState(0);
  const [boatScenario, setBoatScenario] = useState<"calme" | "houle" | "tempete">("calme");
  const [activeTab, setActiveTab] = useState("classroom");

  const handleQuizAnswer = (index: number) => {
    if (quizAnswer !== null || !activeModule) return;
    setQuizAnswer(index);
    setTotalQuizzes(p => p + 1);
    if (index === activeModule.steps[currentStep].quiz?.correct) setScore(p => p + 1);
  };

  const nextStep = () => {
    if (!activeModule) return;
    setQuizAnswer(null);
    if (currentStep < activeModule.steps.length - 1) {
      setCurrentStep(p => p + 1);
    } else {
      setActiveModule(null);
      setCurrentStep(0);
    }
  };

  const resetAll = () => {
    setActiveModule(null);
    setCurrentStep(0);
    setQuizAnswer(null);
    setScore(0);
    setTotalQuizzes(0);
  };

  return (
    <div className="p-4 md:p-6 space-y-4 bg-background min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />Formation & Simulation 3D
          </h1>
          <p className="text-sm text-muted-foreground">Formez-vous par l'expérience immersive — Sécurité, Navigation, Certification</p>
        </div>
        {totalQuizzes > 0 && (
          <Badge className="bg-primary/10 text-primary">Score: {score}/{totalQuizzes}</Badge>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="classroom">🏫 Classe</TabsTrigger>
          <TabsTrigger value="simulator">🚢 Simulateur</TabsTrigger>
          <TabsTrigger value="training">📚 Modules</TabsTrigger>
        </TabsList>

        {/* Virtual Classroom */}
        <TabsContent value="classroom" className="space-y-4">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div style={{ height: "350px" }}>
                <VirtualClassroom3D lessonTitle={activeModule?.steps[currentStep]?.title || "Bienvenue en classe\nSélectionnez un module"} />
              </div>
            </CardContent>
          </Card>
          {activeModule && (
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-foreground">{activeModule.icon} {activeModule.steps[currentStep].title}</h3>
                  <Badge variant="outline">Étape {currentStep + 1}/{activeModule.steps.length}</Badge>
                </div>
                <Progress value={((currentStep + 1) / activeModule.steps.length) * 100} className="h-2" />
                <p className="text-sm text-muted-foreground">{activeModule.steps[currentStep].content}</p>

                {activeModule.steps[currentStep].quiz && (
                  <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                    <p className="text-sm font-medium text-foreground">🧠 {activeModule.steps[currentStep].quiz.q}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {activeModule.steps[currentStep].quiz.options.map((opt, i) => (
                        <button key={i} onClick={() => handleQuizAnswer(i)}
                          disabled={quizAnswer !== null}
                          className={`text-left text-sm rounded-lg border p-2 transition-all ${
                            quizAnswer === null ? "hover:border-primary/50 hover:bg-primary/5" :
                            i === activeModule.steps[currentStep].quiz!.correct ? "bg-emerald-50 border-emerald-300" :
                            quizAnswer === i ? "bg-red-50 border-red-300" : "opacity-50"
                          }`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                    {quizAnswer !== null && (
                      <p className={`text-xs font-medium ${quizAnswer === activeModule.steps[currentStep].quiz!.correct ? "text-emerald-600" : "text-red-600"}`}>
                        {quizAnswer === activeModule.steps[currentStep].quiz!.correct ? "✅ Correct !" : "❌ Incorrect"}
                      </p>
                    )}
                  </div>
                )}

                <Button onClick={nextStep} disabled={activeModule.steps[currentStep].quiz && quizAnswer === null}>
                  {currentStep < activeModule.steps.length - 1 ? "Étape suivante" : "Terminer le module"}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Boat Simulator */}
        <TabsContent value="simulator" className="space-y-4">
          <div className="flex gap-2 mb-2">
            {([["calme", "🌊 Mer calme"], ["houle", "🌊 Houle"], ["tempete", "⛈️ Tempête"]] as const).map(([key, label]) => (
              <Button key={key} size="sm" variant={boatScenario === key ? "default" : "outline"} onClick={() => setBoatScenario(key)}>
                {label}
              </Button>
            ))}
          </div>
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div style={{ height: "400px" }}>
                <BoatSimulator3D scenario={boatScenario} />
              </div>
              <div className="p-3 bg-muted/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ship className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">
                      {boatScenario === "calme" ? "Mer calme — Formation de base" : boatScenario === "houle" ? "Houle modérée — Exercice d'équilibre" : "Tempête — Protocole d'urgence"}
                    </span>
                  </div>
                  <Badge className={boatScenario === "tempete" ? "bg-red-100 text-red-700" : boatScenario === "houle" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}>
                    {boatScenario === "tempete" ? "Force 7" : boatScenario === "houle" ? "Force 4" : "Force 2"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { icon: LifeBuoy, title: "Gilets vérifiés", value: "6/6", color: "text-emerald-600" },
              { icon: AlertTriangle, title: "Fusées de détresse", value: "4 disponibles", color: "text-amber-600" },
              { icon: Compass, title: "Compas vérifié", value: "Déviation: 2°", color: "text-blue-600" },
            ].map((item, i) => (
              <Card key={i}>
                <CardContent className="p-3 flex items-center gap-3">
                  <item.icon className={`h-8 w-8 ${item.color}`} />
                  <div>
                    <p className="text-xs text-muted-foreground">{item.title}</p>
                    <p className="text-sm font-bold text-foreground">{item.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Training Modules */}
        <TabsContent value="training" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {trainingModules.map((mod) => (
              <motion.div key={mod.id} whileHover={{ scale: 1.02 }}>
                <Card className={`cursor-pointer transition-colors h-full ${activeModule?.id === mod.id ? "border-primary" : "hover:border-primary/50"}`}
                  onClick={() => { setActiveModule(mod); setCurrentStep(0); setQuizAnswer(null); setActiveTab("classroom"); }}>
                  <CardContent className="p-5">
                    <div className="text-3xl mb-3">{mod.icon}</div>
                    <h3 className="font-bold text-foreground">{mod.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{mod.steps.length} étapes avec quiz</p>
                    <Badge variant="outline" className="mt-2">{mod.category}</Badge>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {totalQuizzes > 0 && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Progression globale</p>
                    <p className="text-xs text-muted-foreground">{score}/{totalQuizzes} réponses correctes</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{totalQuizzes > 0 ? Math.round((score / totalQuizzes) * 100) : 0}%</p>
                    <Button size="sm" variant="outline" onClick={resetAll}><RotateCcw className="h-3 w-3 mr-1" />Reset</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
