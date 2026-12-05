/* Contenu de démonstration du cockpit : déroulé type d'une journée, sondages, nuages de mots,
   diapositives et participants. Tout est fictif (Maisons et personnes inventées de la démo). */

import type { Maison } from "../lib/data";
import type { Slide } from "./protocol";

export type Training = { id: string; maisonId: string; maison: string; title: string; session: string; topic: string; place: string; time: string; day: number; days: number; seats: number };

export function trainingsOf(maisons: Maison[]): Training[] {
  return maisons.flatMap((m) =>
    m.sessions.map((s, k) => ({
      id: `${m.id}.${s.id}`, maisonId: m.id, maison: m.name,
      title: `${m.programme.title}${m.programme.days > 1 ? ` · jour ${k + 1}` : ""}`,
      session: `${s.weekday} ${s.day} ${s.month}`, topic: s.topic, place: s.place, time: s.time,
      day: k + 1, days: m.programme.days, seats: m.programme.seats,
    })),
  );
}

/* Participants inventés pour compléter la salle jusqu'au nombre de places. */
const EXTRA = [
  ["Inès", "Garnier", "Client advisor"], ["Paul", "Mercier", "Conseiller de vente"], ["Nora", "Haddad", "Responsable de boutique adjointe"],
  ["Adèle", "Caron", "Conseillère de vente"], ["Victor", "Lemaire", "Client advisor"], ["Mila", "Petit", "Conseillère de vente"],
  ["Jules", "Bonnet", "Responsable de stock"], ["Lina", "Faure", "Conseillère de vente"], ["Ambre", "Roussel", "Client advisor"],
];
export type RosterEntry = { rid: string; first: string; last: string; role: string; excused?: boolean; guest?: boolean };
export function rosterOf(m: Maison, seats: number): RosterEntry[] {
  const base: RosterEntry[] = m.participants.map((p) => ({ rid: "r-" + p.id, first: p.first, last: p.last, role: p.role, excused: p.status === "absent" }));
  const fill = EXTRA.slice(0, Math.max(0, Math.min(seats, 12) - base.length)).map(([first, last, role], k) => ({ rid: "r-x" + k, first, last, role }));
  return [...base, ...fill];
}

export const SLIDES: Slide[] = [
  { id: "s1", kicker: "Module 1", title: "Ce que « luxe » veut dire", ill: "column", points: ["Du latin luxus : l'excès, le hors-norme", "Rareté, savoir-faire, temps long", "Une promesse tenue à chaque geste"], note: "Laissez la salle proposer ses définitions avant de dévoiler les trois piliers." },
  { id: "s2", kicker: "Module 1", title: "Les quatre cercles d'une Maison", ill: "facade", points: ["La création et son directeur artistique", "Les ateliers et les métiers d'art", "La boutique, scène de la Maison", "Le client, gardien de l'histoire"] },
  { id: "s3", kicker: "Module 2", title: "Raconter une pièce iconique", ill: "bag", points: ["Une date, un nom, une intention", "Le geste d'atelier qui la rend unique", "Ce qu'elle dit de la personne qui la porte"], note: "Faites manipuler une pièce de la boutique si elle est disponible." },
  { id: "s4", kicker: "Module 2", title: "Le temps long", ill: "hourglass", points: ["Une pièce se transmet, elle ne se jette pas", "Réparer plutôt que remplacer", "La durabilité comme preuve de qualité"] },
  { id: "s5", kicker: "Module 3", title: "L'art de l'accueil", ill: "quill", points: ["Les sept premières secondes", "Écouter avant de montrer", "Nommer le client, se souvenir de lui"] },
  { id: "s6", kicker: "Clôture", title: "Ce que vous emportez", ill: "laurel", points: ["Une culture partagée avec la Maison", "Des mots justes pour chaque pièce", "Un certificat et vos fiches mémo"] },
];

export const POLLS = [
  { question: "Ce qui définit d'abord le luxe, selon vous ?", options: ["Le savoir-faire", "La rareté", "L'histoire de la Maison", "L'expérience client"] },
  { question: "Le moment de la vente le plus délicat ?", options: ["L'accueil", "La découverte du besoin", "L'argumentation", "La conclusion"] },
  { question: "Votre aisance pour raconter les métiers d'art ?", options: ["Je débute", "Je me débrouille", "À l'aise", "Je pourrais former"] },
  { question: "Le rythme de la matinée vous convient-il ?", options: ["Parfait", "Un peu rapide", "Un peu lent"] },
];

export const PROMPTS: { prompt: string; pool: string[] }[] = [
  { prompt: "Un mot pour dire le luxe", pool: ["savoir-faire", "rareté", "temps", "émotion", "élégance", "excellence", "héritage", "exigence", "savoir-faire", "émotion", "rareté", "silence", "détail", "transmission", "savoir-faire"] },
  { prompt: "Un mot pour votre client idéal", pool: ["curieux", "fidèle", "exigeant", "passionné", "attentif", "curieux", "élégant", "fidèle", "connaisseur", "bienveillant"] },
  { prompt: "Qu'emportez-vous de cette journée ?", pool: ["confiance", "histoires", "culture", "vocabulaire", "fierté", "confiance", "méthode", "inspiration", "histoires", "regard"] },
];

export type StepAction =
  | { kind: "accueil" } | { kind: "emargement"; slot: string } | { kind: "diapo"; slide: number }
  | { kind: "sondage"; poll: number } | { kind: "nuage"; prompt: number } | { kind: "quiz"; quizId: string }
  | { kind: "pause"; minutes: number } | { kind: "podium" };
export type Step = { at: string; dur: number; label: string; detail: string; action: StepAction };

/* Le déroulé minute par minute d'une journée Socrate type. */
export function agendaOf(t: Training): Step[] {
  const final = t.day === t.days;
  return [
    { at: "09:30", dur: 15, label: "Accueil café", detail: "Ouverture de la salle, connexion des téléphones", action: { kind: "accueil" } },
    { at: "09:45", dur: 10, label: "Émargement du matin", detail: "Signature au doigt sur le téléphone", action: { kind: "emargement", slot: "Matin" } },
    { at: "09:55", dur: 35, label: "Ce que « luxe » veut dire", detail: "Module 1 · tour de table et définitions", action: { kind: "diapo", slide: 0 } },
    { at: "10:30", dur: 10, label: "Un mot pour dire le luxe", detail: "Nuage de mots projeté", action: { kind: "nuage", prompt: 0 } },
    { at: "10:40", dur: 20, label: "Les quatre cercles d'une Maison", detail: "Module 1 · suite", action: { kind: "diapo", slide: 1 } },
    { at: "11:00", dur: 15, label: "Pause", detail: "Café, eau, macarons", action: { kind: "pause", minutes: 15 } },
    { at: "11:15", dur: 10, label: "Sondage d'ambiance", detail: "Ce qui définit d'abord le luxe", action: { kind: "sondage", poll: 0 } },
    { at: "11:25", dur: 45, label: "Raconter une pièce iconique", detail: "Module 2 · exercices à deux", action: { kind: "diapo", slide: 2 } },
    { at: "12:10", dur: 15, label: "Quiz · les fondations du luxe", detail: "Quiz en direct, classement", action: { kind: "quiz", quizId: "fondations-luxe" } },
    { at: "12:25", dur: 75, label: "Déjeuner", detail: "Reprise à 13h40", action: { kind: "pause", minutes: 75 } },
    { at: "13:40", dur: 10, label: "Émargement de l'après-midi", detail: "Signature au doigt sur le téléphone", action: { kind: "emargement", slot: "Après-midi" } },
    { at: "13:50", dur: 50, label: "Le temps long", detail: "Module 2 · durabilité et réparation", action: { kind: "diapo", slide: 3 } },
    { at: "14:40", dur: 10, label: "Sondage : le moment délicat", detail: "La vente, étape par étape", action: { kind: "sondage", poll: 1 } },
    { at: "14:50", dur: 60, label: "L'art de l'accueil", detail: "Module 3 · mises en situation", action: { kind: "diapo", slide: 4 } },
    { at: "15:50", dur: 15, label: "Pause", detail: "Thé et pâtisseries", action: { kind: "pause", minutes: 15 } },
    { at: "16:05", dur: 20, label: final ? "Quiz final · les sacs icônes" : "Quiz · Maisons et créateurs", detail: "Quiz en direct, classement", action: { kind: "quiz", quizId: final ? "sacs-icones" : "maisons-createurs" } },
    { at: "16:25", dur: 10, label: "Podium", detail: "Les trois premiers, confettis", action: { kind: "podium" } },
    { at: "16:35", dur: 15, label: "Ce que vous emportez", detail: "Nuage de mots de clôture", action: { kind: "nuage", prompt: 2 } },
    { at: "16:50", dur: 10, label: "Clôture", detail: "Certificats et fiches mémo", action: { kind: "diapo", slide: 5 } },
  ];
}

export const toMin = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
export const fromMin = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}h${String(Math.floor(m % 60)).padStart(2, "0")}`;
