// Données de démonstration, entièrement fictives (le dépôt est public : aucune vraie Maison,
// aucun vrai contrat ici). Les programmes reprennent l'offre publique de Socrate.

export type Status = "confirme" | "invite" | "absent";
export type DocKind = "devis" | "convention" | "facture" | "fiche" | "certificat" | "programme";

export interface Participant {
  id: string;
  first: string;
  last: string;
  email: string;
  role: string;
  boutique: string;
  status: Status;
  score?: number;
}

export interface Doc {
  id: string;
  kind: DocKind;
  title: string;
  ref: string;
  date: string;
  amount?: string;
  state: "a-signer" | "signe" | "a-regler" | "regle" | "disponible";
}

export interface Session {
  id: string;
  day: string; // "21"
  month: string; // "janv."
  weekday: string;
  time: string;
  place: string;
  trainer: string;
  topic: string;
}

export interface Maison {
  id: string;
  name: string;
  short: string; // monogramme
  group: string;
  contact: { name: string; role: string };
  programme: { title: string; subtitle: string; days: number; seats: number; city: string };
  step: number; // 0..5 dans le parcours
  sessions: Session[];
  participants: Participant[];
  docs: Doc[];
}

const p = (id: string, first: string, last: string, role: string, boutique: string, status: Status, score?: number): Participant => ({
  id, first, last, role, boutique, status, score,
  email: `${first}.${last}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s/g, "") + "@maison.com",
});

export const MAISONS: Maison[] = [
  {
    id: "verlaine",
    name: "Maison Verlaine",
    short: "V",
    group: "Maroquinerie",
    contact: { name: "Sophie Laurent", role: "Responsable formation retail" },
    programme: { title: "Culture Luxe", subtitle: "Retail Paris", days: 2, seats: 12, city: "Paris 8e" },
    step: 3,
    sessions: [
      { id: "s1", day: "21", month: "janv.", weekday: "Jeudi", time: "9h30 – 17h30", place: "Salon privé, Paris 8e", trainer: "Pauline", topic: "L'industrie du luxe, ses Maisons, ses icônes" },
      { id: "s2", day: "22", month: "janv.", weekday: "Vendredi", time: "9h30 – 17h00", place: "Salon privé, Paris 8e", trainer: "Pauline", topic: "Les sacs icônes, le langage du style, quiz final" },
    ],
    participants: [
      p("p1", "Camille", "Martin", "Conseillère de vente", "Champs-Élysées", "confirme", 1840),
      p("p2", "Julie", "Robert", "Client advisor", "Place Vendôme", "confirme", 1615),
      p("p3", "Thomas", "Bernard", "Responsable de stock", "Saint-Honoré", "invite", 1420),
      p("p4", "Léa", "Vincent", "Conseillère de vente", "Galeries", "confirme", 1290),
      p("p5", "Hugo", "Lefèvre", "Client advisor", "Montaigne", "confirme", 1180),
      p("p6", "Sarah", "Benali", "Conseillère de vente", "Champs-Élysées", "absent", 0),
    ],
    docs: [
      { id: "d1", kind: "devis", title: "Proposition Culture Luxe", ref: "Devis n° 2027-004", date: "3 déc.", amount: "18 400 € HT", state: "a-signer" },
      { id: "d2", kind: "convention", title: "Convention de formation", ref: "Qualiopi · CF-2027-004", date: "3 déc.", state: "signe" },
      { id: "d3", kind: "facture", title: "Facture d'acompte", ref: "Facture n° F-2027-011", date: "Échéance 15 janv.", amount: "5 520 € HT", state: "a-regler" },
      { id: "d4", kind: "programme", title: "Programme détaillé", ref: "Deux journées · 12 places", date: "Mis à jour le 2 déc.", state: "disponible" },
    ],
  },
  {
    id: "celeste",
    name: "Maison Céleste",
    short: "C",
    group: "Mode & Haute Joaillerie",
    contact: { name: "Anaïs Roux", role: "Learning & Development" },
    programme: { title: "Fitting Ceremony", subtitle: "Cérémonie d'essayage", days: 1, seats: 10, city: "Paris 1er" },
    step: 1,
    sessions: [
      { id: "s1", day: "04", month: "févr.", weekday: "Jeudi", time: "9h00 – 17h00", place: "Atelier, Paris 1er", trainer: "Formatrice associée", topic: "L'art de l'essayage et de la retouche" },
    ],
    participants: [
      p("c1", "Inès", "Morel", "Couturière retouche", "Cambon", "invite"),
      p("c2", "Clara", "Fontaine", "Conseillère de vente", "Cambon", "invite"),
    ],
    docs: [
      { id: "d1", kind: "devis", title: "Proposition Fitting Ceremony", ref: "Devis n° 2027-009", date: "28 nov.", amount: "9 800 € HT", state: "a-signer" },
    ],
  },
  {
    id: "ombelle",
    name: "Maison Ombelle",
    short: "O",
    group: "Joaillerie",
    contact: { name: "Claire Dumas", role: "Responsable formation" },
    programme: { title: "Les essentiels de l'Horlogerie", subtitle: "Boutique Vendôme", days: 1, seats: 8, city: "Place Vendôme" },
    step: 0,
    sessions: [],
    participants: [],
    docs: [
      { id: "d1", kind: "devis", title: "Proposition d'accompagnement", ref: "Devis n° 2027-012", date: "1 déc.", amount: "7 200 € HT", state: "a-signer" },
    ],
  },
];

export const STEPS = ["Proposition", "Signature", "Participants", "Convocations", "Sessions", "Bilan"];

export const QUIZ = [
  { q: "En quelle année Louis Vuitton fonde-t-il sa Maison à Paris ?", a: ["1837", "1854", "1896", "1921"], ok: 1, fact: "Un atelier de malletier rue Neuve-des-Capucines, près de la place Vendôme." },
  { q: "Quelle Maison a créé le sac 2.55 ?", a: ["Hermès", "Dior", "Chanel", "Celine"], ok: 2, fact: "Février 1955, d'où son nom." },
  { q: "Le sac Kelly doit son nom à…", a: ["Grace Kelly", "Gene Kelly", "une ville", "une égérie de 1990"], ok: 0, fact: "Photographiée avec, en 1956, pour masquer sa grossesse." },
  { q: "Que signifie « Maison » dans le luxe ?", a: ["Un siège social", "Une marque avec un héritage et un savoir-faire", "Une boutique", "Un groupe coté"], ok: 1, fact: "Une histoire, un fondateur, des codes transmis." },
];

export const PIPELINE: { col: string; deals: { m: string; t: string; v: string }[] }[] = [
  { col: "Prospects", deals: [{ m: "Maison Ombelle", t: "Les essentiels de l'Horlogerie", v: "7,2 k€" }, { m: "Maison Lysandre", t: "Culture Luxe", v: "à chiffrer" }] },
  { col: "Proposition", deals: [{ m: "Maison Duras · Madrid", t: "Culture Luxe en espagnol", v: "24 k€" }, { m: "Maison Verlaine Espagne", t: "Plan de développement", v: "16 k€" }] },
  { col: "Signé", deals: [{ m: "Maison Céleste", t: "Fitting Ceremony", v: "9,8 k€" }] },
  { col: "En cours", deals: [{ m: "Maison Verlaine", t: "Culture Luxe · Retail", v: "18,4 k€" }, { m: "Groupe Aurore", t: "Leadership program", v: "32 k€" }] },
  { col: "Facturé", deals: [{ m: "Maison Hartwell", t: "Étude de marque", v: "12 k€" }] },
];

export const TRAINERS = [
  { name: "Formatrice associée", city: "Madrid", spec: "Culture Luxe · espagnol", next: "3 sessions en février", init: "AR" },
  { name: "Formateur associé", city: "Paris", spec: "Étiquette à la française", next: "Disponible en janvier", init: "PL" },
  { name: "Formatrice associée", city: "Paris", spec: "Intelligence émotionnelle", next: "Kit en cours de lecture", init: "EM" },
];
