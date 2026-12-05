import { useEffect, useState } from "react";
import { useStore } from "../lib/store";
import type { AxisId } from "./data";

/* État de l'espace participant, gardé dans le navigateur (comme le reste de la démo).
   Chaque action importante passe aussi par log() / notify() du store partagé :
   Socrate et la Maison voient l'activité dans leurs espaces. */

const KEY = "socrate-participant-v1";
const EVT = "socrate-participant";

export type Levels = Partial<Record<AxisId, number>>;
export interface Msg { from: "me" | "them"; text: string; at: number; file?: string }
export interface Notif { id: string; at: number; title: string; text: string; href?: string; read: boolean; kind: "session" | "message" | "rappel" | "badge" | "document" | "info" }
export interface PlanItem { id: string; horizon: 30 | 60 | 90; text: string; done: boolean; remind: boolean; at: number }
export interface Note { id: string; at: number; title: string; text: string; ref?: string }
export interface Challenge { id: string; colleague: string; quiz: string; at: number; theirs: number; status: "envoye" | "gagne" | "perdu" | "egalite"; mine?: number; dir: "recu" | "lance" }
export interface PEvent { id: string; date: string; time: string; title: string; place: string }
export interface Evals { chaud?: { at: number; notes: number[]; comment: string }; froid?: { at: number; answers: number[]; comment: string }; nps?: number }

export interface PState {
  profile: {
    photo?: string; poste: string; boutique: string; maison: string; anciennete: string; langues: string[]; interets: string[];
    objectifs: string; style: string; phone: string; signature: string;
  };
  positioning?: { at: number; levels: Levels; quiz: number[]; attentes: string; situation: string };
  selfEval?: { at: number; levels: Levels; fierte: string };
  plan: PlanItem[];
  read: Record<string, number>;
  pos: Record<string, number>;
  favs: string[];
  notes: Note[];
  threads: Record<string, Msg[]>;
  adaptation?: { at: number; besoins: string[]; details: string; contact: string; status: "transmise" | "prise-en-charge" };
  notifs: Notif[];
  prefs: { lang: "fr" | "en"; email: Record<string, boolean>; push: boolean; digest: "jour" | "semaine" | "jamais"; quiet: boolean; sound: boolean };
  evals: Record<string, Evals>;
  challenges: Challenge[];
  visits: string[];
  events: PEvent[];
}

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const ago = (days: number) => { const d = new Date(); d.setDate(d.getDate() - days); return d; };
export const uid = (p = "x") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function seed(): PState {
  const now = Date.now(), H = 3600e3;
  return {
    profile: { poste: "Conseillère de vente", boutique: "Champs-Élysées", maison: "verlaine", anciennete: "3 ans", langues: ["Français", "Anglais", "Italien"], interets: ["Maroquinerie", "Art contemporain"], objectifs: "", style: "", phone: "+33 6 00 00 00 00", signature: "" },
    plan: [], read: {}, pos: { "seen-equipe": 1, "seen-eva": 1 }, favs: ["p-03"], notes: [
      { id: "n0", at: ago(9).getTime(), title: "Idée après « L'art de recevoir »", text: "Proposer un siège à toute personne qui attend plus de deux minutes. Préparer un livre de la Maison sur la table basse.", ref: "recevoir" },
    ],
    threads: {
      pauline: [
        { from: "them", text: "Bonjour Camille, je suis ravie de vous retrouver les 21 et 22 janvier pour Culture Luxe. Pensez à remplir le questionnaire de positionnement avant le 14 : il m'aide à préparer la journée pour votre groupe.", at: now - 30 * H },
      ],
      equipe: [
        { from: "them", text: "Bienvenue dans votre espace. Vos documents, votre agenda et vos attestations sont réunis ici. Nous restons joignables par ce fil pour toute question pratique.", at: now - 72 * H },
      ],
      eva: [
        { from: "them", text: "Merci encore pour la journée « Raconter le savoir-faire ». Je vous ai déposé la fiche « Le récit en trois temps » dans la bibliothèque.", at: now - 28 * 24 * H },
        { from: "me", text: "Merci Eva, je l'utilise déjà avec le nouveau modèle de la collection.", at: now - 27 * 24 * H },
      ],
    },
    notifs: [
      { id: "nt1", at: now - 2 * H, title: "Évaluation à froid ouverte", text: "« Raconter le savoir-faire » : 30 jours ont passé. Deux minutes pour dire ce que vous avez mis en pratique.", href: "#participant-evaluations", read: false, kind: "rappel" },
      { id: "nt2", at: now - 26 * H, title: "Nouvel épisode des Dialogues de Socrate", text: "« Clienteling, l'art de se souvenir » est disponible.", href: "#participant-bibliotheque", read: false, kind: "info" },
      { id: "nt3", at: now - 30 * H, title: "Message de Pauline", text: "À propos du questionnaire de positionnement.", href: "#participant-messages", read: false, kind: "message" },
      { id: "nt4", at: now - 4 * 24 * H, title: "Convocation Culture Luxe", text: "21 et 22 janvier 2027 · Salon privé, Paris 8e.", href: "#participant-agenda", read: true, kind: "session" },
      { id: "nt5", at: now - 9 * 24 * H, title: "Certificat disponible", text: "« Raconter le savoir-faire » : votre certificat est prêt.", href: "#participant-documents", read: true, kind: "document" },
    ],
    prefs: { lang: "fr", email: { sessions: true, messages: true, rappels: true, nouveautes: false }, push: false, digest: "semaine", quiet: true, sound: false },
    evals: {
      recevoir: { chaud: { at: ago(78).getTime(), notes: [5, 5, 4, 5], comment: "Très concret, je repars avec des gestes." }, froid: { at: ago(48).getTime(), answers: [4, 4, 5], comment: "Le raccompagnement jusqu'à la porte est devenu un réflexe de toute l'équipe." }, nps: 10 },
      storytelling: { chaud: { at: ago(30).getTime(), notes: [5, 4, 5, 4], comment: "La structure en trois temps est très utile." }, nps: 9 },
    },
    challenges: [
      { id: "c0", colleague: "julie", quiz: "sacs-icones", at: ago(3).getTime(), theirs: 640, status: "envoye", dir: "recu" },
    ],
    visits: [4, 3, 2, 1].map((n) => dayKey(ago(n))),
    events: [],
  };
}

export function readP(): PState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...seed(), ...JSON.parse(raw) };
  } catch {}
  return seed();
}
function writeP(p: PState) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); }
  catch { try { localStorage.setItem(KEY, JSON.stringify({ ...p, profile: { ...p.profile, photo: undefined } })); } catch {} }
  dispatchEvent(new Event(EVT));
}
export function setP(f: (p: PState) => PState) { writeP(f(readP())); }
export const resetP = () => { try { localStorage.removeItem(KEY); } catch {} dispatchEvent(new Event(EVT)); };

export function useP(): PState {
  const [p, set] = useState(readP);
  useEffect(() => {
    const on = () => set(readP());
    addEventListener(EVT, on); addEventListener("storage", on);
    return () => { removeEventListener(EVT, on); removeEventListener("storage", on); };
  }, []);
  return p;
}

/* Une action : modifie l'état, laisse une trace pour Socrate, un toast et une notification. */
export function useAct() {
  const { log, notify } = useStore();
  return (opts: { change?: (p: PState) => PState; log?: string; href?: string; toast?: string; notif?: Omit<Notif, "id" | "at" | "read"> }) => {
    setP((p) => {
      let n = opts.change ? opts.change(p) : p;
      if (opts.notif) n = { ...n, notifs: [{ ...opts.notif, id: uid("nt"), at: Date.now(), read: false }, ...n.notifs].slice(0, 60) };
      return n;
    });
    if (opts.log) log("participant", opts.log, opts.href);
    if (opts.toast) notify(opts.toast);
    if (opts.notif) {
      const p = readP();
      if (p.prefs.push && typeof Notification !== "undefined" && Notification.permission === "granted") {
        try { new Notification(opts.notif.title, { body: opts.notif.text }); } catch {}
      }
    }
  };
}

/* Série de jours : jours consécutifs jusqu'à aujourd'hui inclus. */
export function streakOf(visits: string[]) {
  const set = new Set(visits);
  let n = 0;
  const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
