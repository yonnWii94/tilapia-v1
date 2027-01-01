import { useState, useRef, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sky, Text, Float, Environment } from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  MessageSquare, User, Mic, MicOff, ChevronRight, RotateCcw, CheckCircle2,
  Star, Briefcase, Award, Clock, Volume2, Building2, Users,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ─── 3D Office Environment ──────────────────────────────────
function OfficeFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#d4c4a8" roughness={0.8} />
    </mesh>
  );
}

function Desk() {
  return (
    <group position={[0, 0, -1]}>
      {/* Table top */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[2.5, 0.06, 1.2]} />
        <meshStandardMaterial color="#5c3d2e" roughness={0.5} />
      </mesh>
      {/* Legs */}
      {[[-1.1, 0.375, -0.5], [1.1, 0.375, -0.5], [-1.1, 0.375, 0.5], [1.1, 0.375, 0.5]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} castShadow>
          <boxGeometry args={[0.06, 0.75, 0.06]} />
          <meshStandardMaterial color="#3d2b1f" />
        </mesh>
      ))}
      {/* Laptop */}
      <group position={[-0.5, 0.8, -0.1]}>
        <mesh><boxGeometry args={[0.5, 0.02, 0.35]} /><meshStandardMaterial color="#333" metalness={0.8} /></mesh>
        <mesh position={[0, 0.18, -0.17]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[0.5, 0.3, 0.02]} />
          <meshStandardMaterial color="#1a1a2e" emissive="#2563eb" emissiveIntensity={0.3} />
        </mesh>
      </group>
      {/* Papers */}
      <mesh position={[0.5, 0.79, 0.1]}>
        <boxGeometry args={[0.3, 0.01, 0.4]} />
        <meshStandardMaterial color="#f5f5f0" />
      </mesh>
      {/* Coffee cup */}
      <mesh position={[0.9, 0.82, -0.3]}>
        <cylinderGeometry args={[0.04, 0.035, 0.1, 16]} />
        <meshStandardMaterial color="#f5f5f0" />
      </mesh>
    </group>
  );
}

function InterviewerAvatar({ speaking }: { speaking: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = 0.02 + (speaking ? Math.sin(clock.getElapsedTime() * 4) * 0.01 : 0);
    }
  });
  return (
    <group ref={ref} position={[0, 0, -2.2]}>
      {/* Chair */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.5, 1, 0.5]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
      <mesh position={[0, 1.1, -0.23]}>
        <boxGeometry args={[0.5, 0.7, 0.06]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
      {/* Body */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <boxGeometry args={[0.45, 0.6, 0.25]} />
        <meshStandardMaterial color="#1e3a5f" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#c68642" />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.06, 1.73, 0.16]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
      <mesh position={[0.06, 1.73, 0.16]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
      {/* Mouth indicator when speaking */}
      {speaking && (
        <mesh position={[0, 1.65, 0.17]}>
          <boxGeometry args={[0.08, 0.02, 0.01]} />
          <meshStandardMaterial color="#8b4513" />
        </mesh>
      )}
      {/* Name plate */}
      <Float speed={1} floatIntensity={0.1}>
        <Text position={[0, 2.1, 0]} fontSize={0.12} color="#1e3a5f" font={undefined} anchorX="center">
          RECRUTEUR
        </Text>
      </Float>
    </group>
  );
}

function OfficeWalls() {
  return (
    <group>
      {/* Back wall */}
      <mesh position={[0, 2, -4]}>
        <boxGeometry args={[20, 4, 0.2]} />
        <meshStandardMaterial color="#e8e0d0" />
      </mesh>
      {/* Window frame */}
      <mesh position={[0, 2.5, -3.89]}>
        <boxGeometry args={[3, 2, 0.05]} />
        <meshStandardMaterial color="#87ceeb" transparent opacity={0.4} />
      </mesh>
      {/* Painting */}
      <mesh position={[-3, 2.5, -3.89]}>
        <boxGeometry args={[1.5, 1, 0.05]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      {/* Side walls */}
      <mesh position={[-5, 2, 0]}>
        <boxGeometry args={[0.2, 4, 10]} />
        <meshStandardMaterial color="#e0d8c8" />
      </mesh>
      <mesh position={[5, 2, 0]}>
        <boxGeometry args={[0.2, 4, 10]} />
        <meshStandardMaterial color="#e0d8c8" />
      </mesh>
      {/* Plant */}
      <mesh position={[3.5, 0.4, -3]}>
        <cylinderGeometry args={[0.15, 0.12, 0.5, 8]} />
        <meshStandardMaterial color="#6b4423" />
      </mesh>
      <mesh position={[3.5, 1, -3]}>
        <sphereGeometry args={[0.35, 8, 8]} />
        <meshStandardMaterial color="#2d5a27" />
      </mesh>
      {/* Bookshelf */}
      <mesh position={[4, 1.5, -3]}>
        <boxGeometry args={[0.8, 2.5, 0.4]} />
        <meshStandardMaterial color="#5c3d2e" />
      </mesh>
      {[0.5, 1, 1.5, 2].map((y, i) => (
        <mesh key={i} position={[4, y, -3]}>
          <boxGeometry args={[0.7, 0.2, 0.3]} />
          <meshStandardMaterial color={["#ef4444", "#3b82f6", "#22c55e", "#f59e0b"][i]} />
        </mesh>
      ))}
    </group>
  );
}

function CandidateChair() {
  return (
    <group position={[0, 0, 1.5]}>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.5, 0.8, 0.5]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>
      <mesh position={[0, 0.9, -0.23]}>
        <boxGeometry args={[0.5, 0.5, 0.06]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>
    </group>
  );
}

function InterviewScene3D({ speaking }: { speaking: boolean }) {
  return (
    <Canvas camera={{ position: [2, 2.5, 4], fov: 50 }} shadows>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 8, 5]} intensity={0.8} castShadow />
      <pointLight position={[-2, 3, 0]} intensity={0.4} color="#ffd700" />
      
      <OfficeFloor />
      <OfficeWalls />
      <Desk />
      <InterviewerAvatar speaking={speaking} />
      <CandidateChair />
      <OrbitControls
        target={[0, 1.2, -1]}
        maxPolarAngle={Math.PI / 2.2}
        minDistance={2}
        maxDistance={8}
        enablePan={false}
      />
    </Canvas>
  );
}

// ─── Data ────────────────────────────────────────────────────
interface Question {
  id: number;
  text: string;
  options: { text: string; score: number; feedback: string }[];
}

interface InterviewScenario {
  id: string;
  title: string;
  role: string;
  company: string;
  description: string;
  difficulty: string;
  avatar: string;
  questions: Question[];
}

const scenarios: InterviewScenario[] = [
  {
    id: "patron",
    title: "Recrutement Patron de Pêche",
    role: "Patron de Pêche Artisanale",
    company: "Coopérative de Kayar",
    description: "Entretien pour devenir patron d'une pirogue motorisée de 12m avec 6 membres d'équipage.",
    difficulty: "Intermédiaire",
    avatar: "👨‍✈️",
    questions: [
      { id: 1, text: "Bonjour. Parlez-moi de votre expérience en mer et pourquoi vous souhaitez devenir patron de pêche.", options: [
        { text: "J'ai 8 ans d'expérience comme matelot à Kayar. J'ai appris la navigation, la gestion d'équipage et les techniques de pêche durable auprès de mon père.", score: 95, feedback: "Excellente réponse ! Progression naturelle et ancrage local fort." },
        { text: "Je pêche depuis longtemps et je veux gagner plus d'argent en dirigeant ma propre pirogue.", score: 40, feedback: "La motivation financière seule n'est pas suffisante." },
        { text: "J'ai suivi une formation à l'ENFM et j'ai navigué sur différentes pirogues le long de la Petite Côte.", score: 75, feedback: "Bon profil académique, mais ajoutez des détails sur l'expérience pratique." },
      ]},
      { id: 2, text: "Comment gérez-vous la sécurité de votre équipage par mauvais temps ?", options: [
        { text: "Je vérifie la météo sur l'application avant de sortir, j'ai un gilet pour chacun, et je connais les protocoles de la DPSP pour les alertes VHF.", score: 95, feedback: "Approche moderne et responsable de la sécurité." },
        { text: "Quand la mer est forte, on reste au port. C'est simple.", score: 50, feedback: "Prudent mais incomplet. Que faites-vous si le temps change en mer ?" },
        { text: "On a l'habitude de la mer, les pêcheurs sénégalais sont courageux.", score: 20, feedback: "Dangereux ! La bravoure ne remplace pas les mesures de sécurité." },
      ]},
      { id: 3, text: "Quelle est votre stratégie pour trouver les bancs de poissons ?", options: [
        { text: "Je combine les techniques traditionnelles — observation des oiseaux, couleur de l'eau — avec le GPS et le sondeur.", score: 90, feedback: "Excellent mélange de savoir traditionnel et technologie moderne." },
        { text: "Je suis les autres pirogues quand elles trouvent du poisson.", score: 30, feedback: "Manque d'initiative. Un patron doit trouver lui-même les zones." },
        { text: "J'utilise uniquement le sondeur et les données satellites.", score: 65, feedback: "Bonne utilisation tech, mais les techniques traditionnelles restent précieuses." },
      ]},
      { id: 4, text: "Comment répartissez-vous les revenus avec l'équipage ?", options: [
        { text: "Système traditionnel : 1/3 pirogue, 1/3 moteur/carburant, 1/3 équipage selon ancienneté.", score: 85, feedback: "Vous connaissez bien le système traditionnel." },
        { text: "Je prends 50% et le reste est pour l'équipage.", score: 15, feedback: "Injuste et source de conflits." },
        { text: "Système transparent avec caisse commune pour réparations, puis partage équitable documenté.", score: 95, feedback: "Excellente approche moderne et transparente !" },
      ]},
      { id: 5, text: "Que feriez-vous si vous découvrez que des membres pratiquent la pêche illégale ?", options: [
        { text: "J'arrête immédiatement, je rappelle la réglementation et je signale à la coopérative.", score: 95, feedback: "Attitude responsable et conforme. Bravo !" },
        { text: "Si ça rapporte plus, on continue discrètement.", score: 0, feedback: "Inacceptable ! Sanctions et destruction des ressources." },
        { text: "Je leur dis d'arrêter mais je ne signale pas car ce sont mes amis.", score: 35, feedback: "Vous arrêtez la pratique, c'est bien, mais ne pas signaler reste problématique." },
      ]},
    ],
  },
  {
    id: "mareyeur",
    title: "Embauche Commercial Mareyeur",
    role: "Commercial Export",
    company: "Sénégal Seafood SA",
    description: "Entretien pour un poste de commercial export spécialisé dans les produits de la mer vers l'Europe.",
    difficulty: "Avancé",
    avatar: "👩‍💼",
    questions: [
      { id: 1, text: "Quels marchés européens viseriez-vous en priorité ?", options: [
        { text: "L'Espagne et l'Italie pour la crevette et le poulpe, la France pour le thon et la dorade.", score: 90, feedback: "Bonne connaissance des marchés." },
        { text: "Tous les pays d'Europe, il faut vendre partout.", score: 25, feedback: "Trop vague. Stratégie ciblée nécessaire." },
        { text: "Le Japon pour le thon de qualité sashimi.", score: 60, feedback: "Intéressant mais la question portait sur l'Europe." },
      ]},
      { id: 2, text: "Comment garantissez-vous la conformité aux normes sanitaires européennes ?", options: [
        { text: "Certification HACCP, traçabilité complète, contrôle IoT des températures, audits vétérinaires.", score: 95, feedback: "Réponse complète et professionnelle." },
        { text: "On s'assure que le poisson est frais quand il part.", score: 20, feedback: "Très insuffisant pour le marché européen." },
        { text: "On travaille avec un transitaire qui gère les certifications.", score: 55, feedback: "Déléguer c'est bien, mais comprenez les exigences vous-même." },
      ]},
      { id: 3, text: "Un client européen se plaint d'un lot non conforme. Comment réagissez-vous ?", options: [
        { text: "Je contacte le client immédiatement, organise le remplacement, lance une enquête interne.", score: 95, feedback: "Gestion de crise exemplaire." },
        { text: "Je conteste la réclamation car notre poisson est toujours frais.", score: 10, feedback: "Attitude destructrice de la relation." },
        { text: "J'offre une réduction sur la prochaine commande.", score: 50, feedback: "Geste commercial bien, mais résolvez le problème de fond." },
      ]},
    ],
  },
  {
    id: "technicien",
    title: "Poste Technicien Aquaculture",
    role: "Technicien Pisciculture",
    company: "AquaSen — Casamance",
    description: "Recrutement pour gérer un bassin d'élevage de tilapia en Casamance.",
    difficulty: "Débutant",
    avatar: "🧑‍🔬",
    questions: [
      { id: 1, text: "Que savez-vous de l'aquaculture au Sénégal ?", options: [
        { text: "Le Sénégal développe l'aquaculture depuis le PSE. Tilapia et poisson-chat sont prioritaires.", score: 90, feedback: "Excellente connaissance du contexte." },
        { text: "J'aime les poissons et je veux travailler dehors.", score: 20, feedback: "Trop simpliste." },
        { text: "J'ai étudié la biologie marine à l'UCAD.", score: 70, feedback: "Bon profil mais soyez plus spécifique." },
      ]},
      { id: 2, text: "Comment surveillez-vous la qualité de l'eau dans un bassin de tilapia ?", options: [
        { text: "Mesure quotidienne du pH (6.5-8.5), oxygène dissous (>5mg/L), température (25-30°C), ammoniaque.", score: 95, feedback: "Réponse technique parfaite !" },
        { text: "Je regarde si l'eau est claire.", score: 30, feedback: "L'observation visuelle ne suffit pas." },
        { text: "On change l'eau régulièrement.", score: 45, feedback: "Incomplet. Diagnostiquez avant de traiter." },
      ]},
    ],
  },
  {
    id: "logistique",
    title: "Responsable Logistique Port",
    role: "Chef de Quai Export",
    company: "Port Autonome de Dakar",
    description: "Entretien pour gérer les flux de conteneurs réfrigérés et l'organisation des quais de pêche.",
    difficulty: "Avancé",
    avatar: "🏗️",
    questions: [
      { id: 1, text: "Comment optimisez-vous le flux des conteneurs réfrigérés au port ?", options: [
        { text: "Planification FIFO avec suivi IoT des températures, coordination douanes/transitaires via plateforme numérique.", score: 95, feedback: "Vision moderne et intégrée de la logistique portuaire." },
        { text: "On charge les conteneurs quand les camions arrivent.", score: 25, feedback: "Pas de planification, risques de rupture de la chaîne du froid." },
        { text: "On priorise les conteneurs export car ils rapportent plus.", score: 55, feedback: "L'export est important mais la gestion doit être globale." },
      ]},
      { id: 2, text: "Un conteneur réfrigéré tombe en panne à 3h du matin. Que faites-vous ?", options: [
        { text: "Activation du protocole d'urgence : transfert vers conteneur de secours, relevé de température, signalement à l'assureur et au client.", score: 95, feedback: "Gestion de crise exemplaire avec traçabilité complète." },
        { text: "J'attends le matin pour appeler le technicien.", score: 10, feedback: "Inacceptable ! Les produits seront perdus." },
        { text: "Je fais venir un électricien pour réparer.", score: 50, feedback: "Bien mais le transfert est prioritaire pour sauver les produits." },
      ]},
      { id: 3, text: "Comment assurez-vous la traçabilité des lots du quai à l'export ?", options: [
        { text: "Code-barres unique par lot, scan à chaque étape, plateforme centralisée avec horodatage et photos.", score: 95, feedback: "Système de traçabilité complet et conforme aux normes internationales." },
        { text: "Chaque lot a un numéro écrit sur le carton.", score: 30, feedback: "Méthode obsolète, risques d'erreur élevés." },
        { text: "Le transitaire gère la traçabilité.", score: 45, feedback: "Vous devez maîtriser votre propre traçabilité." },
      ]},
    ],
  },
  {
    id: "douanier",
    title: "Agent de Contrôle Maritime",
    role: "Inspecteur DPSP",
    company: "Direction de la Protection et Surveillance des Pêches",
    description: "Recrutement pour le contrôle des activités de pêche et la lutte contre la pêche INN.",
    difficulty: "Expert",
    avatar: "⚓",
    questions: [
      { id: 1, text: "Qu'est-ce que la pêche INN et comment la combattez-vous ?", options: [
        { text: "Illicite, Non déclarée, Non réglementée. Patrouilles VMS, contrôles au débarquement, coopération sous-régionale CSRP.", score: 95, feedback: "Maîtrise complète du cadre réglementaire." },
        { text: "C'est quand les gens pêchent sans autorisation.", score: 30, feedback: "Définition incomplète. La INN est bien plus large." },
        { text: "On surveille les bateaux étrangers qui pêchent dans nos eaux.", score: 60, feedback: "Partie du problème mais la INN inclut aussi la pêche nationale non conforme." },
      ]},
      { id: 2, text: "Vous arraisonnez un chalutier étranger en zone interdite. Quelle procédure ?", options: [
        { text: "Identification VHF, montée à bord, vérification licence/journaux de pêche, PV de constatation, escorte au port, saisie conservatoire.", score: 95, feedback: "Procédure parfaite conforme au code de la pêche." },
        { text: "On les avertit et on les laisse partir.", score: 10, feedback: "Aucune dissuasion. L'infraction se répétera." },
        { text: "Je photographie le bateau et je transmets au poste.", score: 45, feedback: "Documentation utile mais l'arraisonnement est obligatoire." },
      ]},
    ],
  },
];

// ─── Main Component ──────────────────────────────────────────
export default function SimulateurEntretien() {
  const [selectedScenario, setSelectedScenario] = useState<InterviewScenario | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ questionId: number; score: number; feedback: string }[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastFeedback, setLastFeedback] = useState("");
  const [lastScore, setLastScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Simulate speaking animation when new question appears
  useEffect(() => {
    if (selectedScenario && !showFeedback && !isFinished) {
      setIsSpeaking(true);
      const t = setTimeout(() => setIsSpeaking(false), 3000);
      return () => clearTimeout(t);
    }
  }, [currentQuestion, selectedScenario, showFeedback, isFinished]);

  const handleAnswer = (optionIndex: number) => {
    if (!selectedScenario) return;
    const q = selectedScenario.questions[currentQuestion];
    const option = q.options[optionIndex];
    setAnswers((prev) => [...prev, { questionId: q.id, score: option.score, feedback: option.feedback }]);
    setLastFeedback(option.feedback);
    setLastScore(option.score);
    setShowFeedback(true);
  };

  const nextQuestion = () => {
    setShowFeedback(false);
    if (selectedScenario && currentQuestion < selectedScenario.questions.length - 1) {
      setCurrentQuestion((p) => p + 1);
    } else {
      setIsFinished(true);
    }
  };

  const reset = () => {
    setSelectedScenario(null);
    setCurrentQuestion(0);
    setAnswers([]);
    setShowFeedback(false);
    setIsFinished(false);
  };

  const totalScore = answers.length > 0 ? Math.round(answers.reduce((s, a) => s + a.score, 0) / answers.length) : 0;

  // ─── Scenario Selection ──────────────────
  if (!selectedScenario) {
    return (
      <div className="p-4 md:p-6 space-y-6 bg-background min-h-screen">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-primary" />Simulateur d'Entretien 3D
          </h1>
          <p className="text-sm text-muted-foreground">Préparez-vous aux entretiens du secteur halieutique dans un bureau virtuel immersif</p>
        </div>

        {/* 3D Preview */}
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div style={{ height: "220px" }}>
              <InterviewScene3D speaking={false} />
            </div>
            <div className="p-3 bg-muted/50 text-center">
              <p className="text-xs text-muted-foreground">Environnement 3D interactif — Sélectionnez un scénario pour commencer</p>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenarios.map((s) => (
            <motion.div key={s.id} whileHover={{ scale: 1.02 }}>
              <Card className="cursor-pointer hover:border-primary/50 transition-colors h-full" onClick={() => setSelectedScenario(s)}>
                <CardContent className="p-5">
                  <div className="text-4xl mb-3">{s.avatar}</div>
                  <h3 className="font-bold text-foreground">{s.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{s.description}</p>
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <Badge variant="outline">{s.role}</Badge>
                    <Badge className={s.difficulty === "Débutant" ? "bg-emerald-100 text-emerald-700" : s.difficulty === "Intermédiaire" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}>{s.difficulty}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{s.company} — {s.questions.length} questions</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // ─── Results ──────────────────
  if (isFinished) {
    const grade = totalScore >= 80 ? "Excellent" : totalScore >= 60 ? "Bien" : totalScore >= 40 ? "Moyen" : "Insuffisant";
    return (
      <div className="p-4 md:p-6 bg-background min-h-screen flex items-center justify-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Card className="max-w-lg w-full">
            <CardContent className="p-8 text-center space-y-4">
              <div className="text-5xl">{totalScore >= 80 ? "🎉" : totalScore >= 60 ? "👍" : "📚"}</div>
              <h2 className="text-2xl font-bold text-foreground">Entretien Terminé</h2>
              <p className="text-muted-foreground">{selectedScenario.title} — {selectedScenario.company}</p>
              <div className="py-4">
                <p className="text-5xl font-bold text-primary">{totalScore}%</p>
                <Badge className={totalScore >= 80 ? "bg-emerald-100 text-emerald-700" : totalScore >= 60 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}>{grade}</Badge>
              </div>
              <div className="space-y-2 text-left">
                {answers.map((a, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className={`h-2 w-2 rounded-full shrink-0 ${a.score >= 80 ? "bg-emerald-500" : a.score >= 50 ? "bg-amber-500" : "bg-red-500"}`} />
                    <span className="text-muted-foreground">Q{i + 1}: {a.score}% — {a.feedback.substring(0, 60)}...</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-4">
                <Button onClick={reset} variant="outline" className="flex-1"><RotateCcw className="h-4 w-4 mr-1" />Recommencer</Button>
                <Button onClick={reset} className="flex-1"><ChevronRight className="h-4 w-4 mr-1" />Autre scénario</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // ─── Interview in progress ──────────────────
  const q = selectedScenario.questions[currentQuestion];

  return (
    <div className="p-4 md:p-6 bg-background min-h-screen">
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">{selectedScenario.title}</h2>
            <p className="text-xs text-muted-foreground">{selectedScenario.company}</p>
          </div>
          <Badge variant="outline">Question {currentQuestion + 1}/{selectedScenario.questions.length}</Badge>
        </div>
        <Progress value={((currentQuestion + (showFeedback ? 1 : 0)) / selectedScenario.questions.length) * 100} className="h-2" />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* 3D Scene */}
          <div className="lg:col-span-2">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div style={{ height: "320px" }}>
                  <InterviewScene3D speaking={isSpeaking} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat */}
          <div className="lg:col-span-3">
            <Card className="h-full">
              <CardContent className="p-6 h-full flex flex-col">
                {/* Recruiter bubble */}
                <div className="flex items-start gap-4 mb-6">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl shrink-0">
                    {selectedScenario.avatar}
                  </div>
                  <div className="bg-muted rounded-2xl rounded-tl-none p-4 flex-1">
                    <p className="text-sm font-medium text-foreground">{q.text}</p>
                    {isSpeaking && (
                      <div className="flex gap-1 mt-2">
                        {[0, 1, 2].map(i => (
                          <motion.div key={i} className="h-1.5 w-1.5 rounded-full bg-primary" animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, delay: i * 0.15, duration: 0.6 }} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Options / Feedback */}
                <AnimatePresence mode="wait">
                  {!showFeedback ? (
                    <motion.div key="options" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3 flex-1">
                      {q.options.map((opt, i) => (
                        <motion.button key={i} whileHover={{ scale: 1.01 }}
                          onClick={() => handleAnswer(i)}
                          className="w-full text-left rounded-xl border border-border p-4 hover:border-primary/50 hover:bg-primary/5 transition-all"
                        >
                          <div className="flex items-start gap-3">
                            <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                              {String.fromCharCode(65 + i)}
                            </div>
                            <p className="text-sm text-foreground">{opt.text}</p>
                          </div>
                        </motion.button>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div key="feedback" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                      <div className={`rounded-xl p-4 ${lastScore >= 80 ? "bg-emerald-50 border border-emerald-200" : lastScore >= 50 ? "bg-amber-50 border border-amber-200" : "bg-red-50 border border-red-200"}`}>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">{lastScore >= 80 ? "✅" : lastScore >= 50 ? "⚠️" : "❌"}</span>
                          <span className="font-bold text-sm">{lastScore}% — {lastScore >= 80 ? "Excellente réponse" : lastScore >= 50 ? "Réponse acceptable" : "Réponse insuffisante"}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{lastFeedback}</p>
                      </div>
                      <Button onClick={nextQuestion} className="mt-4">
                        {currentQuestion < selectedScenario.questions.length - 1 ? "Question suivante" : "Voir les résultats"}
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
