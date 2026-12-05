import type { PictoName } from "../design";

/* ==========================================================================
   Socrate Academy · l'offre de l'école (données de démonstration)
   Personnes, promotions, prix, codes de certification : tout est fictif.
   ========================================================================== */

export type VoieId = "talents" | "reconversion";

export interface Voie { id: VoieId; label: string; who: string; promise: string; line: string; points: string[] }
export const VOIES: Voie[] = [
  {
    id: "talents", label: "Talents", who: "Étudiants d'écoles de commerce, de mode, de design",
    promise: "Préparer son entrée dans le luxe avant même le premier stage.",
    line: "Vous êtes en école et le luxe vous attire. Vous voulez arriver en stage, en alternance ou en premier poste en connaissant déjà les codes, le vocabulaire et les gestes des Maisons.",
    points: ["Les codes et la culture des Maisons, sans jargon", "Mises en situation en boutique, jouées et rejouées", "Préparation des candidatures : CV, lettre, entretien", "Masterclasses avec des professionnels du secteur"],
  },
  {
    id: "reconversion", label: "Reconversion", who: "Actifs qui changent de voie vers le luxe",
    promise: "Une formation certifiante pour changer de métier, finançable par le CPF.",
    line: "Vous avez déjà un métier (hôtellerie, banque, santé, enseignement, commerce…) et vous voulez rejoindre les Maisons. Votre expérience est une force : nous vous aidons à la traduire et à la prouver.",
    points: ["Parcours certifiant en blocs de compétences", "Éligible au CPF, achat sur Mon Compte Formation", "Rythme compatible avec une activité", "Coaching individuel et jury blanc avant la certification"],
  },
];

export interface Parcours {
  id: string; voie: VoieId; title: string; sub: string; duration: string; hours: number; rythme: string; format: string; price: number;
  blocs: string[]; cpf: boolean; cert: string; picto: PictoName; highlights: string[];
}
export const PARCOURS: Parcours[] = [
  { id: "prepa", voie: "talents", title: "Prépa Luxe", sub: "Le programme complet pour entrer dans les Maisons", duration: "12 semaines", hours: 180, rythme: "Hybride · 2 soirs par semaine + 4 samedis", format: "En ligne et à Paris", price: 3900,
    blocs: ["b1", "b2", "b3", "b4", "b5", "b6"], cpf: false, cert: "Certificat d'école Socrate Academy", picto: "academy",
    highlights: ["Six blocs de compétences", "Jury blanc et certificat d'école", "Préparation carrière complète"] },
  { id: "summer", voie: "talents", title: "Summer School du luxe", sub: "Trois semaines intensives, l'été", duration: "3 semaines", hours: 90, rythme: "Intensif · du lundi au vendredi", format: "À Paris", price: 2400,
    blocs: ["b1", "b2", "b3"], cpf: false, cert: "Certificat d'école Socrate Academy", picto: "flacon",
    highlights: ["Culture, savoir-être, vente", "Visites d'ateliers", "Promotion internationale"] },
  { id: "conseiller", voie: "reconversion", title: "Conseiller·ère de vente luxe", sub: "La formation certifiante pour changer de métier", duration: "6 mois", hours: 371, rythme: "À temps partiel · compatible avec une activité", format: "En ligne, classes virtuelles et immersion en boutique", price: 6900,
    blocs: ["b1", "b2", "b3", "b4", "b5", "b6"], cpf: true, cert: "Certification enregistrée · code RNCP00000 (code fictif de démonstration)", picto: "certificat",
    highlights: ["Six blocs de compétences validés séparément", "Jury blanc puis jury de certification", "Coaching individuel tout au long du parcours"] },
  { id: "clienteling", voie: "reconversion", title: "Clienteling et expérience client", sub: "La certification courte sur la relation client", duration: "10 semaines", hours: 70, rythme: "À votre rythme + 4 classes virtuelles", format: "100 % en ligne", price: 1890,
    blocs: ["b2", "b3"], cpf: true, cert: "Certification enregistrée · code RS0000 (code fictif de démonstration)", picto: "bulle",
    highlights: ["Deux blocs : savoir-être et relation client", "Mises en situation scénarisées", "Évaluation certifiante en ligne"] },
];
export const parcoursById = (id: string) => PARCOURS.find((p) => p.id === id) ?? PARCOURS[0];

/* Promotions : chaque cohorte porte le nom d'une adresse parisienne. */
export interface Promo { id: string; name: string; parcours: string; start: string; end: string; seats: number; seeded: number; state: "en-cours" | "ouverte" | "bientot" }
export const PROMOS: Promo[] = [
  { id: "montaigne", name: "Promotion Montaigne", parcours: "prepa", start: "2026-09-21", end: "2026-12-18", seats: 24, seeded: 24, state: "en-cours" },
  { id: "saint-honore", name: "Promotion Saint-Honoré", parcours: "conseiller", start: "2026-10-05", end: "2027-04-02", seats: 20, seeded: 20, state: "en-cours" },
  { id: "vendome", name: "Promotion Vendôme", parcours: "prepa", start: "2027-01-18", end: "2027-04-16", seats: 24, seeded: 17, state: "ouverte" },
  { id: "palais-royal", name: "Promotion Palais-Royal", parcours: "clienteling", start: "2027-01-25", end: "2027-04-02", seats: 30, seeded: 21, state: "ouverte" },
  { id: "faubourg", name: "Promotion Faubourg", parcours: "conseiller", start: "2027-03-01", end: "2027-08-27", seats: 20, seeded: 9, state: "ouverte" },
  { id: "rivoli", name: "Promotion Rivoli", parcours: "summer", start: "2027-07-05", end: "2027-07-23", seats: 28, seeded: 4, state: "bientot" },
  { id: "matignon", name: "Promotion Matignon", parcours: "prepa", start: "2027-09-20", end: "2027-12-17", seats: 24, seeded: 0, state: "bientot" },
];
export const promoById = (id: string) => PROMOS.find((p) => p.id === id);
export const frLong = (iso: string) => new Date(iso + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
export const frShort = (iso: string) => new Date(iso + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

export interface Intervenant { id: string; first: string; last: string; role: string; bio: string; topics: string[] }
export const INTERVENANTS: Intervenant[] = [
  { id: "i1", first: "Hélène", last: "Variot", role: "Directrice pédagogique", bio: "Vingt ans en formation retail dans la joaillerie et la mode, puis à la tête d'une école de vente.", topics: ["Cérémonie de vente", "Jury"] },
  { id: "i2", first: "Arnaud", last: "Lesage", role: "Ancien directeur de boutique", bio: "A dirigé des boutiques phares à Paris, Genève et Dubaï. Spécialiste du management d'équipes de vente.", topics: ["Management", "Indicateurs"] },
  { id: "i3", first: "Mei", last: "Hartmann", role: "Experte clientèle internationale", bio: "Ancienne responsable clientèle Asie d'une Maison de maroquinerie, formatrice interculturelle.", topics: ["Cultures clients", "Clienteling"] },
  { id: "i4", first: "Bastien", last: "Roux", role: "Maître artisan maroquinier", bio: "Formé chez les Compagnons, il a ouvert son atelier ; il enseigne les cuirs et le point sellier.", topics: ["Matières", "Métiers d'art"] },
  { id: "i5", first: "Clémence", last: "Albrecht", role: "Docteure en sciences comportementales", bio: "Chercheuse associée, elle conçoit la méthode d'apprentissage de l'Academy.", topics: ["Sciences comportementales", "Méthode"] },
  { id: "i6", first: "Yanis", last: "Benali", role: "Visual merchandiser", bio: "Compose les vitrines de Maisons de parfum et de joaillerie depuis douze ans.", topics: ["Vitrine", "Merchandising"] },
];

export const TEMOIGNAGES = [
  { who: "Camille, 23 ans", voie: "Talents · Promotion Concorde", t: "Je suis arrivée en stage en sachant déjà ce qu'était une cérémonie de vente et un jardin d'émeraude. Ma tutrice m'a demandé où j'avais appris." },
  { who: "Thomas, 41 ans", voie: "Reconversion · ancien chef de rang", t: "Quinze ans en restauration étoilée. L'Academy m'a aidé à traduire ce que je savais déjà faire en langage de Maison. Je suis conseiller en joaillerie depuis le printemps." },
  { who: "Nadia, 34 ans", voie: "Reconversion · ancienne conseillère bancaire", t: "Le jury blanc m'a fait peur, puis il m'a rassurée : le jour de la certification, j'avais déjà vécu la situation trois fois." },
  { who: "Louis, 21 ans", voie: "Talents · Summer School", t: "Les mises en situation à embranchements sont redoutables : on se trompe, on recommence, et on comprend pourquoi." },
];

export const FAQ = [
  { q: "Faut-il une expérience dans le luxe pour candidater ?", a: "Non. La voie Talents s'adresse à des étudiants ; la voie Reconversion à des actifs venant de tous secteurs. Nous évaluons la motivation, le savoir-être et le projet, pas un CV « luxe »." },
  { q: "Comment fonctionne le financement par le CPF ?", a: "Les parcours certifiants de la voie Reconversion sont éligibles au CPF. L'achat se fait exclusivement sur la plateforme officielle Mon Compte Formation, avec votre identité numérique. Socrate ne vous demandera jamais vos identifiants. Le simulateur de l'Academy vous aide seulement à préparer votre plan de financement." },
  { q: "Puis-je suivre le parcours en travaillant ?", a: "Oui. Le parcours Conseiller·ère de vente luxe est conçu à temps partiel : leçons en ligne à votre rythme, classes virtuelles en soirée et quelques journées d'immersion planifiées longtemps à l'avance." },
  { q: "Comment se déroule l'admission ?", a: "Un test d'orientation, une candidature en ligne (profil, motivation, CV), puis un entretien d'admission de trente minutes avec l'équipe pédagogique. La réponse est donnée sous une semaine." },
  { q: "Que se passe-t-il si j'échoue à une évaluation ?", a: "Chaque bloc de compétences peut être repassé. Votre coach vous aide à identifier ce qu'il faut retravailler ; le jury blanc vous prépare aux conditions réelles." },
  { q: "L'Academy est-elle un cabinet de recrutement ?", a: "Non. L'Academy forme et prépare : CV, lettre, entretien, connaissance des métiers. Elle ne place pas ses apprenants et ne diffuse pas d'offres d'emploi." },
  { q: "Les Maisons citées dans les cours sont-elles réelles ?", a: "Les études de cas utilisent des Maisons inventées, inspirées de situations réelles du secteur, pour pouvoir tout analyser librement." },
];

export const METHODE = [
  { n: "I", t: "Comprendre", d: "Des leçons courtes, écrites et animées, qui expliquent le pourquoi des codes avant le comment.", picto: "formation" as PictoName },
  { n: "II", t: "Se tester", d: "Un quiz après chaque leçon : se tester fixe mieux que relire. Les notions reviennent à intervalles croissants.", picto: "quiz" as PictoName },
  { n: "III", t: "Pratiquer", d: "Mises en situation à embranchements, études de cas, exercices de reconnaissance : on se trompe sans risque.", picto: "maison" as PictoName },
  { n: "IV", t: "Ancrer", d: "Un carnet d'apprentissage, un coach, une promotion : apprendre avec d'autres, et garder une trace.", picto: "plume" as PictoName },
];

export interface Masterclass { id: string; t: string; who: string; kind: "Masterclass" | "Atelier" | "Visite" | "Classe virtuelle"; inDays: number; time: string; dur: number; place: string; seats: number; taken: number; d: string }
export const MASTERCLASSES: Masterclass[] = [
  { id: "mc1", t: "La cérémonie de vente, décortiquée", who: "Hélène Variot", kind: "Masterclass", inDays: 3, time: "18h30", dur: 90, place: "En direct · classe virtuelle", seats: 120, taken: 86, d: "Une vente filmée, arrêtée à chaque temps : ce qui se joue, ce qui se dit, ce qui se tait." },
  { id: "mc2", t: "Le point sellier à l'établi", who: "Bastien Roux", kind: "Atelier", inDays: 6, time: "10h00", dur: 120, place: "Atelier partenaire · Paris 11e", seats: 12, taken: 9, d: "Coudre soi-même dix centimètres au point sellier : comprendre le geste pour mieux le raconter." },
  { id: "mc3", t: "Accueillir la clientèle d'Asie de l'Est", who: "Mei Hartmann", kind: "Classe virtuelle", inDays: 9, time: "19h00", dur: 75, place: "En direct · classe virtuelle", seats: 80, taken: 41, d: "Repères, malentendus fréquents, et mises en situation en direct." },
  { id: "mc4", t: "Une vitrine en trois secondes", who: "Yanis Benali", kind: "Masterclass", inDays: 13, time: "18h30", dur: 60, place: "En direct · classe virtuelle", seats: 120, taken: 33, d: "Analyse de vitrines dessinées, et composition en direct à partir de vos propositions." },
  { id: "mc5", t: "Lire les chiffres de sa boutique", who: "Arnaud Lesage", kind: "Classe virtuelle", inDays: 17, time: "19h00", dur: 75, place: "En direct · classe virtuelle", seats: 80, taken: 18, d: "Trafic, transformation, panier moyen : un cas réel anonymisé, chiffres à l'appui." },
  { id: "mc6", t: "Visite d'un atelier de joaillerie", who: "Hélène Variot", kind: "Visite", inDays: 24, time: "14h00", dur: 120, place: "Atelier partenaire · Paris 2e", seats: 10, taken: 10, d: "Du dessin gouaché au sertissage : une après-midi à l'établi des joailliers." },
];

export interface Coach { id: string; first: string; last: string; role: string; for: string; slots: string[] }
export const COACHS: Coach[] = [
  { id: "c1", first: "Hélène", last: "Variot", role: "Directrice pédagogique", for: "Projet professionnel, jury", slots: ["9h30", "11h00", "16h00"] },
  { id: "c2", first: "Mei", last: "Hartmann", role: "Coach relation client", for: "Clienteling, cultures, langues", slots: ["10h00", "14h00", "17h30"] },
  { id: "c3", first: "Arnaud", last: "Lesage", role: "Mentor retail", for: "Management, indicateurs, carrière en boutique", slots: ["12h30", "18h00"] },
];
export const COACH_TOPICS = ["Mon projet professionnel", "Préparer le jury", "Un module qui me résiste", "Ma candidature (CV, lettre)", "Organisation et rythme"];

/* Test d'orientation : chaque réponse donne des points à une voie et à un parcours. */
export const ORIENTATION: { q: string; opts: { t: string; v: Partial<Record<string, number>> }[] }[] = [
  { q: "Aujourd'hui, vous êtes…", opts: [
    { t: "Étudiant·e en école de commerce, de mode ou de design", v: { talents: 3, prepa: 2, summer: 1 } },
    { t: "En poste, dans un autre secteur", v: { reconversion: 3, conseiller: 2, clienteling: 1 } },
    { t: "En recherche d'emploi ou en transition", v: { reconversion: 3, conseiller: 2 } },
    { t: "Jeune diplômé·e, entre deux projets", v: { talents: 2, reconversion: 1, prepa: 2 } },
  ] },
  { q: "Ce que vous voulez avant tout :", opts: [
    { t: "Un diplôme ou une certification reconnue", v: { reconversion: 2, conseiller: 3, clienteling: 1 } },
    { t: "Arriver en stage ou en alternance avec une longueur d'avance", v: { talents: 3, prepa: 2, summer: 2 } },
    { t: "Me perfectionner sur la relation client", v: { clienteling: 3, reconversion: 1 } },
    { t: "Découvrir le secteur avant de m'engager", v: { summer: 3, talents: 1 } },
  ] },
  { q: "Le temps que vous pouvez y consacrer :", opts: [
    { t: "Quelques heures par semaine, en plus de mon activité", v: { clienteling: 2, conseiller: 2, reconversion: 1 } },
    { t: "Deux soirs par semaine et quelques samedis", v: { prepa: 3, talents: 1 } },
    { t: "Trois semaines à plein temps, l'été", v: { summer: 3, talents: 1 } },
    { t: "Un vrai engagement sur plusieurs mois", v: { conseiller: 3, prepa: 1 } },
  ] },
  { q: "Le métier qui vous attire le plus :", opts: [
    { t: "Conseiller·ère de vente, au contact des clients", v: { conseiller: 2, clienteling: 1, prepa: 1 } },
    { t: "Marketing, produit, communication", v: { prepa: 2, talents: 1 } },
    { t: "Clienteling, relation client à distance", v: { clienteling: 3 } },
    { t: "Je ne sais pas encore", v: { summer: 2, prepa: 1 } },
  ] },
  { q: "Pour financer votre formation, vous pensez à…", opts: [
    { t: "Mon CPF", v: { reconversion: 3, conseiller: 1, clienteling: 1 } },
    { t: "Mon employeur ou mon OPCO", v: { reconversion: 2, clienteling: 1 } },
    { t: "Un financement personnel ou familial", v: { talents: 2, prepa: 1, summer: 1 } },
    { t: "Je ne sais pas encore", v: {} },
  ] },
];

/* Financements : explications générales, sans montant réglementaire. */
export const FINANCEMENTS = [
  { id: "cpf", t: "Compte personnel de formation", picto: "bourse" as PictoName, who: "Actifs, salariés, indépendants, demandeurs d'emploi", d: "Votre CPF peut financer tout ou partie d'un parcours certifiant. L'achat se fait sur Mon Compte Formation, avec votre identité numérique ; une participation forfaitaire peut s'appliquer selon les règles en vigueur au moment de l'achat." },
  { id: "employeur", t: "Employeur et OPCO", picto: "maison" as PictoName, who: "Salariés", d: "Votre employeur peut financer la formation dans le cadre de son plan de développement des compétences, avec l'appui de son opérateur de compétences (OPCO), ou compléter votre CPF par un abondement." },
  { id: "ft", t: "France Travail", picto: "boussole" as PictoName, who: "Demandeurs d'emploi", d: "Selon votre projet et votre situation, votre conseiller peut étudier une aide au financement de la formation. La demande se prépare avec lui avant l'entrée en formation." },
  { id: "perso", t: "Paiement personnel", picto: "sablier" as PictoName, who: "Tous", d: "Le reste à charge peut être réglé en une ou plusieurs fois, sans frais, selon un échéancier défini à l'inscription." },
];

/* Les métiers ouverts par l'Academy (fiches métiers : voir aussi Culture2). */
export const STATUTS = [
  { id: "etudiant", t: "Étudiant·e" },
  { id: "salarie", t: "Salarié·e" },
  { id: "demandeur", t: "Demandeur·se d'emploi" },
  { id: "independant", t: "Indépendant·e" },
  { id: "autre", t: "Autre situation" },
] as const;
export type StatutId = (typeof STATUTS)[number]["id"];
export const statutLabel = (id: string) => STATUTS.find((s) => s.id === id)?.t ?? id;
