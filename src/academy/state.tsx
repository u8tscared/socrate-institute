import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/* L'état de la Socrate Academy, partagé par toutes ses rubriques et gardé dans le navigateur.
   Une seule source : l'espace stagiaire et la route #academy lisent et écrivent le même état. */

export interface Exp { id: string; role: string; house: string; place: string; from: string; to: string; detail: string }
export interface Edu { id: string; school: string; degree: string; year: string }
export interface Lang { id: string; name: string; level: string }
export interface CV {
  first: string; last: string; title: string; email: string; phone: string; city: string; link: string; summary: string; owner?: string;
  exps: Exp[]; edu: Edu[]; langs: Lang[]; skills: string; dreams: string[]; why: string;
}
export interface Interview { id: string; at: number; maison: string; role: string; n: number; scores: Record<string, number>; avg: number; minutes: number }
export interface Letter {
  maison: string; role: string; univers: string; hook: number; hookText: string; qualities: string[]; proof: string;
  admire: string[]; admireText: string; bring: string; closing: number; city: string;
}
export interface Booking { id: string; mentor: string; date: string; time: string; topic: string; note: string }
export interface Cert { at: number; no: string }

export interface AState {
  cv: CV; badges: Record<string, number>; marks: string[]; read: string[]; words: string[]; exports: number;
  interviews: Interview[]; letter: Letter; letterExports: number;
  onboard: string[]; bible: string[]; bibleQuiz: number | null; statut: string[];
  press: string[]; pressQuiz: number | null; subscribed: boolean;
  metiers: string[]; metierMatch: string | null;
  bookings: Booking[]; events: string[]; ideas: string[];
  charteQuiz: number | null; slides: number; certs: Record<string, Cert>; etonnement: string;
}

export const uid = () => Math.random().toString(36).slice(2, 8);

export const START: AState = {
  cv: {
    first: "Jade", last: "Bonnet", title: "Ingénierie pédagogique · expérience client", email: "jade@exemple.fr", phone: "06 00 00 00 00", city: "Paris", link: "linkedin.com/in/jade-exemple",
    summary: "Formée à la pédagogie et passionnée par la transmission des savoir-faire, je souhaite rejoindre une Maison où le geste de l'artisan se raconte au client.",
    exps: [
      { id: "e1", role: "Stagiaire freelance, conception pédagogique", house: "Socrate Institute", place: "Paris", from: "Sept. 2026", to: "Aujourd'hui", detail: "Conception de fiches mémo et de quiz pour des formations Culture Luxe destinées aux équipes de boutique." },
      { id: "e2", role: "Conseillère de vente saisonnière", house: "Maison Lisière", place: "Paris", from: "Déc. 2025", to: "Janv. 2026", detail: "Accueil de la clientèle internationale, emballage cadeau, suivi des demandes de retouches." },
    ],
    edu: [{ id: "d1", school: "École de management (fictive)", degree: "Master Management du luxe", year: "2027" }],
    langs: [{ id: "l1", name: "Français", level: "Langue maternelle" }, { id: "l2", name: "Anglais", level: "Courant (C1)" }, { id: "l3", name: "Italien", level: "Intermédiaire (B1)" }],
    skills: "Accueil client, Storytelling produit, Conception pédagogique, Suite bureautique",
    dreams: ["Maison Céleste", "Joaillerie Vasseur"],
    why: "Le geste de l'artisan et la transmission.",
  },
  badges: {}, marks: [], read: [], words: [], exports: 0,
  interviews: [], letterExports: 0,
  letter: {
    maison: "Maison Céleste", role: "Conseillère de vente", univers: "Joaillerie", hook: 0, hookText: "",
    qualities: ["l'écoute", "le sens du détail"], proof: "Lors de mon emploi saisonnier, une cliente cherchait un cadeau sans savoir le décrire ; en l'écoutant parler de la personne, nous avons trouvé la pièce juste.",
    admire: ["ses ateliers", "sa manière de recevoir"], admireText: "", bring: "mon goût de la transmission et ma rigueur dans le suivi des clients", closing: 0, city: "Paris",
  },
  onboard: [], bible: [], bibleQuiz: null, statut: [],
  press: [], pressQuiz: null, subscribed: false,
  metiers: [], metierMatch: null,
  bookings: [], events: [], ideas: [],
  charteQuiz: null, slides: 0, certs: {}, etonnement: "",
};

const KEY = "socrate-academy-v1";
type Ctx = [AState, (f: (s: AState) => AState) => void];
const C = createContext<Ctx | null>(null);

function load(): AState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const v = JSON.parse(raw); return { ...START, ...v, letter: { ...START.letter, ...(v.letter ?? {}) }, cv: { ...START.cv, ...(v.cv ?? {}) } }; }
  } catch {}
  return START;
}

export function AcademyProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<AState>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, [s]);
  // Plusieurs onglets ouverts : on suit les changements faits ailleurs.
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === KEY) setS(load()); };
    addEventListener("storage", on);
    return () => removeEventListener("storage", on);
  }, []);
  return <C.Provider value={[s, setS]}>{children}</C.Provider>;
}

export function useAcad(): Ctx {
  const v = useContext(C);
  if (!v) throw new Error("AcademyProvider manquant");
  return v;
}

/* Téléchargement d'un vrai fichier. */
export function download(name: string, content: string, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  // Nom de fichier en ASCII : certains navigateurs ignorent un nom accentué et proposent « download ».
  a.download = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ").replace(/[^\w .()-]/g, "").replace(/\s+/g, " ").trim();
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* Un document Word lisible : du HTML enregistré en .doc s'ouvre directement dans Word et Pages. */
export function wordDoc(title: string, html: string) {
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:Arial,sans-serif;font-size:11pt;color:#252525;line-height:1.5}h1,h2{font-family:'DM Sans',Arial,sans-serif;font-weight:300}p{margin:0 0 10pt}</style></head><body>${html}</body></html>`;
}

export const esc = (x: string) => x.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

export const frDay = (d: Date) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
export function nextWorkdays(n: number, from = new Date()) {
  const out: Date[] = []; let d = addDays(from, 1);
  while (out.length < n) { if (d.getDay() !== 0 && d.getDay() !== 6) out.push(d); d = addDays(d, 1); }
  return out;
}

/* Impression d'un fragment seul (CV, lettre, certificat, facture) : la classe sur <body> masque le reste. */
export function printOnly(cls: string, title: string) {
  const old = document.title;
  document.body.classList.add("ac-printing", cls);
  document.title = title;
  const done = () => { document.body.classList.remove("ac-printing", cls); document.title = old; };
  addEventListener("afterprint", done, { once: true });
  setTimeout(() => { window.print(); setTimeout(done, 400); }, 120);
}
