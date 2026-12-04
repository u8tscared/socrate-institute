// Données de gestion de la démo, entièrement fictives (le dépôt est public).
// Les vraies données vivront dans une base protégée par connexion, jamais dans ce dépôt.

export const eur = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + " €";
export const eur2 = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

/* ---------- Groupes, Maisons, domaines e-mail ---------- */
export interface Client { id: string; name: string; group: string; domains: string[]; city: string; since: string }
export const CLIENTS: Client[] = [
  { id: "verlaine", name: "Maison Verlaine", group: "Groupe Aurore", domains: ["maison-verlaine.com", "verlaine.fr"], city: "Paris", since: "2023" },
  { id: "celeste", name: "Maison Céleste", group: "Groupe Aurore", domains: ["celeste-paris.com"], city: "Paris", since: "2024" },
  { id: "duras", name: "Maison Duras", group: "Groupe Aurore", domains: ["duras.com"], city: "Madrid", since: "2025" },
  { id: "ombelle", name: "Maison Ombelle", group: "Ombelle & Cie", domains: ["ombelle.com"], city: "Paris", since: "2026" },
  { id: "hartwell", name: "Hartwell", group: "Hartwell Group", domains: ["hartwell.co.uk"], city: "Londres", since: "2024" },
  { id: "lysandre", name: "Maison Lysandre", group: "Indépendante", domains: ["lysandre.fr"], city: "Lyon", since: "2026" },
];
export const findClient = (email: string) => {
  const d = email.split("@")[1]?.toLowerCase().trim();
  if (!d) return null;
  return CLIENTS.find((c) => c.domains.some((x) => d === x || d.endsWith("." + x))) ?? null;
};
export const guessName = (email: string) => {
  const [l, d = ""] = email.split("@");
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const parts = l.split(/[._-]/).filter(Boolean).map(cap);
  return { first: parts[0] ?? "", last: parts.slice(1).join(" "), house: cap(d.split(".")[0].replace(/-/g, " ")) };
};

/* ---------- Devis et factures ---------- */
export type BillKind = "devis" | "acompte" | "facture" | "avoir";
export type BillState = "brouillon" | "envoye" | "signe" | "a-regler" | "en-retard" | "regle" | "refuse";
export interface Line { label: string; qty: number; unit: string; price: number }
export interface Bill {
  id: string; kind: BillKind; num: string; client: string; title: string;
  date: string; due?: string; lines: Line[]; state: BillState; from?: string; synced?: boolean;
  ht?: number; discount?: number; review?: boolean; order?: string;
}
export const total = (b: Bill) => (b.ht ?? b.lines.reduce((s, l) => s + l.qty * l.price, 0) - (b.discount ?? 0)) * (b.kind === "avoir" ? -1 : 1);

const DAY = 4600;
export const BILLS: Bill[] = [
  { id: "b1", kind: "devis", num: "D-2027-004", client: "verlaine", title: "Culture Luxe · Retail Paris", date: "2026-12-03", state: "envoye",
    lines: [{ label: "Culture Luxe, deux journées en présentiel", qty: 2, unit: "jour", price: DAY }, { label: "Participants au-delà de 8", qty: 4, unit: "pers.", price: 240 }, { label: "Livret participant imprimé", qty: 12, unit: "ex.", price: 45 }, { label: "Ingénierie et adaptation aux codes de la Maison", qty: 1, unit: "forfait", price: 7660 }] },
  { id: "b2", kind: "acompte", num: "F-2027-011", client: "verlaine", title: "Acompte 30 % · Culture Luxe", date: "2026-12-03", due: "2027-01-15", state: "a-regler", from: "D-2027-004", synced: true,
    lines: [{ label: "Acompte de 30 % sur le devis D-2027-004", qty: 1, unit: "forfait", price: 5520 }] },
  { id: "b3", kind: "devis", num: "D-2027-009", client: "celeste", title: "Fitting Ceremony", date: "2026-11-28", state: "signe",
    lines: [{ label: "Fitting Ceremony, une journée", qty: 1, unit: "jour", price: DAY }, { label: "Conception des mises en situation", qty: 1, unit: "forfait", price: 3800 }, { label: "Participants au-delà de 8", qty: 2, unit: "pers.", price: 240 }, { label: "Kit atelier", qty: 10, unit: "ex.", price: 44 }] },
  { id: "b4", kind: "devis", num: "D-2027-012", client: "ombelle", title: "Les essentiels de l'Horlogerie", date: "2026-12-01", state: "envoye",
    lines: [{ label: "Les essentiels de l'Horlogerie, une journée", qty: 1, unit: "jour", price: DAY }, { label: "Visite d'atelier et intervenant", qty: 1, unit: "forfait", price: 2600 }] },
  { id: "b5", kind: "facture", num: "F-2026-087", client: "hartwell", title: "Étude de marque · solde", date: "2026-10-30", due: "2026-11-29", state: "en-retard", synced: true,
    lines: [{ label: "Étude de perception de marque, restitution", qty: 1, unit: "forfait", price: 8400 }, { label: "Entretiens qualitatifs", qty: 12, unit: "entretien", price: 300 }] },
  { id: "b6", kind: "facture", num: "F-2026-081", client: "duras", title: "Culture Luxe en espagnol · Madrid", date: "2026-10-12", due: "2026-11-11", state: "regle", synced: true,
    lines: [{ label: "Culture Luxe, deux journées, Madrid", qty: 2, unit: "jour", price: DAY }, { label: "Traduction et adaptation des supports", qty: 1, unit: "forfait", price: 3200 }, { label: "Déplacement formatrice", qty: 1, unit: "forfait", price: 680 }] },
  { id: "b7", kind: "facture", num: "F-2026-074", client: "verlaine", title: "Vibrant Management · cohorte 2", date: "2026-09-20", due: "2026-10-20", state: "regle", synced: true,
    lines: [{ label: "Vibrant Management, trois journées", qty: 3, unit: "jour", price: DAY }, { label: "Coaching individuel", qty: 6, unit: "séance", price: 450 }] },
  { id: "b8", kind: "avoir", num: "A-2026-003", client: "duras", title: "Avoir · journée reportée", date: "2026-10-14", state: "regle", from: "F-2026-081", synced: true,
    lines: [{ label: "Déplacement non engagé", qty: 1, unit: "forfait", price: 680 }] },
  { id: "b9", kind: "facture", num: "F-2026-069", client: "celeste", title: "Selling across cultures", date: "2026-09-02", due: "2026-10-02", state: "regle", synced: true,
    lines: [{ label: "Selling across cultures, deux journées", qty: 2, unit: "jour", price: DAY }] },
  { id: "b10", kind: "devis", num: "D-2027-014", client: "lysandre", title: "Culture Luxe · nouvelle boutique", date: "2026-12-04", state: "brouillon",
    lines: [{ label: "Culture Luxe, une journée condensée", qty: 1, unit: "jour", price: DAY }] },
];
export const BILL_LABEL: Record<BillKind, string> = { devis: "Devis", acompte: "Acompte", facture: "Facture", avoir: "Avoir" };
export const STATE_LABEL: Record<BillState, string> = { brouillon: "Brouillon", envoye: "Envoyé", signe: "Signé", "a-regler": "À régler", "en-retard": "En retard", regle: "Réglé", refuse: "Refusé" };
export const STATE_TONE: Record<BillState, "ok" | "wait" | "neutral" | "latte" | "dark"> = { brouillon: "neutral", envoye: "wait", signe: "ok", "a-regler": "wait", "en-retard": "dark", regle: "ok", refuse: "neutral" };
export const frDate = (iso?: string) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "";

/* ---------- Trainers et stagiaires (freelances) ---------- */
export type PaperState = "signe" | "a-signer" | "expire" | "recu";
export interface Paper { id: string; title: string; kind: "contrat" | "nda" | "charte" | "urssaf" | "rcpro" | "kbis" | "convention"; state: PaperState; date?: string; until?: string }
export interface Mission { id: string; date: string; title: string; client: string; days: number; invoiced: boolean; place: string; time: string }
export interface Freelancer {
  id: string; role: "trainer" | "stagiaire"; first: string; last: string; email: string; city: string; spec: string;
  rate: number; siret: string; vat: boolean; papers: Paper[]; missions: Mission[]; since: string; langs?: string;
}
export const FREELANCERS: Freelancer[] = [
  { id: "ar", role: "trainer", first: "Alma", last: "Reyes", email: "alma@exemple.fr", city: "Madrid", spec: "Culture Luxe · espagnol", rate: 1100, siret: "912 345 678 00012", vat: true, since: "2025", langs: "FR · ES · EN",
    papers: [
      { id: "p1", title: "Contrat de prestation", kind: "contrat", state: "signe", date: "2025-03-02" },
      { id: "p2", title: "Accord de confidentialité", kind: "nda", state: "signe", date: "2025-03-02" },
      { id: "p3", title: "Charte pédagogique Socrate", kind: "charte", state: "signe", date: "2025-03-02" },
      { id: "p4", title: "Attestation de vigilance URSSAF", kind: "urssaf", state: "expire", until: "2026-11-30" },
      { id: "p5", title: "Assurance RC professionnelle", kind: "rcpro", state: "recu", until: "2027-06-30" },
    ],
    missions: [
      { id: "m1", date: "2027-02-08", title: "Culture Luxe en espagnol", client: "duras", days: 2, invoiced: false, place: "Madrid, Serrano", time: "9h30 – 17h30" },
      { id: "m2", date: "2026-10-08", title: "Culture Luxe en espagnol", client: "duras", days: 2, invoiced: true, place: "Madrid, Serrano", time: "9h30 – 17h30" },
    ] },
  { id: "pl", role: "trainer", first: "Paul", last: "Lemaire", email: "paul@exemple.fr", city: "Paris", spec: "Étiquette à la française", rate: 950, siret: "823 456 789 00024", vat: false, since: "2026",
    papers: [
      { id: "p1", title: "Contrat de prestation", kind: "contrat", state: "a-signer" },
      { id: "p2", title: "Accord de confidentialité", kind: "nda", state: "a-signer" },
      { id: "p3", title: "Charte pédagogique Socrate", kind: "charte", state: "a-signer" },
      { id: "p4", title: "Attestation de vigilance URSSAF", kind: "urssaf", state: "recu", until: "2027-05-31" },
      { id: "p5", title: "Assurance RC professionnelle", kind: "rcpro", state: "recu", until: "2027-03-31" },
    ],
    missions: [{ id: "m1", date: "2027-01-28", title: "L'élégance à la française", client: "celeste", days: 1, invoiced: false, place: "Paris 1er", time: "9h00 – 17h00" }] },
  { id: "em", role: "trainer", first: "Eva", last: "Marchetti", email: "eva@exemple.fr", city: "Paris", spec: "Intelligence émotionnelle", rate: 1000, siret: "834 567 890 00036", vat: true, since: "2024",
    papers: [
      { id: "p1", title: "Contrat de prestation", kind: "contrat", state: "signe", date: "2024-09-12" },
      { id: "p2", title: "Accord de confidentialité", kind: "nda", state: "signe", date: "2024-09-12" },
      { id: "p3", title: "Charte pédagogique Socrate", kind: "charte", state: "signe", date: "2024-09-12" },
      { id: "p4", title: "Attestation de vigilance URSSAF", kind: "urssaf", state: "recu", until: "2027-04-30" },
      { id: "p5", title: "Assurance RC professionnelle", kind: "rcpro", state: "recu", until: "2027-09-30" },
    ],
    missions: [
      { id: "m1", date: "2027-01-14", title: "Vibrant Management · cohorte 3", client: "verlaine", days: 3, invoiced: false, place: "Paris 8e", time: "9h30 – 17h30" },
      { id: "m2", date: "2026-09-15", title: "Vibrant Management · cohorte 2", client: "verlaine", days: 3, invoiced: true, place: "Paris 8e", time: "9h30 – 17h30" },
    ] },
  { id: "jb", role: "stagiaire", first: "Jade", last: "Bonnet", email: "jade@exemple.fr", city: "Paris", spec: "Ingénierie pédagogique", rate: 180, siret: "945 678 901 00011", vat: false, since: "sept. 2026",
    papers: [
      { id: "p1", title: "Contrat de prestation freelance", kind: "contrat", state: "signe", date: "2026-09-01" },
      { id: "p2", title: "Accord de confidentialité", kind: "nda", state: "signe", date: "2026-09-01" },
      { id: "p3", title: "Avis de situation SIRENE", kind: "kbis", state: "recu", date: "2026-08-28" },
    ],
    missions: [
      { id: "m1", date: "2026-11-02", title: "Supports Culture Luxe · version espagnole", client: "duras", days: 6, invoiced: true, place: "Bureau Socrate", time: "Journées" },
      { id: "m2", date: "2026-11-23", title: "Quiz et livret participant Verlaine", client: "verlaine", days: 5, invoiced: false, place: "Bureau Socrate", time: "Journées" },
      { id: "m3", date: "2026-12-01", title: "Veille luxe hebdomadaire", client: "socrate", days: 3, invoiced: false, place: "À distance", time: "Journées" },
    ] },
  { id: "ln", role: "stagiaire", first: "Louis", last: "Nguyen", email: "louis@exemple.fr", city: "Paris", spec: "Communication et contenus", rate: 160, siret: "956 789 012 00010", vat: false, since: "oct. 2026",
    papers: [
      { id: "p1", title: "Contrat de prestation freelance", kind: "contrat", state: "a-signer" },
      { id: "p2", title: "Accord de confidentialité", kind: "nda", state: "signe", date: "2026-10-05" },
      { id: "p3", title: "Avis de situation SIRENE", kind: "kbis", state: "recu", date: "2026-10-02" },
    ],
    missions: [{ id: "m1", date: "2026-11-16", title: "Posts LinkedIn et newsletter", client: "socrate", days: 4, invoiced: false, place: "À distance", time: "Journées" }] },
];
export const clientName = (id: string) => id === "socrate" ? "Socrate Institute" : CLIENTS.find((c) => c.id === id)?.name ?? id;

/* ---------- Ajout au calendrier : un vrai fichier .ics ---------- */
export function ics(events: { title: string; start: string; end: string; place: string; detail?: string }[], file = "socrate.ics") {
  const f = (s: string) => s.replace(/[-:]/g, "").replace(/\.\d+/, "");
  const esc = (s: string) => s.replace(/[,;\\]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Socrate Institute//Plateforme//FR", "CALSCALE:GREGORIAN",
    ...events.flatMap((e, i) => [
      "BEGIN:VEVENT", `UID:${f(e.start)}-${i}@socrate-institute.com`, `DTSTAMP:${f(new Date().toISOString().slice(0, 19))}`,
      `DTSTART;TZID=Europe/Paris:${f(e.start)}`, `DTEND;TZID=Europe/Paris:${f(e.end)}`,
      `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.place)}`, `DESCRIPTION:${esc(e.detail ?? "Socrate Institute")}`,
      "BEGIN:VALARM", "TRIGGER:-PT18H", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.title)}`, "END:VALARM", "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar;charset=utf-8" }));
  a.download = file;
  document.body.appendChild(a); a.click(); a.remove();
}
