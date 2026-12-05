/* La salle en direct : ce que la formatrice (cockpit) et les téléphones (salle) s'échangent.
   Tout passe par un canal « live-<code> » : aucun stockage, aucune table, et uniquement des
   données de démonstration (participants fictifs). La formatrice fait foi : elle diffuse l'état
   complet de la salle, les téléphones n'envoient que leurs gestes (arrivée, réponse, signature). */

import { QUIZ_BANK, type QuestionPlus } from "../lib/content";

export type PhoneQ =
  | { type: "choice" | "image"; q: string; options: string[]; art?: string }
  | { type: "truefalse"; q: string; options: string[] }
  | { type: "estimate"; q: string; min: number; max: number; step: number; unit: string };

export type Slide = { id: string; kicker: string; title: string; points: string[]; ill: string; note?: string };

export type Act =
  | { kind: "accueil"; id: string; resume?: boolean }
  | { kind: "emargement"; id: string; slot: string }
  | { kind: "quiz"; id: string; quizId: string; title: string; n: number; total: number; q: PhoneQ; phase: "question" | "reveal"; seconds: number }
  | { kind: "sondage"; id: string; question: string; options: string[]; phase: "open" | "reveal" }
  | { kind: "nuage"; id: string; prompt: string }
  | { kind: "pause"; id: string; minutes: number; until: string }
  | { kind: "diapo"; id: string; slide: Slide; index: number; total: number }
  | { kind: "podium"; id: string };

export type Solution = { good?: number; answer?: number; unit?: string; fact?: string };

export type PublicState = {
  t: "state";
  code: string;
  seq: number;
  training: { title: string; maison: string; session: string; place: string };
  act: Act;
  left: number | null; // millisecondes restantes (quiz, pause) au moment de l'envoi
  roster: { rid: string; name: string; by?: string }[];
  tally: { n: number; counts?: number[]; words?: [string, number][]; values?: number[]; got: string[] };
  solution?: Solution;
  gains?: Record<string, number>;
  board: { rid: string; name: string; pts: number }[];
  connected: number;
  here: string[];
  closed?: boolean;
};

export type GuestMsg =
  | { t: "hello"; pid: string; rid?: string; name?: string }
  | { t: "answer"; pid: string; act: string; value: number | string }
  | { t: "sign"; pid: string; act: string; path: string }
  | { t: "bye"; pid: string };

export type LiveMsg = PublicState | GuestMsg;

/* Les mécaniques jouables au téléphone d'un seul pouce. Les autres (ordre, association,
   rafale) restent dans le quiz projeté et l'espace participant. */
const PHONE_TYPES = new Set(["choice", "truefalse", "image", "estimate"]);
export const phoneQuestions = (quizId: string) => {
  const quiz = QUIZ_BANK.find((q) => q.id === quizId);
  return quiz ? quiz.questions.map((q, i) => ({ q, i })).filter((x) => PHONE_TYPES.has(x.q.type)) : [];
};
export const PHONE_QUIZZES = QUIZ_BANK.filter((q) => phoneQuestions(q.id).length >= 3);

export function toPhoneQ(q: QuestionPlus): PhoneQ {
  switch (q.type) {
    case "choice": return { type: "choice", q: bareQ(q.q), options: q.options };
    case "image": return { type: "image", q: q.q, options: q.options, art: q.art };
    case "truefalse": return { type: "truefalse", q: bareQ(q.q), options: ["Vrai", "Faux"] };
    case "estimate": return { type: "estimate", q: q.q, min: q.min, max: q.max, step: q.step, unit: q.unit };
    default: throw new Error("Mécanique non jouable au téléphone");
  }
}
export function solutionOf(q: QuestionPlus): Solution {
  switch (q.type) {
    case "choice": case "image": return { good: q.answer, fact: q.fact };
    case "truefalse": return { good: q.answer ? 0 : 1, fact: q.fact };
    case "estimate": return { answer: q.answer, unit: q.unit, fact: q.fact };
    default: return { fact: q.fact };
  }
}
const bareQ = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, "");

/* Points : une bonne réponse vaut 500, plus 500 selon la rapidité. L'estimation paie la justesse. */
export function points(q: QuestionPlus, value: number | string, speed: number) {
  const v = Number(value);
  if (q.type === "estimate") {
    const close = 1 - Math.min(1, Math.abs(v - q.answer) / Math.max(1, q.max - q.min));
    return Math.round(1000 * Math.pow(close, 4));
  }
  const s = solutionOf(q);
  return v === s.good ? 500 + Math.round(500 * Math.max(0, Math.min(1, speed))) : 0;
}

export const newCode = () => String(1000 + Math.floor(Math.random() * 9000));
export const uid = (p = "") => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

/* L'adresse de la salle, valable sur GitHub Pages comme en chemin relatif. */
export const roomUrl = (code: string) => location.origin + location.pathname + "#salle-" + code;

/* Normalisation des mots du nuage : minuscules, sans ponctuation, un ou deux mots. */
export const cleanWord = (w: string) =>
  w.trim().toLowerCase().replace(/[^\p{L}\p{N}' -]/gu, "").replace(/\s+/g, " ").slice(0, 28);
