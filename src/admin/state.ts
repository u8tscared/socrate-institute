import { useSyncExternalStore } from "react";
import { useStore } from "../lib/store";
import { ADMIN_TODAY, RULES, TRAINERS, addD, diffD, seedProgrammes, seedTrainings, type Journal, type Person, type Programme, type Rule, type Trainer, type Training } from "./data";

/* État propre à l'espace Socrate (sessions, programmes, automatisations, notifications, assistant),
   gardé dans le navigateur, à côté du store partagé. Les actions qui concernent les autres espaces
   passent toujours par le store partagé (log, notify, factures). */

export type ChatMsg = { id: string; who: "me" | "ai"; text: string; at: number; card?: ChatCard };
export type ChatCard =
  | { kind: "bill"; billId: string }
  | { kind: "missing"; tid: string }
  | { kind: "links"; links: { label: string; href: string }[] }
  | { kind: "trainers"; tid?: string; ids: string[] }
  | { kind: "list"; rows: { a: string; b: string; href?: string }[] };

export interface AdminState {
  trainings: Training[];
  trainers: Trainer[];
  programmes: Programme[];
  rules: Rule[];
  journal: Journal[];
  read: string[];
  present: boolean;
  clock: string;
  chat: ChatMsg[];
  prompt: string;
}

const KEY = "socrate-admin-v4";
const fresh = (): AdminState => ({
  trainings: seedTrainings(), trainers: structuredClone(TRAINERS), programmes: seedProgrammes(), rules: structuredClone(RULES),
  journal: [], read: [], present: false, clock: ADMIN_TODAY, chat: [], prompt: "",
});

function load(): AdminState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch {}
  return fresh();
}

let st: AdminState = typeof window === "undefined" ? fresh() : load();
const subs = new Set<() => void>();
let saveT = 0;
export function setAdmin(f: (s: AdminState) => AdminState) {
  st = f(st);
  subs.forEach((fn) => fn());
  clearTimeout(saveT);
  saveT = window.setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} }, 120);
}
export const getAdmin = () => st;
export function resetAdmin() { st = fresh(); try { localStorage.removeItem(KEY); } catch {} subs.forEach((fn) => fn()); }
const subscribe = (fn: () => void) => { subs.add(fn); return () => subs.delete(fn); };
export function useAdmin() { return useSyncExternalStore(subscribe, () => st); }

/* La démo se réinitialise depuis le sommaire : on suit la clé du store partagé. */
if (typeof window !== "undefined") {
  addEventListener("storage", (e) => { if (e.key === KEY && e.newValue) { try { st = { ...fresh(), ...JSON.parse(e.newValue) }; subs.forEach((fn) => fn()); } catch {} } });
}

/* ---------- Petites fonctions ---------- */
export const patchTraining = (id: string, f: (t: Training) => Training) =>
  setAdmin((s) => ({ ...s, trainings: s.trainings.map((t) => (t.id === id ? f(t) : t)) }));
export const addJournal = (rule: string, text: string, href?: string) =>
  setAdmin((s) => ({ ...s, journal: [{ id: "j" + Date.now() + Math.random().toString(36).slice(2, 5), at: Date.now(), clock: s.clock, rule, text, href }, ...s.journal].slice(0, 120) }));

export const endOf = (t: Training) => addD(t.start, t.days - 1);
export type Phase = "avenir" | "encours" | "passee";
export const phase = (t: Training, clock: string): Phase => (diffD(endOf(t), clock) < 0 ? "passee" : diffD(t.start, clock) <= 0 ? "encours" : "avenir");
export const dayIndex = (t: Training, clock: string) => Math.max(0, Math.min(t.days - 1, diffD(clock, t.start)));

/* Les participants : ceux de la session, ou ceux que la Maison a inscrits elle-même (store partagé). */
export function usePeople() {
  const { maisons } = useStore();
  return (t: Training): Person[] => {
    if (!t.linked) return t.people;
    const m = maisons.find((x) => x.id === t.client);
    const fromStore = (m?.participants ?? []).map((p) => ({ id: `${t.id}-${p.id}`, first: p.first, last: p.last, email: p.email, role: p.role }));
    return [...fromStore, ...t.people.filter((p) => !fromStore.some((q) => q.email === p.email))];
  };
}

/* Émargement : en salle (signed) ou en ligne (signatures du store, rapprochées par le nom). */
export function useSignedCheck() {
  const { signatures } = useStore();
  const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  return (t: Training, p: Person, day: number) =>
    !!t.signed[`${p.id}@${day}`] || (day === 0 && signatures.some((g) => norm(g.name) === norm(`${p.first} ${p.last}`) && t.title.toLowerCase().includes((g.session.split("·")[0] || "").trim().toLowerCase())));
}

export function conflicts(trainings: Training[], trainerId: string, start: string, days: number, except?: string) {
  if (!trainerId) return [];
  const end = addD(start, days - 1);
  return trainings.filter((t) => t.id !== except && t.trainerId === trainerId && !(diffD(endOf(t), start) < 0 || diffD(t.start, end) > 0));
}
