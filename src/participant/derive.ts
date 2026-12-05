import type { Progress } from "../lib/quiz2";
import type { PState } from "./state";

/* Ce qui est à faire, calculé à partir de l'état (rien n'est coché à la main). */
export interface Todo { id: string; label: string; detail: string; href: string; done: boolean; due?: string; phase: "avant" | "pendant" | "apres" }

export function profileFields(p: PState["profile"]) {
  return [
    ["Photo ou monogramme choisi", !!p.photo || !!p.signature],
    ["Poste", !!p.poste], ["Boutique ou atelier", !!p.boutique], ["Ancienneté", !!p.anciennete],
    ["Langues", p.langues.length > 0], ["Centres d'intérêt", p.interets.length >= 2],
    ["Objectifs", p.objectifs.trim().length > 10], ["Style d'apprentissage", !!p.style], ["Téléphone professionnel", !!p.phone],
  ] as [string, boolean][];
}
export const profilePct = (p: PState["profile"]) => { const f = profileFields(p); return f.filter((x) => x[1]).length / f.length; };

export function todos(s: PState, prog: Progress): Todo[] {
  return [
    { id: "passeport", label: "Compléter votre Passeport Luxe", detail: "Poste, langues, objectifs, style d'apprentissage.", href: "#participant-profil", done: profilePct(s.profile) >= 0.88, phase: "avant" },
    { id: "positionnement", label: "Questionnaire de positionnement", detail: "8 compétences et 4 questions · 6 minutes.", href: "#participant-parcours-positionnement", done: !!s.positioning, due: "avant le 14 janvier", phase: "avant" },
    { id: "lecture", label: "Lire « Les grands groupes et leurs Maisons »", detail: "Fiche mémo · 6 minutes.", href: "#participant-bibliotheque", done: !!s.read["f-maisons"], phase: "avant" },
    { id: "video", label: "Regarder « Dans l'atelier d'un sellier »", detail: "Vidéo · 8 minutes.", href: "#participant-bibliotheque", done: !!s.read["v-atelier"], phase: "avant" },
    { id: "podcast", label: "Écouter « Qu'est-ce qu'une icône ? »", detail: "Les Dialogues de Socrate · épisode 3.", href: "#participant-bibliotheque", done: !!s.read["p-03"], phase: "avant" },
    { id: "quiz", label: "Quiz préparatoire : Les métiers d'art", detail: "Pour arriver avec quelques repères.", href: "#quiz-metiers-art", done: !!prog.best["metiers-art"], phase: "avant" },
    { id: "froid", label: "Évaluation à froid · Raconter le savoir-faire", detail: "J+30 : ce que vous avez mis en pratique.", href: "#participant-evaluations", done: !!s.evals.storytelling?.froid, due: "cette semaine", phase: "apres" },
  ];
}

export function afterTodos(s: PState): Todo[] {
  return [
    { id: "chaud", label: "Évaluation à chaud", detail: "Le dernier jour, avant de partir.", href: "#participant-evaluations", done: !!s.evals["culture-luxe"]?.chaud, phase: "apres" },
    { id: "autoeval", label: "Auto-évaluation des compétences", detail: "Le même radar qu'avant, pour mesurer le chemin.", href: "#participant-parcours-autoevaluation", done: !!s.selfEval, phase: "apres" },
    { id: "plan", label: "Plan d'action 30 / 60 / 90 jours", detail: "Trois horizons, des rappels datés.", href: "#participant-parcours", done: s.plan.length >= 3, phase: "apres" },
  ];
}
