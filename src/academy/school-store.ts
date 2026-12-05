import { useSyncExternalStore } from "react";
import { ALL_LESSONS, BLOCS } from "./curriculum";
import { PARCOURS, PROMOS, parcoursById, type VoieId } from "./school";

/* ==========================================================================
   L'état de l'école (candidatures, apprenants, promotions), gardé dans le navigateur.
   Un petit magasin hors React : la vitrine, l'espace apprenant et le tableau
   de bord de Socrate (AcademyAdminPanel) lisent la même source, sans Provider.
   ========================================================================== */

export type LearnerId = "ines" | "karim" | "moi";
export type CandState = "recue" | "entretien" | "admis" | "liste" | "refuse" | "inscrit";
export const CAND_LABEL: Record<CandState, string> = { recue: "Reçue", entretien: "Entretien planifié", admis: "Admis·e", liste: "Liste d'attente", refuse: "Non retenue", inscrit: "Inscrit·e" };
export const CAND_TONE: Record<CandState, "ok" | "wait" | "neutral" | "latte" | "dark"> = { recue: "neutral", entretien: "wait", admis: "latte", liste: "neutral", refuse: "neutral", inscrit: "ok" };

export interface FinPlan { cpf: number; employeur: number; ft: number; perso: number; echeances: number }
export interface Candidature {
  id: string; at: number; first: string; last: string; email: string; phone: string; city: string;
  statut: string; voie: VoieId; parcours: string; promo: string;
  school: string; diploma: string; experience: string; motivation: string; metier: string; maisons: string;
  cv?: { name: string; size: number; type: string; excerpt?: string };
  fin?: FinPlan; entretien?: { date: string; time: string; mode: "visio" | "paris" };
  state: CandState; seed?: boolean; note?: string;
}

export interface Progress {
  done: Record<string, number>; scores: Record<string, number>; notes: Record<string, string>;
  carnet: { id: string; at: number; t: string; body: string }[];
  evals: Record<string, { score: number; at: number }>;
  jury: { id: string; at: number; sujet: string; scores: Record<string, number>; avg: number; slot?: string }[];
  cert?: { no: string; at: number };
  days: string[];
}
export interface Learner { id: LearnerId; first: string; last: string; line: string; voie: VoieId; parcours: string; promo: string; candId?: string }

export interface Post { id: string; at: number; by: string; role?: string; t: string; kind: "fil" | "entraide"; replies: { by: string; t: string; at: number }[]; thanks: string[] }
export interface CoachBooking { id: string; learner: LearnerId; coach: string; date: string; time: string; topic: string; note: string }

export interface School {
  viewer: LearnerId;
  learners: Record<LearnerId, Learner | null>;
  progress: Record<LearnerId, Progress>;
  candidatures: Candidature[];
  draft: Partial<Candidature> & { step?: number };
  orientation?: { voie: VoieId; parcours: string; at: number };
  mc: Record<string, LearnerId[]>;
  coaching: CoachBooking[];
  feed: Post[];
}

const KEY = "socrate-academy-school-v1";
const DAY = 86400000;
export const uidS = () => Math.random().toString(36).slice(2, 9);
const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);

const emptyProgress = (): Progress => ({ done: {}, scores: {}, notes: {}, carnet: [], evals: {}, jury: [], days: [] });

/* Progression semée : Inès a fait le premier tiers, Karim plus de la moitié. */
function seeded(count: number, evals: string[], startDaysAgo: number): Progress {
  const p = emptyProgress();
  const now = Date.now();
  const ids = ALL_LESSONS.map((l) => l.id);
  ids.slice(0, count).forEach((id, i) => {
    const at = now - (startDaysAgo - Math.floor((i * startDaysAgo) / count)) * DAY;
    p.done[id] = at;
    const l = ALL_LESSONS[i];
    if (l.kind === "quiz" || l.kind === "cas" || l.kind === "reco" || l.kind === "roleplay") p.scores[id] = 70 + ((i * 7) % 30);
    p.days.push(isoDay(at));
  });
  for (let k = 0; k < 6; k++) p.days.push(isoDay(now - k * DAY));
  p.days = [...new Set(p.days)];
  evals.forEach((b, i) => { p.evals[b] = { score: 78 + i * 6, at: now - (10 - i * 3) * DAY }; });
  return p;
}

const SEED_CANDS: Candidature[] = [
  { id: "c-seed1", at: Date.now() - 2 * DAY, first: "Margaux", last: "Delorme", email: "margaux.d@exemple.fr", phone: "06 00 00 00 11", city: "Lyon", statut: "etudiant", voie: "talents", parcours: "prepa", promo: "vendome", school: "École de commerce (fictive)", diploma: "Master 1 Marketing", experience: "Stage de 3 mois en concept store", motivation: "Je veux comprendre les codes des Maisons avant mon stage de fin d'études.", metier: "Chef·fe de produit", maisons: "Maison Céleste, Maison Verlaine", cv: { name: "CV-Margaux-Delorme.pdf", size: 182000, type: "application/pdf" }, fin: { cpf: 0, employeur: 0, ft: 0, perso: 3900, echeances: 4 }, entretien: { date: isoDay(Date.now() + 3 * DAY), time: "10h00", mode: "visio" }, state: "entretien", seed: true },
  { id: "c-seed2", at: Date.now() - 5 * DAY, first: "Samuel", last: "Okafor", email: "samuel.o@exemple.fr", phone: "06 00 00 00 12", city: "Paris", statut: "salarie", voie: "reconversion", parcours: "conseiller", promo: "faubourg", school: "", diploma: "BTS Hôtellerie", experience: "12 ans en réception d'hôtel 5 étoiles", motivation: "Après douze ans de réception, je veux rejoindre une Maison de joaillerie.", metier: "Conseiller·ère de vente", maisons: "Joaillerie Vasseur", cv: { name: "Samuel_Okafor_CV.pdf", size: 240000, type: "application/pdf" }, fin: { cpf: 3200, employeur: 2000, ft: 0, perso: 1700, echeances: 3 }, state: "admis", seed: true },
  { id: "c-seed3", at: Date.now() - 1 * DAY, first: "Julie", last: "Marchand", email: "julie.m@exemple.fr", phone: "06 00 00 00 13", city: "Bordeaux", statut: "demandeur", voie: "reconversion", parcours: "clienteling", promo: "palais-royal", school: "", diploma: "Licence Langues étrangères appliquées", experience: "Conseillère clientèle bancaire, 6 ans", motivation: "La relation client est mon métier ; je veux l'exercer dans l'univers du luxe.", metier: "Client advisor", maisons: "Maison Lisière", cv: { name: "CV_JMarchand.docx", size: 96000, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }, fin: { cpf: 1400, employeur: 0, ft: 490, perso: 0, echeances: 1 }, state: "recue", seed: true },
  { id: "c-seed4", at: Date.now() - 9 * DAY, first: "Hugo", last: "Fontaine", email: "hugo.f@exemple.fr", phone: "06 00 00 00 14", city: "Lille", statut: "etudiant", voie: "talents", parcours: "summer", promo: "rivoli", school: "École de design (fictive)", diploma: "Bachelor Design produit", experience: "Projets d'école avec un atelier de maroquinerie", motivation: "Le design produit dans le luxe, et comprendre la vente pour mieux concevoir.", metier: "Développement produit", maisons: "Atelier Morel", fin: { cpf: 0, employeur: 0, ft: 0, perso: 2400, echeances: 3 }, state: "inscrit", seed: true },
  { id: "c-seed5", at: Date.now() - 12 * DAY, first: "Amira", last: "Belkacem", email: "amira.b@exemple.fr", phone: "06 00 00 00 15", city: "Nice", statut: "salarie", voie: "reconversion", parcours: "conseiller", promo: "faubourg", school: "", diploma: "Diplôme d'État infirmier", experience: "Infirmière depuis 9 ans", motivation: "L'écoute et le soin de l'autre, dans un autre cadre.", metier: "Conseiller·ère de vente", maisons: "Maison Ombelle", fin: { cpf: 4100, employeur: 0, ft: 0, perso: 2800, echeances: 10 }, state: "inscrit", seed: true },
  { id: "c-seed6", at: Date.now() - 15 * DAY, first: "Paul", last: "Garnier", email: "paul.g@exemple.fr", phone: "06 00 00 00 16", city: "Paris", statut: "etudiant", voie: "talents", parcours: "prepa", promo: "vendome", school: "École de commerce (fictive)", diploma: "Bachelor", experience: "Vendeur saisonnier", motivation: "Découvrir le secteur.", metier: "Je ne sais pas encore", maisons: "", state: "liste", seed: true },
];

const SEED_FEED: Post[] = [
  { id: "p1", at: Date.now() - 3 * 3600000, by: "Hélène Variot", role: "Directrice pédagogique", kind: "fil", t: "Bravo à la promotion Saint-Honoré : 18 sur 20 ont validé le bloc III cette semaine. Prochaine étape, le jury blanc du 15 : les créneaux sont ouverts dans Évaluations.", replies: [{ by: "Karim Haddad", t: "Merci ! J'ai réservé jeudi.", at: Date.now() - 2 * 3600000 }], thanks: ["karim"] },
  { id: "p2", at: Date.now() - 26 * 3600000, by: "Sarah L.", role: "Promotion Montaigne", kind: "entraide", t: "Quelqu'un aurait une astuce pour retenir la différence entre nubuck et cuir velours ?", replies: [{ by: "Inès Moreau", t: "Nubuck = poncé côté fleur (dessus), velours = poncé côté chair (dessous). Je me dis « N comme nez, le dessus ».", at: Date.now() - 24 * 3600000 }, { by: "Bastien Roux", t: "Parfait, Inès. Et au toucher, le nubuck est plus fin et plus serré.", at: Date.now() - 20 * 3600000 }], thanks: ["ines"] },
  { id: "p3", at: Date.now() - 3 * DAY, by: "Mehdi T.", role: "Promotion Saint-Honoré", kind: "fil", t: "Visite d'atelier de joaillerie hier : voir le sertisseur travailler au binoculaire change complètement la manière de présenter une bague.", replies: [], thanks: ["karim", "ines"] },
  { id: "p4", at: Date.now() - 4 * DAY, by: "Léna P.", role: "Promotion Montaigne", kind: "entraide", t: "Pour l'étude de cas Vasseur : vous comptez le taux de transformation sur les visiteurs de la semaine ou du samedi seulement ?", replies: [{ by: "Arnaud Lesage", t: "Sur la même période que les tickets, toujours : ici, la semaine entière.", at: Date.now() - 4 * DAY + 3600000 }], thanks: [] },
];

function fresh(): School {
  return {
    viewer: "ines",
    learners: {
      ines: { id: "ines", first: "Inès", last: "Moreau", line: "Étudiante en école de commerce · voie Talents", voie: "talents", parcours: "prepa", promo: "montaigne" },
      karim: { id: "karim", first: "Karim", last: "Haddad", line: "Ancien chef de réception · voie Reconversion (CPF)", voie: "reconversion", parcours: "conseiller", promo: "saint-honore" },
      moi: null,
    },
    progress: { ines: seeded(11, ["b1"], 60), karim: seeded(24, ["b1", "b2", "b3"], 55), moi: emptyProgress() },
    candidatures: SEED_CANDS,
    draft: { step: 0 },
    mc: { mc1: ["karim"], mc3: ["ines"] },
    coaching: [{ id: "k1", learner: "karim", coach: "c1", date: isoDay(Date.now() + 2 * DAY), time: "11h00", topic: "Préparer le jury", note: "Revoir la présentation d'une icône." }],
    feed: SEED_FEED,
  };
}

function load(): School {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const v = JSON.parse(raw); const f = fresh(); return { ...f, ...v, learners: { ...f.learners, ...v.learners }, progress: { ...f.progress, ...v.progress } }; }
  } catch { /* stockage indisponible */ }
  return fresh();
}

let state: School = load();
const subs = new Set<() => void>();
function emit() { subs.forEach((f) => f()); }
export function setSchool(f: (s: School) => School) {
  state = f(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignoré */ }
  emit();
}
function subscribe(f: () => void) {
  subs.add(f);
  const on = (e: StorageEvent) => { if (e.key === KEY) { state = load(); emit(); } };
  addEventListener("storage", on);
  return () => { subs.delete(f); removeEventListener("storage", on); };
}
export function useSchool() {
  const s = useSyncExternalStore(subscribe, () => state);
  return [s, setSchool] as const;
}
export function resetSchool() { setSchool(() => fresh()); }

/* ---------- Dérivés ---------- */

export function lessonsOf(parcoursId: string) {
  const p = parcoursById(parcoursId);
  return ALL_LESSONS.filter((l) => p.blocs.includes(l.bloc.id));
}
export function pctOf(pr: Progress, parcoursId: string) {
  const ls = lessonsOf(parcoursId);
  return ls.length ? Math.round((ls.filter((l) => pr.done[l.id]).length / ls.length) * 100) : 0;
}
export function blocPct(pr: Progress, blocId: string) {
  const b = BLOCS.find((x) => x.id === blocId)!;
  const ls = b.modules.flatMap((m) => m.lessons);
  return Math.round((ls.filter((l) => pr.done[l.id]).length / ls.length) * 100);
}
export function streak(pr: Progress) {
  const set = new Set(pr.days); let n = 0; let d = Date.now();
  while (set.has(isoDay(d))) { n++; d -= DAY; }
  return n;
}
export function markDay(pr: Progress): Progress { const d = isoDay(Date.now()); return pr.days.includes(d) ? pr : { ...pr, days: [...pr.days, d] }; }

/* Inscrits par promotion : la base semée plus les candidatures inscrites ou admises de la démo. */
export function promoFill(s: School, promoId: string) {
  const p = PROMOS.find((x) => x.id === promoId);
  if (!p) return 0;
  return p.seeded + s.candidatures.filter((c) => !c.seed && c.promo === promoId && (c.state === "inscrit" || c.state === "admis")).length;
}
export const priceOf = (parcoursId: string) => PARCOURS.find((p) => p.id === parcoursId)?.price ?? 0;
