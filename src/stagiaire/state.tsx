import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { CARDS, MEETINGS, OBJECTIVES, seedMessages, type Card, type Msg, type ReqKind } from "./data";

/* L'état de l'espace équipe, gardé dans le navigateur : une fiche par membre, plus la messagerie commune. */

export interface Req { id: string; kind: ReqKind; from: string; to?: string; reason: string; amount?: number; cat?: string; file?: { name: string; size: number; url?: string }; at: number; state: "attente" | "validee" | "refusee"; billId?: string; answer?: string }
export interface Sent { id: string; month: string; num: string; amount: number; hours: number; kind: "facture" | "gratification" | "releve"; billId?: string; at: number }
export interface Review {
  objectives: { id: string; label: string; pct: number }[];
  self: Record<string, number>; selfNote: string; selfSent?: number;
  eton: Record<string, string>; etonSent?: number;
  final: { missions: string; skills: string; grade: number; next: string; recommend: boolean | null }; finalSent?: number;
}
export interface MState {
  checks: Record<string, string>; // tâche → période où elle a été faite (se réinitialise seule)
  mine: { id: string; label: string; freq: "jour" | "semaine" | "mois" }[];
  cards: Card[];
  hours: Record<string, number>; notes: Record<string, string>;
  sent: Sent[];
  signed: Record<string, { at: string; img?: string }>;
  reqs: Req[];
  onboard: string[]; bible: string[]; bibleQuiz: number | null; statut: string[];
  slides: number; charteQuiz: number | null;
  review: Review;
}
interface All { members: Record<string, MState>; msgs: Msg[]; read: Record<string, number> }

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* Heures déjà saisies : les jours ouvrés passés du mois précédent et du mois en cours. */
function seedHours(id: string) {
  const out: Record<string, number> = {};
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const per = id === "ln" ? 4 : 7;
  for (let d = new Date(start); d < now; d.setDate(d.getDate() + 1)) {
    const wd = d.getDay();
    if (wd === 0 || wd === 6) continue;
    if (id === "ln" && wd === 3) continue;
    out[iso(d)] = per + ((d.getDate() * 7) % 3 === 0 ? 0.5 : 0);
  }
  return out;
}

export function freshMember(id: string): MState {
  return {
    checks: {}, mine: [], cards: structuredClone(CARDS[id] ?? []),
    hours: seedHours(id), notes: {}, sent: [], signed: id === "tr" ? { travail: { at: "2026-03-02" }, confidentialite: { at: "2026-03-02" }, reglement: { at: "2026-03-02" }, "charte-info": { at: "2026-03-02" }, fiche: { at: "2026-03-02" } } : { fiche: { at: "2026-09-01" } },
    reqs: id === "jb" ? [{ id: "rq0", kind: "conge", from: "2026-12-29", to: "2026-12-31", reason: "Fêtes de fin d'année", at: Date.now() - 9 * 864e5, state: "validee", answer: "Bonnes fêtes Jade." }] : [],
    onboard: id === "tr" ? [] : ["o1", "o2", "o3", "o4", "o5"], bible: [], bibleQuiz: null, statut: [],
    slides: 0, charteQuiz: null,
    review: {
      objectives: structuredClone(OBJECTIVES[id] ?? []), self: {}, selfNote: "", eton: {},
      final: { missions: "", skills: "", grade: 0, next: "", recommend: null },
    },
  };
}

const KEY = "socrate-equipe-v1";
function load(): All {
  try { const raw = localStorage.getItem(KEY); if (raw) { const v = JSON.parse(raw); return { members: v.members ?? {}, msgs: v.msgs ?? seedMessages(), read: v.read ?? {} }; } } catch {}
  return { members: {}, msgs: seedMessages(), read: {} };
}

type Ctx = { all: All; set: (f: (a: All) => All) => void };
const C = createContext<Ctx | null>(null);

export function EquipeProvider({ children }: { children: ReactNode }) {
  const [all, setAll] = useState<All>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {} }, [all]);
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === KEY) setAll(load()); };
    addEventListener("storage", on);
    return () => removeEventListener("storage", on);
  }, []);
  return <C.Provider value={{ all, set: setAll }}>{children}</C.Provider>;
}

function useCtx() { const v = useContext(C); if (!v) throw new Error("EquipeProvider manquant"); return v; }

/* La fiche d'un membre : [état, mise à jour]. */
export function useMember(id: string): [MState, (f: (m: MState) => MState) => void] {
  const { all, set } = useCtx();
  const m = all.members[id] ?? freshMember(id);
  const upd = (f: (m: MState) => MState) => set((a) => ({ ...a, members: { ...a.members, [id]: f(a.members[id] ?? freshMember(id)) } }));
  return [m, upd];
}
export function useMessages() {
  const { all, set } = useCtx();
  return {
    msgs: all.msgs, read: all.read,
    send: (m: Msg) => set((a) => ({ ...a, msgs: [...a.msgs, m] })),
    markRead: (key: string) => set((a) => ({ ...a, read: { ...a.read, [key]: Date.now() } })),
  };
}

/* ---------- Périodes : la clé change, la case se décoche seule ---------- */
export function periodKey(freq: "jour" | "semaine" | "mois", d = new Date()) {
  if (freq === "jour") return iso(d);
  if (freq === "mois") return iso(d).slice(0, 7);
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-S${String(Math.ceil(((t.getTime() - y0.getTime()) / 864e5 + 1) / 7)).padStart(2, "0")}`;
}

export { iso };
export const uid = () => Math.random().toString(36).slice(2, 8);
export const todayIso = () => iso(new Date());
export const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
export const daysBetween = (a: string, b: string) => Math.round((new Date(b + "T12:00:00").getTime() - new Date(a + "T12:00:00").getTime()) / 864e5);
export const frShort = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
export const frLong = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
export const monthLabel = (ym: string) => { const s = new Date(ym + "-15T12:00:00").toLocaleDateString("fr-FR", { month: "long", year: "numeric" }); return s.charAt(0).toUpperCase() + s.slice(1); };
export const eur = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

/* Un vrai fichier téléchargé. */
export function download(name: string, content: string | Blob, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type }));
  a.download = name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ").replace(/[^\w .()-]/g, "").replace(/\s+/g, " ").trim();
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export const csvCell = (v: string | number) => { const s = String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csv = (rows: (string | number)[][]) => "﻿" + rows.map((r) => r.map(csvCell).join(";")).join("\r\n");
export const esc = (x: string) => x.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
export function wordDoc(title: string, html: string) {
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>body{font-family:Arial,sans-serif;font-size:11pt;color:#252525;line-height:1.5}h1,h2{font-family:'DM Sans',Arial,sans-serif;font-weight:300}p{margin:0 0 10pt}td,th{border:1px solid #DCBFAA;padding:4pt 8pt}table{border-collapse:collapse}</style></head><body>${html}</body></html>`;
}
