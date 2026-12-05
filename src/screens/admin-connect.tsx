import { AnimatePresence, motion } from "motion/react";
import { ease } from "../components/UI";
import { clientName, type Bill } from "../lib/office";
import { balanceLines, ev, nextNumber } from "../billing/model";
import { useStore, type Activity } from "../lib/store";
import "./admin-connect.css";

/* Interconnexion de l'espace admin : actions sur les devis et factures partagées
   (facturation, pipeline, propositions) et fil d'activité commun à tous les espaces. */

export const TODAY = new Date().toLocaleDateString("sv-SE");
export const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

/* La date de relance n'existe pas dans le type Bill : on la garde à côté, dans le même objet. */
export type BillX = Bill & { relance?: string };

/* Prochain numéro libre : D-2027-0xx, F-2027-0xx… */
export function nextNum(bills: Bill[], prefix: "D" | "F" | "A") {
  const re = new RegExp(`^${prefix}-2027-(\\d+)$`);
  const max = bills.reduce((m, b) => { const x = b.num.match(re); return x ? Math.max(m, +x[1]) : m; }, 0);
  return `${prefix}-2027-${String(max + 1).padStart(3, "0")}`;
}

export function useBillActions() {
  const { bills, addBill, updateBill, log, notify } = useStore();
  const who = (b: Bill) => clientName(b.client);
  return {
    send: (b: Bill) => {
      updateBill(b.id, { state: "envoye", date: TODAY, sentAt: new Date().toISOString(), events: [...(b.events ?? []), ev("Envoyé à la Maison", "Pauline · Socrate")] });
      log("admin", `Devis ${b.num} envoyé à ${who(b)}`, "#admin-facturation");
      notify(`Devis ${b.num} envoyé à ${who(b)}.`);
    },
    sign: (b: Bill) => {
      updateBill(b.id, { state: "signe", signedAt: new Date().toISOString(), events: [...(b.events ?? []), ev("Marqué signé depuis le pipeline", "Pauline · Socrate")] });
      log("maison", `${who(b)} a signé le devis ${b.num}`, "#admin-pipeline");
      notify(`${who(b)} a signé le devis.`);
    },
    refuse: (b: Bill) => {
      updateBill(b.id, { state: "refuse" });
      log("maison", `${who(b)} a décliné le devis ${b.num}`, "#admin-pipeline");
      notify(`Devis ${b.num} classé comme refusé.`);
    },
    invoice: (d: Bill) => {
      const num = nextNumber(bills, "F", TODAY);
      const deps = bills.filter((x) => x.kind === "acompte" && x.from === d.num);
      const id = addBill({ kind: "facture", num, client: d.client, title: (deps.length ? "Solde · " : "") + d.title, date: TODAY, due: addDays(TODAY, d.terms ?? 30), lines: balanceLines(d, deps), ht: d.ht, state: "a-regler", from: d.num, synced: false, locked: true, lang: d.lang, contact: d.contact, order: d.order, events: [ev(`Émise depuis le devis ${d.num}`, "Pauline · Socrate")] });
      if (d.state !== "signe") updateBill(d.id, { state: "signe" });
      log("admin", `Facture ${num} créée à partir du devis ${d.num} (${who(d)})`, "#admin-facturation");
      notify(`Facture ${num} créée à partir du devis ${d.num}.`);
      return id;
    },
    remind: (b: BillX) => {
      const patch: Partial<BillX> = { relance: TODAY };
      if (b.state === "brouillon") patch.state = "envoye";
      updateBill(b.id, patch as Partial<Bill>);
      log("admin", `Relance envoyée à ${who(b)} pour ${b.num}`, "#admin-facturation");
      notify(`Relance envoyée pour ${b.num}.`);
    },
    paid: (b: Bill) => {
      updateBill(b.id, { state: "regle" });
      log("admin", `Paiement reçu de ${who(b)} pour ${b.num}`, "#admin-facturation");
      notify(`${b.num} marquée comme réglée.`);
    },
    sync: (list: Bill[]) => {
      list.forEach((b) => updateBill(b.id, { synced: true }));
      log("admin", `${list.length} facture${list.length > 1 ? "s" : ""} transmise${list.length > 1 ? "s" : ""} à la comptabilité`, "#admin-facturation");
      notify("Factures envoyées à la comptabilité.");
    },
  };
}

/* ---------- Dates relatives ---------- */
export function relTime(at: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 45) return "à l'instant";
  const m = Math.round(s / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  if (d === 1) return "hier";
  if (d < 7) return `il y a ${d} jours`;
  return new Date(at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

const SPACE_LABEL: Record<Activity["space"], string> = { admin: "Socrate", maison: "Maison", participant: "Participant", formateur: "Trainer", stagiaire: "Stagiaire" };

/* ---------- Fil d'activité : la preuve que les espaces se parlent ---------- */
export function ActivityFeed({ limit = 12 }: { limit?: number }) {
  const { activity } = useStore();
  const list = activity.slice(0, limit);
  return (
    <div className="actfeed">
      {list.length === 0 ? (
        <p className="muted actfeed-empty">Rien encore. Envoyez une proposition, signez un document côté Maison ou émargez côté participant : chaque geste apparaît ici.</p>
      ) : (
        <ul>
          <AnimatePresence initial={false}>
            {list.map((a) => {
              const body = (<><span className={"actfeed-space " + a.space}>{SPACE_LABEL[a.space]}</span><span className="actfeed-text">{a.text}</span><time className="muted" dateTime={new Date(a.at).toISOString()}>{relTime(a.at)}</time></>);
              return (
                <motion.li key={a.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
                  {a.href ? <a href={a.href}>{body}</a> : <div>{body}</div>}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

/* ---------- Téléchargement d'un vrai fichier ---------- */
export function download(name: string, content: string, type = "text/csv;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export const csv = (rows: (string | number)[][]) =>
  "﻿" + rows.map((r) => r.map((c) => { const s = String(c ?? ""); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(";")).join("\r\n");
