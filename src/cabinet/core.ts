import type { Bill } from "../lib/office";
import type { CabinetTable } from "../lib/supa";

/* Le socle de l'espace réel : forme des données chargées, petits calculs partagés.
   Aucune donnée ici : tout arrive de la base protégée après connexion. */

export type Row = Record<string, any>;
export type Data = Record<CabinetTable, Row[]> & { me: Row | null };
export const EMPTY = { me: null } as Data;
export interface Ctx { d: Data; reload: () => Promise<void> | void; patch: (t: CabinetTable, id: string, v: Row, key?: string) => void }

export const logo = (site?: string) => { try { return site ? `https://www.google.com/s2/favicons?domain=${new URL(site).hostname}&sz=256` : ""; } catch { return ""; } };
export const toBill = (r: Row): Bill => ({ id: r.id, kind: r.kind, num: r.num, client: r.client_id, title: r.title ?? "", date: r.issued_on ?? "", due: r.due_on ?? undefined, lines: r.lines ?? [], state: r.state, from: r.from_num ?? undefined, synced: !!r.synced_at, ht: Number(r.total_ht) || 0, discount: Number(r.discount_ht) || 0, review: r.needs_review, order: r.order_ref ?? undefined });

/* Montant signé d'une pièce de vente (un avoir vient en moins, un devis ne compte pas). */
export const sales = (b: Row) => b.kind === "devis" ? 0 : (Number(b.total_ht) || 0) * (b.kind === "avoir" ? -1 : 1);
export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
/* Une facture est en retard deux semaines après sa date (conditions de Socrate), sauf échéance saisie. */
export const isLate = (b: Row) => b.kind !== "devis" && ["a-regler", "en-retard"].includes(b.state) && !!b.issued_on && (b.due_on ?? addDays(b.issued_on, 14)) < today();

export const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
export const monthLabel = (ym: string) => { const [y, m] = ym.split("-"); return `${MONTHS[+m - 1]} ${y}`; };
export const longDate = (iso?: string | null) => iso ? new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
export const shortDate = (iso?: string | null) => iso ? new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "";

/* Une tâche récurrente est cochée pour la période en cours : aujourd'hui, cette semaine, ce mois. */
const weekStart = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
export function taskDone(t: Row, now = new Date()) {
  if (!t.done) return false;
  if (t.cadence === "ponctuel" || !t.done_at) return !!t.done;
  const at = new Date(t.done_at);
  if (t.cadence === "quotidien") return at.toDateString() === now.toDateString();
  if (t.cadence === "hebdo") return weekStart(at).getTime() === weekStart(now).getTime();
  return at.getFullYear() === now.getFullYear() && at.getMonth() === now.getMonth();
}
export const CADENCE: Record<string, string> = { quotidien: "Chaque jour", hebdo: "Chaque semaine", mensuel: "Chaque mois", ponctuel: "Projets" };

export const PSTATUS: Record<string, string> = { prospect: "Prospect", proposition: "Proposition", signe: "Signé", "en-cours": "En cours", realise: "Réalisé", facture: "Facturé", perdu: "Perdu" };
export const PCOLS = ["prospect", "proposition", "signe", "en-cours", "realise", "facture"];
export const KIND_LABEL: Record<string, string> = { formation: "Formation", conseil: "Conseil", digital: "Digital", autre: "Autre" };

export const QSTATE: Record<string, { label: string; tone: "ok" | "wait" | "neutral" | "latte" | "dark" }> = {
  pret: { label: "Prête", tone: "ok" },
  "en-cours": { label: "En cours", tone: "wait" },
  "a-verifier": { label: "À vérifier", tone: "neutral" },
  "a-mettre-a-jour": { label: "À mettre à jour", tone: "latte" },
  "a-faire": { label: "À faire", tone: "dark" },
};
export const QORDER = ["a-faire", "a-mettre-a-jour", "a-verifier", "en-cours", "pret"];
export const QCRIT: Record<number, string> = {
  0: "Pièces générales",
  1: "Information du public",
  2: "Conception des prestations",
  3: "Accompagnement des bénéficiaires",
  4: "Moyens pédagogiques et techniques",
  5: "Compétences des intervenants",
  6: "Environnement professionnel",
  7: "Appréciations et réclamations",
};

export const PAPER_STATE: Record<string, { label: string; tone: "ok" | "wait" | "neutral" | "latte" | "dark" }> = {
  signe: { label: "Signé", tone: "ok" }, recu: { label: "Reçu", tone: "ok" }, "a-signer": { label: "À signer", tone: "latte" }, expire: { label: "Expiré", tone: "dark" },
};
export const PLAN_KIND: Record<string, string> = { jalon: "Jalon", deplacement: "Déplacement", ferie: "Férié", passation: "Passation", tache: "Tâche", accueil: "Accueil", absence: "Absence" };

export const download = (name: string, body: string, type = "text/csv;charset=utf-8") => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + body], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
export const csv = (rows: (string | number | null | undefined)[][]) => rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
