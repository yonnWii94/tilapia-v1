import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Gift, Coins, Sparkles, TrendingUp, Wallet, Trophy, Gamepad2, Award } from "lucide-react";
import { toast } from "sonner";
import { BADGES } from "@/lib/rewards";
import { getScores } from "@/lib/leaderboard";
import { Link } from "react-router-dom";

interface RewardState { points: number; cashback: number; level: string; xp: number; nextXp: number; history: { id: string; ts: number; label: string; delta: number; type: "points" | "cashback" }[]; }

const KEY = "halio.rewards.v1";
const init: RewardState = { points: 2450, cashback: 12500, level: "Argent", xp: 350, nextXp: 600, history: [
  { id: "1", ts: Date.now() - 86400000, label: "Achat marketplace Thiof", delta: 120, type: "points" },
  { id: "2", ts: Date.now() - 172800000, label: "Cashback commande #4521", delta: 850, type: "cashback" },
]};

const tiers = [
  { name: "Bronze", min: 0, perks: "1% cashback · 1 pt / 100 FCFA" },
  { name: "Argent", min: 200, perks: "2% cashback · livraison réduite" },
  { name: "Or", min: 600, perks: "3% cashback · enchères VIP · -10%" },
  { name: "Platine", min: 1500, perks: "5% cashback · concierge dédié" },
];

const bonuses = [
  { id: "b1", label: "Bonus inscription", points: 100, claimed: false },
  { id: "b2", label: "Première commande", points: 250, claimed: false },
  { id: "b3", label: "Parrainer un pêcheur", points: 500, claimed: false },
  { id: "b4", label: "10 avis vérifiés", points: 300, claimed: false },
];

export default function Recompenses() {
  const [state, setState] = useState<RewardState>(init);
  const [claims, setClaims] = useState<string[]>([]);

  const reload = () => { try { const r = localStorage.getItem(KEY); if (r) { const p = JSON.parse(r); setState(p.state || init); setClaims(p.claims || []); } } catch {} };
  useEffect(() => {
    reload();
    const h = () => reload();
    window.addEventListener("halio:rewards-updated", h);
    return () => window.removeEventListener("halio:rewards-updated", h);
  }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify({ state, claims })); }, [state, claims]);

  const scores = getScores();
  const mazeWins = scores.length;
  const bestSeconds = scores.length ? Math.min(...scores.map(s => s.seconds)) : 0;
  const hardWins = scores.filter(s => s.difficulty === "difficile").length;
  const badgeCtx = { state, mazeWins, bestSeconds, hardWins };
  const gameHistory = state.history.filter(h => /labyrinthe|jeu/i.test(h.label));

  const claim = (b: typeof bonuses[number]) => {
    if (claims.includes(b.id)) return;
    setClaims([...claims, b.id]);
    setState(s => ({ ...s, points: s.points + b.points, xp: Math.min(s.nextXp, s.xp + b.points / 5), history: [{ id: crypto.randomUUID(), ts: Date.now(), label: b.label, delta: b.points, type: "points" }, ...s.history] }));
    toast.success(`+${b.points} points`);
  };

  const useCashback = () => {
    if (state.cashback < 1000) { toast.error("Minimum 1000 FCFA"); return; }
    setState(s => ({ ...s, cashback: s.cashback - 1000, history: [{ id: crypto.randomUUID(), ts: Date.now(), label: "Cashback utilisé", delta: -1000, type: "cashback" }, ...s.history] }));
    toast.success("1000 FCFA appliqués à votre prochaine commande");
  };

  const currentTier = tiers.find(t => state.level === t.name) ?? tiers[1];

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Gift className="h-6 w-6 text-primary" />Récompenses utilisateurs</h1>
        <p className="text-sm text-muted-foreground">Cashback, points fidélité et bonus exclusifs</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-amber-100 to-orange-50 border-amber-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2"><Coins className="h-5 w-5 text-amber-600" /><p className="text-sm font-medium text-amber-900">Points</p></div>
            <p className="text-3xl font-bold text-amber-900">{state.points.toLocaleString("fr-FR")}</p>
            <p className="text-xs text-amber-700 mt-1">Échangeables contre réductions</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-100 to-teal-50 border-emerald-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2"><Wallet className="h-5 w-5 text-emerald-600" /><p className="text-sm font-medium text-emerald-900">Cashback</p></div>
            <p className="text-3xl font-bold text-emerald-900">{state.cashback.toLocaleString("fr-FR")} FCFA</p>
            <Button size="sm" className="mt-2" onClick={useCashback}>Utiliser</Button>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-violet-100 to-fuchsia-50 border-violet-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2"><Trophy className="h-5 w-5 text-violet-600" /><p className="text-sm font-medium text-violet-900">Niveau {state.level}</p></div>
            <Progress value={(state.xp / state.nextXp) * 100} className="h-2 my-2" />
            <p className="text-xs text-violet-700">{state.xp}/{state.nextXp} XP — {currentTier.perks}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" />Bonus à réclamer</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-3">
          {bonuses.map(b => {
            const claimed = claims.includes(b.id);
            return (
              <div key={b.id} className={`border rounded-lg p-3 flex items-center justify-between ${claimed ? "bg-muted/50 opacity-60" : ""}`}>
                <div>
                  <p className="font-medium text-sm">{b.label}</p>
                  <p className="text-xs text-muted-foreground">+{b.points} points</p>
                </div>
                <Button size="sm" disabled={claimed} onClick={() => claim(b)}>{claimed ? "Réclamé" : "Réclamer"}</Button>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Niveaux fidélité</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {tiers.map(t => (
              <div key={t.name} className={`p-3 border rounded-lg flex items-start justify-between ${t.name === state.level ? "border-primary bg-primary/5" : ""}`}>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.perks}</p>
                </div>
                <Badge variant={t.name === state.level ? "default" : "outline"}>{t.min}+ XP</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4" />Historique</CardTitle></CardHeader>
          <CardContent className="space-y-2 max-h-[300px] overflow-auto">
            {state.history.map(h => (
              <div key={h.id} className="flex justify-between border-b pb-2 text-sm">
                <div>
                  <p className="font-medium">{h.label}</p>
                  <p className="text-[10px] text-muted-foreground">{new Date(h.ts).toLocaleString("fr-FR")}</p>
                </div>
                <span className={`font-semibold ${h.delta > 0 ? "text-emerald-600" : "text-red-600"}`}>{h.delta > 0 ? "+" : ""}{h.delta} {h.type === "cashback" ? "FCFA" : "pts"}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Award className="h-4 w-4 text-primary" />Mes badges ({BADGES.filter(b => b.earned(badgeCtx)).length}/{BADGES.length})</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {BADGES.map(b => {
            const earned = b.earned(badgeCtx);
            return (
              <div key={b.id} className={`border rounded-xl p-3 text-center ${earned ? "border-amber-300 bg-amber-50" : "opacity-50"}`}>
                <div className="text-3xl">{earned ? b.emoji : "🔒"}</div>
                <p className="font-semibold text-sm mt-1">{b.label}</p>
                <p className="text-[11px] text-muted-foreground">{b.description}</p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base flex items-center gap-2"><Gamepad2 className="h-4 w-4 text-primary" />Gains des jeux</CardTitle>
          <Button size="sm" variant="outline" asChild><Link to="/jeu-labyrinthe">Jouer au labyrinthe</Link></Button>
        </CardHeader>
        <CardContent className="space-y-2 max-h-[280px] overflow-auto">
          {gameHistory.length === 0 && <p className="text-sm text-muted-foreground">Aucun gain de jeu pour l'instant. Terminez un labyrinthe pour gagner des points.</p>}
          {gameHistory.map(h => (
            <div key={h.id} className="flex justify-between border-b pb-2 text-sm">
              <div>
                <p className="font-medium">{h.label}</p>
                <p className="text-[10px] text-muted-foreground">{new Date(h.ts).toLocaleString("fr-FR")}</p>
              </div>
              <span className="font-semibold text-emerald-600">+{h.delta} pts</span>
            </div>
          ))}
          {mazeWins > 0 && (
            <p className="text-xs text-muted-foreground pt-1">
              {mazeWins} partie(s) gagnée(s) · meilleur temps {bestSeconds}s · {hardWins} victoire(s) en difficile
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
