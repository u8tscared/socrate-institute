import { useEffect, useState } from "react";
import type { Doc, Maison } from "../lib/data";
import type { Bill } from "../lib/office";

/* Espace Maison : outils partagés (CSV, téléchargements, état propre à l'espace Maison).
   L'état propre (responsables, notes, règlements) est gardé dans le navigateur, comme le reste de la démo. */

/* ---------- Téléchargement d'un vrai fichier ---------- */
export function download(name: string, content: string, type = "text/csv;charset=utf-8") {
  const blob = new Blob([type.startsWith("text/csv") ? "﻿" + content : content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const cell = (v: string | number) => { const s = String(v ?? ""); return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (rows: (string | number)[][]) => rows.map((r) => r.map(cell).join(";")).join("\r\n");

/* ---------- Lecture CSV (séparateur détecté : point-virgule, virgule ou tabulation) ---------- */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/).find((l) => l.trim()) ?? "";
  const count = (c: string) => firstLine.split(c).length - 1;
  const sep = [";", "\t", ","].sort((a, b) => count(b) - count(a))[0];
  const rows: string[][] = [];
  let row: string[] = [], cur = "", q = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === '"' && src[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((c) => c.trim())) rows.push(row.map((c) => c.trim()));
      row = [];
    } else cur += ch;
  }
  row.push(cur);
  if (row.some((c) => c.trim())) rows.push(row.map((c) => c.trim()));
  return rows;
}

export interface Row { first: string; last: string; email: string; role: string; boutique: string }
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
const COLS: Record<keyof Row, string[]> = {
  first: ["prenom", "firstname", "first", "givenname"],
  last: ["nom", "lastname", "last", "surname", "nomdefamille", "familyname"],
  email: ["email", "mail", "courriel", "adresseemail", "emailprofessionnel", "adressemail"],
  role: ["fonction", "role", "poste", "title", "jobtitle", "intitule"],
  boutique: ["boutique", "store", "magasin", "site", "lieu", "point de vente", "pointdevente", "adresse"],
};
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/;
const cap = (s: string) => s.split(/([ -])/).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");

/* Transforme un tableau (ou une liste collée) en invitations : en-têtes reconnus en français et en anglais. */
export function rowsFrom(text: string): Row[] {
  const grid = parseCsv(text);
  if (!grid.length) return [];
  const head = grid[0].map(norm);
  const idx = Object.fromEntries(Object.entries(COLS).map(([k, keys]) => [k, head.findIndex((h) => keys.includes(h))])) as Record<keyof Row, number>;
  const hasHeader = Object.values(idx).some((i) => i >= 0) && !grid[0].some((c) => EMAIL.test(c));
  const body = hasHeader ? grid.slice(1) : grid;
  return body.map((r) => {
    const pick = (k: keyof Row, pos: number) => (hasHeader ? (idx[k] >= 0 ? r[idx[k]] ?? "" : "") : r[pos] ?? "");
    let email = (hasHeader ? pick("email", 0) : r.find((c) => EMAIL.test(c)) ?? "").match(EMAIL)?.[0]?.toLowerCase() ?? "";
    let first = "", last = "", role = "", boutique = "";
    if (hasHeader) { first = pick("first", 0); last = pick("last", 0); role = pick("role", 0); boutique = pick("boutique", 0); }
    else {
      const rest = r.filter((c) => !EMAIL.test(c));
      [first = "", last = "", role = "", boutique = ""] = rest;
    }
    if ((!first || !last) && email) {
      const parts = email.split("@")[0].split(/[._-]/).filter(Boolean);
      first ||= parts[0] ?? ""; last ||= parts.slice(1).join(" ");
    }
    if (!email) email = "";
    return { first: cap(first.trim()), last: cap(last.trim()), email, role: role.trim(), boutique: boutique.trim() };
  });
}

export const TEMPLATE = toCsv([
  ["Prénom", "Nom", "E-mail", "Fonction", "Boutique"],
  ["Adèle", "Marchand", "adele.marchand@maison-exemple.com", "Conseillère de vente", "Rue du Faubourg"],
  ["Noé", "Garnier", "noe.garnier@maison-exemple.com", "Client advisor", "Avenue Montaigne"],
  ["Iris", "Delacroix", "iris.delacroix@maison-exemple.com", "Responsable de boutique", "Galerie Vivienne"],
]);

export const SAMPLE = `Prénom;Nom;E-mail;Fonction;Boutique
Margaux;Perrin;margaux.perrin@maison.com;Conseillère de vente;Champs-Élysées
Victor;Aubert;victor.aubert@maison.com;Client advisor;Saint-Honoré
Camille;Martin;camille.martin@maison.com;Conseillère de vente;Champs-Élysées
Élise;Caron;elise.caron@maison.com;Responsable de boutique;Montaigne
Victor;Aubert;victor.aubert@maison.com;Client advisor;Saint-Honoré
Lou;Brunet;;Conseillère de vente;Galeries`;

/* ---------- État propre à l'espace Maison ---------- */
export type Access = "responsable" | "lecture";
export interface Manager { id: string; name: string; email: string; role: Access; owner?: boolean; since: number }
export interface Note { id: string; at: number; author: string; text: string; shared: boolean }
export interface Payment { at: number; date: string; ref: string; payer: string; amount: string }
interface M2 { org: Record<string, { managers: Manager[]; notes: Note[] }>; paid: Record<string, Payment> }

const KEY = "socrate-maison2-v1";
const read = (): M2 => { try { const r = localStorage.getItem(KEY); if (r) return { org: {}, paid: {}, ...JSON.parse(r) }; } catch {} return { org: {}, paid: {} }; };
let mem: M2 = read();
const subs = new Set<() => void>();
export function setM2(f: (s: M2) => M2) {
  mem = f(mem);
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {}
  subs.forEach((s) => s());
}
export function useM2(): M2 {
  const [, tick] = useState(0);
  useEffect(() => { const s = () => tick((n) => n + 1); subs.add(s); return () => { subs.delete(s); }; }, []);
  return mem;
}

const DAY = 86400000;
const T0 = new Date("2026-12-04T10:00:00").getTime();
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".");
export function orgOf(s: M2, m: Maison) {
  if (s.org[m.id]) return s.org[m.id];
  const dom = m.id === "verlaine" ? "maison-verlaine.com" : m.id === "celeste" ? "celeste-paris.com" : m.id + ".com";
  const managers: Manager[] = [{ id: "own", name: m.contact.name, email: `${slug(m.contact.name)}@${dom}`, role: "responsable", owner: true, since: T0 - 40 * DAY }];
  const notes: Note[] = [];
  if (m.id === "verlaine") {
    managers.push({ id: "m-2", name: "Bastien Leroy", email: `bastien.leroy@${dom}`, role: "responsable", since: T0 - 20 * DAY });
    managers.push({ id: "m-3", name: "Nadia Chevalier", email: `nadia.chevalier@${dom}`, role: "lecture", since: T0 - 6 * DAY });
    notes.push({ id: "n-1", at: T0 - 2 * DAY, author: m.contact.name, shared: true, text: "Merci de prévoir un temps sur les nouvelles collections de printemps lors de la deuxième journée." });
    notes.push({ id: "n-2", at: T0 - 1 * DAY, author: "Bastien Leroy", shared: false, text: "Relancer Thomas pour sa confirmation avant le 10 janvier." });
  }
  return { managers, notes };
}
export const editOrg = (m: Maison, f: (o: { managers: Manager[]; notes: Note[] }) => { managers: Manager[]; notes: Note[] }) =>
  setM2((s) => ({ ...s, org: { ...s.org, [m.id]: f(orgOf(s, m)) } }));

export const stamp = (t: number) => {
  const d = new Date(t);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h");
};

/* ---------- Documents de la Maison ↔ pièces de la facturation Socrate ---------- */
export function billFor(bills: Bill[], m: Maison, d: Doc): Bill | undefined {
  if (d.kind !== "devis" && d.kind !== "facture") return;
  const x = d.ref.match(/(?:([A-Z])-)?(\d{4}-\d{3})/);
  if (!x) return;
  const num = `${x[1] ?? (d.kind === "devis" ? "D" : "F")}-${x[2]}`;
  return bills.find((b) => b.num === num && b.client === m.id);
}

export const amountOf = (s?: string) => Number((s ?? "").replace(/[^\d,]/g, "").replace(",", ".")) || 0;

/* Une pièce lisible même quand la facturation ne la connaît pas encore (proposition composée dans le Studio, etc.). */
export function billOrDraft(bills: Bill[], m: Maison, d: Doc): Bill {
  const b = billFor(bills, m, d);
  if (b) return b;
  const num = d.ref.replace(/^.*n°\s*/, "") || d.ref;
  return {
    id: "tmp-" + d.id, kind: d.kind === "devis" ? "devis" : "facture", num, client: m.id, title: d.title,
    date: "2026-12-04", due: d.kind === "facture" ? "2027-01-15" : undefined, state: "envoye",
    lines: [{ label: `${m.programme.title}, ${m.programme.days} journée${m.programme.days > 1 ? "s" : ""}, ${m.programme.seats} places`, qty: 1, unit: "forfait", price: amountOf(d.amount) }],
  };
}

export type DocState = Doc["state"];
export function stateOf(s: M2, bills: Bill[], m: Maison, d: Doc): DocState {
  if (s.paid[m.id + ":" + d.id]) return "regle";
  const b = billFor(bills, m, d);
  if (d.kind === "facture" && b?.state === "regle") return "regle";
  return d.state;
}

/* Satisfaction fictive mais stable d'un participant (sur 5). */
export function satisfaction(id: string) {
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return Math.round((4.1 + (h % 9) / 10) * 10) / 10;
}
