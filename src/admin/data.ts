// Espace Socrate (admin) : données de démonstration ENTIÈREMENT FICTIVES (dépôt public).
// Sessions, formateurs, programmes, automatisations. Aucune vraie Maison, aucune vraie personne.

import { CATALOGUE, CULTURE_LUXE, type Offer } from "../lib/content";

export const ADMIN_TODAY = "2026-12-04";

/* ---------- Dates ---------- */
export const addD = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
export const diffD = (a: string, b: string) => Math.round((new Date(a + "T12:00:00").getTime() - new Date(b + "T12:00:00").getTime()) / 86400000);
export const fr = (iso: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", o);
export const frLong = (iso: string) => fr(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const hm = (min: number) => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;
export const parseHm = (s: string) => { const m = s.match(/(\d{1,2})h(\d{2})?/); return m ? +m[1] * 60 + (+(m[2] ?? 0)) : 9 * 60; };

/* ---------- Petit hasard déterministe (mêmes chiffres à chaque chargement) ---------- */
export function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

/* ---------- Types ---------- */
export type Lang = "FR" | "EN" | "ES" | "IT" | "DE";
export interface Person { id: string; first: string; last: string; email: string; role: string }
export interface Trainer { id: string; first: string; last: string; city: string; langs: Lang[]; skills: string[]; rate: number; off: string[]; bio: string; internal?: boolean }
export type ModKind = "accueil" | "apport" | "atelier" | "quiz" | "pause" | "repas" | "visite" | "bilan";
export interface Module { id: string; title: string; minutes: number; kind: ModKind; detail: string }
export interface Programme { id: string; title: string; offerId: string; start: string; days: Module[][]; updated?: number }
export type Logi = { id: string; group: "Salle et matériel" | "Traiteur" | "Hôtel et transport" | "Supports"; label: string; done: boolean };
export interface Training {
  id: string; title: string; offerId: string; programmeId: string; client: string; city: string; place: string;
  start: string; days: number; time: string; trainerId: string; lang: Lang; seats: number;
  linked?: boolean; // participants lus dans la Maison du store partagé
  people: Person[];
  signed: Record<string, number>; // `${pid}@${jour}` -> horodatage
  logistics: Logi[]; caterer: string; hotel: string;
  done: Record<string, number>; // convocation, programme, emargement, attestation, brief, chaud, froid…
  nps: number[]; quiz: { pre: number; post: number }[];
  option?: boolean; // session en option (pas encore confirmée)
}
export interface Rule { id: string; label: string; when: string; then: string; on: boolean; key: "convocation" | "brief" | "rappel" | "chaud" | "froid" | "relance" | "attestation" | "custom"; runs: number; offset?: number }
export interface Journal { id: string; at: number; clock: string; rule: string; text: string; href?: string }

/* ---------- Villes (carte) ---------- */
export const CITIES: Record<string, { lat: number; lon: number }> = {
  Paris: { lat: 48.86, lon: 2.35 }, Lyon: { lat: 45.76, lon: 4.84 }, Madrid: { lat: 40.42, lon: -3.7 }, Londres: { lat: 51.5, lon: -0.12 },
  Genève: { lat: 46.2, lon: 6.14 }, Milan: { lat: 45.46, lon: 9.19 }, Monaco: { lat: 43.74, lon: 7.42 }, Bordeaux: { lat: 44.84, lon: -0.58 },
};

/* ---------- Formateurs (fictifs) ---------- */
export const TRAINERS: Trainer[] = [
  { id: "pauline", first: "Pauline", last: "", city: "Paris", langs: ["FR", "EN"], skills: ["Culture luxe", "Vente", "Expérience", "Sur-mesure", "Savoir-être"], rate: 0, off: ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24"], bio: "Fondatrice. Culture du luxe, expérience client, conseil.", internal: true },
  { id: "ar", first: "Alma", last: "Reyes", city: "Madrid", langs: ["FR", "ES", "EN"], skills: ["Culture luxe", "Vente"], rate: 1100, off: ["2027-01-20", "2027-01-21", "2027-01-22"], bio: "Retail et culture luxe pour l'Espagne et l'Amérique latine." },
  { id: "pl", first: "Paul", last: "Lemaire", city: "Paris", langs: ["FR", "EN"], skills: ["Savoir-être", "Expérience"], rate: 950, off: ["2027-02-04", "2027-02-05"], bio: "Étiquette, art de recevoir, codes de l'élégance française." },
  { id: "em", first: "Eva", last: "Marchetti", city: "Paris", langs: ["FR", "IT", "EN"], skills: ["Management", "Savoir-être"], rate: 1000, off: [], bio: "Management, leadership, intelligence émotionnelle." },
  { id: "hv", first: "Hélène", last: "Varga", city: "Genève", langs: ["FR", "EN", "DE"], skills: ["Vente", "Culture luxe", "Expérience"], rate: 1200, off: ["2027-02-18"], bio: "Horlogerie, joaillerie, cérémonie de vente." },
  { id: "ol", first: "Oscar", last: "Lind", city: "Londres", langs: ["EN", "FR"], skills: ["Vente", "Management"], rate: 1150, off: [], bio: "Clienteling et vente internationale, marchés anglo-saxons." },
];
export const trainerName = (id: string, list = TRAINERS) => { const t = list.find((x) => x.id === id); return t ? `${t.first}${t.last ? " " + t.last : ""}` : "À confier"; };

/* ---------- Programmes : générés depuis le catalogue, Culture Luxe depuis le minutage réel ---------- */
let uid = 0;
const mid = () => "m" + (++uid).toString(36) + Math.random().toString(36).slice(2, 5);

const kindOf = (t: string): ModKind =>
  /café|accueil/i.test(t) ? "accueil" : /déjeuner|repas/i.test(t) ? "repas" : /pause/i.test(t) ? "pause" : /quiz/i.test(t) ? "quiz" : /visite|boutique|atelier de/i.test(t) ? "visite" : /bilan|clôture|conclusion|évaluation/i.test(t) ? "bilan" : /atelier|jeu|cas|mise en situation|exercice|icebreaker/i.test(t) ? "atelier" : "apport";

function fromCultureLuxe(): Programme {
  const days = CULTURE_LUXE.days.map((d) => {
    const s = d.slots;
    return s.map((x, i) => {
      const a = parseHm(x.time), b = i + 1 < s.length ? parseHm(s[i + 1].time) : a + 30;
      return { id: mid(), title: x.title, minutes: Math.max(5, b - a), kind: kindOf(x.title), detail: x.detail } as Module;
    });
  });
  return { id: "prog-culture-luxe", title: "Culture Luxe", offerId: "culture-luxe", start: CULTURE_LUXE.days[0]?.slots[0]?.time ?? "9h00", days };
}

export function genProgramme(o: Offer, nDays = 1): Programme {
  const n = Math.max(1, nDays);
  const per = Math.max(1, Math.ceil(o.modules.length / n));
  const r5 = (x: number) => Math.max(15, Math.round(x / 5) * 5);
  const days: Module[][] = [];
  for (let d = 0; d < n; d++) {
    const mods = o.modules.slice(d * per, d * per + per);
    if (!mods.length) mods.push("Approfondissement et cas pratiques");
    // Journée de 9h00 à 17h30 : 510 min, dont accueil, pauses, déjeuner, quiz et bilan.
    const fixed = 30 + (d === 0 ? 15 : 0) + 15 + 75 + 15 + 30;
    const each = (510 - fixed) / mods.length;
    const half = Math.ceil(mods.length / 2);
    const list: Module[] = [{ id: mid(), title: "Café d'accueil", minutes: 30, kind: "accueil", detail: "Accueil, chevalets, tour de table." }];
    if (d === 0) list.push({ id: mid(), title: "Quiz d'ouverture", minutes: 15, kind: "quiz", detail: "Positionnement avant formation, sur téléphone." });
    const block = (m: string, i: number) => {
      const a = r5(each * 0.6), b = r5(each - a);
      list.push({ id: mid(), title: m, minutes: a, kind: "apport", detail: o.objectives[(d * per + i) % Math.max(1, o.objectives.length)] ?? "Apport et exemples de Maisons." });
      list.push({ id: mid(), title: "Atelier : " + m.split(/[:,(]/)[0].trim().toLowerCase(), minutes: b, kind: "atelier", detail: "Mise en situation en binômes, restitution." });
    };
    mods.slice(0, half).forEach((m, i) => { block(m, i); if (i === 0) list.push({ id: mid(), title: "Pause", minutes: 15, kind: "pause", detail: "Café, eaux, fruits." }); });
    list.push({ id: mid(), title: "Déjeuner", minutes: 75, kind: "repas", detail: "Déjeuner servi sur place." });
    mods.slice(half).forEach((m, i) => { block(m, half + i); if (i === 0) list.push({ id: mid(), title: "Pause", minutes: 15, kind: "pause", detail: "Café, eaux, fruits." }); });
    if (mods.length - half < 1) list.push({ id: mid(), title: "Pause", minutes: 15, kind: "pause", detail: "Café, eaux, fruits." });
    list.push({ id: mid(), title: d === n - 1 ? "Quiz final et bilan" : "Synthèse de la journée", minutes: 30, kind: d === n - 1 ? "bilan" : "quiz", detail: d === n - 1 ? "Quiz de sortie, évaluation à chaud, remise des attestations." : "Les trois idées à retenir." });
    days.push(list);
  }
  return { id: "prog-" + o.id, title: o.title, offerId: o.id, start: "9h00", days };
}

export const offerDays = (o?: Offer) => { if (!o) return 1; const sur = o.duration.match(/sur (\d) jours/); if (sur) return +sur[1]; const m = o.duration.match(/(\d+)\s*(jour|journée)/i); return m ? Math.min(3, +m[1]) : 1; };
export function seedProgrammes(): Programme[] {
  return CATALOGUE.map((o) => (o.id === "culture-luxe" ? fromCultureLuxe() : genProgramme(o, offerDays(o))));
}

/* ---------- Participants fictifs ---------- */
const FIRST = ["Margaux", "Victor", "Chloé", "Adrien", "Élise", "Nathan", "Manon", "Gabriel", "Lucie", "Arthur", "Zoé", "Raphaël", "Alice", "Jules", "Romane", "Louise", "Paul", "Iris", "Théo", "Agathe", "Emma", "Oliver", "Amelia", "Lucía", "Mateo", "Carmen", "Diego", "Harriet", "Freddie", "Imogen"];
const LAST = ["Dubreuil", "Garnier", "Leclerc", "Moreau", "Perrin", "Lambert", "Fabre", "Roussel", "Marchand", "Blanchard", "Chevalier", "Giraud", "Carpentier", "Mercier", "Hamon", "Vidal", "Aubry", "Collin", "Barbier", "Renaud", "Ashdown", "Whitlock", "Navarro", "Ortega", "Salas", "Pemberton", "Gallardo", "Fairfax"];
const ROLES = ["Conseiller·ère de vente", "Client advisor", "Responsable de boutique", "Assistant·e manager", "Responsable clientèle", "Ambassadeur·rice de marque"];
const DOMAIN: Record<string, string> = { verlaine: "maison-verlaine.com", celeste: "celeste-paris.com", duras: "duras.com", ombelle: "ombelle.com", hartwell: "hartwell.co.uk", lysandre: "lysandre.fr" };
export function seedPeople(tid: string, client: string, n: number, lang: Lang): Person[] {
  const r = rng(tid);
  const fOff = lang === "EN" ? 21 : lang === "ES" ? 23 : 0;
  const lOff = lang === "EN" ? 20 : lang === "ES" ? 22 : 0;
  const used = new Set<string>();
  const out: Person[] = [];
  for (let i = 0; out.length < n && i < 200; i++) {
    const first = lang === "FR" ? FIRST[Math.floor(r() * 20)] : FIRST[fOff + Math.floor(r() * 9) % (FIRST.length - fOff)];
    const last = lang === "FR" ? LAST[Math.floor(r() * 20)] : LAST[lOff + Math.floor(r() * 8) % (LAST.length - lOff)];
    const k = first + last;
    if (used.has(k)) continue;
    used.add(k);
    const email = `${first}.${last}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") + "@" + (DOMAIN[client] ?? "maison.com");
    out.push({ id: `${tid}-p${out.length + 1}`, first, last, email, role: ROLES[Math.floor(r() * ROLES.length)] });
  }
  return out;
}

export function defaultLogistics(t: { city: string; trainerId: string; seats: number; days: number }, trainers = TRAINERS): Logi[] {
  const tr = trainers.find((x) => x.id === t.trainerId);
  const away = tr && tr.city !== t.city;
  const L = (group: Logi["group"], label: string): Logi => ({ id: "l" + Math.random().toString(36).slice(2, 8), group, label, done: false });
  return [
    L("Salle et matériel", "Salle réservée, disposition en U"),
    L("Salle et matériel", "Vidéoprojecteur, HDMI et clicker testés"),
    L("Salle et matériel", "Wi-Fi invité pour le quiz en direct"),
    L("Salle et matériel", `Chevalets nominatifs (${t.seats})`),
    L("Supports", `Livrets participant imprimés (${t.seats} ex.)`),
    L("Supports", "Kit formateur et objets de démonstration"),
    L("Traiteur", `Café d'accueil et pauses (${t.days} j)`),
    L("Traiteur", `Déjeuners (${t.seats + 1} couverts × ${t.days})`),
    L("Traiteur", "Régimes alimentaires recueillis"),
    ...(away ? [L("Hôtel et transport", `Train ou vol du formateur (${tr!.city} → ${t.city})`), L("Hôtel et transport", `Hôtel du formateur, ${t.days} nuit${t.days > 1 ? "s" : ""}`)] : [L("Hôtel et transport", "Taxi retour du matériel")]),
  ];
}

export const CATERERS = ["Maison Pradier, traiteur", "Les Tables de Lucie", "Atelier Gourmand", "Bon Appétit Events"];
export const HOTELS = ["Hôtel des Arcades", "Le Petit Vendôme", "Hôtel Lumière", "Casa Serrano", "The Mayfair Rooms", "Aucun (formateur sur place)"];

/* ---------- Sessions ---------- */
type Seed = Omit<Training, "people" | "signed" | "logistics" | "done" | "nps" | "quiz" | "programmeId" | "caterer" | "hotel"> & { n: number };
const SEEDS: Seed[] = [
  { id: "t-sac", title: "Selling across Cultures", offerId: "selling-across-cultures", client: "celeste", city: "Paris", place: "Atelier, Paris 1er", start: "2026-09-02", days: 1, time: "9h00 – 17h30", trainerId: "pauline", lang: "FR", seats: 8, n: 8 },
  { id: "t-vm2", title: "Vibrant Management · cohorte 2", offerId: "fondamentaux-management", client: "verlaine", city: "Paris", place: "Salon privé, Paris 8e", start: "2026-09-15", days: 3, time: "9h30 – 17h30", trainerId: "em", lang: "FR", seats: 10, n: 10 },
  { id: "t-mad", title: "Culture Luxe en espagnol", offerId: "culture-luxe", client: "duras", city: "Madrid", place: "Showroom, calle Serrano", start: "2026-10-08", days: 2, time: "9h30 – 17h30", trainerId: "ar", lang: "ES", seats: 12, n: 11 },
  { id: "t-fl", title: "Fantastic Leadership", offerId: "fantastic-leadership", client: "verlaine", city: "Paris", place: "Salon privé, Paris 8e", start: "2026-11-17", days: 2, time: "9h30 – 17h30", trainerId: "em", lang: "FR", seats: 8, n: 8 },
  { id: "t-lon", title: "Selling across Cultures · Londres", offerId: "selling-across-cultures", client: "hartwell", city: "Londres", place: "Flagship, New Bond Street", start: "2026-12-03", days: 2, time: "9h00 – 17h00", trainerId: "ol", lang: "EN", seats: 10, n: 9 },
  { id: "t-disc", title: "Séminaire DISC & drivers de motivation", offerId: "disc-wpmot", client: "celeste", city: "Paris", place: "Atelier, Paris 1er", start: "2026-12-09", days: 1, time: "9h00 – 17h00", trainerId: "em", lang: "FR", seats: 8, n: 7 },
  { id: "t-lys", title: "Culture Luxe · nouvelle boutique", offerId: "culture-luxe", client: "lysandre", city: "Lyon", place: "Boutique, presqu'île de Lyon", start: "2026-12-15", days: 1, time: "9h00 – 17h30", trainerId: "pauline", lang: "FR", seats: 10, n: 6, option: true },
  { id: "t-vm3", title: "Vibrant Management · cohorte 3", offerId: "fondamentaux-management", client: "verlaine", city: "Paris", place: "Salon privé, Paris 8e", start: "2027-01-14", days: 3, time: "9h30 – 17h30", trainerId: "em", lang: "FR", seats: 10, n: 9 },
  { id: "t-cl", title: "Culture Luxe · Retail Paris", offerId: "culture-luxe", client: "verlaine", city: "Paris", place: "Salon privé, Paris 8e", start: "2027-01-21", days: 2, time: "9h30 – 17h30", trainerId: "pauline", lang: "FR", seats: 12, n: 0, linked: true },
  { id: "t-el", title: "L'élégance à la française", offerId: "elegance-codes", client: "celeste", city: "Paris", place: "Atelier, Paris 1er", start: "2027-01-28", days: 1, time: "9h00 – 17h00", trainerId: "pl", lang: "FR", seats: 10, n: 8 },
  { id: "t-fit", title: "Fitting Ceremony", offerId: "selling-ceremony", client: "celeste", city: "Paris", place: "Atelier, Paris 1er", start: "2027-02-04", days: 1, time: "9h00 – 17h00", trainerId: "", lang: "FR", seats: 10, n: 0, linked: true },
  { id: "t-mad2", title: "Culture Luxe en espagnol · cohorte 2", offerId: "culture-luxe", client: "duras", city: "Madrid", place: "Showroom, calle Serrano", start: "2027-02-08", days: 2, time: "9h30 – 17h30", trainerId: "ar", lang: "ES", seats: 12, n: 10 },
  { id: "t-hor", title: "Les essentiels de l'Horlogerie", offerId: "culture-luxe", client: "ombelle", city: "Paris", place: "Boutique, place Vendôme", start: "2027-02-18", days: 1, time: "9h30 – 17h00", trainerId: "", lang: "FR", seats: 8, n: 0, linked: true, option: true },
];

export function seedTrainings(): Training[] {
  return SEEDS.map(({ n, ...s }) => {
    const r = rng(s.id);
    const people = s.linked ? [] : seedPeople(s.id, s.client, n, s.lang);
    const end = addD(s.start, s.days - 1);
    const past = diffD(end, ADMIN_TODAY) < 0;
    const now = !past && diffD(s.start, ADMIN_TODAY) <= 0;
    const signed: Record<string, number> = {};
    const base = new Date(s.start + "T09:12:00").getTime();
    if (past || now) {
      const lastDay = now ? diffD(ADMIN_TODAY, s.start) : s.days - 1;
      people.forEach((p, i) => {
        for (let d = 0; d <= lastDay; d++) {
          const isToday = now && d === lastDay;
          const miss = isToday ? i % 3 === 1 : r() < 0.04;
          if (!miss) signed[`${p.id}@${d}`] = base + d * 86400000 + Math.floor(r() * 1500000);
        }
      });
    }
    const done: Record<string, number> = {};
    const toTs = (iso: string) => new Date(iso + "T08:00:00").getTime();
    if (diffD(s.start, ADMIN_TODAY) <= 7) { done.convocation = toTs(addD(s.start, -7)); done.programme = toTs(addD(s.start, -7)); }
    if (diffD(s.start, ADMIN_TODAY) <= 3) done.brief = toTs(addD(s.start, -3));
    if (past) { done.emargement = toTs(end); done.attestation = toTs(end); done.chaud = toTs(addD(end, 1)); }
    if (past && diffD(ADMIN_TODAY, end) >= 30) done.froid = toTs(addD(end, 30));
    const nps = past ? people.map(() => { const x = r(); return x < 0.68 ? 10 - Math.floor(r() * 2) : x < 0.93 ? 7 + Math.floor(r() * 2) : 4 + Math.floor(r() * 3); }) : [];
    const quiz = past || now ? people.map(() => { const pre = 38 + Math.floor(r() * 30); return { pre, post: past ? Math.min(98, pre + 18 + Math.floor(r() * 26)) : 0 }; }) : [];
    const logistics = defaultLogistics(s);
    if (past || now || diffD(s.start, ADMIN_TODAY) < 10) logistics.forEach((l) => (l.done = past || now || r() < 0.6));
    return {
      ...s, programmeId: "prog-" + s.offerId, people, signed, done, nps, quiz, logistics,
      caterer: CATERERS[Math.floor(r() * CATERERS.length)],
      hotel: TRAINERS.find((t) => t.id === s.trainerId)?.city === s.city || !s.trainerId ? HOTELS[5] : HOTELS[s.city === "Madrid" ? 3 : s.city === "Londres" ? 4 : 0],
    } satisfies Training;
  });
}

export const RULES: Rule[] = [
  { id: "r-conv", key: "convocation", label: "Convocations", when: "7 jours avant le début d'une session", then: "envoyer à chaque participant sa convocation, le programme et le plan d'accès", on: true, runs: 14 },
  { id: "r-brief", key: "brief", label: "Brief formateur", when: "3 jours avant le début d'une session", then: "envoyer au formateur la liste des participants, la logistique et le kit", on: true, runs: 9 },
  { id: "r-rappel", key: "rappel", label: "Rappel la veille", when: "la veille du premier jour", then: "envoyer un SMS de rappel (horaires, adresse, code du quiz)", on: false, runs: 0 },
  { id: "r-att", key: "attestation", label: "Attestations", when: "à la fin du dernier jour", then: "générer les attestations de fin de formation pour les présents", on: true, runs: 11 },
  { id: "r-chaud", key: "chaud", label: "Évaluation à chaud", when: "le lendemain de la session (J+1)", then: "envoyer le questionnaire de satisfaction à chaud", on: true, runs: 11 },
  { id: "r-froid", key: "froid", label: "Évaluation à froid", when: "30 jours après la session (J+30)", then: "envoyer le questionnaire à froid au participant et à son manager", on: true, runs: 8 },
  { id: "r-relance", key: "relance", label: "Relance facture", when: "une facture dépasse son échéance", then: "envoyer une relance courtoise, puis une tous les 7 jours", on: true, runs: 3 },
];

export const MOD_LIBRARY: Omit<Module, "id">[] = [
  { title: "Café d'accueil", minutes: 30, kind: "accueil", detail: "Accueil, chevalets, tour de table." },
  { title: "Quiz en direct", minutes: 15, kind: "quiz", detail: "Quiz projeté, réponses sur téléphone, podium." },
  { title: "Apport : histoire d'une Maison", minutes: 60, kind: "apport", detail: "Fondateur, icônes, codes transmis." },
  { title: "Atelier en binômes", minutes: 45, kind: "atelier", detail: "Mise en situation, restitution croisée." },
  { title: "Jeu de rôle client", minutes: 40, kind: "atelier", detail: "Accueil d'une cliente internationale, débrief." },
  { title: "Visite de boutique ou d'atelier", minutes: 90, kind: "visite", detail: "Observation guidée, grille de lecture Socrate." },
  { title: "Pause", minutes: 15, kind: "pause", detail: "Café, eaux, fruits." },
  { title: "Déjeuner", minutes: 75, kind: "repas", detail: "Servi sur place." },
  { title: "Bilan et évaluation à chaud", minutes: 30, kind: "bilan", detail: "Tour de table, questionnaire, attestations." },
];
export const KIND_LABEL: Record<ModKind, string> = { accueil: "Accueil", apport: "Apport", atelier: "Atelier", quiz: "Quiz", pause: "Pause", repas: "Repas", visite: "Visite", bilan: "Bilan" };
