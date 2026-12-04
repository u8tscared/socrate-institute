import { useEffect, useState } from "react";
import { QUIZ_BANK, type QuestionPlus, type QuizPlus } from "./content";
import type { Maison } from "./data";

/* Progression des quiz Culture Luxe, gardée dans le navigateur (comme le reste de la démo) :
   meilleurs scores, erreurs à rejouer, badges débloqués, historique des parties. */

const KEY = "socrate-quiz2-v1";
const EVT = "socrate-quiz2";

export interface Run { quiz: string; at: number; points: number; good: number; total: number; streak: number; mode: "complet" | "revanche" }
export interface Progress {
  best: Record<string, { points: number; good: number; total: number; at: number }>;
  wrong: Record<string, number[]>; // index des questions ratées, par quiz
  badges: Record<string, number>; // id -> date de déblocage
  runs: Run[];
  bestStreak: number;
}

const empty = (): Progress => ({ best: {}, wrong: {}, badges: {}, runs: [], bestStreak: 0 });

export function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty(), ...JSON.parse(raw) };
  } catch {}
  return empty();
}

function write(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
  dispatchEvent(new Event(EVT));
}

export function useProgress(): Progress {
  const [p, setP] = useState(readProgress);
  useEffect(() => {
    const on = () => setP(readProgress());
    addEventListener(EVT, on);
    addEventListener("storage", on);
    return () => { removeEventListener(EVT, on); removeEventListener("storage", on); };
  }, []);
  return p;
}

export const resetProgress = () => write(empty());

/* ---------- Badges ---------- */

export interface Badge { id: string; label: string; desc: string; letter: string }
export const BADGES: Badge[] = [
  { id: "premiere", label: "Première partie", desc: "Terminer un premier quiz.", letter: "P" },
  { id: "sans-faute", label: "Sans faute", desc: "Toutes les réponses justes sur un quiz complet.", letter: "S" },
  { id: "serie-5", label: "Série de cinq", desc: "Cinq bonnes réponses d'affilée.", letter: "C" },
  { id: "eclair", label: "Éclair", desc: "Un vrai ou faux chronométré parfait.", letter: "E" },
  { id: "oeil", label: "Œil exercé", desc: "Toutes les images identifiées dans un quiz.", letter: "O" },
  { id: "revanche", label: "Revanche", desc: "Rejouer ses erreurs et tout corriger.", letter: "R" },
  { id: "expert", label: "Expert", desc: "80 % ou plus sur un quiz de niveau Expert.", letter: "X" },
  { id: "jour-1", label: "Jour 1 accompli", desc: "Jouer tous les quiz du premier jour.", letter: "I" },
  { id: "jour-2", label: "Jour 2 accompli", desc: "Jouer tous les quiz du second jour.", letter: "II" },
  { id: "esprit", label: "Esprit Socrate", desc: "80 % ou plus sur toute la banque.", letter: "Σ" },
];

export const GOOD = 70; // une question compte comme juste à partir de 70 / 100

export interface Played { quiz: QuizPlus; indexes: number[]; scores: number[]; streak: number; mode: Run["mode"] }

/* Enregistre une partie, renvoie les badges débloqués à cette occasion. */
export function recordRun({ quiz, indexes, scores, streak, mode }: Played): { run: Run; unlocked: Badge[] } {
  const p = readProgress();
  const good = scores.filter((s) => s >= GOOD).length;
  const points = scores.reduce((a, b) => a + b, 0) + streakBonus(scores);
  const run: Run = { quiz: quiz.id, at: Date.now(), points, good, total: scores.length, streak, mode };
  p.runs = [run, ...p.runs].slice(0, 60);
  p.bestStreak = Math.max(p.bestStreak, streak);

  // erreurs : on retire celles corrigées, on ajoute les nouvelles
  const wrong = new Set(p.wrong[quiz.id] ?? []);
  if (mode === "complet") wrong.clear();
  indexes.forEach((qi, k) => (scores[k] >= GOOD ? wrong.delete(qi) : wrong.add(qi)));
  p.wrong[quiz.id] = [...wrong].sort((a, b) => a - b);

  if (mode === "complet") {
    const prev = p.best[quiz.id];
    if (!prev || points > prev.points) p.best[quiz.id] = { points, good, total: scores.length, at: run.at };
  }

  const has = (id: string) => !!p.badges[id];
  const won: string[] = [];
  const give = (id: string, ok: boolean) => { if (ok && !has(id)) { p.badges[id] = Date.now(); won.push(id); } };
  const qs = indexes.map((i) => quiz.questions[i]);
  const ofType = (t: QuestionPlus["type"]) => qs.map((q, k) => (q.type === t ? scores[k] : -1)).filter((x) => x >= 0);
  const imgs = ofType("image");
  const pct = (b: { points: number; total: number }) => b.points / (b.total * 100);
  give("premiere", true);
  give("sans-faute", mode === "complet" && good === scores.length && scores.length >= 5);
  give("serie-5", streak >= 5);
  give("eclair", ofType("timed").some((s) => s === 100));
  give("oeil", imgs.length >= 2 && imgs.every((s) => s >= GOOD));
  give("revanche", mode === "revanche" && good === scores.length);
  give("expert", quiz.level === "Expert" && mode === "complet" && points / (scores.length * 100) >= 0.8);
  give("jour-1", QUIZ_BANK.filter((q) => q.day === 1).every((q) => p.best[q.id]));
  give("jour-2", QUIZ_BANK.filter((q) => q.day === 2).every((q) => p.best[q.id]));
  give("esprit", QUIZ_BANK.every((q) => p.best[q.id] && pct(p.best[q.id]) >= 0.8));
  write(p);
  return { run, unlocked: BADGES.filter((b) => won.includes(b.id)) };
}

/* Bonus de série : à partir de trois bonnes réponses d'affilée, +20 points par réponse. */
export function streakBonus(scores: number[]) {
  let run = 0, bonus = 0;
  for (const s of scores) { run = s >= GOOD ? run + 1 : 0; if (run >= 3) bonus += 20; }
  return bonus;
}

export const myQuizPoints = (p: Progress) => Object.values(p.best).reduce((a, b) => a + b.points, 0);

/* ---------- Classements ---------- */

function hash(s: string) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; }

export interface Ranked { id: string; name: string; maison: string; points: number; me?: boolean }

/* Classement individuel : les participants des Maisons de la démo (tous fictifs).
   Sans score saisi, un score de démonstration stable est calculé à partir du nom. */
export function individuals(maisons: Maison[], p: Progress, meId = "p1", meMaison = "verlaine"): Ranked[] {
  const out: Ranked[] = [];
  maisons.forEach((m) =>
    m.participants.forEach((x) => {
      if (x.status === "absent") return;
      const me = m.id === meMaison && x.id === meId;
      const base = x.score ?? 600 + (hash(x.first + x.last) % 1300);
      out.push({ id: m.id + x.id, name: `${x.first} ${x.last[0]}.`, maison: m.name, points: base + (me ? myQuizPoints(p) : 0), me });
    }),
  );
  return out.sort((a, b) => b.points - a.points);
}

export function byMaison(list: Ranked[]) {
  const g: Record<string, { maison: string; total: number; n: number }> = {};
  list.forEach((r) => { (g[r.maison] ??= { maison: r.maison, total: 0, n: 0 }); g[r.maison].total += r.points; g[r.maison].n++; });
  return Object.values(g).map((x) => ({ ...x, avg: Math.round(x.total / x.n) })).sort((a, b) => b.avg - a.avg);
}
