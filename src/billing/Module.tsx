import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Modal, Tabs, Tag, ease } from "../components/UI";
import { BILL_LABEL, STATE_LABEL, STATE_TONE, type Bill, type BillState } from "../lib/office";
import { Pad } from "../screens/Extras";
import { Editor, type Draft } from "./Editor";
import { A4, DocPages, printDocs, type Variant } from "./Paper";
import {
  addDays, balanceLines, blankQuote, depositLines, download, ev, facturx, fDate, fec, history, isInvoice, isProvisional, isPurchase,
  lateDays, ledgerCSV, mailto, money, nextNumber, partial, penalty, reminderMail, sendMail, statusOf, suggestedLevel, totals, uid, validUntil,
  type BClient, type Mail, type Settings,
} from "./model";
import type { BillingSource } from "./source";
import "./billing.css";

/* Le module de facturation de Socrate : tableau de bord, registre, pièce, éditeur.
   Il ne connaît que l'interface BillingSource : la démo et l'espace réel le branchent chacun à leur façon. */

const k = (n: number) => (Math.abs(n) >= 10000 ? Math.round(n / 1000).toLocaleString("fr-FR") + " k€" : Math.round(n).toLocaleString("fr-FR") + " €");
const stLabel = (b: Bill, st: BillState) => (b.kind === "avoir" && st === "regle" ? "Imputé" : isPurchase(b) && st === "a-regler" ? "À payer" : STATE_LABEL[st]);
const KIND_LETTER: Record<Bill["kind"], string> = { devis: "D", acompte: "Ac", facture: "F", avoir: "Av" };
const Lock = () => <svg className="bl-lock" viewBox="0 0 14 14" aria-label="Verrouillée"><rect x="3" y="6.5" width="8" height="6" rx="1.2" fill="none" stroke="currentColor" /><path d="M4.8,6.5 V4.6 a2.2,2.2 0 0 1 4.4,0 V6.5" fill="none" stroke="currentColor" /></svg>;

/* ---------- Actions : chaque geste modifie la pièce, laisse une trace et prévient ---------- */
function useActions(src: BillingSource) {
  const who = src.who;
  const name = (id: string) => src.clients.find((c) => c.id === id)?.name ?? id;
  const up = (b: Bill, patch: Partial<Bill>, text: string) => src.update(b.id, { ...patch, events: [...(b.events ?? []), ev(text, who)] });
  const emitPatch = (b: Bill): Partial<Bill> => ({ num: isProvisional(b.num) ? nextNumber(src.bills, "F", src.today) : b.num, state: "a-regler", locked: true, date: src.today, due: addDays(src.today, b.terms ?? src.settings.terms) });
  return {
    name,
    async send(b: Bill, m: Mail) {
      let patch: Partial<Bill> = { sentAt: new Date().toISOString(), contact: b.contact ?? (m.to ? { name: m.to.split("@")[0], email: m.to } : undefined) };
      if (b.kind === "devis") patch = { ...patch, state: b.state === "brouillon" ? "envoye" : b.state };
      else if (b.state === "brouillon") patch = { ...patch, ...emitPatch(b) };
      const num = patch.num ?? b.num;
      await up(b, patch, `Envoyé à ${m.to || name(b.client)}`);
      src.log(`${BILL_LABEL[b.kind]} ${num} envoyé${b.kind === "devis" ? "" : "e"} à ${name(b.client)}`, "#admin-facturation");
      src.log(`${BILL_LABEL[b.kind]} ${num} reçu${b.kind === "devis" ? "" : "e"} de Socrate`, "#maison-documents", "maison");
      src.notify(`${BILL_LABEL[b.kind]} ${num} envoyé${b.kind === "devis" ? "" : "e"}.`);
    },
    async view(b: Bill) { await up(b, { state: "vu", viewedAt: new Date().toISOString() }, `Ouvert par ${b.contact?.name ?? name(b.client)}`); src.log(`${name(b.client)} a ouvert le devis ${b.num}`, "#admin-facturation", "maison"); src.notify("Le devis est marqué comme vu."); },
    async sign(b: Bill, sig: { name: string; role?: string; img?: string }) {
      const at = new Date().toISOString();
      await up(b, { state: "signe", signedAt: at, signature: { ...sig, at } }, `Signé électroniquement par ${sig.name}`);
      src.log(`${name(b.client)} a signé le devis ${b.num} (${sig.name})`, "#admin-facturation", "maison");
      src.notify(`Devis ${b.num} signé. Vous pouvez émettre l'acompte.`);
    },
    async refuse(b: Bill, reason: string) { await up(b, { state: "refuse", reason }, `Refusé${reason ? " · " + reason : ""}`); src.log(`Devis ${b.num} refusé par ${name(b.client)}`, "#admin-facturation"); src.notify(`Devis ${b.num} classé refusé.`); },
    async expire(b: Bill) { await up(b, { state: "expire" }, "Arrivé à expiration"); src.notify(`Devis ${b.num} classé expiré.`); },
    async reopen(b: Bill) { await up(b, { state: "brouillon", signature: undefined, signedAt: undefined }, "Repassé en brouillon pour une nouvelle version"); src.notify("Le devis est de nouveau modifiable."); },
    async duplicate(b: Bill) {
      const num = nextNumber(src.bills, "D", src.today);
      const { id: _i, ...rest } = b;
      const id = await src.create({ ...rest, kind: "devis", num, date: src.today, state: "brouillon", from: undefined, payments: [], reminders: [], signature: undefined, signedAt: undefined, sentAt: undefined, viewedAt: undefined, locked: false, relance: undefined, synced: false, lines: b.lines.map((l) => ({ ...l, id: uid() })), events: [ev(`Créé par duplication de ${b.num}`, who)] });
      src.log(`Devis ${num} créé par duplication de ${b.num}`, "#admin-facturation"); src.notify(`Copie créée : ${num}.`);
      return id;
    },
    async deposit(d: Bill, pct: number) {
      const num = nextNumber(src.bills, "F", src.today);
      const id = await src.create({ kind: "acompte", num, client: d.client, title: `${d.lang === "en" ? "Deposit" : "Acompte"} ${pct} % · ${d.title}`, date: src.today, due: addDays(src.today, d.terms ?? src.settings.terms), lines: depositLines(d, pct), state: "a-regler", from: d.num, order: d.order, lang: d.lang, contact: d.contact, address: d.address, terms: d.terms, locked: true, synced: false, events: [ev(`Émise depuis le devis ${d.num} (${pct} %)`, who)] });
      await up(d, {}, `Facture d'acompte ${num} émise (${pct} %)`);
      src.log(`Facture d'acompte ${num} émise pour ${name(d.client)} (${pct} % du devis ${d.num})`, "#admin-facturation");
      src.log(`Facture d'acompte ${num} disponible`, "#maison-documents", "maison");
      src.notify(`Facture d'acompte ${num} émise et verrouillée.`);
      return id;
    },
    async balance(d: Bill) {
      const deps = src.bills.filter((x) => x.kind === "acompte" && x.from === d.num && x.client === d.client);
      const num = nextNumber(src.bills, "F", src.today);
      const id = await src.create({ kind: "facture", num, client: d.client, title: (deps.length ? (d.lang === "en" ? "Balance · " : "Solde · ") : "") + d.title, date: src.today, due: addDays(src.today, d.terms ?? src.settings.terms), lines: balanceLines(d, deps), state: "a-regler", from: d.num, order: d.order, lang: d.lang, contact: d.contact, address: d.address, terms: d.terms, locked: true, synced: false, events: [ev(`Émise depuis le devis ${d.num}${deps.length ? `, déduction de ${deps.map((x) => x.num).join(", ")}` : ""}`, who)] });
      await up(d, {}, `Facture ${deps.length ? "de solde " : ""}${num} émise`);
      src.log(`Facture ${deps.length ? "de solde " : ""}${num} émise pour ${name(d.client)} (devis ${d.num})`, "#admin-facturation");
      src.notify(`Facture ${num} émise et verrouillée.`);
      return id;
    },
    async emit(b: Bill) { const p = emitPatch(b); await up(b, p, `Émise sous le n° ${p.num} et verrouillée`); src.log(`Facture ${p.num} émise pour ${name(b.client)}`, "#admin-facturation"); src.notify(`Facture ${p.num} émise.`); },
    async credit(f: Bill, mode: "total" | "partiel", amount: number, reason: string) {
      const num = nextNumber(src.bills, "AV", src.today);
      const t = totals(f);
      const lines = mode === "total"
        ? f.lines.filter((l) => !l.optional || l.picked).map((l) => ({ ...l, id: uid() }))
        : [{ id: uid(), label: reason || `Avoir partiel sur la facture ${f.num}`, qty: 1, unit: "forfait", price: amount, vat: t.vat[0]?.rate ?? 20 }];
      const draft = { kind: "avoir" as const, num, client: f.client, title: `${f.lang === "en" ? "Credit note" : "Avoir"} · ${f.title}`, date: src.today, lines, globalDiscount: mode === "total" ? f.globalDiscount : 0, discount: mode === "total" ? f.discount : 0, state: "regle" as BillState, from: f.num, lang: f.lang, contact: f.contact, address: f.address, locked: true, synced: false, notes: reason || undefined, events: [ev(`Émis sur la facture ${f.num}`, who)] };
      const id = await src.create(draft);
      const avTTC = totals({ ...draft, id: "x" } as Bill).ttc;
      await up(f, { payments: [...(f.payments ?? []), { id: uid(), date: src.today, amount: Math.min(avTTC, Math.max(0, t.rest)), method: "avoir", ref: num }] }, `Avoir ${num} imputé (${money(avTTC)} TTC)`);
      src.log(`Avoir ${num} émis sur la facture ${f.num} (${name(f.client)}, ${money(avTTC)} TTC)`, "#admin-facturation");
      src.notify(`Avoir ${num} émis et imputé sur ${f.num}.`);
      return id;
    },
    async pay(f: Bill, p: { date: string; amount: number; method: string; ref?: string }) {
      const payments = [...(f.payments ?? []), { id: uid(), ...p }];
      const t = totals({ ...f, payments });
      await up(f, { payments, state: t.rest <= 0.005 ? "regle" : f.state === "en-retard" ? "en-retard" : "a-regler" }, `Paiement reçu : ${money(p.amount)} (${p.method}${p.ref ? " · " + p.ref : ""})`);
      src.log(`Paiement de ${money(p.amount)} reçu de ${name(f.client)} pour ${f.num}${t.rest > 0.005 ? ` · reste ${money(t.rest)}` : " · soldée"}`, "#admin-facturation");
      src.notify(t.rest > 0.005 ? `Paiement partiel enregistré. Reste ${money(t.rest)}.` : `${f.num} est soldée.`);
    },
    async remind(f: Bill, level: number, m: Mail) {
      await up(f, { reminders: [...(f.reminders ?? []), { id: uid(), date: src.today, level, to: m.to, subject: m.subject }], relance: src.today, state: lateDays(f, src.today) ? "en-retard" : f.state }, `Relance J+${level} envoyée à ${m.to || name(f.client)}`);
      src.log(`Relance J+${level} envoyée à ${name(f.client)} pour ${f.num}`, "#admin-facturation");
      src.notify(`Relance J+${level} envoyée pour ${f.num}.`);
    },
  };
}

/* ---------- Graphique : facturé et encaissé, douze mois ---------- */
function Chart({ bills, today }: { bills: Bill[]; today: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(today.slice(0, 7) + "-01T12:00:00"); d.setMonth(d.getMonth() - 11 + i); return d.toISOString().slice(0, 7); });
  const data = months.map((m) => {
    const billed = bills.filter((b) => b.kind !== "devis" && !isPurchase(b) && b.state !== "brouillon" && b.date.startsWith(m)).reduce((s, b) => s + (b.kind === "avoir" ? -1 : 1) * totals(b).ht, 0);
    const cashed = bills.filter((b) => isInvoice(b) && !isPurchase(b)).reduce((s, b) => s + (b.payments ?? []).filter((p) => p.method !== "avoir" && p.date.startsWith(m)).reduce((a, p) => a + p.amount / 1.2, 0) + (!b.payments?.length && b.state === "regle" && (b.due ?? b.date).startsWith(m) ? totals(b).ht : 0), 0);
    return { m, billed, cashed };
  });
  const max = Math.max(1, ...data.flatMap((d) => [d.billed, d.cashed]));
  const W = 600, H = 170, bw = 14, gap = 2, step = W / 12;
  const y = (v: number) => H - 22 - (Math.max(0, v) / max) * (H - 40);
  const label = (m: string) => new Date(m + "-01T12:00:00").toLocaleDateString("fr-FR", { month: "short" }).replace(".", "");
  const bar = (x: number, v: number) => { const top = y(v), h = H - 22 - top; if (h <= 0) return ""; const r = Math.min(4, h); return `M${x},${H - 22} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${H - 22} Z`; };
  const h = hover !== null ? data[hover] : null;
  return (
    <div style={{ position: "relative" }}>
      <svg className="bl-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Facturé et encaissé hors taxes sur douze mois">
        {[0.5, 1].map((f) => <line key={f} x1="0" x2={W} y1={y(max * f)} y2={y(max * f)} stroke="rgba(37,37,37,.08)" />)}
        <text x="0" y={y(max) - 4}>{k(max)}</text>
        <line x1="0" x2={W} y1={H - 22} y2={H - 22} stroke="rgba(37,37,37,.22)" />
        {data.map((d, i) => {
          const x = i * step + step / 2 - bw - gap / 2;
          return (
            <g key={d.m} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={i * step} y="0" width={step} height={H} fill={hover === i ? "rgba(37,37,37,.04)" : "transparent"} />
              <path d={bar(x, d.billed)} fill="#252525" />
              <path d={bar(x + bw + gap, d.cashed)} fill="#b8957c" />
              <text x={i * step + step / 2} y={H - 6} textAnchor="middle">{label(d.m)}</text>
            </g>
          );
        })}
      </svg>
      {h && <div className="bl-tip" style={{ position: "absolute", left: `${((hover! + 0.5) / 12) * 100}%`, top: 0, transform: "translateX(-50%)", background: "#252525", color: "#f9f8f0", borderRadius: 12, padding: "6px 10px", fontSize: 12, pointerEvents: "none", whiteSpace: "nowrap" }}>{label(h.m)} · facturé {k(h.billed)} · encaissé {k(h.cashed)}</div>}
      <div className="bl-legend"><span><i style={{ background: "#252525" }} />Facturé HT</span><span><i style={{ background: "#b8957c" }} />Encaissé HT</span></div>
    </div>
  );
}

/* ---------- Le module ---------- */
type Tab = "tout" | "devis" | "factures" | "avoirs" | "relancer" | "brouillons";
const TABS: { id: Tab; label: string }[] = [
  { id: "tout", label: "Tout" }, { id: "devis", label: "Devis" }, { id: "factures", label: "Factures" }, { id: "avoirs", label: "Avoirs" }, { id: "relancer", label: "À relancer" }, { id: "brouillons", label: "Brouillons" },
];

export function BillingModule({ source, title = "Facturation", openId: initialOpen }: { source: BillingSource; title?: string; openId?: string | null }) {
  const src = source; const today = src.today;
  const [tab, setTab] = useState<Tab>("tout");
  const [who, setWho] = useState("");
  const [period, setPeriod] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(initialOpen ?? null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useEffect(() => { if (initialOpen) setOpenId(initialOpen); }, [initialOpen]);
  const name = (id: string) => src.clients.find((c) => c.id === id)?.name ?? (id === "Socrate Institute" ? id : "À rattacher");
  const sales = src.bills.filter((b) => !isPurchase(b));
  const open = src.bills.find((b) => b.id === openId) ?? null;

  const inPeriod = (b: Bill) => {
    if (period === "all") return true;
    const y = today.slice(0, 4);
    if (period === "year") return b.date.slice(0, 4) >= String(+y - (today.slice(5, 7) < "07" ? 1 : 0)) && b.date >= addDays(today, -365);
    if (period === "quarter") return b.date >= addDays(today, -92);
    if (period === "month") return b.date.slice(0, 7) === today.slice(0, 7);
    return true;
  };
  const list = useMemo(() => src.bills
    .filter((b) => {
      const st = statusOf(b, today);
      if (tab === "devis" && b.kind !== "devis") return false;
      if (tab === "factures" && !isInvoice(b)) return false;
      if (tab === "avoirs" && b.kind !== "avoir") return false;
      if (tab === "relancer" && !(isInvoice(b) && (st === "en-retard" || st === "a-regler") && !isPurchase(b))) return false;
      if (tab === "brouillons" && b.state !== "brouillon") return false;
      if (who && b.client !== who) return false;
      if (!inPeriod(b)) return false;
      if (q) { const s = (b.num + " " + b.title + " " + name(b.client) + " " + (b.order ?? "")).toLowerCase(); if (!q.toLowerCase().split(/\s+/).every((w) => s.includes(w))) return false; }
      return true;
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.num.localeCompare(a.num)),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [src.bills, tab, who, period, q, today, src.clients]);

  /* Indicateurs */
  const kpi = useMemo(() => {
    const devis = sales.filter((b) => b.kind === "devis" && inPeriod(b));
    const fact = sales.filter((b) => b.kind !== "devis" && b.state !== "brouillon" && inPeriod(b));
    const signed = devis.filter((b) => b.state === "signe").reduce((s, b) => s + totals(b).ht, 0);
    const billed = fact.reduce((s, b) => s + (b.kind === "avoir" ? -1 : 1) * totals(b).ht, 0);
    const inv = sales.filter((b) => isInvoice(b) && b.state !== "brouillon");
    const cashed = inv.filter(inPeriod).reduce((s, b) => s + (b.payments?.length ? b.payments.filter((p) => p.method !== "avoir").reduce((a, p) => a + p.amount, 0) : b.state === "regle" ? totals(b).ttc : 0), 0);
    const outstanding = inv.reduce((s, b) => s + Math.max(0, totals(b).rest), 0);
    const lateList = inv.filter((b) => statusOf(b, today) === "en-retard");
    const late = lateList.reduce((s, b) => s + Math.max(0, totals(b).rest), 0);
    const pending = sales.filter((b) => b.kind === "devis" && ["envoye", "vu"].includes(statusOf(b, today)));
    const signedNotBilled = sales.filter((b) => b.kind === "devis" && b.state === "signe").reduce((s, d) => {
      const done = sales.filter((x) => x.from === d.num && x.kind !== "avoir").reduce((a, x) => a + totals(x).ht, 0);
      return s + Math.max(0, totals(d).ht - done);
    }, 0);
    const forecast = signedNotBilled + pending.reduce((s, b) => s + totals(b).ht * (statusOf(b, today) === "vu" ? 0.6 : 0.4), 0);
    const dso = (() => { const paid = inv.filter((b) => b.payments?.length); if (!paid.length) return null; return Math.round(paid.reduce((s, b) => s + Math.max(0, (new Date(b.payments![b.payments!.length - 1].date).getTime() - new Date(b.date).getTime()) / 86400000), 0) / paid.length); })();
    return { signed, billed, cashed, outstanding, late, lateN: lateList.length, forecast, pendingN: pending.length, dso };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src.bills, period, today]);

  const todo = useMemo(() => {
    const out: { id: string; t: string; d: string; v: string; dark?: boolean }[] = [];
    for (const b of sales) {
      const st = statusOf(b, today);
      if (isInvoice(b) && st === "en-retard") { const lv = suggestedLevel(b, today); out.push({ id: b.id, t: `Relancer ${name(b.client)} · ${b.num}`, d: `${lateDays(b, today)} jours de retard${lv ? ` · relance J+${lv} conseillée` : ""}`, v: money(totals(b).rest), dark: true }); }
      else if (b.kind === "devis" && (st === "envoye" || st === "vu")) { const left = Math.round((new Date(validUntil(b)! + "T12:00:00").getTime() - new Date(today + "T12:00:00").getTime()) / 86400000); if (left <= 21) out.push({ id: b.id, t: `Devis ${b.num} · ${name(b.client)}`, d: `${st === "vu" ? "Vu, pas encore signé" : "Envoyé"} · expire dans ${left} j`, v: k(totals(b).ht) }); }
      else if (b.kind === "devis" && st === "signe" && !sales.some((x) => x.from === b.num)) out.push({ id: b.id, t: `Facturer l'acompte · ${b.num}`, d: `${name(b.client)} a signé`, v: k(totals(b).ht) });
      else if (b.state === "brouillon") out.push({ id: b.id, t: `${b.kind === "devis" ? "Devis" : "Facture"} à finaliser · ${name(b.client)}`, d: b.title || "Sans objet", v: k(totals(b).ht) });
    }
    return out.sort((a, b) => Number(!!b.dark) - Number(!!a.dark)).slice(0, 7);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src.bills, today]);

  const exportCSV = () => { download(`socrate-facturation-${today}.csv`, ledgerCSV(list, name, today)); src.log(`Registre exporté en CSV (${list.length} pièces)`, "#admin-facturation"); src.notify("Export CSV téléchargé."); };
  const exportFEC = async () => {
    const fx = sales.filter((b) => b.kind !== "devis" && b.state !== "brouillon");
    download(`${src.settings.siren.replace(/\s/g, "")}FEC${today.replace(/-/g, "")}.txt`, fec(fx, name, src.settings), "text/plain;charset=utf-8");
    const todoSync = fx.filter((b) => !b.synced);
    for (const b of todoSync) await src.update(b.id, { synced: true });
    src.log(`Export comptable (FEC) : ${fx.length} pièces${todoSync.length ? `, ${todoSync.length} nouvelle${todoSync.length > 1 ? "s" : ""} transmise${todoSync.length > 1 ? "s" : ""}` : ""}`, "#admin-facturation");
    src.notify("Fichier des écritures comptables téléchargé.");
  };
  const newDoc = (kind: "devis" | "facture") => {
    const base = blankQuote(today, src.settings, who);
    setDraft(kind === "devis" ? base : { ...base, kind: "facture", num: "", cgv: false, cover: false, deposit: 0, due: addDays(today, src.settings.terms), lines: [{ id: uid(), label: "", qty: 1, unit: "jour", price: src.settings.dayRate, vat: 20 }] });
  };

  if (src.loading) return <div className="bl"><PageHead eyebrow="Devis, acomptes, factures, avoirs" title={<Lettrine>{title}</Lettrine>} /><p className="muted">Chargement des pièces…</p></div>;

  return (
    <div className="bl">
      <PageHead eyebrow={`${src.mode === "real" ? "Données réelles · " : ""}Devis, acomptes, factures, avoirs`} title={<Lettrine>{title}</Lettrine>}>
        <Button variant="ghost" onClick={() => newDoc("facture")} icon={<Glyph.documents />}>Facture libre</Button>
        <Button onClick={() => newDoc("devis")} icon={<Glyph.plus />}>Nouveau devis</Button>
      </PageHead>
      {src.error && <div className="banner"><Glyph.seal /><div><b>{src.error}</b></div></div>}

      <div className="bl-kpis">
        <button type="button" className="bl-kpi" onClick={() => setTab("devis")}><span>CA signé</span><b>{k(kpi.signed)}</b><small>devis signés, HT</small></button>
        <button type="button" className="bl-kpi latte" onClick={() => setTab("factures")}><span>Facturé</span><b>{k(kpi.billed)}</b><small>net des avoirs, HT</small></button>
        <button type="button" className="bl-kpi" onClick={() => setTab("factures")}><span>Encaissé</span><b>{k(kpi.cashed)}</b><small>TTC{kpi.dso !== null ? ` · ${kpi.dso} j en moyenne` : ""}</small></button>
        <button type="button" className="bl-kpi" onClick={() => setTab("relancer")}><span>Encours</span><b>{k(kpi.outstanding)}</b><small>reste à encaisser, TTC</small></button>
        <button type="button" className="bl-kpi dark" onClick={() => setTab("relancer")}><span>En retard</span><b>{k(kpi.late)}</b><small>{kpi.lateN} facture{kpi.lateN > 1 ? "s" : ""}</small></button>
        <button type="button" className="bl-kpi" onClick={() => setTab("devis")}><span>Prévisionnel</span><b>{k(kpi.forecast)}</b><small>signé à facturer + {kpi.pendingN} devis pondérés</small></button>
      </div>

      <div className="bl-dash">
        <div className="bl-card"><h3>Facturé et encaissé <small>douze derniers mois, HT</small></h3><Chart bills={src.bills} today={today} /></div>
        <div className="bl-card">
          <h3>À faire <small>{todo.length ? `${todo.length} action${todo.length > 1 ? "s" : ""}` : "rien d'urgent"}</small></h3>
          <ul className="bl-todo">
            {todo.map((x) => <li key={x.id + x.t}><button type="button" onClick={() => setOpenId(x.id)}><i className={x.dark ? "dark" : ""} /><span>{x.t}<small>{x.d}</small></span><em>{x.v}</em></button></li>)}
            {!todo.length && <li className="muted small" style={{ padding: "10px 0" }}>Tout est à jour.</li>}
          </ul>
        </div>
      </div>

      <div className="bl-tools">
        <div className="bl-tabs"><Tabs layoutId={"bl-tab-" + src.mode} value={tab} onChange={(v) => setTab(v as Tab)} items={TABS} /></div>
      </div>
      <div className="bl-tools">
        <input className="bl-search" placeholder="Chercher un numéro, une Maison, un objet, un bon de commande…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" />
        <select className="bl-select" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Maison"><option value="">Toutes les Maisons</option>{src.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className="bl-select" value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Période"><option value="all">Toute période</option><option value="year">Douze mois</option><option value="quarter">Trimestre</option><option value="month">Ce mois-ci</option></select>
        <Button variant="ghost" onClick={exportCSV} icon={<Glyph.upload />}>CSV</Button>
        <Button variant="ghost" onClick={exportFEC} icon={<Glyph.upload />}>Export comptable</Button>
        <button type="button" className="link" onClick={() => setSettingsOpen(true)}>Réglages</button>
      </div>

      <LayoutGroup>
        <motion.div className="bl-ledger" layout>
          <div className="bl-row head"><span /><span>Numéro</span><span>Maison</span><span className="hide-m">Objet</span><span className="hide-m">Date</span><span className="num">HT</span><span className="num hide-m">TTC / reste</span><span className="st">État</span></div>
          <AnimatePresence mode="popLayout">
            {list.map((b) => {
              const st = statusOf(b, today); const t = totals(b); const sg = b.kind === "avoir" ? -1 : 1;
              return (
                <motion.button layout key={b.id} type="button" className="bl-row" onClick={() => setOpenId(b.id)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }}>
                  <span className={"bl-kind " + b.kind}>{KIND_LETTER[b.kind]}</span>
                  <span className="no">{isProvisional(b.num) ? "Brouillon" : b.num}</span>
                  <span>{name(b.client)}{isPurchase(b) && b.from ? ` · ${b.from}` : ""}</span>
                  <span className="muted hide-m">{b.title}</span>
                  <span className="muted hide-m when">{fDate(b.date).replace(/ \d{4}$/, "")}</span>
                  <span className="num">{k(sg * t.ht)}</span>
                  <span className="num muted hide-m">{isInvoice(b) && t.paid > 0 && t.rest > 0.005 ? `reste ${k(t.rest)}` : k(sg * t.ttc)}</span>
                  <span className="st">{b.locked && <Lock />}{partial(b) && <Tag tone="latte">Partiel</Tag>}<Tag tone={STATE_TONE[st]}>{stLabel(b, st)}</Tag></span>
                </motion.button>
              );
            })}
          </AnimatePresence>
          {!list.length && <p className="bl-empty">Aucune pièce ne correspond.</p>}
        </motion.div>
      </LayoutGroup>
      <div className="bl-foot-note">
        <span className="bl-fx"><i />Factur-X prête</span>
        <span>Factures conformes à la facturation électronique (format Factur-X, profil BASIC WL) : XML téléchargeable sur chaque facture. Numérotation chronologique continue par série, factures verrouillées dès l'émission.</span>
      </div>

      <Modal open={!!open && !draft} onClose={() => setOpenId(null)} label="Pièce">
        {open && <Detail key={open.id} b={open} src={src} onOpen={setOpenId} onEdit={(d) => setDraft(d)} />}
      </Modal>
      <Modal open={!!draft} onClose={() => setDraft(null)} label="Éditeur">
        {draft && <Editor source={src} initial={draft} onClose={() => setDraft(null)} onSaved={(id) => { setDraft(null); setOpenId(id); }} />}
      </Modal>
      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} label="Réglages">
        {settingsOpen && <SettingsForm src={src} onClose={() => setSettingsOpen(false)} />}
      </Modal>
    </div>
  );
}

/* ---------- La pièce ouverte ---------- */
type Sub = null | "send" | "sign" | "refuse" | "deposit" | "pay" | "remind" | "credit";

function Detail({ b, src, onOpen, onEdit }: { b: Bill; src: BillingSource; onOpen: (id: string) => void; onEdit: (d: Draft) => void }) {
  const act = useActions(src);
  const today = src.today; const s = src.settings;
  const client = src.clients.find((c) => c.id === b.client);
  const st = statusOf(b, today); const t = totals(b);
  const [sub, setSub] = useState<Sub>(null);
  const [variant, setVariant] = useState<Variant>("doc");
  const [cover, setCover] = useState(false);
  const chain = useMemo(() => {
    let root = b; const seen = new Set<string>();
    while (root.from && !seen.has(root.id)) { seen.add(root.id); const up = src.bills.find((x) => x.num === root.from && x.client === root.client); if (!up) break; root = up; }
    const out: Bill[] = [root];
    for (let i = 0; i < out.length; i++) for (const x of src.bills) if (x.from === out[i].num && x.client === out[i].client && !out.some((y) => y.id === x.id)) out.push(x);
    const order = { devis: 0, acompte: 1, facture: 2, avoir: 3 };
    return out.sort((x, y) => order[x.kind] - order[y.kind] || x.date.localeCompare(y.date));
  }, [b, src.bills]);
  const deps = src.bills.filter((x) => x.kind === "acompte" && x.from === b.num);
  const billedFromQuote = src.bills.some((x) => x.kind === "facture" && x.from === b.num);
  const hist = history(b, today);
  const print = () => printDocs(<DocPages b={b} client={client} settings={s} variant={variant} cover={cover} />, `${variant === "commande" ? "Bon de commande" : BILL_LABEL[b.kind]} ${b.num}`);
  const purchase = isPurchase(b);

  return (
    <div className="bl-detail">
      <div className="bl-ed-preview" style={{ position: "static", maxHeight: "none" }}>
        <div className="bl-variants">
          <button type="button" className={variant === "doc" ? "on" : ""} onClick={() => setVariant("doc")}>{BILL_LABEL[b.kind]}</button>
          {b.kind === "devis" && <button type="button" className={variant === "commande" ? "on" : ""} onClick={() => setVariant("commande")}>Bon de commande</button>}
          <button type="button" className={cover ? "on" : ""} onClick={() => setCover(!cover)}>Pochette</button>
        </div>
        <A4><DocPages b={b} client={client} settings={s} variant={variant} cover={cover} /></A4>
      </div>
      <aside className="bl-side">
        <div>
          <div className="eyebrow">{BILL_LABEL[b.kind]} {isProvisional(b.num) ? "· brouillon" : b.num}{b.locked ? " · verrouillée" : ""}</div>
          <h2>{client?.name ?? (purchase ? `${b.from} → Socrate` : "À rattacher")}</h2>
          <p className="muted">{b.title}</p>
        </div>
        <div className="row"><Tag tone={STATE_TONE[st]}>{stLabel(b, st)}</Tag>{partial(b) && <Tag tone="latte">Paiement partiel</Tag>}{lateDays(b, today) > 0 && <span className="muted small">{lateDays(b, today)} jours de retard</span>}{b.kind === "devis" && <span className="muted small">valable jusqu'au {fDate(validUntil(b))}</span>}</div>
        <div className="bl-amounts">
          <div><span>HT</span><b>{money((b.kind === "avoir" ? -1 : 1) * t.ht)}</b></div>
          <div><span>TTC</span><b>{money((b.kind === "avoir" ? -1 : 1) * t.ttc)}</b></div>
          <div><span>{isInvoice(b) ? "Reste dû" : b.kind === "devis" ? "Acompte" : "Imputé"}</span><b>{isInvoice(b) ? money(Math.max(0, t.rest)) : b.kind === "devis" ? (b.deposit ? b.deposit + " %" : "—") : money(t.ttc)}</b></div>
        </div>
        {isInvoice(b) && t.ttc > 0 && <div className="bl-bar" aria-label={`Réglé à ${Math.round((t.paid / t.ttc) * 100)} %`}><motion.i initial={{ width: 0 }} animate={{ width: `${Math.min(100, (t.paid / t.ttc) * 100)}%` }} transition={{ duration: 1, ease }} /></div>}

        {!purchase && <div className="bl-actions">
          {b.kind === "devis" && b.state === "brouillon" && <><Button onClick={() => setSub("send")} icon={<Glyph.mail />}>Envoyer</Button><Button variant="ghost" onClick={() => onEdit({ ...b })}>Modifier</Button></>}
          {b.kind === "devis" && (st === "envoye" || st === "vu") && <><Button onClick={() => setSub("sign")} icon={<Glyph.sign />}>Faire signer</Button>{st === "envoye" && <Button variant="ghost" onClick={() => act.view(b)} icon={<Glyph.eye />}>Marquer vu</Button>}<Button variant="ghost" onClick={() => setSub("send")} icon={<Glyph.mail />}>Renvoyer</Button></>}
          {b.kind === "devis" && b.state === "signe" && !billedFromQuote && <><Button onClick={() => setSub("deposit")} icon={<Glyph.arrow />}>Facture d'acompte</Button><Button variant="ghost" onClick={async () => { const id = await act.balance(b); if (id) onOpen(id); }} icon={<Glyph.arrow />}>{deps.length ? "Facture de solde" : "Facturer en totalité"}</Button></>}
          {isInvoice(b) && b.state === "brouillon" && <><Button onClick={() => setSub("send")} icon={<Glyph.mail />}>Émettre et envoyer</Button><Button variant="ghost" onClick={() => act.emit(b)} icon={<Glyph.check />}>Émettre</Button><Button variant="ghost" onClick={() => onEdit({ ...b })}>Modifier</Button></>}
          {isInvoice(b) && b.state !== "brouillon" && t.rest > 0.005 && <><Button onClick={() => setSub("pay")} icon={<Glyph.check />}>Enregistrer un paiement</Button><Button variant="ghost" onClick={() => setSub("remind")} icon={<Glyph.mail />}>Relancer</Button></>}
          {isInvoice(b) && b.state !== "brouillon" && <Button variant="ghost" onClick={() => setSub("credit")}>Émettre un avoir</Button>}
          {isInvoice(b) && b.state !== "brouillon" && !b.sentAt && <Button variant="ghost" onClick={() => setSub("send")} icon={<Glyph.mail />}>Envoyer</Button>}
        </div>}
        <div className="bl-links">
          <button type="button" className="link" onClick={print}>Imprimer ou PDF</button>
          {b.kind === "devis" && <button type="button" className="link" onClick={async () => { const id = await act.duplicate(b); if (id) onOpen(id); }}>Dupliquer</button>}
          {b.kind === "devis" && (st === "envoye" || st === "vu") && <button type="button" className="link" onClick={() => setSub("refuse")}>Refusé</button>}
          {b.kind === "devis" && (st === "expire" && b.state !== "expire") && <button type="button" className="link" onClick={() => act.expire(b)}>Classer expiré</button>}
          {b.kind === "devis" && ["envoye", "vu", "refuse", "expire"].includes(b.state) && <button type="button" className="link" onClick={() => act.reopen(b)}>Nouvelle version</button>}
          {(isInvoice(b) || b.kind === "avoir") && b.state !== "brouillon" && <button type="button" className="link" onClick={() => { download(`factur-x-${b.num}.xml`, facturx(b, client, s), "application/xml"); src.notify("XML Factur-X téléchargé."); }}>XML Factur-X</button>}
          {src.remove && b.state === "brouillon" && <button type="button" className="link" onClick={async () => { if (await src.remove!(b.id)) { src.notify("Brouillon supprimé."); onOpen(""); } }}>Supprimer le brouillon</button>}
        </div>
        {b.locked && <p className="muted small">Pièce émise et verrouillée : elle ne se modifie plus. Une correction passe par un avoir.</p>}

        {chain.length > 1 && (<div><div className="lbl">Pièces liées</div><div className="bl-chain">{chain.map((x, i) => <span key={x.id} style={{ display: "contents" }}>{i > 0 && <Glyph.arrow />}<button type="button" className={x.id === b.id ? "on" : ""} onClick={() => onOpen(x.id)}>{BILL_LABEL[x.kind]} {isProvisional(x.num) ? "brouillon" : x.num}</button></span>)}</div></div>)}

        {!!b.payments?.length && (<div><div className="lbl">Règlements</div><ul className="bl-pays">{b.payments.map((p) => <li key={p.id}><span>{fDate(p.date)} · {p.method}{p.ref ? ` · ${p.ref}` : ""}</span><b>{money(p.amount)}</b></li>)}</ul></div>)}

        <div><div className="lbl">Historique</div>
          <ol className="bl-hist">{hist.map((h, i) => <li key={i} className={h.future ? "future" : ""}><i /><div>{h.text}{h.who && <small>{h.who}</small>}</div><time>{fDate(h.at).replace(/ \d{4}$/, "")}</time></li>)}</ol>
        </div>
      </aside>

      {createPortal(<Modal open={!!sub} onClose={() => setSub(null)} label="Action">
        {sub === "send" && <MailForm title={b.kind === "devis" ? "Envoyer le devis" : isProvisional(b.num) ? "Émettre et envoyer" : "Envoyer la facture"} mail={sendMail(b, client, s)} cta="Envoyer" onDone={async (m) => { await act.send(b, m); setSub(null); }} note={b.kind === "devis" ? "La Maison reçoit le lien de signature dans son espace." : isProvisional(b.num) ? "La facture reçoit son numéro définitif et se verrouille." : undefined} />}
        {sub === "remind" && <RemindForm b={b} client={client} src={src} onDone={async (lv, m) => { await act.remind(b, lv, m); setSub(null); }} />}
        {sub === "sign" && <SignForm b={b} onDone={async (sig) => { await act.sign(b, sig); setSub(null); }} />}
        {sub === "refuse" && <ReasonForm title="Devis refusé" label="Motif (facultatif)" cta="Classer refusé" onDone={async (r) => { await act.refuse(b, r); setSub(null); }} />}
        {sub === "deposit" && <DepositForm b={b} pct={b.deposit || src.settings.deposit} onDone={async (p) => { const id = await act.deposit(b, p); setSub(null); if (id) onOpen(id); }} />}
        {sub === "pay" && <PayForm b={b} today={today} onDone={async (p) => { await act.pay(b, p); setSub(null); }} />}
        {sub === "credit" && <CreditForm b={b} onDone={async (mode, amount, reason) => { const id = await act.credit(b, mode, amount, reason); setSub(null); if (id) onOpen(id); }} />}
      </Modal>, document.body)}
    </div>
  );
}

/* ---------- Petits formulaires ---------- */
function MailForm({ title, mail, cta, onDone, note }: { title: string; mail: Mail; cta: string; onDone: (m: Mail) => void; note?: string }) {
  const [m, setM] = useState(mail);
  useEffect(() => setM(mail), [mail.subject]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <form className="bl-form bl-mail" onSubmit={(e) => { e.preventDefault(); onDone(m); }}>
      <h2><Lettrine>{title}</Lettrine></h2>
      {note && <p className="muted">{note}</p>}
      <label className="bl-f">À<input type="email" value={m.to} onChange={(e) => setM({ ...m, to: e.target.value })} placeholder="prenom.nom@maison.com" /></label>
      <label className="bl-f">Objet<input value={m.subject} onChange={(e) => setM({ ...m, subject: e.target.value })} /></label>
      <label className="bl-f">Message<textarea value={m.body} onChange={(e) => setM({ ...m, body: e.target.value })} /></label>
      <div className="row end"><a className="link" href={mailto(m)}>Ouvrir dans ma messagerie</a><Button type="submit" icon={<Glyph.mail />}>{cta}</Button></div>
    </form>
  );
}
function RemindForm({ b, client, src, onDone }: { b: Bill; client?: BClient; src: BillingSource; onDone: (lv: number, m: Mail) => void }) {
  const [lv, setLv] = useState(suggestedLevel(b, src.today) || [7, 15, 30].find((x) => !(b.reminders ?? []).some((r) => r.level === x)) || 30);
  const mail = reminderMail(b, lv, client, src.today, src.settings);
  const done = new Set((b.reminders ?? []).map((r) => r.level));
  return (
    <div className="bl-form">
      <div className="bl-seg" role="group" aria-label="Niveau de relance">{[7, 15, 30].map((x) => <button key={x} type="button" className={lv === x ? "on" : ""} onClick={() => setLv(x)}>J+{x}{done.has(x) ? " ✓" : ""}</button>)}</div>
      <p className="muted small">{lateDays(b, src.today) ? `${lateDays(b, src.today)} jours de retard · pénalités à ce jour ${money(penalty(b, src.today, src.settings.ecbRate))} + 40 € d'indemnité.` : `Échéance le ${fDate(b.due)} : relance préventive.`}</p>
      <MailForm title={`Relance J+${lv}`} mail={mail} cta="Envoyer la relance" onDone={(m) => onDone(lv, m)} />
    </div>
  );
}
function SignForm({ b, onDone }: { b: Bill; onDone: (s: { name: string; role?: string; img?: string }) => void }) {
  const [nm, setNm] = useState(b.contact?.name ?? "");
  const [role, setRole] = useState(b.contact?.role ?? "");
  const [ink, setInk] = useState(false);
  const [ok, setOk] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const submit = () => { const c = box.current?.querySelector("canvas"); onDone({ name: nm.trim(), role: role.trim() || undefined, img: c ? c.toDataURL("image/png") : undefined }); };
  return (
    <form className="bl-form" onSubmit={(e) => { e.preventDefault(); if (nm.trim() && ink && ok) submit(); }}>
      <h2><Lettrine>Signature</Lettrine> du devis {b.num}</h2>
      <p className="muted">Signature électronique simple : le tracé, le nom, la date et l'heure sont scellés sur le document et dans son historique.</p>
      <div className="bl-grid2">
        <label className="bl-f">Nom du signataire<input value={nm} onChange={(e) => setNm(e.target.value)} autoFocus /></label>
        <label className="bl-f">Qualité<input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Responsable formation" /></label>
      </div>
      <div className="bl-pad" ref={box}><Pad onInk={() => setInk(true)} />{!ink && <span>Signez ici, du doigt ou à la souris</span>}</div>
      <label className="bl-check"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> Bon pour accord : j'accepte le devis et les conditions générales de vente.</label>
      <div className="row end"><Button type="submit" disabled={!nm.trim() || !ink || !ok} icon={<Glyph.sign />}>Signer</Button></div>
    </form>
  );
}
function ReasonForm({ title, label, cta, onDone }: { title: string; label: string; cta: string; onDone: (r: string) => void }) {
  const [r, setR] = useState("");
  return <form className="bl-form" onSubmit={(e) => { e.preventDefault(); onDone(r.trim()); }}><h2><Lettrine>{title}</Lettrine></h2><label className="bl-f">{label}<input value={r} onChange={(e) => setR(e.target.value)} autoFocus /></label><div className="row end"><Button type="submit" icon={<Glyph.check />}>{cta}</Button></div></form>;
}
function DepositForm({ b, pct: p0, onDone }: { b: Bill; pct: number; onDone: (p: number) => void }) {
  const [p, setP] = useState(p0 || 50);
  const t = totals(b);
  return (
    <form className="bl-form" onSubmit={(e) => { e.preventDefault(); if (p > 0 && p <= 100) onDone(p); }}>
      <h2><Lettrine>Facture d'acompte</Lettrine></h2>
      <p className="muted">Selon les conditions générales, l'acompte est facturé à l'acceptation du devis ; son paiement déclenche l'intervention.</p>
      <div className="bl-seg">{[30, 40, 50].map((x) => <button key={x} type="button" className={p === x ? "on" : ""} onClick={() => setP(x)}>{x} %</button>)}</div>
      <label className="bl-f">Pourcentage<input type="number" min={1} max={100} value={p} onChange={(e) => setP(+e.target.value)} /></label>
      <div className="bl-ed-sum"><span>Acompte HT <b>{money(t.ht * p / 100)}</b></span><span>TTC <b>{money(t.ttc * p / 100)}</b></span></div>
      <div className="row end"><Button type="submit" icon={<Glyph.arrow />}>Émettre la facture d'acompte</Button></div>
    </form>
  );
}
function PayForm({ b, today, onDone }: { b: Bill; today: string; onDone: (p: { date: string; amount: number; method: string; ref?: string }) => void }) {
  const t = totals(b);
  const [date, setDate] = useState(today);
  const [amount, setAmount] = useState(String(Math.max(0, t.rest)));
  const [method, setMethod] = useState("virement");
  const [ref, setRef] = useState("");
  const a = Number(amount.replace(",", "."));
  return (
    <form className="bl-form" onSubmit={(e) => { e.preventDefault(); if (a > 0) onDone({ date, amount: Math.round(a * 100) / 100, method, ref: ref.trim() || undefined }); }}>
      <h2><Lettrine>Paiement</Lettrine> reçu</h2>
      <p className="muted">Reste dû sur {b.num} : <b>{money(t.rest)}</b>. Un paiement partiel laisse la facture ouverte.</p>
      <div className="bl-grid2">
        <label className="bl-f">Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="bl-f">Montant TTC<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label className="bl-f">Moyen<select value={method} onChange={(e) => setMethod(e.target.value)}><option>virement</option><option>chèque</option><option>carte</option><option>prélèvement</option><option>OPCO</option></select></label>
        <label className="bl-f">Référence<input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Libellé du virement" /></label>
      </div>
      <div className="bl-seg"><button type="button" onClick={() => setAmount(String(Math.max(0, t.rest)))}>Solde</button><button type="button" onClick={() => setAmount(String(Math.round(t.rest * 50) / 100))}>Moitié</button></div>
      <div className="row end"><Button type="submit" disabled={!(a > 0)} icon={<Glyph.check />}>Enregistrer</Button></div>
    </form>
  );
}
function CreditForm({ b, onDone }: { b: Bill; onDone: (mode: "total" | "partiel", amount: number, reason: string) => void }) {
  const t = totals(b);
  const [mode, setMode] = useState<"total" | "partiel">("partiel");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const a = Number(amount.replace(",", "."));
  const ok = mode === "total" || (a > 0 && a <= t.ht + 0.001);
  return (
    <form className="bl-form" onSubmit={(e) => { e.preventDefault(); if (ok) onDone(mode, mode === "total" ? t.ht : a, reason.trim()); }}>
      <h2><Lettrine>Avoir</Lettrine> sur {b.num}</h2>
      <p className="muted">Une facture émise ne se modifie pas : l'avoir l'annule en tout ou en partie, et s'impute sur ce qui reste dû.</p>
      <div className="bl-seg"><button type="button" className={mode === "partiel" ? "on" : ""} onClick={() => setMode("partiel")}>Partiel</button><button type="button" className={mode === "total" ? "on" : ""} onClick={() => setMode("total")}>Total ({money(t.ht)} HT)</button></div>
      {mode === "partiel" && <label className="bl-f">Montant HT de l'avoir<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`jusqu'à ${money(t.ht)}`} autoFocus /></label>}
      <label className="bl-f">Motif<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Journée reportée, geste commercial…" /></label>
      <div className="row end"><Button type="submit" disabled={!ok} icon={<Glyph.check />}>Émettre l'avoir</Button></div>
    </form>
  );
}
function SettingsForm({ src, onClose }: { src: BillingSource; onClose: () => void }) {
  const [v, setV] = useState<Settings>(src.settings);
  const f = (key: keyof Settings, label: string, type = "text") => (
    <label className="bl-f">{label}<input type={type} value={String(v[key] ?? "")} onChange={(e) => setV({ ...v, [key]: type === "number" ? +e.target.value : e.target.value })} /></label>
  );
  return (
    <form className="bl-form" onSubmit={async (e) => { e.preventDefault(); await src.saveSettings(v); src.notify("Réglages enregistrés."); onClose(); }}>
      <h2><Lettrine>Réglages</Lettrine> de facturation</h2>
      <p className="muted">{src.mode === "demo" ? "Démo : les coordonnées bancaires sont fictives." : "Enregistrés dans la base protégée, jamais dans le code."}</p>
      <div className="lbl">Mentions légales</div>
      <div className="bl-grid3">{f("name", "Raison sociale")}{f("form", "Forme")}{f("capital", "Capital")}{f("street", "Adresse")}{f("city", "Code postal et ville")}{f("email", "E-mail")}{f("siren", "SIREN")}{f("siret", "SIRET")}{f("vatNum", "TVA intracommunautaire")}{f("rcs", "RCS")}{f("nda", "Déclaration d'activité (NDA)")}{f("signatory", "Signature Socrate")}</div>
      <div className="lbl">Règlement</div>
      <div className="bl-grid3">{f("bank", "Banque")}{f("iban", "IBAN")}{f("bic", "BIC")}</div>
      <div className="lbl">Par défaut</div>
      <div className="bl-grid4">{f("terms", "Paiement (jours)", "number")}{f("validity", "Validité devis (jours)", "number")}{f("deposit", "Acompte (%)", "number")}{f("dayRate", "Tarif jour animation (€)", "number")}{f("ecbRate", "Taux BCE (%)", "number")}</div>
      <label className="bl-check"><input type="checkbox" checked={v.qualiopi} onChange={(e) => setV({ ...v, qualiopi: e.target.checked })} /> Mention « Certifié Qualiopi »</label>
      <div className="row end"><button type="button" className="link" onClick={onClose}>Annuler</button><Button type="submit" icon={<Glyph.check />}>Enregistrer</Button></div>
    </form>
  );
}
