const KEY = "halio.rewards.v1";

export interface RewardHistoryItem {
  id: string;
  ts: number;
  label: string;
  delta: number;
  type: "points" | "cashback";
}

export interface RewardState {
  points: number;
  cashback: number;
  level: string;
  xp: number;
  nextXp: number;
  history: RewardHistoryItem[];
}

export const defaultRewardState: RewardState = {
  points: 0, cashback: 0, level: "Bronze", xp: 0, nextXp: 600, history: [],
};

export function readRewards(): { state: RewardState; claims: string[] } {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return { state: parsed?.state || defaultRewardState, claims: parsed?.claims || [] };
  } catch {
    return { state: defaultRewardState, claims: [] };
  }
}

export function awardPoints(points: number, label: string) {
  try {
    const { state, claims } = readRewards();
    state.points = (state.points || 0) + points;
    state.xp = Math.min(state.nextXp || 600, (state.xp || 0) + Math.round(points / 5));
    state.history = [
      { id: crypto.randomUUID(), ts: Date.now(), label, delta: points, type: "points" as const },
      ...(state.history || []),
    ].slice(0, 50);
    localStorage.setItem(KEY, JSON.stringify({ state, claims }));
    window.dispatchEvent(new CustomEvent("halio:rewards-updated"));
  } catch {}
}

export interface BadgeDef {
  id: string;
  emoji: string;
  label: string;
  description: string;
  earned: (ctx: { state: RewardState; mazeWins: number; bestSeconds: number; hardWins: number }) => boolean;
}

export const BADGES: BadgeDef[] = [
  { id: "first-steps", emoji: "🐣", label: "Premiers pas", description: "Gagner vos premiers points", earned: (c) => c.state.points > 0 },
  { id: "collector", emoji: "🪙", label: "Collectionneur", description: "Atteindre 1 000 points", earned: (c) => c.state.points >= 1000 },
  { id: "treasure", emoji: "💎", label: "Trésor du large", description: "Atteindre 5 000 points", earned: (c) => c.state.points >= 5000 },
  { id: "maze-first", emoji: "🧭", label: "Explorateur", description: "Terminer le labyrinthe une fois", earned: (c) => c.mazeWins >= 1 },
  { id: "maze-five", emoji: "🌀", label: "Labyrintheur", description: "Terminer le labyrinthe 5 fois", earned: (c) => c.mazeWins >= 5 },
  { id: "speed", emoji: "⚡", label: "Éclair", description: "Terminer un labyrinthe en moins de 30 s", earned: (c) => c.bestSeconds > 0 && c.bestSeconds <= 30 },
  { id: "hardcore", emoji: "🔥", label: "Capitaine aguerri", description: "Gagner en difficulté « difficile »", earned: (c) => c.hardWins >= 1 },
  { id: "loyal", emoji: "🏅", label: "Fidèle", description: "10 gains enregistrés dans l'historique", earned: (c) => (c.state.history?.length || 0) >= 10 },
];
