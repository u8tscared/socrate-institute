import { useEffect, useState } from "react";
import type { Maison, Participant } from "../lib/data";
import { hashOf } from "../design";

/* Espace Maison « salon privé » : état propre (projets, réservations, échanges, bons de commande, Malle, rôles),
   gardé dans le navigateur comme le reste de la démo. Données 100 % fictives. */

export type Level = 1 | 2;
export type RoleId = "formation" | "direction" | "achats" | "lecture";
export const ROLES: Record<RoleId, { label: string; can: string }> = {
  formation: { label: "Responsable formation", can: "Rédige les demandes, valide au niveau 1" },
  direction: { label: "Direction retail", can: "Valide au niveau 2, engage la Maison" },
  achats: { label: "Achats", can: "Émet les bons de commande, valide au niveau 2" },
  lecture: { label: "Lecture seule", can: "Consulte le programme et les livrables" },
};

export interface Brief {
  objectif: string; public: string; format: string; langue: string; effectif: number; sessions: number;
  periode: string; ambition: "essentiel" | "signature" | "prestige"; notes: string;
}
export interface Approval { level: Level; by: string; at: number; ok: boolean; comment: string }
export interface Project { id: string; at: number; ref: string; title: string; brief: Brief; total: number; status: "attente-n1" | "attente-n2" | "valide" | "refuse" | "transmis"; approvals: Approval[]; author: string }
export interface Booking { id: string; date: string; slot: "journee" | "matin" | "apres-midi"; theme: string; status: "demande" | "confirme"; at: number }
export interface Msg { id: string; at: number; from: "maison" | "socrate"; author: string; text: string; file?: { name: string; size: number } }
export interface PO { id: string; num: string; at: number; label: string; amount: number; status: "emis" | "engage" | "facture" }
export type MalleCat = "supports" | "videos" | "fiches" | "certificats" | "comptes-rendus";
export interface MalleItem { id: string; cat: MalleCat; title: string; detail: string; size: string; at: number; owner: "socrate" | "maison"; url?: string; fav?: boolean }
export interface Person { id: string; name: string; email: string; role: RoleId }

export interface MS {
  projects: Project[]; bookings: Booking[]; msgs: Msg[]; pos: PO[]; malle: MalleItem[]; people: Person[];
  actor: string; budget: number; roi: { panier: number; hausse: number; ventes: number };
}

const DAY = 86400000;
export const T0 = new Date("2026-12-05T10:00:00").getTime();
const KEY = "socrate-maison3-v1";

const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, "").trim().replace(/\s+/g, ".");
export const domainOf = (m: Maison) => m.name.replace(/^Maison /, "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-") + ".com";

function seed(m: Maison): MS {
  const dom = domainOf(m);
  const people: Person[] = [
    { id: "own", name: m.contact.name, email: `${slug(m.contact.name)}@${dom}`, role: "formation" },
    { id: "dir", name: "Hélène Varenne", email: `helene.varenne@${dom}`, role: "direction" },
    { id: "ach", name: "Gaspard Lemoine", email: `gaspard.lemoine@${dom}`, role: "achats" },
    { id: "lec", name: "Nadia Chevalier", email: `nadia.chevalier@${dom}`, role: "lecture" },
  ];
  const brief: Brief = { objectif: "Transmettre l'histoire des icônes", public: "Conseillers de vente", format: "Présentiel en boutique", langue: "Français", effectif: 24, sessions: 2, periode: "Printemps 2027", ambition: "signature", notes: "Lancement de la collection de printemps." };
  return {
    people, actor: "own", budget: 60000,
    roi: { panier: 1850, hausse: 2, ventes: 38 },
    projects: [
      { id: "p-seed", at: T0 - 3 * DAY, ref: "DP-2027-031", title: "Ambassadeurs des icônes · printemps", brief, total: 20090, status: "attente-n2", author: m.contact.name,
        approvals: [{ level: 1, by: m.contact.name, at: T0 - 2 * DAY, ok: true, comment: "Aligné avec le plan de formation 2027." }] },
    ],
    bookings: [
      { id: "bk1", date: "2027-01-21", slot: "journee", theme: m.programme.title, status: "confirme", at: T0 - 10 * DAY },
      { id: "bk2", date: "2027-01-22", slot: "journee", theme: m.programme.title, status: "confirme", at: T0 - 10 * DAY },
    ],
    msgs: [
      { id: "g1", at: T0 - 6 * DAY, from: "socrate", author: "Pauline · Socrate", text: `Bonjour ${m.contact.name.split(" ")[0]}, le programme de ${m.programme.title} est prêt. Vous trouverez le déroulé dans la Malle, rubrique Supports.` },
      { id: "g2", at: T0 - 5 * DAY, from: "maison", author: m.contact.name, text: "Merci Pauline. Pourrions-nous ajouter un temps sur les nouveautés de la saison ?" },
      { id: "g3", at: T0 - 5 * DAY + 3 * 3600000, from: "socrate", author: "Pauline · Socrate", text: "Bien sûr. Je l'intègre à la deuxième journée et vous envoie la fiche mémo mise à jour.", file: { name: "Fiche-memo-saison.pdf", size: 284000 } },
    ],
    pos: [
      { id: "po1", num: "BC-2026-118", at: T0 - 70 * DAY, label: "Vibrant Management · cohorte 2", amount: 14200, status: "facture" },
      { id: "po2", num: "BC-2026-141", at: T0 - 8 * DAY, label: `${m.programme.title} · acompte 30 %`, amount: 5520, status: "engage" },
    ],
    malle: [
      { id: "ml1", cat: "supports", title: `${m.programme.title} · support de la journée 1`, detail: "48 pages · version boutique", size: "6,2 Mo", at: T0 - 6 * DAY, owner: "socrate" },
      { id: "ml2", cat: "supports", title: "Les codes des Maisons · carnet visuel", detail: "32 pages illustrées", size: "4,8 Mo", at: T0 - 20 * DAY, owner: "socrate" },
      { id: "ml3", cat: "videos", title: "Capsule · l'histoire de la malle", detail: "4 min 20 · sous-titrée", size: "86 Mo", at: T0 - 15 * DAY, owner: "socrate" },
      { id: "ml4", cat: "videos", title: "Capsule · recevoir comme dans un salon", detail: "3 min 05", size: "61 Mo", at: T0 - 4 * DAY, owner: "socrate" },
      { id: "ml5", cat: "fiches", title: "Fiche mémo · dix icônes à raconter", detail: "Recto verso, à glisser en réserve", size: "420 Ko", at: T0 - 5 * DAY, owner: "socrate" },
      { id: "ml6", cat: "fiches", title: "Fiche mémo · vocabulaire des matières", detail: "Cuirs, toiles, finitions", size: "380 Ko", at: T0 - 12 * DAY, owner: "socrate" },
      { id: "ml7", cat: "certificats", title: "Certificats · cohorte de septembre", detail: "Un certificat par participant", size: "2,1 Mo", at: T0 - 60 * DAY, owner: "socrate" },
      { id: "ml8", cat: "comptes-rendus", title: "Compte rendu · Vibrant Management", detail: "Présence, quiz, verbatims, recommandations", size: "1,3 Mo", at: T0 - 58 * DAY, owner: "socrate" },
      { id: "ml9", cat: "comptes-rendus", title: "Compte rendu · comité de lancement", detail: "Décisions et calendrier", size: "260 Ko", at: T0 - 30 * DAY, owner: "socrate" },
    ],
  };
}

type All = Record<string, MS>;
const read = (): All => { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} return {}; };
let mem: All = read();
const subs = new Set<() => void>();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} subs.forEach((s) => s()); };

export function getMS(m: Maison): MS {
  if (!mem[m.id]) mem = { ...mem, [m.id]: seed(m) };
  return mem[m.id];
}
export function editMS(m: Maison, f: (s: MS) => MS) {
  mem = { ...mem, [m.id]: f(getMS(m)) };
  save();
}
export function resetMS(m: Maison) { const { [m.id]: _x, ...rest } = mem; mem = rest; save(); }
export function useMS(m: Maison): MS {
  const [, tick] = useState(0);
  useEffect(() => { const s = () => tick((n) => n + 1); subs.add(s); return () => { subs.delete(s); }; }, []);
  return getMS(m);
}
export const uid = (p: string) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const actorOf = (s: MS) => s.people.find((p) => p.id === s.actor) ?? s.people[0];

/* ---------- Données dérivées (stables, calculées depuis le nom) ---------- */
export const rnd = (seed: string, min: number, max: number) => min + (hashOf(seed) % 1000) / 1000 * (max - min);

export const UNIVERS: Record<string, { picto: "malle" | "diamant" | "ciseaux" | "flacon" | "sablier"; mot: string; matiere: string }> = {
  Maroquinerie: { picto: "malle", mot: "le cuir, la malle, le geste du sellier", matiere: "Cuir grainé, toile enduite, laiton" },
  Joaillerie: { picto: "diamant", mot: "la pierre, la lumière, la main du sertisseur", matiere: "Or, diamant, nacre" },
  "Mode & Haute Joaillerie": { picto: "ciseaux", mot: "la coupe, l'essayage, la retouche", matiere: "Soie, tweed, organza" },
  Parfum: { picto: "flacon", mot: "la note, le flacon, le sillage", matiere: "Cristal, iris, ambre" },
};
export const universOf = (m: Maison) => UNIVERS[m.group] ?? { picto: "sablier" as const, mot: "le temps long, le savoir-faire", matiere: "Matières nobles" };

/* Boutiques : celles des participants, plus le réseau international de la Maison. */
const PARIS: Record<string, [number, number]> = {
  "Champs-Élysées": [196, 128], "Place Vendôme": [338, 150], "Saint-Honoré": [282, 168], Galeries: [392, 104], Montaigne: [222, 216],
  Cambon: [330, 186], "Rue du Faubourg": [262, 110], "Avenue Montaigne": [222, 216], "Galerie Vivienne": [420, 160], "Saint-Germain": [356, 282],
  Marais: [470, 196], Vendôme: [338, 150], "Rive gauche": [300, 296], Boutique: [520, 150],
};
export const WORLD: { city: string; bearing: number; km: number }[] = [
  { city: "Londres", bearing: 330, km: 344 }, { city: "Milan", bearing: 128, km: 640 }, { city: "Madrid", bearing: 214, km: 1050 },
  { city: "Dubaï", bearing: 108, km: 5250 }, { city: "New York", bearing: 292, km: 5840 }, { city: "Tokyo", bearing: 32, km: 9710 }, { city: "Shanghai", bearing: 52, km: 9260 },
];

export interface Boutique { name: string; x: number; y: number; staff: number; trained: number; paris: boolean; bearing?: number; km?: number }
export function boutiquesOf(m: Maison, participants: Participant[]): Boutique[] {
  const names = [...new Set(participants.map((p) => p.boutique).filter(Boolean))];
  const base = names.length ? names : ["Saint-Honoré", "Montaigne", "Rive gauche"];
  const paris = base.map((n) => {
    const c = PARIS[n] ?? [260 + (hashOf(n) % 200), 140 + (hashOf(n + "y") % 110)];
    const inP = participants.filter((p) => p.boutique === n);
    const staff = Math.max(inP.length + 2, Math.round(rnd(m.id + n, 8, 18)));
    return { name: n, x: c[0], y: c[1], staff, trained: inP.filter((p) => p.status === "confirme").length + Math.round(rnd(n + "t", 1, 5)), paris: true };
  });
  const k = 3 + (hashOf(m.id) % 4);
  const world = WORLD.slice(0, k).map((w) => {
    const staff = Math.round(rnd(m.id + w.city, 10, 26));
    return { name: w.city, x: 0, y: 0, staff, trained: Math.round(staff * rnd(w.city + m.id, 0.15, 0.9)), paris: false, bearing: w.bearing, km: w.km };
  });
  return [...paris, ...world];
}

/* Collaborateurs : les participants inscrits, et l'équipe élargie de la Maison. */
const FIRST = ["Alix", "Basile", "Capucine", "Diane", "Émile", "Flore", "Gabin", "Hortense", "Isaure", "Jules", "Louise", "Mathis", "Ninon", "Octave", "Pia", "Raphaël", "Salomé", "Timothée", "Valentine", "Zélie"];
const LAST = ["Arnaud", "Besson", "Collin", "Duval", "Esnault", "Ferrand", "Giraud", "Hamon", "Jourdan", "Lacroix", "Maillard", "Noël", "Olivier", "Prévost", "Rey", "Saulnier", "Tessier", "Vidal"];
const ROLES_B = ["Conseillère de vente", "Client advisor", "Responsable de boutique", "Responsable de stock", "Conseiller de vente", "Personal shopper"];
export const LEVELS = ["Initié", "Confirmé", "Expert", "Ambassadeur"] as const;
export const BADGES = [
  { id: "assidu", label: "Assiduité", picto: "agenda" }, { id: "quiz", label: "Quiz parfait", picto: "quiz" }, { id: "conteur", label: "Conteur d'icônes", picto: "plume" },
  { id: "matieres", label: "Œil des matières", picto: "oeil" }, { id: "accueil", label: "Art de recevoir", picto: "cle" }, { id: "laurier", label: "Lauréat", picto: "laurier" },
] as const;
export interface Collab { id: string; first: string; last: string; role: string; boutique: string; score: number; level: number; badges: string[]; since: number; enrolled: boolean; progress: number }
export function collabsOf(m: Maison, participants: Participant[], boutiques: Boutique[]): Collab[] {
  const fromP = participants.map((p) => {
    const sc = p.score ?? Math.round(rnd(p.id, 600, 1500));
    return mk(p.id, p.first, p.last, p.role, p.boutique, sc, true);
  });
  const extra = Array.from({ length: 14 }, (_, i) => {
    const h = hashOf(m.id + i);
    const b = boutiques[h % boutiques.length]?.name ?? "Boutique";
    return mk("x" + i, FIRST[(h >>> 3) % FIRST.length], LAST[(h >>> 7) % LAST.length], ROLES_B[(h >>> 5) % ROLES_B.length], b, Math.round(rnd(m.id + "s" + i, 520, 1950)), false);
  });
  return [...fromP, ...extra];
  function mk(id: string, first: string, last: string, role: string, boutique: string, score: number, enrolled: boolean): Collab {
    const level = score >= 1700 ? 3 : score >= 1400 ? 2 : score >= 1000 ? 1 : 0;
    const h = hashOf(id + first);
    const badges = BADGES.filter((_, k) => (h >> k) & 1 && k <= level + 2).map((b) => b.id);
    return { id, first, last, role, boutique, score, level, badges, since: 2019 + (h % 7), enrolled, progress: Math.min(100, Math.round(score / 20)) };
  }
}

export const SKILLS = ["Culture des Maisons", "Récit des icônes", "Art de recevoir", "Connaissance client", "Matières et savoir-faire", "Vente additionnelle"];
export function skillsOf(m: Maison, team: string) {
  return SKILLS.map((s) => {
    const before = Math.round(rnd(m.id + team + s, 28, 58));
    const after = Math.min(96, before + Math.round(rnd(team + s + "a", 14, 38)));
    return { skill: s, before, after };
  });
}

/* Progression des quiz, session après session. */
export function quizCurve(m: Maison) {
  return ["Diagnostic", "J1 matin", "J1 soir", "J2 matin", "J2 soir", "À 30 jours"].map((l, i) => ({
    label: l, value: Math.round(Math.min(96, 42 + i * 9 + rnd(m.id + l, -4, 6))),
  }));
}

export const eur = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0") + "\u00a0€";
export const dateFr = (t: number | string, opt: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Date(t).toLocaleDateString("fr-FR", opt);
