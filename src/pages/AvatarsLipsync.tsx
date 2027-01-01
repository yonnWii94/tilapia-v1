import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, Play, Award, Sparkles, GraduationCap, Mic, Volume2, Brain } from "lucide-react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useRef } from "react";
import type { Mesh } from "three";

function TalkingHead({ talking }: { talking: boolean }) {
  const head = useRef<Mesh>(null);
  const mouth = useRef<Mesh>(null);
  useFrame((state) => {
    if (head.current) {
      head.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.15;
    }
    if (mouth.current && talking) {
      const s = 0.3 + Math.abs(Math.sin(state.clock.elapsedTime * 8)) * 0.4;
      mouth.current.scale.y = s;
    } else if (mouth.current) {
      mouth.current.scale.y = 0.2;
    }
  });
  return (
    <group>
      {/* Head */}
      <mesh ref={head} position={[0, 0, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#fbbf8a" />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.3, 0.2, 0.85]}><sphereGeometry args={[0.1, 16, 16]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <mesh position={[0.3, 0.2, 0.85]}><sphereGeometry args={[0.1, 16, 16]} /><meshStandardMaterial color="#1e293b" /></mesh>
      {/* Mouth */}
      <mesh ref={mouth} position={[0, -0.3, 0.85]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#7f1d1d" />
      </mesh>
    </group>
  );
}

const cours = [
  { id: 1, titre: "Sécurité en mer — Niveau 1", duree: "25 min", progression: 65, badge: "Sauveteur Junior" },
  { id: 2, titre: "Premiers secours à bord", duree: "40 min", progression: 30, badge: "Premier Secours" },
  { id: 3, titre: "Réglementation pêche DPM", duree: "20 min", progression: 100, badge: "Légal Pro" },
  { id: 4, titre: "Engins de pêche durables", duree: "35 min", progression: 0, badge: "Éco-Pêcheur" },
];

export default function AvatarsLipsync() {
  const [talking, setTalking] = useState(false);
  const [cours_, setCours] = useState<number | null>(null);

  const playLesson = (id: number) => {
    setCours(id);
    setTalking(true);
    setTimeout(() => setTalking(false), 5000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />TTS + Visèmes Morph Targets</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><MessageSquare className="h-8 w-8" /> Avatars Lipsync & Formation Immersive</h1>
            <p className="text-white/90 max-w-2xl">
              Avatars 3D parlants avec synchronisation labiale automatique. Adaptés aux pêcheurs avec faible alphabétisation,
              écoles de pêche, sensibilisation grand public.
            </p>
          </div>
        </div>

        <Tabs defaultValue="avatar">
          <TabsList className="mb-6">
            <TabsTrigger value="avatar">🤖 Avatar 3D</TabsTrigger>
            <TabsTrigger value="cours">📚 Cours</TabsTrigger>
            <TabsTrigger value="badges">🏆 Mes Badges</TabsTrigger>
          </TabsList>

          <TabsContent value="avatar">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-white">
                <CardContent className="p-3">
                  <div className="h-[400px] rounded-xl bg-gradient-to-br from-purple-100 to-pink-100">
                    <Canvas camera={{ position: [0, 0, 3.5] }}>
                      <ambientLight intensity={0.6} />
                      <directionalLight position={[5, 5, 5]} intensity={0.8} />
                      <TalkingHead talking={talking} />
                      <OrbitControls enableZoom={false} />
                    </Canvas>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardHeader><CardTitle>Formateur virtuel "Aïda"</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm">Choisissez une leçon. L'avatar la délivre vocalement avec lipsync automatique en wolof, français ou anglais.</p>
                  <div className="flex gap-2 flex-wrap">
                    {["🇸🇳 Wolof", "🇫🇷 Français", "🇬🇧 English"].map((l) => (
                      <Badge key={l} variant="outline">{l}</Badge>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {["Bienvenue dans la formation sécurité en mer", "Aujourd'hui : utilisation du gilet de sauvetage", "Quiz interactif à la fin de la leçon"].map((m, i) => (
                      <div key={i} className="rounded-lg bg-muted/50 p-2 text-sm flex items-start gap-2">
                        <Volume2 className="h-4 w-4 text-purple-600 mt-0.5" /><span>{m}</span>
                      </div>
                    ))}
                  </div>
                  <Button onClick={() => { setTalking(true); setTimeout(() => setTalking(false), 4000); }} className="w-full bg-gradient-to-r from-purple-600 to-pink-500">
                    <Mic className="mr-2 h-4 w-4" /> {talking ? "🗣️ Parle..." : "Faire parler l'avatar"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="cours" className="space-y-3">
            {cours.map((c) => (
              <Card key={c.id} className="bg-white">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold flex items-center gap-2"><GraduationCap className="h-4 w-4 text-purple-600" />{c.titre}</p>
                      <p className="text-xs text-muted-foreground">{c.duree} · Badge : {c.badge}</p>
                    </div>
                    <Button size="sm" onClick={() => playLesson(c.id)} className="bg-gradient-to-r from-purple-600 to-pink-500">
                      <Play className="h-3 w-3 mr-1" />{c.progression === 100 ? "Revoir" : c.progression > 0 ? "Reprendre" : "Démarrer"}
                    </Button>
                  </div>
                  <Progress value={c.progression} className="h-2" />
                  <p className="text-xs text-right mt-1">{c.progression}%</p>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="badges">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { icon: "🏅", nom: "Légal Pro", date: "15 mars 2024" },
                { icon: "🚧", nom: "Sécurité Avancée", date: "En cours" },
                { icon: "🌊", nom: "Éco-Pêcheur", date: "Verrouillé" },
              ].map((b) => (
                <Card key={b.nom} className="bg-white text-center hover:shadow-xl transition-shadow">
                  <CardContent className="p-6">
                    <div className="text-6xl mb-2">{b.icon}</div>
                    <p className="font-bold">{b.nom}</p>
                    <Badge variant="outline" className="mt-2 text-[10px]">{b.date}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
