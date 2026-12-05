/* Contenus de l'espace participant. Tout est fictif (dépôt public) : Maisons inventées,
   personnes inventées, épisodes de podcast imaginés pour la démonstration. */

export const ME = { first: "Camille", last: "Martin", email: "camille.martin@maison.com", maisonId: "verlaine", pid: "p1" };

/* ---------- Compétences (axes du radar) ---------- */
export const AXES = [
  { id: "maisons", label: "Culture des Maisons", short: "Maisons" },
  { id: "histoire", label: "Histoire de la mode", short: "Histoire" },
  { id: "matieres", label: "Matières et savoir-faire", short: "Savoir-faire" },
  { id: "recevoir", label: "Art de recevoir", short: "Recevoir" },
  { id: "recit", label: "Storytelling produit", short: "Récit" },
  { id: "client", label: "Clienteling", short: "Clienteling" },
  { id: "codes", label: "Codes et étiquette", short: "Étiquette" },
  { id: "langues", label: "Anglais du luxe", short: "Anglais" },
] as const;
export type AxisId = (typeof AXES)[number]["id"];
/* Moyenne de la promotion (fictive), sur 5 */
export const PROMO: Record<AxisId, number> = { maisons: 3.1, histoire: 2.6, matieres: 2.9, recevoir: 3.6, recit: 2.8, client: 3.2, codes: 3.4, langues: 3 };

export const LEVELS = ["Je découvre", "J'ai des notions", "Je me débrouille", "Je maîtrise", "Je pourrais l'enseigner"];

/* Questions de connaissance du positionnement (une par grand thème) */
export const POS_QUIZ = [
  { q: "Qu'appelle-t-on une « piqûre sellier » ?", a: ["Une couture à deux aiguilles, faite à la main", "Un rivet métallique décoratif", "Une teinture de tranche"], ok: 0 },
  { q: "Que désigne la « haute couture » en France ?", a: ["Toute collection de prêt-à-porter haut de gamme", "Une appellation protégée, encadrée par une chambre syndicale", "Une collection présentée en croisière"], ok: 1 },
  { q: "Une cliente hésite entre deux sacs. Le meilleur réflexe ?", a: ["Lui dire lequel se vend le mieux", "Lui faire porter les deux devant le miroir et l'écouter", "Lui proposer une remise sur le second"], ok: 1 },
  { q: "Qu'est-ce que le clienteling ?", a: ["La gestion des retours", "Une relation suivie et personnalisée avec chaque client", "La promotion par les réseaux sociaux"], ok: 1 },
];

/* ---------- Historique des formations (fictif) ---------- */
export interface Training {
  id: string; title: string; theme: string; dates: string; start: string; end: string; hours: number; days: number;
  trainer: string; place: string; status: "terminee" | "a-venir" | "en-cours"; score?: number; objectives: string[];
  halves: string[]; kind: "presentiel" | "digital";
}
export const TRAININGS: Training[] = [
  {
    id: "culture-luxe", title: "Culture Luxe", theme: "L'industrie du luxe, ses Maisons, ses icônes", dates: "21 et 22 janvier 2027", start: "2027-01-21", end: "2027-01-22",
    hours: 14, days: 2, trainer: "Pauline, fondatrice", place: "Salon privé, Paris 8e", status: "a-venir",
    objectives: ["Situer les grandes Maisons et leurs groupes", "Raconter l'histoire d'une icône", "Reconnaître matières et savoir-faire", "Employer le vocabulaire juste devant un client"],
    halves: ["Jeudi 21 · matin", "Jeudi 21 · après-midi", "Vendredi 22 · matin", "Vendredi 22 · après-midi"], kind: "presentiel",
  },
  {
    id: "storytelling", title: "Raconter le savoir-faire", theme: "Storytelling produit et cérémonial de vente", dates: "5 novembre 2026", start: "2026-11-05", end: "2026-11-05",
    hours: 7, days: 1, trainer: "Eva Marchetti", place: "Atelier, Paris 1er", status: "terminee", score: 82,
    objectives: ["Construire le récit d'une pièce en trois temps", "Faire toucher la matière", "Conclure sans presser"],
    halves: ["Jeudi 5 · matin", "Jeudi 5 · après-midi"], kind: "presentiel",
  },
  {
    id: "recevoir", title: "L'art de recevoir", theme: "Étiquette à la française et accueil client", dates: "17 et 18 septembre 2026", start: "2026-09-17", end: "2026-09-18",
    hours: 14, days: 2, trainer: "Paul Lemaire", place: "Salon privé, Paris 8e", status: "terminee", score: 91,
    objectives: ["Accueillir selon les codes de la Maison", "Gérer l'attente et le silence", "Raccompagner et fidéliser"],
    halves: ["Jeudi 17 · matin", "Jeudi 17 · après-midi", "Vendredi 18 · matin", "Vendredi 18 · après-midi"], kind: "presentiel",
  },
];

/* ---------- Bibliothèque ---------- */
export type LibKind = "fiche" | "video" | "podcast";
export interface LibItem { id: string; kind: LibKind; title: string; theme: string; minutes: number; by: string; summary: string; body?: string[]; chapters?: string[]; before?: boolean }
export const LIBRARY: LibItem[] = [
  { id: "f-maisons", kind: "fiche", title: "Les grands groupes et leurs Maisons", theme: "Culture des Maisons", minutes: 6, by: "Socrate Institute", before: true,
    summary: "La carte du luxe en une page : groupes, Maisons indépendantes, métiers.",
    body: ["Le luxe s'organise autour de quelques grands groupes, de Maisons familiales indépendantes et d'une constellation d'ateliers façonniers.", "Chaque Maison a une date de naissance, un fondateur, un métier d'origine. Ce métier d'origine explique encore aujourd'hui ses codes : la sellerie, la malle, la couture, la joaillerie.", "À retenir avant la formation : savoir dire en une phrase d'où vient votre Maison, et citer deux Maisons nées dans le même métier."] },
  { id: "f-cuirs", kind: "fiche", title: "Reconnaître les cuirs", theme: "Matières", minutes: 5, by: "Socrate Institute",
    summary: "Pleine fleur, grainé, box, exotiques : le toucher et les mots.",
    body: ["Le cuir pleine fleur garde sa surface naturelle : il se patine et raconte le temps.", "Le cuir grainé est embossé ou naturellement grainé : il résiste aux rayures, c'est le cuir du quotidien.", "Le box est un veau lisse et brillant, exigeant, qui marque mais se nourrit.", "Devant un client, on fait toucher avant de nommer."] },
  { id: "f-recit", kind: "fiche", title: "Le récit en trois temps", theme: "Storytelling", minutes: 4, by: "Eva Marchetti",
    summary: "Origine, geste, émotion : la structure qui fonctionne en boutique.",
    body: ["Origine : d'où vient la pièce, à quel moment de l'histoire de la Maison.", "Geste : la main qui l'a faite, le temps passé, le détail invisible.", "Émotion : ce que la pièce dit de la personne qui la portera."] },
  { id: "f-accueil", kind: "fiche", title: "Les sept temps de l'accueil", theme: "Art de recevoir", minutes: 5, by: "Paul Lemaire",
    summary: "Du seuil au raccompagnement, les gestes qui font la Maison.",
    body: ["Le seuil : un regard, un sourire, avant le premier mot.", "L'attente : proposer de s'asseoir, une boisson, un livre de la Maison.", "Le raccompagnement : jusqu'à la porte, jamais jusqu'au comptoir."] },
  { id: "f-vocab", kind: "fiche", title: "Les mots justes", theme: "Codes et étiquette", minutes: 3, by: "Socrate Institute",
    summary: "On ne dit pas « pas cher », on ne dit pas « produit » : le lexique de la boutique.",
    body: ["Une pièce, une création, un modèle : jamais un produit.", "Un investissement, une pièce qui dure : jamais « pas cher ».", "Madame, Monsieur, puis le nom dès qu'on le connaît."] },
  { id: "v-atelier", kind: "video", title: "Dans l'atelier d'un sellier", theme: "Savoir-faire", minutes: 8, by: "Socrate Institute", before: true,
    summary: "Huit minutes au plus près des mains : la couture à deux aiguilles, la tranche, la cire.",
    chapters: ["Le cuir choisi", "La découpe", "La piqûre sellier", "La tranche et la cire", "Le dernier contrôle"] },
  { id: "v-icone", kind: "video", title: "Anatomie d'une icône", theme: "Culture des Maisons", minutes: 6, by: "Pauline",
    summary: "Comment un sac devient une icône : forme, nom, histoire, rareté.",
    chapters: ["Une forme reconnaissable", "Un nom", "Une histoire", "La rareté"] },
  { id: "v-essayage", kind: "video", title: "Le cérémonial de l'essayage", theme: "Art de recevoir", minutes: 7, by: "Paul Lemaire",
    summary: "Le miroir, la lumière, le silence : mettre en scène l'essayage.",
    chapters: ["Préparer la cabine", "Accompagner", "Le regard", "Conclure"] },
  { id: "p-01", kind: "podcast", title: "Ce que la main sait", theme: "Les Dialogues de Socrate · épisode 1", minutes: 24, by: "avec un maître sellier (personnage fictif)",
    summary: "Pourquoi le geste ne s'apprend pas dans les livres, et comment en parler à un client.", chapters: ["L'apprentissage", "Le temps", "Raconter le geste"] },
  { id: "p-02", kind: "podcast", title: "Le silence en boutique", theme: "Les Dialogues de Socrate · épisode 2", minutes: 19, by: "avec une directrice de boutique (personnage fictif)",
    summary: "Savoir se taire, laisser regarder, ne pas remplir l'espace.", chapters: ["Le premier regard", "L'attente", "Le bon moment"] },
  { id: "p-03", kind: "podcast", title: "Qu'est-ce qu'une icône ?", theme: "Les Dialogues de Socrate · épisode 3", minutes: 27, by: "avec Pauline", before: true,
    summary: "Formes, noms, histoires : la naissance des pièces qu'on reconnaît de loin.", chapters: ["Reconnaître de loin", "Le nom", "L'histoire racontée"] },
  { id: "p-04", kind: "podcast", title: "Clienteling, l'art de se souvenir", theme: "Les Dialogues de Socrate · épisode 4", minutes: 22, by: "avec une client advisor (personnage fictif)",
    summary: "Le carnet, le prénom, le thé vert : la mémoire comme attention.", chapters: ["Le carnet", "La relance juste", "La discrétion"] },
];

export const GLOSSARY: { t: string; d: string }[] = [
  { t: "Atelier", d: "Lieu de fabrication d'une Maison ; par extension, l'équipe d'artisans qui y travaille." },
  { t: "Bespoke", d: "Fait entièrement sur mesure, à partir de rien, pour une seule personne." },
  { t: "Box", d: "Cuir de veau lisse et brillant, exigeant, réputé pour son éclat." },
  { t: "Capsule", d: "Petite collection, souvent limitée dans le temps ou dans le nombre." },
  { t: "Carat", d: "Unité de masse des pierres précieuses (0,2 g) ; aussi mesure de pureté de l'or." },
  { t: "Cérémonial de vente", d: "Suite de gestes codifiés qui font d'un achat un moment : accueil, présentation, essayage, emballage, raccompagnement." },
  { t: "Clienteling", d: "Relation suivie et personnalisée avec chaque client, nourrie par la mémoire de ses goûts." },
  { t: "Collection croisière", d: "Collection intermédiaire, présentée entre les saisons principales." },
  { t: "Complication", d: "En horlogerie, toute fonction au-delà de l'heure : date, chronographe, phases de lune." },
  { t: "Cuir grainé", d: "Cuir au grain marqué, plus résistant aux rayures." },
  { t: "Défilé", d: "Présentation d'une collection sur des mannequins, moment fort du calendrier." },
  { t: "EPV", d: "Entreprise du Patrimoine Vivant : label d'État distinguant des savoir-faire d'excellence." },
  { t: "Façonnier", d: "Atelier qui fabrique pour le compte d'une Maison." },
  { t: "Griffe", d: "Signature d'une Maison, apposée sur ses créations." },
  { t: "Haute couture", d: "Appellation juridiquement protégée en France, encadrée par une chambre syndicale." },
  { t: "Haute joaillerie", d: "Pièces uniques ou très limitées, aux pierres exceptionnelles." },
  { t: "Héritage", d: "Ensemble de l'histoire, des archives et des codes d'une Maison." },
  { t: "Icône", d: "Création reconnaissable de loin, qui traverse les décennies." },
  { t: "Métiers d'art", d: "Savoir-faire artisanaux rares : brodeur, plumassier, bottier, orfèvre…" },
  { t: "Monogramme", d: "Motif formé des initiales d'une Maison ou d'une personne." },
  { t: "Patine", d: "Changement de teinte et d'aspect qu'une matière prend avec le temps." },
  { t: "Petite main", d: "Couturière d'atelier de haute couture." },
  { t: "Piqûre sellier", d: "Couture réalisée à la main avec deux aiguilles, qui ne se défait pas." },
  { t: "Pleine fleur", d: "Cuir dont la surface naturelle est conservée : le plus noble." },
  { t: "Poinçon", d: "Marque gravée garantissant le titre d'un métal précieux." },
  { t: "Première d'atelier", d: "Responsable d'un atelier de couture, garante de l'exécution." },
  { t: "Prêt-à-porter", d: "Vêtements fabriqués en tailles standard, présentés en collections saisonnières." },
  { t: "Tourbillon", d: "Mécanisme horloger qui compense les effets de la gravité." },
  { t: "Tranche", d: "Bord d'un cuir coupé, poncé, teinté et ciré à la main." },
  { t: "Vermeil", d: "Argent recouvert d'une fine couche d'or." },
];

export const FAQ: { q: string; a: string }[] = [
  { q: "Comment récupérer mon attestation de formation ?", a: "Dans « Formations et certificats », chaque formation terminée propose son attestation de fin de formation et son certificat. Le bouton « Imprimer ou PDF » ouvre la page au format A4." },
  { q: "J'ai oublié de signer une demi-journée, que faire ?", a: "Signez depuis votre tableau de bord le jour même. Après la session, écrivez à votre formatrice depuis la messagerie : elle pourra contresigner une attestation de présence." },
  { q: "Le questionnaire de positionnement est-il noté ?", a: "Non. Il permet à la formatrice d'adapter le contenu à votre groupe. Vos réponses individuelles ne sont pas transmises à votre manager." },
  { q: "Qui voit mes résultats aux quiz ?", a: "Vous, votre formatrice et, de façon agrégée, la responsable formation de votre Maison. Le classement n'affiche que votre prénom et l'initiale de votre nom." },
  { q: "Comment demander un aménagement ?", a: "Utilisez le formulaire « Adapter ma formation » ci-dessous. Le référent handicap de Socrate vous répond sous 48 heures, en toute confidentialité." },
  { q: "Puis-je écouter les podcasts hors connexion ?", a: "L'application peut être installée sur votre téléphone. Les fiches et épisodes consultés restent disponibles." },
  { q: "À quoi sert l'évaluation à froid ?", a: "Trente jours après la formation, elle mesure ce que vous avez réellement mis en pratique. C'est une exigence de la certification Qualiopi." },
  { q: "Comment changer la langue de l'espace ?", a: "Dans « Préférences », choisissez français ou anglais. La navigation et les titres changent aussitôt." },
];

/* ---------- Collègues (fictifs) pour les défis ---------- */
export const COLLEAGUES = [
  { id: "julie", name: "Julie R.", boutique: "Place Vendôme", skill: 0.78 },
  { id: "thomas", name: "Thomas B.", boutique: "Saint-Honoré", skill: 0.66 },
  { id: "lea", name: "Léa V.", boutique: "Galeries", skill: 0.71 },
  { id: "hugo", name: "Hugo L.", boutique: "Montaigne", skill: 0.84 },
];

export const INTERESTS = ["Maroquinerie", "Haute joaillerie", "Horlogerie", "Parfum", "Haute couture", "Art contemporain", "Architecture", "Arts de la table", "Botanique", "Patrimoine", "Photographie", "Gastronomie"];
export const LANGS = ["Français", "Anglais", "Italien", "Espagnol", "Mandarin", "Japonais", "Arabe", "Allemand", "Russe", "Portugais", "Coréen"];
export const STYLES = [
  { id: "voir", label: "Voir", d: "Images, schémas, objets montrés. Vous retenez ce que vous avez vu." },
  { id: "ecouter", label: "Écouter", d: "Récits, podcasts, échanges. Vous retenez ce qu'on vous a raconté." },
  { id: "faire", label: "Faire", d: "Mises en situation, toucher les matières. Vous retenez ce que vous avez fait." },
  { id: "reflechir", label: "Réfléchir", d: "Lectures, prises de notes, synthèses. Vous retenez ce que vous avez formulé." },
];
