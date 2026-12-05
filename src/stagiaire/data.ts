/* L'espace de travail interne de l'équipe Socrate : données de démonstration, toutes fictives.
   Personnes inventées, Maisons inventées (celles de src/lib/office.ts). */

export type Statut = "stage" | "auto" | "alternance" | "cdd" | "cdi";
export const STATUT_LABEL: Record<Statut, string> = {
  stage: "Stagiaire · convention de stage",
  auto: "Stagiaire freelance · auto-entrepreneur",
  alternance: "Alternant · contrat d'apprentissage",
  cdd: "Salarié · CDD",
  cdi: "Salarié · CDI",
};
export const STATUT_SHORT: Record<Statut, string> = { stage: "Stage", auto: "Auto-entrepreneur", alternance: "Alternance", cdd: "CDD", cdi: "CDI" };

export interface Member {
  id: string; first: string; last: string; role: string; statut: Statut; since: string; until?: string;
  hoursWeek: number; rate: number; email: string; school?: string; siret?: string; city: string; tutor: string;
}

/* rate : gratification horaire (stage), taux horaire facturé (auto), indicatif sinon. */
export const TEAM: Member[] = [
  { id: "jb", first: "Jade", last: "Bonnet", role: "Ingénierie pédagogique", statut: "stage", since: "2026-09-07", until: "2027-02-26", hoursWeek: 35, rate: 4.35, email: "jade@exemple.fr", school: "École Belvédère de management", city: "Paris", tutor: "Pauline" },
  { id: "ln", first: "Louis", last: "Nguyen", role: "Communication et contenus", statut: "auto", since: "2026-10-05", hoursWeek: 20, rate: 12, email: "louis@exemple.fr", siret: "956 789 012 00010", city: "Lyon", tutor: "Pauline" },
  { id: "im", first: "Inès", last: "Marchal", role: "Chargée de projets formation", statut: "alternance", since: "2026-09-01", until: "2027-08-31", hoursWeek: 35, rate: 0, email: "ines@exemple.fr", school: "Institut Lumière, apprentissage", city: "Paris", tutor: "Pauline" },
  { id: "tr", first: "Théo", last: "Roussel", role: "Coordinateur des sessions", statut: "cdi", since: "2026-03-02", hoursWeek: 35, rate: 0, email: "theo@exemple.fr", city: "Paris", tutor: "Pauline" },
];
export const fullName = (m: Member) => `${m.first} ${m.last}`;

/* ---------- Missions récurrentes : elles se réinitialisent seules (jour, semaine, mois) ---------- */
export type Freq = "jour" | "semaine" | "mois";
export interface Recurring { id: string; label: string; detail: string; freq: Freq; href?: string; only?: Statut[] }
export const RECURRING: Recurring[] = [
  { id: "r-mail", freq: "jour", label: "Traiter les demandes entrantes", detail: "Répondre à ce qui relève de vous, préparer une proposition pour le reste." },
  { id: "r-remontee", freq: "jour", label: "Remonter à Pauline les e-mails à arbitrer", detail: "Une liste courte, triée par urgence, en fin de matinée.", href: "#stagiaire-messages" },
  { id: "r-fond", freq: "jour", label: "Avancer le projet de fond", detail: "Au moins une heure, quand la boîte de réception est calme.", href: "#stagiaire-missions" },
  { id: "r-temps", freq: "jour", label: "Saisir vos heures du jour", detail: "Deux secondes, en partant.", href: "#stagiaire-temps" },
  { id: "r-veille", freq: "semaine", label: "Veille formation et luxe", detail: "Trois sources, une synthèse partagée le vendredi." },
  { id: "r-retro", freq: "semaine", label: "Mettre à jour le rétroplanning", detail: "Échéances, livrables, sessions de la semaine suivante.", href: "#stagiaire-missions" },
  { id: "r-convoc", freq: "semaine", label: "Vérifier les convocations à J-10", detail: "Sessions des deux semaines à venir : convocations parties, régimes recueillis." },
  { id: "r-point", freq: "semaine", label: "Point hebdomadaire avec Pauline", detail: "Le lundi, vingt minutes, la liste prête." },
  { id: "r-compta", freq: "mois", label: "Comptabilité du mois", detail: "Affectations et justificatifs validés avant le 7.", href: "#stagiaire-bible" },
  { id: "r-facture", freq: "mois", label: "Envoyer facture ou relevé d'heures", detail: "Depuis la feuille de temps, pour le mois écoulé.", href: "#stagiaire-temps" },
  { id: "r-qualiopi", freq: "mois", label: "Archiver les preuves Qualiopi", detail: "Émargements, évaluations à chaud, attestations des sessions du mois.", href: "#stagiaire-outils" },
];
export const FREQ_LABEL: Record<Freq, string> = { jour: "Chaque jour", semaine: "Cette semaine", mois: "Ce mois-ci" };

/* ---------- Les priorités de Pauline (par personne) ---------- */
export const PRIORITIES: Record<string, { id: string; text: string; due?: string }[]> = {
  jb: [
    { id: "p1", text: "Support DISC pour Maison Céleste : version à la charte avant lundi midi.", due: "2026-12-07" },
    { id: "p2", text: "Livret participant Vibrant Management : relire les exercices du module 2." },
    { id: "p3", text: "Me remonter les trois demandes de devis de la semaine, triées." },
  ],
  ln: [
    { id: "p1", text: "Deux posts sur la session de Londres, ton sobre, sans nom de participant.", due: "2026-12-08" },
    { id: "p2", text: "Newsletter de décembre : sommaire à me proposer." },
  ],
  im: [
    { id: "p1", text: "Logistique Lyon (Maison Lysandre) : traiteur et salle à confirmer.", due: "2026-12-09" },
    { id: "p2", text: "Convocations Vibrant Management cohorte 3 à préparer." },
    { id: "p3", text: "Préparer le bilan Qualiopi des sessions de novembre." },
  ],
  tr: [
    { id: "p1", text: "Séminaire DISC du 9 : matériel et chevalets prêts la veille.", due: "2026-12-08" },
    { id: "p2", text: "Planning de janvier : formateurs à confirmer sur trois dates." },
  ],
};

/* ---------- Les sessions où l'on assiste (liées aux sessions de l'espace Socrate) ---------- */
export interface TeamSession { id: string; title: string; client: string; date: string; time: string; place: string; role: string; who: string[] }
export const SESSIONS: TeamSession[] = [
  { id: "t-disc", title: "Séminaire DISC & drivers de motivation", client: "celeste", date: "2026-12-09", time: "9h00 – 17h00", place: "Atelier, Paris 1er", role: "Accueil, émargement, prise de notes", who: ["jb", "tr"] },
  { id: "t-lys", title: "Culture Luxe · nouvelle boutique", client: "lysandre", date: "2026-12-15", time: "9h00 – 17h30", place: "Boutique, presqu'île de Lyon", role: "Logistique et quiz en direct", who: ["im", "ln"] },
  { id: "t-vm3", title: "Vibrant Management · cohorte 3", client: "verlaine", date: "2027-01-14", time: "9h30 – 17h30", place: "Salon privé, Paris 8e", role: "Observation pour le book des méthodes", who: ["jb", "im"] },
  { id: "t-cl", title: "Culture Luxe · Retail Paris", client: "verlaine", date: "2027-01-21", time: "9h30 – 17h30", place: "Salon privé, Paris 8e", role: "Accueil et évaluations à chaud", who: ["jb", "tr", "ln"] },
  { id: "t-el", title: "L'élégance à la française", client: "celeste", date: "2027-01-28", time: "9h00 – 17h00", place: "Atelier, Paris 1er", role: "Régie et supports", who: ["tr", "im"] },
];

/* ---------- Mes missions : le kanban personnel ---------- */
export type Col = "afaire" | "encours" | "relecture" | "livre";
export const COLS: { id: Col; label: string }[] = [
  { id: "afaire", label: "À faire" }, { id: "encours", label: "En cours" }, { id: "relecture", label: "Relecture de Pauline" }, { id: "livre", label: "Livré" },
];
export interface Deliverable { id: string; label: string; done: boolean }
export interface Card { id: string; title: string; client: string; col: Col; start: string; due: string; deliverables: Deliverable[]; href?: string; note?: string }

const d = (label: string, done = false, id = label) => ({ id, label, done });
export const CARDS: Record<string, Card[]> = {
  jb: [
    { id: "c1", title: "Support DISC à la charte de la Maison", client: "celeste", col: "encours", start: "2026-12-01", due: "2026-12-07", href: "#admin-session-t-disc", deliverables: [d("Masque à la charte", true), d("Quatorze diapositives"), d("Version imprimable")] },
    { id: "c2", title: "Selling across Cultures : scénario pédagogique", client: "socrate", col: "encours", start: "2026-11-16", due: "2026-12-18", href: "#admin-programmes", deliverables: [d("Notes de lecture de l'ouvrage de référence", true), d("Objectifs et séquences", true), d("Activités et évaluation"), d("Support au format neutre")] },
    { id: "c3", title: "Livret participant · Vibrant Management c3", client: "verlaine", col: "afaire", start: "2026-12-14", due: "2027-01-08", href: "#admin-session-t-vm3", deliverables: [d("Exercices du module 2"), d("Quiz d'auto-évaluation"), d("Mise en page")] },
    { id: "c4", title: "Book des méthodes d'animation", client: "socrate", col: "afaire", start: "2026-12-07", due: "2027-01-29", deliverables: [d("Vingt méthodes recensées"), d("Fiche type par méthode")] },
    { id: "c5", title: "Veille : cartographie des acteurs du conseil luxe", client: "socrate", col: "relecture", start: "2026-11-02", due: "2026-11-27", deliverables: [d("Tableau des acteurs", true), d("Synthèse d'une page", true)] },
    { id: "c6", title: "Quiz et livret participant Verlaine", client: "verlaine", col: "livre", start: "2026-11-09", due: "2026-11-20", href: "#admin-session-t-fl", deliverables: [d("Quiz", true), d("Livret", true)] },
  ],
  ln: [
    { id: "c1", title: "Posts session de Londres", client: "hartwell", col: "encours", start: "2026-12-04", due: "2026-12-08", href: "#admin-session-t-lon", deliverables: [d("Deux textes"), d("Visuels à la charte")] },
    { id: "c2", title: "Newsletter de décembre", client: "socrate", col: "afaire", start: "2026-12-07", due: "2026-12-16", deliverables: [d("Sommaire"), d("Rédaction"), d("Envoi test")] },
    { id: "c3", title: "Page « Nos formations » du site", client: "socrate", col: "relecture", start: "2026-11-16", due: "2026-12-04", deliverables: [d("Textes", true), d("Relecture")] },
  ],
  im: [
    { id: "c1", title: "Logistique Culture Luxe Lyon", client: "lysandre", col: "encours", start: "2026-12-01", due: "2026-12-12", href: "#admin-session-t-lys", deliverables: [d("Salle confirmée", true), d("Traiteur"), d("Malle de matériel")] },
    { id: "c2", title: "Convocations Vibrant Management c3", client: "verlaine", col: "afaire", start: "2026-12-28", due: "2027-01-04", href: "#admin-session-t-vm3", deliverables: [d("Liste des participants"), d("Convocations envoyées")] },
    { id: "c3", title: "Bilan Qualiopi de novembre", client: "socrate", col: "encours", start: "2026-12-02", due: "2026-12-10", href: "#admin-qualiopi", deliverables: [d("Émargements archivés", true), d("Évaluations compilées")] },
  ],
  tr: [
    { id: "c1", title: "Matériel du séminaire DISC", client: "celeste", col: "encours", start: "2026-12-03", due: "2026-12-08", href: "#admin-session-t-disc", deliverables: [d("Chevalets"), d("Livrets imprimés"), d("Malle")] },
    { id: "c2", title: "Planning formateurs de janvier", client: "socrate", col: "afaire", start: "2026-12-07", due: "2026-12-18", href: "#admin-planning", deliverables: [d("Trois dates confirmées")] },
  ],
};

/* Jalons du rétroplanning (en plus des échéances des missions). */
export const MILESTONES = [
  { date: "2026-12-07", label: "Point hebdo avec Pauline" },
  { date: "2026-12-09", label: "Séminaire DISC · Maison Céleste" },
  { date: "2026-12-15", label: "Culture Luxe · Lyon" },
  { date: "2026-12-24", label: "Fermeture du bureau jusqu'au 1er janvier" },
  { date: "2027-01-14", label: "Vibrant Management c3" },
  { date: "2027-01-21", label: "Culture Luxe · Retail Paris" },
];

/* ---------- Documents RH à signer ---------- */
export interface HrDoc { id: string; title: string; kind: "contrat" | "nda" | "reglement" | "charte" | "fiche"; for?: Statut[]; read?: string; clauses: (m: Member) => string[] }
const per = (m: Member) => `${m.first} ${m.last}`;
export const HR_DOCS: HrDoc[] = [
  { id: "convention", title: "Convention de stage", kind: "contrat", for: ["stage"], clauses: (m) => [
    `Entre l'établissement d'enseignement (${m.school ?? "école"}), Socrate Institute, organisme d'accueil, et ${per(m)}, stagiaire.`,
    `Objet : stage en ${m.role.toLowerCase()}, du ${frD(m.since)} au ${frD(m.until)}, ${m.hoursWeek} heures par semaine.`,
    `Gratification : ${m.rate.toLocaleString("fr-FR")} € par heure de présence effective, versée mensuellement sur relevé d'heures. Prise en charge de 50 % de l'abonnement de transport.`,
    `Tutrice : ${m.tutor}, fondatrice. Un entretien de suivi a lieu à J15, à mi-parcours et en fin de stage.`,
    "Le stagiaire respecte le règlement intérieur et la clause de confidentialité annexés.",
  ] },
  { id: "prestation", title: "Contrat de prestation freelance", kind: "contrat", for: ["auto"], clauses: (m) => [
    `Entre Socrate Institute et ${per(m)}, entrepreneur individuel, SIRET ${m.siret}.`,
    `Objet : missions de ${m.role.toLowerCase()} définies chaque mois dans la plateforme, environ ${m.hoursWeek} heures par semaine.`,
    `Rémunération : ${m.rate.toLocaleString("fr-FR")} € de l'heure, facture mensuelle au modèle Socrate, TVA non applicable (article 293 B du CGI), réglée à réception.`,
    "Le prestataire organise librement son travail ; il reste soumis à la confidentialité la plus stricte.",
  ] },
  { id: "apprentissage", title: "Contrat d'apprentissage · annexe Socrate", kind: "contrat", for: ["alternance"], clauses: (m) => [
    `Entre Socrate Institute, ${per(m)} et ${m.school ?? "le centre de formation"}.`,
    `Du ${frD(m.since)} au ${frD(m.until)}, rythme alterné selon le calendrier de l'école, ${m.hoursWeek} heures par semaine en entreprise.`,
    `Maître d'apprentissage : ${m.tutor}. Les jours d'école figurent dans le rétroplanning.`,
  ] },
  { id: "travail", title: "Contrat de travail · avenant missions", kind: "contrat", for: ["cdd", "cdi"], clauses: (m) => [
    `Entre Socrate Institute et ${per(m)}, ${m.role.toLowerCase()}.`,
    `Prise de poste le ${frD(m.since)}, ${m.hoursWeek} heures hebdomadaires.`,
    "L'avenant précise les missions récurrentes et les outils confiés.",
  ] },
  { id: "confidentialite", title: "Clause de confidentialité", kind: "nda", clauses: (m) => [
    `${per(m)} s'engage à ne divulguer aucune information relative aux Maisons clientes de Socrate, à leurs équipes, à leurs projets, à leurs prix et à leurs supports.`,
    "Cet engagement vaut pendant la collaboration et cinq ans après son terme.",
    "Aucune photo, aucun nom de participant, aucun support ne quitte l'Institut sans accord écrit.",
    "Les publications sur les réseaux sociaux mentionnant une Maison sont soumises à la validation de Pauline.",
  ] },
  { id: "reglement", title: "Règlement intérieur", kind: "reglement", read: "reglement-interieur", clauses: () => [
    "Horaires : de 9h30 à 18h00, avec une pause déjeuner d'une heure. Toute absence est signalée avant 9h30.",
    "Le bureau est un lieu de travail calme : appels longs en salle de réunion.",
    "Lors des sessions, tenue sobre, téléphone en silencieux, ponctualité absolue.",
    "Le règlement complet est consultable dans la bibliothèque de documents.",
  ] },
  { id: "charte-info", title: "Charte informatique et accès", kind: "charte", clauses: () => [
    "Les accès sont personnels, transmis par Pauline de vive voix ou par le gestionnaire de mots de passe.",
    "Aucun mot de passe n'est noté en clair ; le poste est verrouillé dès que l'on s'absente.",
    "Aucun document client sur une clé ou un compte personnel.",
    "En fin de collaboration, matériel et accès sont restitués le dernier jour.",
  ] },
  { id: "fiche", title: "Fiche de poste", kind: "fiche", clauses: (m) => [
    `Poste : ${m.role}. Rattachement : ${m.tutor}, fondatrice.`,
    "Missions au quotidien : demandes entrantes, remontées régulières des e-mails à arbitrer, suivi des projets.",
    "Projets de fond : conception pédagogique, veille, supports au format neutre, book des méthodes d'animation.",
    "Indicateurs : délais de réponse, livrables à l'échéance, qualité rédactionnelle.",
  ] },
];
export function frD(iso?: string) { return iso ? new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—"; }

/* ---------- Demandes RH ---------- */
export type ReqKind = "conge" | "absence" | "frais" | "teletravail";
export const REQ_LABEL: Record<ReqKind, string> = { conge: "Congés", absence: "Absence", frais: "Note de frais", teletravail: "Télétravail" };
export const FRAIS_CAT = ["Transport", "Repas", "Hôtel", "Petit matériel et fournitures", "Livres et documentation", "Impression"];

/* ---------- Entretiens de suivi ---------- */
export const CRITERIA = ["Autonomie", "Rigueur et fiabilité", "Qualité rédactionnelle", "Sens du service", "Maîtrise des outils", "Initiative"];
export const OBJECTIVES: Record<string, { id: string; label: string; pct: number }[]> = {
  jb: [
    { id: "ob1", label: "Concevoir seule un scénario pédagogique complet", pct: 60 },
    { id: "ob2", label: "Animer une séquence de quinze minutes en session", pct: 20 },
    { id: "ob3", label: "Tenir la comptabilité mensuelle sans relecture", pct: 75 },
  ],
  ln: [{ id: "ob1", label: "Publier deux contenus par semaine à la charte", pct: 50 }, { id: "ob2", label: "Lancer la newsletter mensuelle", pct: 30 }],
  im: [{ id: "ob1", label: "Piloter seule la logistique d'une session en région", pct: 70 }, { id: "ob2", label: "Préparer un dossier d'audit Qualiopi", pct: 40 }],
  tr: [{ id: "ob1", label: "Planifier le premier trimestre sans trou de formateur", pct: 55 }],
};
export const MEETINGS: Record<string, { id: string; title: string; date: string; done: boolean; feedback?: string[] }[]> = {
  jb: [
    { id: "e1", title: "Entretien d'intégration (J15)", date: "2026-09-22", done: true, feedback: ["Très bonne prise en main de la boîte de réception, réponses justes et courtes.", "À travailler : oser proposer une réponse plutôt que poser la question.", "Bravo pour les notes de lecture, claires et réutilisables."] },
    { id: "e2", title: "Entretien de mi-parcours", date: "2026-12-11", done: false },
    { id: "e3", title: "Évaluation de fin de stage", date: "2027-02-24", done: false },
  ],
  ln: [{ id: "e1", title: "Point du premier mois", date: "2026-11-06", done: true, feedback: ["Le ton des posts est juste.", "Penser à faire valider toute mention d'une Maison."] }, { id: "e2", title: "Point trimestriel", date: "2027-01-08", done: false }],
  im: [{ id: "e1", title: "Entretien d'intégration", date: "2026-09-16", done: true, feedback: ["Excellente organisation de la logistique.", "Prendre plus de place lors des points hebdomadaires."] }, { id: "e2", title: "Entretien semestriel", date: "2027-02-12", done: false }],
  tr: [{ id: "e1", title: "Entretien annuel", date: "2027-03-02", done: false }],
};

/* ---------- Messagerie d'équipe ---------- */
export interface Msg { id: string; ch: string; from: string; text: string; at: number; file?: string }
export const CHANNELS = [
  { id: "equipe", label: "L'équipe", detail: "Toute l'équipe Socrate" },
  { id: "dm", label: "Pauline", detail: "Fondatrice · message direct" },
  { id: "sessions", label: "Sessions", detail: "Logistique et jour J" },
  { id: "veille", label: "Veille", detail: "Lectures, tendances, idées" },
];
const H = 3600e3;
export const seedMessages = (now = Date.now()): Msg[] => [
  { id: "m1", ch: "equipe", from: "pauline", text: "Bonjour à tous. Cette semaine : séminaire DISC mardi, Lyon le 15. Point hebdo lundi à 9h30.", at: now - 50 * H },
  { id: "m2", ch: "equipe", from: "tr", text: "Les chevalets du séminaire sont commandés, livraison lundi.", at: now - 47 * H },
  { id: "m3", ch: "equipe", from: "im", text: "Traiteur de Lyon : deux devis reçus, je les mets dans le dossier de la session.", at: now - 26 * H },
  { id: "m4", ch: "dm-jb", from: "pauline", text: "Peux-tu me remonter les demandes de devis de la semaine avant midi ? Triées par urgence, merci.", at: now - 20 * H },
  { id: "m5", ch: "sessions", from: "tr", text: "Rappel : émargement électronique uniquement, la version papier reste dans la malle en secours.", at: now - 30 * H },
  { id: "m6", ch: "veille", from: "ln", text: "Article intéressant sur les formations hybrides dans le retail : je le résume pour vendredi.", at: now - 8 * H },
  { id: "m7", ch: "equipe", from: "pauline", text: "Merci pour la cartographie des acteurs, je la relis ce week-end.", at: now - 3 * H },
];

/* ---------- Boîte à outils : e-mails types ---------- */
export const MAIL_TEMPLATES = [
  { id: "convocation", title: "Convocation participant", subject: "Votre formation {programme} · {date}", body: "Bonjour {prenom},\n\nNous avons le plaisir de vous confirmer votre participation à la formation {programme}, le {date}, à {lieu}.\n\nL'accueil se fait à partir de 9h00 autour d'un café. Un court questionnaire de positionnement vous parviendra quelques jours avant.\n\nNous restons à votre disposition pour toute question.\n\nBien à vous,\n{signature}" },
  { id: "reponse", title: "Réponse à une demande entrante", subject: "Votre demande · {maison}", body: "Bonjour {prenom},\n\nNous vous remercions pour votre message et l'intérêt que la {maison} porte à Socrate Institute.\n\nAfin de vous adresser une proposition juste, pourriez-vous nous préciser le public concerné, le nombre de participants et les dates envisagées ?\n\nPauline, notre fondatrice, reviendra vers vous dans les meilleurs délais.\n\nBien à vous,\n{signature}" },
  { id: "relance", title: "Relance douce d'une proposition", subject: "Proposition {programme} · {maison}", body: "Bonjour {prenom},\n\nNous nous permettons de revenir vers vous au sujet de la proposition {programme} adressée récemment.\n\nSi des ajustements vous semblent utiles (format, dates, langue), nous les ferons volontiers.\n\nBien à vous,\n{signature}" },
  { id: "logistique", title: "Confirmation logistique (traiteur, salle)", subject: "Confirmation · {programme} du {date}", body: "Bonjour,\n\nNous vous confirmons la prestation pour la formation du {date} à {lieu} : accueil café à 8h45, déjeuner pour {nombre} personnes à 12h30, pause à 15h30.\n\nLes régimes particuliers vous seront transmis à J-3.\n\nBien à vous,\n{signature}" },
  { id: "merci", title: "Remerciement après session", subject: "Merci · {programme}", body: "Bonjour {prenom},\n\nMerci pour l'accueil réservé à notre formateur lors de la session {programme} du {date}.\n\nVous trouverez dans votre espace Maison les émargements, les évaluations à chaud et les attestations. Le compte rendu suivra sous huit jours.\n\nBien à vous,\n{signature}" },
];

/* ---------- Base de connaissances ---------- */
export const QUALIOPI = [
  { n: "1", t: "Information du public", d: "Programmes, prérequis, délais d'accès, tarifs et indicateurs de résultat publiés et à jour." },
  { n: "2", t: "Objectifs et adaptation", d: "Questionnaire de positionnement avant chaque session ; objectifs adaptés au public." },
  { n: "3", t: "Accueil, suivi, évaluation", d: "Convocation, émargement par demi-journée, évaluations à chaud et à froid, attestations." },
  { n: "4", t: "Moyens pédagogiques", d: "Supports, livrets, fiches mémo, salle et matériel adaptés : la malle est cochée avant chaque session." },
  { n: "5", t: "Compétences des intervenants", d: "CV, contrats et attestations des formateurs rangés et à jour." },
  { n: "6", t: "Environnement professionnel", d: "Veille réglementaire, pédagogique et métier, partagée chaque semaine." },
  { n: "7", t: "Amélioration continue", d: "Réclamations, appréciations et actions d'amélioration tracées." },
];
export const PROCESS_STEPS = ["Demande entrante qualifiée", "Proposition et devis", "Convention signée", "Positionnement des participants", "Logistique cochée", "Convocations à J-10", "Émargement et quiz le jour J", "Évaluation à chaud", "Attestations", "Évaluation à froid à J+60", "Compte rendu et facture"];
