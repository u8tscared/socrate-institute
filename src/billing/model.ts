/* Facturation Socrate : calculs, numérotation, cycle de vie, mentions, exports.
   Tout est pur (aucun accès à l'état) : la source démo et la source réelle s'en servent de la même façon. */

import {
  BILL_LABEL, counts, htOf, lineHT, type Bill, type BillEvent, type BillKind, type BillState, type Line, type Payment,
} from "../lib/office";

/* ---------- Identité de l'émetteur ----------
   Ces mentions figurent sur les devis et factures que Socrate envoie à ses clients (bas de page, CGV) :
   elles sont publiques par nature. Les coordonnées bancaires ne sont JAMAIS dans le code :
   elles se saisissent dans les réglages (fictives en démo, en base pour l'espace réel). */
export interface Settings {
  name: string; form: string; capital: string; street: string; city: string; email: string; web: string;
  siren: string; siret: string; rcs: string; vatNum: string; nda: string; qualiopi: boolean;
  bank: string; iban: string; bic: string;
  terms: number; validity: number; deposit: number; dayRate: number; ecbRate: number; signatory: string;
}
export const LEGAL_DEFAULTS: Settings = {
  name: "Socrate Institute", form: "SAS", capital: "1 000 €", street: "14 rue Monge", city: "75005 Paris", email: "contact@socrate-institute.com", web: "socrate-institute.com",
  siren: "979 818 119", siret: "", rcs: "RCS Paris 979 818 119", vatNum: "FR28979818119", nda: "", qualiopi: true,
  bank: "", iban: "", bic: "",
  terms: 30, validity: 60, deposit: 50, dayRate: 2500, ecbRate: 2.15, signatory: "Pour Socrate Institute",
};
/* Démo publique : coordonnées bancaires visiblement fictives. */
export const DEMO_SETTINGS: Settings = { ...LEGAL_DEFAULTS, bank: "Banque de démonstration", iban: "FR76 0000 0000 0000 0000 0000 000", bic: "DEMOFRPPXXX", nda: "11 75 00000 75 (fictif)" };

/* ---------- Clients ---------- */
export interface BContact { id?: string; name: string; email?: string; role?: string }
export interface BClient { id: string; name: string; group?: string; city?: string; address?: string; contacts: BContact[] }

/* ---------- Langue des documents ---------- */
export type Lang = "fr" | "en";
const T = {
  fr: {
    devis: "Devis", acompte: "Facture d'acompte", facture: "Facture", avoir: "Avoir", commande: "Bon de commande",
    from: "Émetteur", to: "Destinataire", issued: "Date d'émission", valid: "Valable jusqu'au", due: "Échéance", ref: "Référence", po: "Bon de commande client", contact: "Interlocuteur",
    object: "Objet", designation: "Désignation", qty: "Qté", unit: "Unité", pu: "Prix unitaire HT", disc: "Remise", vat: "TVA", amount: "Montant HT",
    option: "Option", optionNot: "non retenue", subtotal: "Sous-total", grossHT: "Total HT brut", gDisc: "Remise globale", netHT: "Total HT", vatOf: "TVA", exo: "Exonéré", ttc: "Total TTC",
    paid: "Déjà réglé", rest: "Net à payer", depositAsk: "Acompte à la commande", schedule: "Échéancier", conditions: "Conditions",
    bankTitle: "Règlement par virement", bank: "Banque", accept: "Bon pour accord", acceptLine: "Date, nom, qualité et signature précédés de la mention « Bon pour accord »",
    stampSigned: "Signé électroniquement", forSocrate: "Pour Socrate Institute", cover: "Pochette", page: "Page", acquitted: "Acquittée", draft: "Brouillon",
    payTerms: (d: number) => d === 0 ? "Paiement à réception de facture, par virement." : `Paiement à ${d} jours date de facture, par virement, sans escompte.`,
    late: (r: number) => `En cas de retard, pénalités au taux de la BCE majoré de 10 points (soit ${(r + 10).toLocaleString("fr-FR")} %), exigibles sans rappel, et indemnité forfaitaire de 40 € pour frais de recouvrement (art. L441-10 du Code de commerce).`,
    exoText: "Exonération de TVA, article 261-4-4° a du Code général des impôts (formation professionnelle continue).",
    excluded: "Frais non inclus : déplacements et hébergements (sur justificatifs), production des supports (impression, façonnage).",
    validity: (d: number) => `Devis valable ${d} jours. Les présentes conditions générales de vente et d'intervention s'appliquent.`,
    fromQuote: (n: string) => `Selon devis ${n}`, credit: (n: string) => `Avoir sur la facture ${n}`, pages: "sur",
    cgvTitle: "Conditions générales de vente et d'intervention", sign: "Signature", poNum: "N°", poRef: "Votre référence", poDone: "Fait le", poStamp: "Cachet et signature du client",
    unitMap: {} as Record<string, string>,
  },
  en: {
    devis: "Quote", acompte: "Deposit invoice", facture: "Invoice", avoir: "Credit note", commande: "Purchase order",
    from: "From", to: "Bill to", issued: "Issue date", valid: "Valid until", due: "Due date", ref: "Reference", po: "Client PO number", contact: "Contact",
    object: "Subject", designation: "Description", qty: "Qty", unit: "Unit", pu: "Unit price excl. VAT", disc: "Discount", vat: "VAT", amount: "Amount excl. VAT",
    option: "Option", optionNot: "not selected", subtotal: "Subtotal", grossHT: "Gross total excl. VAT", gDisc: "Overall discount", netHT: "Total excl. VAT", vatOf: "VAT", exo: "Exempt", ttc: "Total incl. VAT",
    paid: "Already paid", rest: "Balance due", depositAsk: "Deposit on order", schedule: "Payment schedule", conditions: "Terms",
    bankTitle: "Payment by bank transfer", bank: "Bank", accept: "Approved", acceptLine: "Date, name, position and signature preceded by “Approved”",
    stampSigned: "Signed electronically", forSocrate: "For Socrate Institute", cover: "Cover", page: "Page", acquitted: "Paid", draft: "Draft",
    payTerms: (d: number) => d === 0 ? "Payable upon receipt, by bank transfer." : `Payable within ${d} days of invoice date, by bank transfer, no early payment discount.`,
    late: (r: number) => `Late payments bear interest at the ECB rate plus 10 points (${(r + 10).toLocaleString("en-GB")} %), due without notice, plus a fixed recovery fee of €40 (French Commercial Code, art. L441-10).`,
    exoText: "VAT exempt, article 261-4-4° a of the French General Tax Code (vocational training).",
    excluded: "Not included: travel and accommodation (on receipts), production of materials (printing, finishing).",
    validity: (d: number) => `This quote is valid for ${d} days. Our general terms of sale and service apply.`,
    fromQuote: (n: string) => `As per quote ${n}`, credit: (n: string) => `Credit note on invoice ${n}`, pages: "of",
    cgvTitle: "General terms of sale and service", sign: "Signature", poNum: "No.", poRef: "Your reference", poDone: "Date", poStamp: "Client stamp and signature",
    unitMap: { jour: "day", "demi-journée": "half day", participant: "participant", "pers.": "pers.", heure: "hour", forfait: "flat fee", "ex.": "copy", session: "session", entretien: "interview", "séance": "session", mois: "month" } as Record<string, string>,
  },
};
export const tr = (l: Lang = "fr") => T[l];
export const docLabel = (b: Bill, variant: "doc" | "commande" = "doc") => variant === "commande" ? tr(b.lang).commande : tr(b.lang)[b.kind];
export const UNITS = ["jour", "demi-journée", "participant", "heure", "session", "forfait", "ex.", "mois"];

/* ---------- Montants ---------- */
export const r2 = (n: number) => Math.round(n * 100) / 100;
export interface Totals { gross: number; gDisc: number; ht: number; vat: { rate: number; base: number; amount: number }[]; ttc: number; paid: number; rest: number; exempt: boolean }
export function totals(b: Bill): Totals {
  const items = b.lines.filter(counts);
  const gross = items.reduce((s, l) => s + lineHT(l), 0);
  const ht = b.ht ?? htOf(b);
  const ratio = gross ? ht / gross : 1;
  const by = new Map<number, number>();
  for (const l of items) { const r = l.vat ?? 20; by.set(r, (by.get(r) ?? 0) + lineHT(l) * ratio); }
  if (!items.length && ht) by.set(20, ht);
  const vat = [...by.entries()].sort((a, c) => c[0] - a[0]).map(([rate, base]) => ({ rate, base: r2(base), amount: r2(base * rate / 100) }));
  const ttc = r2(ht + vat.reduce((s, v) => s + v.amount, 0));
  const paid = paidOf(b, ttc);
  return { gross: r2(gross), gDisc: r2(gross - ht), ht: r2(ht), vat, ttc, paid, rest: r2(ttc - paid), exempt: vat.some((v) => v.rate === 0 && v.base !== 0) };
}
export const paidOf = (b: Bill, ttc?: number) => {
  const p = (b.payments ?? []).reduce((s, x) => s + x.amount, 0);
  if (!b.payments?.length && b.state === "regle") return ttc ?? totals(b).ttc;
  return r2(p);
};
export const ttcOf = (b: Bill) => totals(b).ttc;

/* Sous-totaux : chaque ligne « subtotal » additionne les lignes depuis le dernier titre. */
export function subtotalAt(lines: Line[], i: number) {
  let s = 0;
  for (let k = i - 1; k >= 0; k--) { const l = lines[k]; if (l.type === "section") break; if (l.type === "subtotal") continue; if (counts(l)) s += lineHT(l); }
  return s;
}

/* ---------- Dates ---------- */
export const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
export const daysBetween = (a: string, b: string) => Math.round((new Date(b + "T12:00:00").getTime() - new Date(a + "T12:00:00").getTime()) / 86400000);
export const fDate = (iso?: string, lang: Lang = "fr") => iso ? new Date(iso.slice(0, 10) + "T12:00:00").toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
export const money = (n: number, lang: Lang = "fr") => n.toLocaleString(lang === "en" ? "en-GB" : "fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
export const validUntil = (b: Bill) => b.kind === "devis" ? addDays(b.date, b.validity ?? 60) : undefined;
export const isInvoice = (b: Bill) => b.kind === "facture" || b.kind === "acompte";
/* Les factures que les trainers et stagiaires adressent à Socrate passent aussi par ce registre : ce sont des achats. */
export const isPurchase = (b: Bill) => !!b.review && b.client === "Socrate Institute";

/* ---------- États ----------
   L'état stocké est la décision humaine ; l'état affiché tient compte du calendrier et des paiements. */
export function statusOf(b: Bill, today: string): BillState {
  if (b.kind === "devis") {
    if ((b.state === "envoye" || b.state === "vu") && (validUntil(b) ?? "9999") < today) return "expire";
    return b.state;
  }
  if (b.state === "brouillon") return "brouillon";
  if (b.kind === "avoir") return "regle";
  const t = totals(b);
  if (t.ttc > 0 && t.rest <= 0.005) return "regle";
  if (b.state === "regle" && !b.payments?.length) return "regle";
  if (b.due && b.due < today) return "en-retard";
  return "a-regler";
}
export const lateDays = (b: Bill, today: string) => (b.due && isInvoice(b) && statusOf(b, today) === "en-retard") ? daysBetween(b.due, today) : 0;
export const partial = (b: Bill) => { const t = totals(b); return t.paid > 0 && t.rest > 0.005; };

/* ---------- Numérotation chronologique continue, par série ----------
   D : devis · F : factures et factures d'acompte (une seule série, obligation légale) · AV : avoirs.
   Si la série en cours est purement numérique (ancienne numérotation), on la continue telle quelle. */
export type Series = "D" | "F" | "AV";
export const seriesOf = (k: BillKind): Series => k === "devis" ? "D" : k === "avoir" ? "AV" : "F";
export const isProvisional = (num: string) => /^PROV-/.test(num);
export function nextNumber(bills: Bill[], series: Series, today: string) {
  const pool = bills.filter((b) => !isPurchase(b) && !isProvisional(b.num) && seriesOf(b.kind) === series);
  const latest = [...pool].sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.num.localeCompare(a.num))[0];
  if (latest && /^\d+$/.test(latest.num)) {
    const max = pool.reduce((m, b) => (/^\d+$/.test(b.num) ? Math.max(m, +b.num) : m), 0);
    return String(max + 1);
  }
  const re = new RegExp(`^${series}-(\\d{4})-(\\d+)$`);
  const found = pool.map((b) => b.num.match(re)).filter(Boolean) as RegExpMatchArray[];
  /* L'exercice en cours se lit dans toutes les séries (une démo peut numéroter sur l'exercice suivant). */
  const years = bills.map((b) => b.num.match(/^[A-Z]{1,2}-(\d{4})-\d+$/)).filter(Boolean).map((m) => +m![1]);
  const year = Math.max(+today.slice(0, 4), ...years);
  const seq = found.filter((m) => +m[1] === year).reduce((m, x) => Math.max(m, +x[2]), 0);
  return `${series}-${year}-${String(seq + 1).padStart(3, "0")}`;
}
export const provisional = () => "PROV-" + Math.random().toString(36).slice(2, 7).toUpperCase();

/* ---------- Événements ---------- */
export const ev = (text: string, who?: string): BillEvent => ({ at: new Date().toISOString(), text, who });
export const withEvent = (b: Bill, text: string, who?: string) => [...(b.events ?? []), ev(text, who)];
/* Chronologie lisible même pour une pièce ancienne qui n'a pas d'historique enregistré. */
export function history(b: Bill, today: string): { at: string; text: string; who?: string; future?: boolean }[] {
  const out: { at: string; text: string; who?: string; future?: boolean }[] = [...(b.events ?? [])];
  if (!out.length) {
    out.push({ at: b.date, text: b.kind === "devis" ? "Devis créé" : `${BILL_LABEL[b.kind]} émise` });
    if (b.kind === "devis" && b.state !== "brouillon") out.push({ at: b.date, text: "Envoyé à la Maison" });
    if (b.state === "signe") out.push({ at: b.date, text: "Signé par la Maison" });
    if (b.relance) out.push({ at: b.relance, text: "Relance envoyée" });
    if (b.state === "regle" && isInvoice(b)) out.push({ at: b.due ?? b.date, text: "Paiement reçu" });
  }
  const st = statusOf(b, today);
  if (isInvoice(b) && b.due && st !== "regle" && st !== "brouillon") {
    const sent = new Set((b.reminders ?? []).map((r) => r.level));
    for (const lv of [7, 15, 30]) if (!sent.has(lv)) out.push({ at: addDays(b.due, lv), text: `Relance J+${lv} prévue`, future: true });
  }
  if (b.kind === "devis" && (st === "envoye" || st === "vu")) out.push({ at: validUntil(b)!, text: "Fin de validité", future: true });
  return out.sort((a, c) => a.at.localeCompare(c.at));
}

/* ---------- Pièces dérivées ---------- */
export const uid = () => Math.random().toString(36).slice(2, 10);
const ratesOf = (d: Bill) => { const t = totals(d); return t.vat.length ? t.vat : [{ rate: 20, base: t.ht, amount: 0 }]; };

/* Facture d'acompte : un pourcentage du devis, ventilé par taux de TVA. */
export function depositLines(d: Bill, pct: number): Line[] {
  return ratesOf(d).filter((v) => v.base).map((v) => ({
    id: uid(), label: (d.lang === "en" ? `Deposit of ${pct} % on quote ${d.num}` : `Acompte de ${pct} % sur le devis ${d.num}`) + (ratesOf(d).length > 1 ? ` (${v.rate ? "TVA " + v.rate + " %" : "exonéré"})` : ""),
    qty: 1, unit: "forfait", price: r2(v.base * pct / 100), vat: v.rate,
  }));
}
/* Facture de solde : tout le devis (options retenues), moins les acomptes déjà facturés. */
export function balanceLines(d: Bill, deposits: Bill[]): Line[] {
  const base: Line[] = d.lines.filter((l) => !l.optional || l.picked).map((l) => ({ ...l, id: uid(), optional: false, picked: undefined }));
  if (d.globalDiscount || d.discount) {
    const t = totals(d); const gross = new Map<number, number>();
    for (const l of d.lines.filter(counts)) gross.set(l.vat ?? 20, (gross.get(l.vat ?? 20) ?? 0) + lineHT(l));
    for (const v of t.vat) { const g = gross.get(v.rate) ?? 0; if (g - v.base > 0.004) base.push({ id: uid(), label: (d.lang === "en" ? "Discount" : "Remise") + (d.globalDiscount ? ` ${d.globalDiscount} %` : "") + (t.vat.length > 1 ? ` (${v.rate ? "TVA " + v.rate + " %" : "exonéré"})` : ""), qty: 1, unit: "forfait", price: -r2(g - v.base), vat: v.rate }); }
  }
  for (const a of deposits) for (const l of a.lines.filter((x) => !x.type || x.type === "item"))
    base.push({ id: uid(), label: `${d.lang === "en" ? "Less deposit invoiced" : "Déduction de l'acompte facturé"} ${a.num}`, qty: 1, unit: "forfait", price: -lineHT(l), vat: l.vat ?? 20 });
  return base;
}

/* ---------- Relances ---------- */
export interface Mail { to: string; subject: string; body: string }
export function penalty(b: Bill, today: string, ecb: number) {
  const d = lateDays(b, today); const rest = totals(b).rest;
  return d > 0 ? r2(rest * ((ecb + 10) / 100) * d / 365) : 0;
}
export function reminderMail(b: Bill, level: number, client: BClient | undefined, today: string, s: Settings): Mail {
  const t = totals(b); const en = b.lang === "en"; const who = b.contact?.name?.split(" ")[0];
  const to = b.contact?.email ?? client?.contacts.find((c) => c.email)?.email ?? "";
  const m = money(t.rest, b.lang); const due = fDate(b.due, b.lang); const late = lateDays(b, today);
  const sig = en ? `Kind regards,\n${s.name}\n${s.email}` : `Bien à vous,\n${s.name}\n${s.email}`;
  const hi = en ? `Dear ${who ?? "Sir or Madam"},` : `${who ? "Bonjour " + who : "Madame, Monsieur"},`;
  if (en) {
    if (level <= 7) return { to, subject: `Friendly reminder · invoice ${b.num}`, body: `${hi}\n\nUnless we are mistaken, invoice ${b.num} (${m} incl. VAT), due on ${due}, has not yet been settled. It may simply have crossed our message: you will find it attached.\n\nShould you need a purchase order number or any document for your accounts payable team, we will be happy to provide it.\n\n${sig}` };
    if (level <= 15) return { to, subject: `Second reminder · invoice ${b.num} overdue`, body: `${hi}\n\nInvoice ${b.num} (${m} incl. VAT) is now ${late} days overdue. Could you let us know when payment is scheduled?\n\nBank details are shown at the bottom of the invoice.\n\n${sig}` };
    return { to, subject: `Formal notice · invoice ${b.num}`, body: `${hi}\n\nDespite our previous reminders, invoice ${b.num} (${m} incl. VAT), due on ${due}, remains unpaid (${late} days overdue).\n\nWe kindly ask you to settle it within 8 days. Under our terms, late payment interest (${money(penalty(b, today, s.ecbRate), "en")} to date) and a fixed recovery fee of €40 apply.\n\n${sig}` };
  }
  if (level <= 7) return { to, subject: `Petit rappel · facture ${b.num}`, body: `${hi}\n\nSauf erreur de notre part, la facture ${b.num} (${m} TTC), arrivée à échéance le ${due}, n'a pas encore été réglée. Elle a peut-être croisé ce message : vous la trouverez en pièce jointe.\n\nSi votre service comptable a besoin d'un numéro de bon de commande ou d'un document, nous vous l'adressons volontiers.\n\n${sig}` };
  if (level <= 15) return { to, subject: `Deuxième relance · facture ${b.num} échue`, body: `${hi}\n\nLa facture ${b.num} (${m} TTC) présente aujourd'hui un retard de ${late} jours. Pourriez-vous nous indiquer la date de règlement prévue ?\n\nLes coordonnées bancaires figurent en pied de facture.\n\n${sig}` };
  return { to, subject: `Mise en demeure amiable · facture ${b.num}`, body: `${hi}\n\nMalgré nos précédentes relances, la facture ${b.num} (${m} TTC), échue le ${due}, reste impayée (${late} jours de retard).\n\nNous vous remercions de procéder à son règlement sous huit jours. Conformément à nos conditions, des pénalités de retard (${money(penalty(b, today, s.ecbRate))} à ce jour) et l'indemnité forfaitaire de 40 € sont applicables.\n\n${sig}` };
}
export function sendMail(b: Bill, client: BClient | undefined, s: Settings): Mail {
  const t = totals(b); const en = b.lang === "en"; const who = b.contact?.name?.split(" ")[0];
  const to = b.contact?.email ?? client?.contacts.find((c) => c.email)?.email ?? "";
  const hi = en ? `Dear ${who ?? "Sir or Madam"},` : `${who ? "Bonjour " + who : "Madame, Monsieur"},`;
  const sig = en ? `Kind regards,\n${s.name}` : `Bien à vous,\n${s.name}`;
  if (b.kind === "devis") return { to, subject: en ? `Quote ${b.num} · ${b.title}` : `Devis ${b.num} · ${b.title}`, body: en
    ? `${hi}\n\nPlease find our quote ${b.num} for “${b.title}” (${money(t.ht, "en")} excl. VAT). You can review and sign it online from your space.\n\nIt is valid until ${fDate(validUntil(b), "en")}.\n\n${sig}`
    : `${hi}\n\nVeuillez trouver notre devis ${b.num} pour « ${b.title} » (${money(t.ht)} HT). Vous pouvez le relire et le signer en ligne depuis votre espace.\n\nIl est valable jusqu'au ${fDate(validUntil(b))}.\n\n${sig}` };
  return { to, subject: en ? `${tr("en")[b.kind]} ${b.num}` : `${tr("fr")[b.kind]} ${b.num} · ${b.title}`, body: en
    ? `${hi}\n\nPlease find attached ${tr("en")[b.kind].toLowerCase()} ${b.num} (${money(t.ttc, "en")} incl. VAT), due on ${fDate(b.due, "en")}.\n\n${sig}`
    : `${hi}\n\nVeuillez trouver ci-joint notre ${tr("fr")[b.kind].toLowerCase()} ${b.num} (${money(t.ttc)} TTC), payable au ${fDate(b.due)}.\n\n${sig}` };
}
export const mailto = (m: Mail) => `mailto:${encodeURIComponent(m.to)}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`;
/* Niveau de relance conseillé selon le retard. */
export const suggestedLevel = (b: Bill, today: string) => { const d = lateDays(b, today); const done = new Set((b.reminders ?? []).map((r) => r.level)); return [30, 15, 7].find((lv) => d >= lv && !done.has(lv)) ?? 0; };

/* ---------- Exports ---------- */
const esc = (c: unknown) => { const s = String(c ?? ""); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCSV = (rows: (string | number)[][]) => "﻿" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
const n2 = (n: number) => n.toFixed(2).replace(".", ",");
export function ledgerCSV(bills: Bill[], name: (id: string) => string, today: string) {
  return toCSV([
    ["Numéro", "Type", "Date", "Échéance", "Client", "Objet", "Total HT", "TVA", "Total TTC", "Réglé", "Reste dû", "État", "Pièce d'origine", "Bon de commande"],
    ...bills.map((b) => { const t = totals(b); const s = b.kind === "avoir" ? -1 : 1; return [b.num, BILL_LABEL[b.kind], b.date, b.due ?? "", name(b.client), b.title, n2(s * t.ht), n2(s * (t.ttc - t.ht)), n2(s * t.ttc), n2(t.paid), n2(isInvoice(b) ? t.rest : 0), statusOf(b, today), b.from ?? "", b.order ?? ""]; }),
  ]);
}
/* FEC simplifié (art. A47 A-1 du LPF) : journal des ventes et journal de banque, 18 colonnes, tabulations. */
export function fec(bills: Bill[], name: (id: string) => string, s: Settings) {
  const head = ["JournalCode", "JournalLib", "EcritureNum", "EcritureDate", "CompteNum", "CompteLib", "CompAuxNum", "CompAuxLib", "PieceRef", "PieceDate", "EcritureLib", "Debit", "Credit", "EcritureLet", "DateLet", "ValidDate", "Montantdevise", "Idevise"];
  const rows: string[][] = [head]; let n = 0;
  const d8 = (iso: string) => iso.replace(/-/g, "").slice(0, 8);
  const aux = (id: string) => "C" + name(id).normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 8);
  const sales = bills.filter((b) => b.kind !== "devis" && !isPurchase(b) && b.state !== "brouillon").sort((a, b) => a.date.localeCompare(b.date) || a.num.localeCompare(b.num));
  for (const b of sales) {
    n++; const t = totals(b); const cr = b.kind === "avoir"; const num = "VE" + String(n).padStart(5, "0"); const lib = `${BILL_LABEL[b.kind]} ${b.num} ${name(b.client)}`.slice(0, 80);
    const L = (compte: string, clib: string, debit: number, credit: number, a = "", al = "") => rows.push(["VE", "Ventes", num, d8(b.date), compte, clib, a, al, b.num, d8(b.date), lib, n2(debit), n2(credit), "", "", d8(b.date), "", ""]);
    L("411000", "Clients", cr ? 0 : t.ttc, cr ? t.ttc : 0, aux(b.client), name(b.client));
    L(b.kind === "acompte" ? "419100" : "706000", b.kind === "acompte" ? "Clients, avances et acomptes reçus" : "Prestations de services", cr ? t.ht : 0, cr ? 0 : t.ht);
    for (const v of t.vat) if (v.amount) L("445710", `TVA collectée ${v.rate} %`, cr ? v.amount : 0, cr ? 0 : v.amount);
    for (const p of (b.payments ?? []).filter((x) => x.method !== "avoir")) {
      n++; const pn = "BQ" + String(n).padStart(5, "0");
      rows.push(["BQ", "Banque", pn, d8(p.date), "512000", "Banque", "", "", b.num, d8(p.date), `Règlement ${b.num} ${p.ref ?? ""}`.trim(), n2(p.amount), n2(0), "", "", d8(p.date), "", ""]);
      rows.push(["BQ", "Banque", pn, d8(p.date), "411000", "Clients", aux(b.client), name(b.client), b.num, d8(p.date), `Règlement ${b.num}`, n2(0), n2(p.amount), "", "", d8(p.date), "", ""]);
    }
  }
  void s;
  return rows.map((r) => r.join("\t")).join("\r\n");
}
/* Factur-X : la partie XML (Cross Industry Invoice, profil BASIC WL) de la facture électronique. */
export function facturx(b: Bill, client: BClient | undefined, s: Settings) {
  const t = totals(b); const x = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const d = (iso?: string) => (iso ?? b.date).replace(/-/g, "");
  const tc = b.kind === "avoir" ? "381" : b.kind === "acompte" ? "386" : "380";
  return `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100" xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">
  <rsm:ExchangedDocumentContext><ram:GuidelineSpecifiedDocumentContextParameter><ram:ID>urn:factur-x.eu:1p0:basicwl</ram:ID></ram:GuidelineSpecifiedDocumentContextParameter></rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument><ram:ID>${x(b.num)}</ram:ID><ram:TypeCode>${tc}</ram:TypeCode><ram:IssueDateTime><udt:DateTimeString format="102">${d()}</udt:DateTimeString></ram:IssueDateTime>${t.exempt ? `<ram:IncludedNote><ram:Content>${x(tr(b.lang).exoText)}</ram:Content></ram:IncludedNote>` : ""}</rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
    <ram:ApplicableHeaderTradeAgreement>${b.order ? `<ram:BuyerReference>${x(b.order)}</ram:BuyerReference>` : ""}
      <ram:SellerTradeParty><ram:Name>${x(s.name.toUpperCase())} ${x(s.form)}</ram:Name><ram:SpecifiedLegalOrganization><ram:ID schemeID="0002">${s.siren.replace(/\s/g, "")}</ram:ID></ram:SpecifiedLegalOrganization><ram:PostalTradeAddress><ram:LineOne>${x(s.street)}</ram:LineOne><ram:CityName>${x(s.city)}</ram:CityName><ram:CountryID>FR</ram:CountryID></ram:PostalTradeAddress><ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">${x(s.vatNum)}</ram:ID></ram:SpecifiedTaxRegistration></ram:SellerTradeParty>
      <ram:BuyerTradeParty><ram:Name>${x(client?.name ?? b.client)}</ram:Name>${client?.address || client?.city ? `<ram:PostalTradeAddress><ram:LineOne>${x(client?.address ?? "")}</ram:LineOne><ram:CityName>${x(client?.city ?? "")}</ram:CityName></ram:PostalTradeAddress>` : ""}</ram:BuyerTradeParty>
      ${b.order ? `<ram:BuyerOrderReferencedDocument><ram:IssuerAssignedID>${x(b.order)}</ram:IssuerAssignedID></ram:BuyerOrderReferencedDocument>` : ""}
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeDelivery/>
    <ram:ApplicableHeaderTradeSettlement><ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>
      <ram:SpecifiedTradeSettlementPaymentMeans><ram:TypeCode>58</ram:TypeCode>${s.iban ? `<ram:PayeePartyCreditorFinancialAccount><ram:IBANID>${s.iban.replace(/\s/g, "")}</ram:IBANID></ram:PayeePartyCreditorFinancialAccount>` : ""}</ram:SpecifiedTradeSettlementPaymentMeans>
${t.vat.map((v) => `      <ram:ApplicableTradeTax><ram:CalculatedAmount>${v.amount.toFixed(2)}</ram:CalculatedAmount><ram:TypeCode>VAT</ram:TypeCode>${v.rate ? "" : `<ram:ExemptionReason>${x(tr("fr").exoText)}</ram:ExemptionReason>`}<ram:BasisAmount>${v.base.toFixed(2)}</ram:BasisAmount><ram:CategoryCode>${v.rate ? "S" : "E"}</ram:CategoryCode><ram:RateApplicablePercent>${v.rate}</ram:RateApplicablePercent></ram:ApplicableTradeTax>`).join("\n")}
      ${b.due ? `<ram:SpecifiedTradePaymentTerms><ram:DueDateDateTime><udt:DateTimeString format="102">${d(b.due)}</udt:DateTimeString></ram:DueDateDateTime></ram:SpecifiedTradePaymentTerms>` : ""}
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation><ram:LineTotalAmount>${t.ht.toFixed(2)}</ram:LineTotalAmount><ram:TaxBasisTotalAmount>${t.ht.toFixed(2)}</ram:TaxBasisTotalAmount><ram:TaxTotalAmount currencyID="EUR">${(t.ttc - t.ht).toFixed(2)}</ram:TaxTotalAmount><ram:GrandTotalAmount>${t.ttc.toFixed(2)}</ram:GrandTotalAmount><ram:TotalPrepaidAmount>${t.paid.toFixed(2)}</ram:TotalPrepaidAmount><ram:DuePayableAmount>${Math.max(0, t.rest).toFixed(2)}</ram:DuePayableAmount></ram:SpecifiedTradeSettlementHeaderMonetarySummation>
      ${b.from && b.kind === "avoir" ? `<ram:InvoiceReferencedDocument><ram:IssuerAssignedID>${x(b.from)}</ram:IssuerAssignedID></ram:InvoiceReferencedDocument>` : ""}
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>`;
}
export function download(name: string, content: string, type = "text/csv;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- Nouvelles pièces ---------- */
export function blankQuote(today: string, s: Settings, client = ""): Omit<Bill, "id"> {
  return {
    kind: "devis", num: "", client, title: "", date: today, state: "brouillon", lang: "fr",
    lines: [],
    validity: s.validity, deposit: s.deposit, terms: s.terms, excluded: true, cover: true, cgv: true, events: [],
  };
}
export const STATE_ORDER: BillState[] = ["brouillon", "envoye", "vu", "signe", "refuse", "expire", "a-regler", "en-retard", "regle"];
export type { Payment };

/* ---------- Conditions générales (condensées depuis les CGV de Socrate) ---------- */
export const CGV: Record<Lang, [string, string][]> = {
  fr: [
    ["Domaine d'application", "Les présentes conditions s'appliquent à toute mission conclue entre Socrate Institute (le Prestataire) et le Client. Pour une prestation optimale, d'autres consultants que le dirigeant du Prestataire peuvent être mobilisés."],
    ["Définition de la mission", "La mission est décrite dans la proposition ou le devis accepté par le Client."],
    ["Obligations du Prestataire", "Le Prestataire est tenu à une obligation de moyens. Sa responsabilité est limitée aux préjudices directs et justifiés, et plafonnée au montant hors taxes encaissé au titre de la mission considérée."],
    ["Secret professionnel", "Le Prestataire intervient dans le respect du secret professionnel."],
    ["Obligations du Client", "Le Client met à disposition, dans les délais convenus, les documents et informations nécessaires à la mission et en garantit l'exactitude."],
    ["Facturation et règlement", "Un acompte de 50 % est facturé à l'acceptation du devis ; son paiement déclenche l'intervention. Le solde est facturé dans la semaine suivant l'intervention. Factures payables à 30 jours par virement, sans escompte, sauf mention contraire. Les frais (déplacements, hébergement, impression, envois) sont refacturés. Si les règles d'achat du Client imposent un bon de commande, celui-ci est transmis avant la première intervention."],
    ["Retard de paiement", "Pénalités au taux de refinancement de la BCE majoré de 10 points, exigibles sans rappel, et indemnité forfaitaire de 40 € pour frais de recouvrement. Les prestations peuvent être suspendues trente jours après l'échéance, après information écrite."],
    ["Résiliation et annulation", "Annulation ou report par le Client : 25 % du montant entre l'acceptation et 21 jours ouvrés avant l'intervention ; 80 % entre 20 et 7 jours ouvrés ; 100 % à moins de 7 jours ouvrés. Les frais engagés restent dus."],
    ["Utilisation de la référence", "Le Client autorise le Prestataire à mentionner son nom à titre de référence : site internet, propositions commerciales, communiqués et dossiers de presse, communication interne."],
    ["Propriété intellectuelle", "Supports, livrables et documents issus de la mission restent la propriété du Prestataire, hors usage concédé au Client."],
    ["Litiges", "À défaut d'accord amiable, compétence exclusive du Tribunal de commerce de Paris."],
  ],
  en: [
    ["Scope", "These terms apply to any engagement between Socrate Institute (the Provider) and the Client. Consultants other than the Provider's director may be involved to deliver the best possible service."],
    ["Engagement", "The engagement is described in the proposal or quote accepted by the Client."],
    ["Provider's obligations", "The Provider is bound by an obligation of means. Its liability is limited to direct, proven damage and capped at the amount excluding VAT received for the engagement."],
    ["Confidentiality", "The Provider acts in compliance with professional secrecy."],
    ["Client's obligations", "The Client provides, within the agreed time, all documents and information required and guarantees their accuracy."],
    ["Invoicing and payment", "A 50 % deposit is invoiced upon acceptance of the quote; its payment triggers the engagement. The balance is invoiced within a week of delivery. Invoices are payable within 30 days by bank transfer, without discount, unless otherwise stated. Expenses (travel, accommodation, printing, postage) are re-invoiced. Where a purchase order is required, it is sent before the first session."],
    ["Late payment", "Interest at the ECB refinancing rate plus 10 points, due without notice, and a fixed recovery fee of €40. Services may be suspended thirty days after the due date, after written notice."],
    ["Cancellation", "Cancellation or postponement by the Client: 25 % of the amount between acceptance and 21 working days before delivery; 80 % between 20 and 7 working days; 100 % within 7 working days. Expenses incurred remain due."],
    ["Reference", "The Client allows the Provider to mention it as a reference."],
    ["Intellectual property", "Materials, deliverables and documents remain the Provider's property, except for the use granted to the Client."],
    ["Disputes", "Failing amicable settlement, the Commercial Court of Paris has exclusive jurisdiction."],
  ],
};
