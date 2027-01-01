const KEY = "halio.maze.leaderboard.v1";

export type Difficulty = "facile" | "normal" | "difficile";

export interface ScoreEntry {
  id: string;
  name: string;
  difficulty: Difficulty;
  seconds: number;
  points: number;
  ts: number;
}

export function getScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ScoreEntry[]) : [];
  } catch {
    return [];
  }
}

export function addScore(entry: Omit<ScoreEntry, "id" | "ts">): ScoreEntry[] {
  const all = [...getScores(), { ...entry, id: crypto.randomUUID(), ts: Date.now() }];
  all.sort((a, b) => b.points - a.points || a.seconds - b.seconds);
  const top = all.slice(0, 50);
  try { localStorage.setItem(KEY, JSON.stringify(top)); } catch {}
  return top;
}
