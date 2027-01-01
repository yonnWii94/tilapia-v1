import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trophy, Star, Medal, Award, Shield, Zap, Anchor, Ship, Compass, Target,
  Crown, Flame, TrendingUp, CheckCircle2, Lock, Clock,
} from "lucide-react";
import { motion } from "framer-motion";

interface BadgeItem {
  id: string;
  name: string;
  description: string;
  icon: any;
  category: "simulateur" | "permis" | "formation" | "communaute";
  rarity: "bronze" | "argent" | "or" | "diamant";
  earned: boolean;
  earnedDate?: string;
  progress: number;
  requirement: string;
  xp: number;
}

interface RankLevel {
  level: number;
  title: string;
  minXP: number;
  icon: any;
  color: string;
}

const ranks: RankLevel[] = [
  { level: 1, title: "Mousse", minXP: 0, icon: Anchor, color: "text-zinc-400" },
  { level: 2, title: "Matelot", minXP: 500, icon: Compass, color: "text-emerald-500" },
  { level: 3, title: "Navigateur", minXP: 1500, icon: Ship, color: "text-blue-500" },
  { level: 4, title: "Capitaine", minXP: 3500, icon: Shield, color: "text-purple-500" },
  { level: 5, title: "Amiral", minXP: 7000, icon: Crown, color: "text-amber-500" },
  { level: 6, title: "Légende de la Mer", minXP: 12000, icon: Trophy, color: "text-red-500" },
];

const badges: BadgeItem[] = [
  // Simulateur
  { id: "b1", name: "Premier Voyage", description: "Complétez votre premier scénario de simulation", icon: Ship, category: "simulateur", rarity: "bronze", earned: true, earnedDate: "12 Mars 2026", progress: 100, requirement: "1 scénario complété", xp: 50 },
  { id: "b2", name: "Mer Calme", description: "Réussissez le scénario Mer Calme avec 80+ points", icon: Compass, category: "simulateur", rarity: "bronze", earned: true, earnedDate: "12 Mars 2026", progress: 100, requirement: "Score ≥ 80 en Mer Calme", xp: 75 },
  { id: "b3", name: "Maître des Tempêtes", description: "Survivez au scénario Tempête avec tous les objectifs", icon: Zap, category: "simulateur", rarity: "or", earned: false, progress: 40, requirement: "100% objectifs en Tempête", xp: 300 },
  { id: "b4", name: "Navigateur Nocturne", description: "Complétez la navigation de nuit sans collision", icon: Star, category: "simulateur", rarity: "argent", earned: false, progress: 0, requirement: "Nuit sans collision", xp: 200 },
  { id: "b5", name: "Roi des Courants", description: "Traversez le courant du Saloum en moins de 3 min", icon: Target, category: "simulateur", rarity: "argent", earned: true, earnedDate: "13 Mars 2026", progress: 100, requirement: "Traversée < 3 min", xp: 150 },
  { id: "b6", name: "Polyvalent", description: "Pilotez les 3 types de bateaux avec succès", icon: Anchor, category: "simulateur", rarity: "or", earned: false, progress: 66, requirement: "3/3 bateaux maîtrisés", xp: 250 },
  { id: "b7", name: "Légende Maritime", description: "Complétez tous les scénarios avec score parfait", icon: Crown, category: "simulateur", rarity: "diamant", earned: false, progress: 20, requirement: "5/5 scénarios score 100", xp: 500 },
  // Permis
  { id: "p1", name: "Permis Côtier", description: "Obtenez le permis de conduire de bateau", icon: Award, category: "permis", rarity: "argent", earned: true, earnedDate: "10 Mars 2026", progress: 100, requirement: "Permis bateau validé", xp: 200 },
  { id: "p2", name: "Sauveteur Certifié", description: "Obtenez le brevet de Maître Nageur Sauveteur", icon: Shield, category: "permis", rarity: "or", earned: false, progress: 55, requirement: "Brevet MNS obtenu", xp: 350 },
  { id: "p3", name: "Patron de Pêche", description: "Obtenez le brevet de patron de pêche artisanale", icon: Anchor, category: "permis", rarity: "diamant", earned: false, progress: 0, requirement: "Brevet patron validé", xp: 500 },
  { id: "p4", name: "Sentinelle", description: "Obtenez le certificat de surveillant de la mer", icon: Compass, category: "permis", rarity: "or", earned: false, progress: 20, requirement: "Certificat obtenu", xp: 300 },
  // Formation
  { id: "f1", name: "Éternel Apprenant", description: "Suivez 10 tutoriels vidéo", icon: Star, category: "formation", rarity: "bronze", earned: true, earnedDate: "8 Mars 2026", progress: 100, requirement: "10 vidéos vues", xp: 100 },
  { id: "f2", name: "Parcours Personnalisé", description: "Créez votre premier parcours de formation", icon: Target, category: "formation", rarity: "bronze", earned: true, earnedDate: "11 Mars 2026", progress: 100, requirement: "1 parcours créé", xp: 75 },
  { id: "f3", name: "Formateur Expert", description: "Complétez 5 webinaires en direct", icon: Medal, category: "formation", rarity: "argent", earned: false, progress: 40, requirement: "5 webinaires suivis", xp: 175 },
  // Communauté
  { id: "c1", name: "Premier Post", description: "Publiez votre premier message sur le forum", icon: Flame, category: "communaute", rarity: "bronze", earned: true, earnedDate: "9 Mars 2026", progress: 100, requirement: "1 post publié", xp: 50 },
  { id: "c2", name: "Solidaire", description: "Contribuez à 3 campagnes de solidarité", icon: Shield, category: "communaute", rarity: "argent", earned: false, progress: 33, requirement: "3 contributions", xp: 150 },
];

const rarityColors: Record<string, { bg: string; border: string; text: string }> = {
  bronze: { bg: "bg-orange-100", border: "border-orange-300", text: "text-orange-700" },
  argent: { bg: "bg-zinc-100", border: "border-zinc-400", text: "text-zinc-600" },
  or: { bg: "bg-amber-50", border: "border-amber-400", text: "text-amber-700" },
  diamant: { bg: "bg-cyan-50", border: "border-cyan-400", text: "text-cyan-700" },
};

const categoryLabels: Record<string, string> = {
  simulateur: "Simulateur",
  permis: "Permis",
  formation: "Formation",
  communaute: "Communauté",
};

export default function Badges() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const totalXP = badges.filter((b) => b.earned).reduce((s, b) => s + b.xp, 0);
  const currentRank = [...ranks].reverse().find((r) => totalXP >= r.minXP) || ranks[0];
  const nextRank = ranks.find((r) => r.minXP > totalXP);
  const earnedCount = badges.filter((b) => b.earned).length;

  const filtered = selectedCategory === "all" ? badges : badges.filter((b) => b.category === selectedCategory);

  return (
    <div className="p-4 md:p-6 space-y-6 bg-background min-h-screen">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
          <Trophy className="h-6 w-6 text-primary" />Classement & Badges
        </h1>
        <p className="text-sm text-muted-foreground">Gagnez des XP, débloquez des badges et progressez dans le classement</p>
      </div>

      {/* Rank Card */}
      <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative">
              <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center">
                <currentRank.icon className={`h-10 w-10 ${currentRank.color}`} />
              </div>
              <div className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                {currentRank.level}
              </div>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm text-muted-foreground">Rang actuel</p>
              <h2 className="text-2xl font-bold text-foreground">{currentRank.title}</h2>
              <p className="text-sm text-primary font-semibold">{totalXP} XP</p>
              {nextRank && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{currentRank.title}</span>
                    <span>{nextRank.title} ({nextRank.minXP} XP)</span>
                  </div>
                  <Progress value={((totalXP - currentRank.minXP) / (nextRank.minXP - currentRank.minXP)) * 100} className="h-2.5" />
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-card p-3">
                <p className="text-lg font-bold text-foreground">{earnedCount}</p>
                <p className="text-[10px] text-muted-foreground">Badges</p>
              </div>
              <div className="rounded-lg bg-card p-3">
                <p className="text-lg font-bold text-foreground">{badges.length}</p>
                <p className="text-[10px] text-muted-foreground">Total</p>
              </div>
              <div className="rounded-lg bg-card p-3">
                <p className="text-lg font-bold text-foreground">{Math.round((earnedCount / badges.length) * 100)}%</p>
                <p className="text-[10px] text-muted-foreground">Complété</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />Classement Régional — Sénégal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { rank: 1, name: "Ibrahima Sarr", region: "Saint-Louis", xp: 4200, avatar: "IS" },
            { rank: 2, name: "Moussa Diop", region: "Dakar", xp: 3850, avatar: "MD" },
            { rank: 3, name: "Ousmane Ndiaye", region: "Mbour", xp: 3100, avatar: "ON" },
            { rank: 4, name: "Vous", region: "Dakar", xp: totalXP, avatar: "VU", isUser: true },
            { rank: 5, name: "Awa Diallo", region: "Ziguinchor", xp: 2800, avatar: "AD" },
          ].sort((a, b) => b.xp - a.xp).map((p, i) => (
            <div key={p.name} className={`flex items-center gap-3 rounded-lg p-2.5 ${(p as any).isUser ? "bg-primary/10 border border-primary/30" : "bg-muted/30"}`}>
              <span className={`text-sm font-bold w-6 text-center ${i === 0 ? "text-amber-500" : i === 1 ? "text-zinc-400" : i === 2 ? "text-orange-600" : "text-muted-foreground"}`}>
                {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
              </span>
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">{p.avatar}</div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{p.name}</p>
                <p className="text-[10px] text-muted-foreground">{p.region}</p>
              </div>
              <span className="text-sm font-bold text-primary">{p.xp} XP</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Badges Grid */}
      <div>
        <div className="flex gap-2 flex-wrap mb-4">
          {["all", "simulateur", "permis", "formation", "communaute"].map((cat) => (
            <button key={cat} onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${selectedCategory === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
            >
              {cat === "all" ? "Tous" : categoryLabels[cat]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((badge, i) => {
            const rc = rarityColors[badge.rarity];
            return (
              <motion.div key={badge.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className={`relative overflow-hidden ${badge.earned ? `${rc.border} border-2` : "opacity-70 border-border"}`}>
                  {!badge.earned && (
                    <div className="absolute top-2 right-2">
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${badge.earned ? rc.bg : "bg-muted"}`}>
                        <badge.icon className={`h-6 w-6 ${badge.earned ? rc.text : "text-muted-foreground"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-bold text-foreground truncate">{badge.name}</p>
                          <Badge variant="outline" className={`text-[8px] px-1 ${rc.text}`}>{badge.rarity}</Badge>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{badge.description}</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>{badge.requirement}</span>
                        <span className="font-bold text-primary">+{badge.xp} XP</span>
                      </div>
                      <Progress value={badge.progress} className="h-1.5" />
                    </div>
                    {badge.earned && badge.earnedDate && (
                      <p className="text-[9px] text-emerald-600 mt-2 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />Obtenu le {badge.earnedDate}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
