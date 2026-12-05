/* Contenus des nouvelles rubriques de la Socrate Academy.
   Tout est pédagogique, général et intemporel : personnes et Maisons inventées, aucun fait daté présenté comme une actualité,
   aucune donnée interne (identifiants, comptes, personnes réelles). */

/* ---------- Simulateur d'entretien ---------- */

export type QCat = "Motivation" | "La Maison" | "Le client" | "Mise en situation" | "Culture" | "Vous";
export interface IQ { id: string; cat: QCat; q: string; look: string }

export const INTERVIEW_QS: IQ[] = [
  { id: "m1", cat: "Motivation", q: "Pourquoi le luxe, et pourquoi maintenant ?", look: "Une raison personnelle et sincère, reliée à un geste, un souvenir ou un métier, pas à l'image du secteur." },
  { id: "m2", cat: "Motivation", q: "Qu'est-ce qui vous a donné envie de postuler chez nous plutôt qu'ailleurs ?", look: "Deux ou trois éléments précis sur la Maison : son histoire, ses ateliers, sa façon de recevoir." },
  { id: "m3", cat: "Motivation", q: "Où vous voyez-vous dans trois ans ?", look: "Une ambition réaliste, tournée vers l'apprentissage et la Maison, sans réciter un plan de carrière." },
  { id: "h1", cat: "La Maison", q: "Racontez-moi notre Maison comme si vous la présentiez à un client.", look: "Un récit court, incarné, avec un savoir-faire signature et une émotion, en moins d'une minute." },
  { id: "h2", cat: "La Maison", q: "Quelle pièce de nos collections choisiriez-vous de présenter, et pourquoi ?", look: "Un choix argumenté par la matière, le geste ou l'histoire, plutôt que par la tendance." },
  { id: "h3", cat: "La Maison", q: "Vous êtes passé(e) en boutique : qu'avez-vous remarqué ?", look: "De l'observation concrète : l'accueil, le rythme, la mise en scène, un détail qui vous a marqué." },
  { id: "c1", cat: "Le client", q: "Décrivez un moment où vous avez compris ce qu'un client ne disait pas.", look: "La méthode STAR : situation, tâche, action, résultat. L'écoute avant l'argument." },
  { id: "c2", cat: "Le client", q: "Un client hésite longuement entre deux pièces. Que faites-vous ?", look: "Des questions ouvertes sur l'usage et la personne, puis une recommandation posée. Jamais de pression." },
  { id: "c3", cat: "Le client", q: "Comment entretenir le lien avec un client après son achat ?", look: "Une attention personnalisée et mesurée, au bon moment, qui respecte sa discrétion." },
  { id: "c4", cat: "Le client", q: "Un client fidèle se montre mécontent d'une réparation. Comment réagissez-vous ?", look: "Écouter sans interrompre, reconnaître, proposer une solution concrète et un suivi personnel." },
  { id: "s1", cat: "Mise en situation", q: "Présentez-moi cet objet (un stylo, une montre, votre sac) en une minute.", look: "Découverte d'abord, puis matière, geste, usage, émotion. Un rythme calme." },
  { id: "s2", cat: "Mise en situation", q: "La boutique est pleine et trois clients vous attendent. Comment faites-vous ?", look: "Accueillir chacun d'un regard ou d'un mot, prioriser avec élégance, demander l'aide de l'équipe." },
  { id: "s3", cat: "Mise en situation", q: "Un client vous demande une remise. Que lui répondez-vous ?", look: "Un refus courtois qui revient à la valeur de la pièce et au service, sans gêne ni justification excessive." },
  { id: "s4", cat: "Mise en situation", q: "Un client étranger ne parle ni français ni anglais. Comment l'accueillez-vous ?", look: "Le sourire, le geste, l'objet qui parle, et la recherche d'un collègue ou d'un outil de traduction." },
  { id: "k1", cat: "Culture", q: "Quelle Maison, hors de notre univers, admirez-vous, et pour quelle raison ?", look: "Une culture large du luxe et la capacité à expliquer ce qui fait la singularité d'une Maison." },
  { id: "k2", cat: "Culture", q: "Qu'est-ce qui distingue, selon vous, le luxe du haut de gamme ?", look: "Le temps, la rareté, la transmission, la relation. Une réponse nuancée plutôt qu'une définition apprise." },
  { id: "k3", cat: "Culture", q: "Quel métier d'art aimeriez-vous voir de près, et pourquoi ?", look: "De la curiosité pour l'atelier et le geste, preuve que vous saurez le raconter." },
  { id: "y1", cat: "Vous", q: "Présentez-vous en deux minutes.", look: "Un fil conducteur clair, trois étapes, et une fin qui mène vers le poste." },
  { id: "y2", cat: "Vous", q: "Quel est le défaut que vos proches vous reprochent ?", look: "Un défaut réel, sans caricature, et ce que vous faites concrètement pour le corriger." },
  { id: "y3", cat: "Vous", q: "Racontez une erreur dont vous avez appris quelque chose.", look: "De l'honnêteté, une leçon claire, et ce que vous faites différemment depuis." },
  { id: "y4", cat: "Vous", q: "Avez-vous des questions pour nous ?", look: "Une ou deux questions sur la transmission, la formation des équipes ou l'atelier. Pas sur les avantages." },
];

export const CRITERIA = [
  { id: "structure", label: "Structure", hint: "Une introduction, un développement, une conclusion. On vous suit sans effort." },
  { id: "exemple", label: "Exemple concret", hint: "Une situation vécue, précise, plutôt qu'une généralité." },
  { id: "maison", label: "Connaissance de la Maison", hint: "Des éléments justes sur l'histoire, les savoir-faire, l'univers." },
  { id: "posture", label: "Posture et ton", hint: "Calme, sourire, vocabulaire choisi, pas de tic de langage." },
  { id: "ecoute", label: "Orientation client", hint: "Le client au centre, l'écoute avant l'argument." },
];

export const ROLES = ["Conseiller(ère) de vente", "Assistant(e) chef de produit", "Assistant(e) CRM", "Chargé(e) de formation retail", "Assistant(e) événementiel", "Visual merchandiser"];

/* ---------- Lettre de motivation guidée ---------- */

export const HOOKS = [
  { label: "Le souvenir", text: (m: string, u: string) => `Il y a des pièces que l'on n'oublie pas. La première fois que j'ai vu le travail de ${m}, j'ai compris que la ${u.toLowerCase()} pouvait raconter une histoire autant qu'elle orne.` },
  { label: "L'observation", text: (m: string) => `En poussant la porte de la boutique ${m}, j'ai d'abord remarqué le silence : un accueil sans hâte, un geste précis, une pièce présentée comme on présente une personne.` },
  { label: "Le métier", text: (m: string, _u: string, r: string) => `Être ${r.toLowerCase()}, c'est selon moi traduire un savoir-faire en émotion. C'est ce que je souhaite apprendre auprès des équipes de ${m}.` },
];
export const CLOSINGS = [
  "Je serais heureuse de vous exposer de vive voix ma motivation, et vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.",
  "Dans l'attente de vous rencontrer, je vous prie de croire, Madame, Monsieur, en l'assurance de ma considération respectueuse.",
  "Je me tiens à votre disposition pour un entretien et vous prie d'agréer, Madame, Monsieur, mes sincères salutations.",
];
export const QUALITIES = ["l'écoute", "le sens du détail", "la discrétion", "la curiosité", "la rigueur", "le goût de la transmission", "l'aisance multiculturelle", "la patience"];
export const ADMIRE = ["ses ateliers", "sa manière de recevoir", "la fidélité à son histoire", "l'audace de ses créations", "la transmission de ses savoir-faire", "son engagement pour les métiers d'art"];
export const UNIVERS = ["Joaillerie", "Haute couture", "Maroquinerie", "Horlogerie", "Parfum", "Vins et spiritueux", "Art de la table", "Hôtellerie"];
export const CLICHES = ["passionné", "dynamique", "motivé", "rêve depuis toujours", "n'hésitez pas", "polyvalent"];

/* ---------- Bible du stagiaire : les règles de travail chez Socrate, reformulées en modules ---------- */

export interface BibleMod { id: string; title: string; tag: string; intro: string; steps: string[]; rule?: string; code?: string }

export const BIBLE: BibleMod[] = [
  {
    id: "quotidien", tag: "Le quotidien", title: "Vos missions au quotidien",
    intro: "Une petite équipe, beaucoup de Maisons : votre rôle est d'abord de garder la boîte de réception et les projets en mouvement.",
    steps: [
      "Traiter les demandes entrantes, principalement par e-mail : répondre à ce qui relève de vous, préparer une proposition de réponse pour le reste.",
      "Faire des points réguliers avec la direction sur les messages à arbitrer : une liste courte, triée par urgence, plutôt qu'une série d'interruptions.",
      "Entre deux urgences, avancer un projet de fond : conception d'une formation, veille, support de présentation, book des méthodes d'animation.",
      "Tout document produit est rangé dans le dossier partagé, au bon endroit, avec un nom explicite et daté.",
    ],
    rule: "Une demande ne reste jamais sans réponse plus d'une journée ouvrée, même si la réponse est « je reviens vers vous ».",
  },
  {
    id: "projets", tag: "Projets de fond", title: "Les projets quand le calme revient",
    intro: "Les temps plus calmes servent à construire ce qui fera les formations de demain.",
    steps: [
      "Formation interculturelle de vente : lire un ouvrage de référence sur les différences culturelles, en extraire les notions utiles, les organiser en un document de travail.",
      "Scénario pédagogique : structurer la formation (objectifs, séquences, activités, évaluation) en s'inspirant des bonnes pratiques du secteur.",
      "Support de présentation au format neutre : construit pour être adapté en quelques minutes à la charte du client.",
      "Veille : tendances de la formation, méthodes pédagogiques, nouveaux outils, place de l'IA ; cartographie des acteurs du conseil et de la formation dans le luxe.",
      "Book des méthodes d'animation, et réflexion sur une nouvelle formation au management : format, déroulé, contenus.",
    ],
  },
  {
    id: "compta", tag: "Comptabilité", title: "La comptabilité du mois",
    intro: "Chaque mois, chaque opération du compte doit trouver sa catégorie et son justificatif dans le logiciel comptable.",
    steps: [
      "Ouvrir le relevé des opérations dans le logiciel comptable, avec les accès transmis par la direction.",
      "Pour chaque opération sans affectation, choisir la catégorie : transport, restaurant, hôtel, petit matériel et fournitures, livres et documentation, sous-traitance…",
      "Rattacher le justificatif (rechercher par montant, il est souvent déjà importé). S'il manque, le récupérer sur le site du fournisseur. Un justificatif est indispensable pour les achats importants.",
      "Ticket avec plusieurs taux de TVA (fréquent au restaurant) : répartir l'opération ligne par ligne, chaque montant avec son taux.",
      "Remboursement : renommer l'opération en la faisant commencer par « Remboursement ». Note de frais : la créer depuis la rubrique dédiée.",
      "Valider une première fois pour attacher la pièce, puis valider définitivement : plus aucune modification n'est possible ensuite.",
      "Exporter les documents et les ranger dans le dossier partagé Compta, par année puis par mois.",
    ],
    rule: "Tout le mois écoulé est validé avant le 7 du mois suivant. En cas de doute sur une catégorie, on demande avant de valider.",
  },
  {
    id: "affectations", tag: "Comptabilité", title: "Les bonnes affectations",
    intro: "Quelques repères pour les catégories qui reviennent souvent.",
    steps: [
      "Stagiaire au statut d'auto-entrepreneur, et autres prestataires indépendants : sous-traitance.",
      "Stagiaire avec convention de stage : charges de personnel.",
      "Intervenant qui anime une formation pour Socrate : formations.",
      "Achats en ligne : souvent petit matériel et fournitures, sauf les livres, qui ont leur propre rubrique.",
      "Quand le logiciel corrige un taux de TVA (il s'affiche en couleur), il a repris celui du justificatif : vérifiez-le.",
      "Pour les trajets et le carburant, appliquez la règle indiquée par l'expert-comptable et demandez en cas de doute.",
      "Dans le classement des factures scannées, gardez celles dont l'écriture comptable n'est pas encore arrivée.",
    ],
  },
  {
    id: "acces", tag: "Sécurité", title: "Les accès et mots de passe",
    intro: "Socrate travaille avec des Maisons qui attendent une discrétion absolue. Elle commence par les accès.",
    steps: [
      "Les accès aux outils sont transmis par la direction, de vive voix ou par un gestionnaire de mots de passe, jamais par e-mail ni par messagerie.",
      "On ne note jamais un mot de passe en clair dans un document, un carnet ou un support de formation.",
      "On utilise le compte Socrate pour les outils de l'Institut, jamais un compte personnel, et inversement.",
      "On ne crée pas de compte au nom de Socrate sans accord, et on ne contourne jamais les conditions d'un service.",
      "Ordinateur verrouillé dès que l'on quitte son poste ; documents clients jamais sur une clé personnelle.",
    ],
    rule: "Un doute sur un accès ? On demande. On ne devine pas, on ne partage pas.",
  },
  {
    id: "traduction", tag: "Outils", title: "Traduire un support",
    intro: "Un support traduit doit garder sa mise en page et la justesse du vocabulaire du luxe.",
    steps: [
      "Utiliser l'outil de traduction professionnelle retenu par Socrate, qui traduit directement les fichiers de présentation et les PDF en conservant la mise en page.",
      "Vérifier la taille du fichier avant l'envoi : ces outils limitent souvent à 10 ou 20 Mo. Si nécessaire, compresser le PDF.",
      "Relire entièrement : noms de Maisons, termes de métier (« conseiller de vente », « atelier »), formules de politesse.",
      "Faire valider la version traduite avant tout envoi à une Maison.",
    ],
  },
  {
    id: "ppt", tag: "Outils", title: "PowerPoint : police et masque",
    intro: "Deux gestes qui font gagner des heures sur un support de formation.",
    steps: [
      "Changer la police de tout un document : afficher l'onglet Développeur (Options › Personnaliser le ruban), ouvrir Visual Basic, Insérer › Module, coller la macro ci-dessous en remplaçant le nom de la police, puis l'exécuter.",
      "Pour ne remplacer qu'une police par une autre, adaptez la condition de la macro (tester le nom de la police actuelle avant de la changer).",
      "Enregistrer ensuite au format sans macros : la macro a déjà fait son travail, on accepte qu'elle soit retirée.",
      "Construire les supports sur le masque des diapositives, avec des espaces réservés : changer de charte devient l'affaire d'une minute.",
    ],
    code: `Sub ChangerPolice()
    Dim sld As Slide, shp As Shape, g As Shape
    For Each sld In ActivePresentation.Slides
        For Each shp In sld.Shapes
            If shp.HasTextFrame Then
                If shp.TextFrame.HasText Then shp.TextFrame.TextRange.Font.Name = "DM Sans"
            End If
            If shp.Type = msoGroup Then
                For Each g In shp.GroupItems
                    If g.HasTextFrame Then
                        If g.TextFrame.HasText Then g.TextFrame.TextRange.Font.Name = "DM Sans"
                    End If
                Next g
            End If
        Next shp
    Next sld
    MsgBox "Police remplacée dans tout le document.", vbInformation
End Sub`,
  },
  {
    id: "profils", tag: "Outils", title: "La roue d'équipe des profils",
    intro: "Certaines formations s'appuient sur un outil d'évaluation des profils comportementaux. La roue d'équipe montre la répartition d'un groupe.",
    steps: [
      "Se connecter à l'outil d'évaluation avec les accès transmis par la direction.",
      "Choisir la formation concernée dans la barre latérale.",
      "Ouvrir les rapports, puis la gestion des rapports, et choisir la roue d'équipe.",
      "Sélectionner les participants à faire apparaître, régler l'affichage, exporter pour le formateur.",
    ],
  },
  {
    id: "rdv", tag: "Outils", title: "Créer un lien de prise de rendez-vous",
    intro: "Pour que des participants ou des Maisons réservent un créneau sans échange d'e-mails.",
    steps: [
      "Se connecter à la suite bureautique avec le compte Socrate, et non avec un compte personnel.",
      "Ouvrir l'application de réservation, créer un nouvel espace et régler durée, délais et questions.",
      "Vérifier le fuseau horaire : une erreur ici décale tous les rendez-vous.",
      "Les disponibilités suivent l'agenda de la direction : vérifiez que rien ne vient bloquer la plage proposée.",
    ],
  },
  {
    id: "imprimante", tag: "Bureau", title: "Imprimer sans fil",
    intro: "L'imprimante du bureau est en Wi-Fi ; ordinateur et imprimante doivent être sur le même réseau.",
    steps: [
      "Sur Mac : Réglages › Imprimantes et scanners › Ajouter une imprimante ; elle apparaît dans la liste.",
      "Sur PC : Paramètres › Matériel › Imprimantes et scanners › Ajouter un appareil ; l'installation peut prendre un moment.",
      "Si elle n'apparaît pas, vérifier sur l'imprimante que le Wi-Fi et la connexion au routeur sont bien activés.",
      "Depuis un téléphone : sur l'imprimante, Wi-Fi Direct › commencer la configuration, choisir le système du téléphone, puis scanner le code affiché.",
    ],
  },
];

export const BIBLE_QUIZ = [
  { q: "La comptabilité du mois doit être validée…", options: ["Avant le 7 du mois suivant", "En fin d'année", "Quand on a le temps"], a: 0 },
  { q: "Un stagiaire au statut d'auto-entrepreneur s'affecte en…", options: ["Charges de personnel", "Sous-traitance", "Formations"], a: 1 },
  { q: "Un ticket de restaurant avec deux taux de TVA :", options: ["On garde le taux le plus élevé", "On répartit l'opération taux par taux", "On ne le saisit pas"], a: 1 },
  { q: "Un mot de passe vous est nécessaire. Vous…", options: ["Le demandez à la direction", "Le cherchez dans un document partagé", "Créez un nouveau compte"], a: 0 },
  { q: "Avant d'envoyer un support traduit à une Maison :", options: ["On l'envoie tel quel", "On le relit entièrement et on le fait valider", "On le compresse seulement"], a: 1 },
];

/* ---------- Onboarding J1 → J30 ---------- */

export interface OnStep { id: string; label: string; detail: string; href?: string }
export const ONBOARD: { when: string; title: string; steps: OnStep[] }[] = [
  { when: "J1", title: "Le premier jour", steps: [
    { id: "o1", label: "Signer la charte de confidentialité", detail: "Dans Mes documents.", href: "#stagiaire-documents" },
    { id: "o2", label: "Recevoir vos accès", detail: "Messagerie, dossier partagé, outils : transmis par la direction, jamais par e-mail." },
    { id: "o3", label: "Lire la Bible du stagiaire", detail: "Les règles de travail chez Socrate, module par module.", href: "academy:bible" },
    { id: "o4", label: "Déjeuner d'accueil avec l'équipe", detail: "Le premier rendez-vous, sans ordinateur." },
  ] },
  { when: "Semaine 1", title: "Comprendre la Maison Socrate", steps: [
    { id: "o5", label: "Parcourir le catalogue des formations", detail: "Programme par programme.", href: "#admin-catalogue" },
    { id: "o6", label: "Suivre la micro-formation « L'élégance à la française »", detail: "Ce que vivent les participants.", href: "#digital" },
    { id: "o7", label: "Découvrir la charte graphique", detail: "Couleurs, typographies, règles des supports.", href: "academy:charte" },
    { id: "o8", label: "Organiser votre boîte de réception", detail: "Dossiers par Maison, règles de tri, signature à la charte." },
  ] },
  { when: "Semaine 2", title: "Les premiers gestes", steps: [
    { id: "o9", label: "Mettre en place votre statut et votre facturation", detail: "Le guide pas à pas.", href: "academy:statut" },
    { id: "o10", label: "Préparer un support à la charte d'une Maison", detail: "Sur le masque, avec espaces réservés." },
    { id: "o11", label: "Assister à une session de formation", detail: "Observer l'animation, prendre des notes pour le book des méthodes." },
  ] },
  { when: "J15", title: "Le point d'étape", steps: [
    { id: "o12", label: "Point d'étape avec votre mentor", detail: "Ce qui va, ce qui manque, la suite.", href: "academy:mentorat" },
    { id: "o13", label: "Choisir votre projet de fond", detail: "Formation interculturelle, veille, book, management." },
  ] },
  { when: "Semaines 3 et 4", title: "Prendre sa place", steps: [
    { id: "o14", label: "Clôturer la comptabilité du mois", detail: "Avant le 7, tout validé." },
    { id: "o15", label: "Présenter l'avancée de votre projet", detail: "Dix minutes, cinq diapositives à la charte." },
    { id: "o16", label: "Émettre votre première facture à Socrate", detail: "En un clic depuis vos missions.", href: "#stagiaire-factures" },
  ] },
  { when: "J30", title: "Le premier mois", steps: [
    { id: "o17", label: "Rédiger votre rapport d'étonnement", detail: "Ce qui vous a surpris, ce que vous changeriez. Juste en dessous." },
    { id: "o18", label: "Obtenir le certificat « Fondamentaux du stagiaire »", detail: "Dans Certificats.", href: "academy:certificats" },
  ] },
];

/* ---------- Statut auto-entrepreneur et facturation (guide général) ---------- */

export const STATUT_STEPS = [
  { id: "s1", t: "Vérifier que le statut convient", d: "La micro-entreprise convient à une activité de prestation de services exercée en indépendant. Une convention de stage relève d'un autre cadre : demandez si vous hésitez." },
  { id: "s2", t: "Déclarer votre activité", d: "Sur le guichet unique des formalités d'entreprise, en ligne et gratuitement. Choisissez une activité de prestation de services (conseil, formation, assistance administrative)." },
  { id: "s3", t: "Recevoir votre numéro SIRET", d: "Il arrive en général sous quelques jours à quelques semaines. Il figurera sur toutes vos factures." },
  { id: "s4", t: "Créer votre espace Urssaf", d: "C'est là que vous déclarerez votre chiffre d'affaires, chaque mois ou chaque trimestre selon votre choix, même lorsqu'il est nul." },
  { id: "s5", t: "Ouvrir un compte dédié", d: "Un compte bancaire distinct pour votre activité facilite le suivi ; il est exigé au-delà d'un certain chiffre d'affaires." },
  { id: "s6", t: "Comprendre la TVA", d: "Sous le seuil de la franchise en base, vous ne facturez pas de TVA et indiquez la mention « TVA non applicable, article 293 B du CGI »." },
  { id: "s7", t: "Préparer votre modèle de facture", d: "Avec toutes les mentions obligatoires (la liste à droite). Numérotation continue, sans trou ni doublon." },
  { id: "s8", t: "Facturer Socrate chaque mois", d: "Depuis Mes factures : vos missions réalisées sont reprises, les mentions sont ajoutées, la facture part en un clic." },
  { id: "s9", t: "Déclarer et mettre de côté", d: "Déclarez le chiffre d'affaires encaissé et gardez une part de côté pour les cotisations, dont le taux en vigueur figure sur le site de l'Urssaf." },
];
export const MENTIONS = [
  "Le mot « Facture » et un numéro unique, chronologique",
  "La date d'émission",
  "Vos nom, prénom, adresse et la mention « EI » ou « Entrepreneur individuel »",
  "Votre numéro SIRET",
  "Le nom et l'adresse du client (Socrate Institute)",
  "La désignation précise de la prestation et sa date",
  "La quantité, le prix unitaire et le total",
  "La mention « TVA non applicable, article 293 B du CGI »",
  "La date ou le délai de paiement",
  "Les pénalités de retard et l'indemnité forfaitaire de recouvrement",
];

/* ---------- Revue culture luxe : des cahiers intemporels ---------- */

export interface Article { id: string; cahier: string; title: string; chapo: string; body: string[]; keep: string; q: { q: string; options: string[]; a: number } }
export const REVUE: Article[] = [
  { id: "temps", cahier: "Cahier I · Le temps", title: "L'éloge de la lenteur", chapo: "Pourquoi le luxe refuse l'urgence, et pourquoi ses clients le lui demandent.",
    body: ["Le temps est la première matière du luxe. Une pièce de haute joaillerie peut demander des centaines d'heures ; une cuvée attend des années avant d'être servie.", "Ce temps n'est pas une contrainte que l'on cache, c'est une preuve que l'on raconte. Le client n'achète pas seulement un objet, il achète les heures qui l'ont fait naître.", "En boutique, cette lenteur se traduit par un accueil qui ne presse pas, une présentation qui laisse respirer la pièce, un silence qui n'est jamais gênant."],
    keep: "Dire le temps qu'il a fallu est souvent plus fort que dire le prix.", q: { q: "En boutique, le temps de fabrication d'une pièce est :", options: ["Un détail technique à éviter", "Une preuve que l'on raconte", "Un argument de remise"], a: 1 } },
  { id: "rarete", cahier: "Cahier II · Le désir", title: "La rareté, une promesse et non un manque", chapo: "Limiter n'est pas priver : c'est donner de la valeur à l'attente.",
    body: ["La rareté naît de la matière (une pierre, une peau, un millésime), du geste (peu d'artisans maîtrisent une technique) ou du choix (une série limitée).", "Elle se raconte avec délicatesse : une liste d'attente se présente comme un privilège à venir, jamais comme un refus.", "Le conseiller qui sait expliquer d'où vient la rareté transforme l'attente en anticipation."],
    keep: "La rareté s'explique toujours par une origine : matière, geste ou choix.", q: { q: "Une liste d'attente se présente au client comme :", options: ["Un refus poli", "Un privilège à venir", "Une erreur de stock"], a: 1 } },
  { id: "geste", cahier: "Cahier III · Le geste", title: "La main qui raconte", chapo: "L'atelier est le cœur battant de la Maison, même quand le client ne le voit jamais.",
    body: ["Sertir, piquer, graver, plisser, assembler : chaque métier d'art a son vocabulaire et sa patience. Connaître trois gestes précis suffit à rendre une présentation vivante.", "Beaucoup de Maisons ouvrent leurs ateliers lors de journées dédiées ou les mettent en scène en boutique : ce sont des moments à vivre pour mieux raconter.", "Le geste relie le client à une personne réelle, l'artisan, et donne à l'objet une âme que l'industrie ne sait pas imiter."],
    keep: "Nommer un geste précis vaut mieux qu'un adjectif de plus.", q: { q: "Pour rendre une présentation vivante, il vaut mieux :", options: ["Multiplier les adjectifs", "Nommer un geste d'artisan précis", "Citer le prix d'emblée"], a: 1 } },
  { id: "hospitalite", cahier: "Cahier IV · Recevoir", title: "L'hospitalité à la française", chapo: "Recevoir un client comme on reçoit chez soi : l'art discret de l'attention.",
    body: ["L'hospitalité commence avant le premier mot : un regard, une porte tenue, un siège proposé. Elle se poursuit par l'écoute et se termine par un au revoir aussi soigné que l'accueil.", "Elle repose sur l'anticipation : un verre d'eau avant qu'on ne le demande, une housse pour la pluie, un nom retenu.", "Elle s'adapte à chaque culture : la distance, le tutoiement, le rythme de la conversation ne sont pas les mêmes partout."],
    keep: "L'au revoir compte autant que l'accueil.", q: { q: "L'hospitalité repose d'abord sur :", options: ["L'anticipation", "La rapidité", "Le discours commercial"], a: 0 } },
  { id: "heritage", cahier: "Cahier V · La mémoire", title: "Archives, patrimoine et transmission", chapo: "Les Maisons gardent leur passé pour mieux inventer la suite.",
    body: ["Dessins, registres de commandes, pièces anciennes : les archives sont une bibliothèque de formes où puisent les créateurs.", "Fondations, musées et expositions rendent ce patrimoine visible et rappellent que la Maison s'inscrit dans une histoire plus longue qu'une saison.", "Transmettre, c'est aussi former : apprentis, compagnons, écoles internes. Le luxe est un métier de passeurs."],
    keep: "Une archive n'est pas une nostalgie : c'est une source pour créer.", q: { q: "Les archives d'une Maison servent avant tout à :", options: ["Décorer la boutique", "Nourrir la création", "Justifier les prix"], a: 1 } },
  { id: "discretion", cahier: "Cahier VI · La retenue", title: "Le luxe qui ne se montre pas", chapo: "Le logo s'efface, la qualité parle : une constante plutôt qu'une mode.",
    body: ["Il existe depuis toujours un luxe de connaisseurs : des pièces sans signature visible, reconnaissables à la coupe, à la main du tissu, à la finition d'une couture.", "Ce luxe demande au conseiller une culture plus fine encore : il faut savoir montrer ce qui ne se voit pas.", "La discrétion vaut aussi pour la relation : ne jamais commenter un achat, ne jamais révéler un client."],
    keep: "Montrer ce qui ne se voit pas : la coupe, la matière, la finition.", q: { q: "Un client connu vient en boutique. Vous :", options: ["Le mentionnez sur les réseaux", "Restez d'une parfaite discrétion", "Prévenez vos proches"], a: 1 } },
];

/* ---------- Fiches métiers ---------- */

export interface Metier { id: string; title: string; family: string; mission: string; day: string[]; qualities: string[]; path: string; next: string; tags: string[] }
export const METIERS: Metier[] = [
  { id: "conseiller", title: "Conseiller(ère) de vente", family: "Boutique", mission: "Accueillir, comprendre, conseiller et fidéliser une clientèle internationale.", day: ["Briefing d'équipe et nouveautés", "Rendez-vous clients et accueil spontané", "Suivi des commandes et retouches", "Messages personnalisés aux clients fidèles"], qualities: ["Écoute", "Élégance", "Langues", "Mémoire des clients"], path: "Bac+2 à Bac+5, école de commerce ou de mode ; les langues comptent beaucoup.", next: "Conseiller senior, responsable de département, directeur de boutique.", tags: ["client", "terrain", "langues"] },
  { id: "directeur", title: "Directeur(rice) de boutique", family: "Boutique", mission: "Faire vivre la boutique comme une maison : équipe, clients, résultats.", day: ["Lecture des ventes de la veille", "Coaching des conseillers sur le terrain", "Rendez-vous avec les meilleurs clients", "Point avec le siège"], qualities: ["Leadership", "Sens du client", "Pilotage"], path: "Évolution depuis la vente ou parcours d'école de commerce.", next: "Direction régionale, direction retail.", tags: ["client", "management", "terrain"] },
  { id: "vm", title: "Visual merchandiser", family: "Image", mission: "Mettre en scène vitrines et boutiques pour raconter la saison.", day: ["Lecture des consignes du siège", "Installation d'une vitrine de nuit", "Réagencement des tables selon les ventes", "Photos de conformité"], qualities: ["Œil", "Précision", "Habileté manuelle"], path: "Écoles d'arts appliqués, de design ou d'architecture intérieure.", next: "Responsable visual merchandising, scénographe.", tags: ["création", "terrain"] },
  { id: "produit", title: "Chef(fe) de produit", family: "Siège", mission: "Construire une collection, du brief à la mise en boutique.", day: ["Analyse des ventes par référence", "Réunion avec le studio de création", "Point avec les ateliers sur les délais", "Préparation de la formation des équipes de vente"], qualities: ["Analyse", "Culture produit", "Coordination"], path: "École de commerce ou d'ingénieur, souvent après un stage en marketing.", next: "Responsable de catégorie, direction marketing.", tags: ["analyse", "création", "siège"] },
  { id: "crm", title: "Responsable relation client", family: "Siège", mission: "Faire en sorte que chaque client se sente reconnu, en boutique comme à distance.", day: ["Segmentation de la clientèle", "Conception d'un événement privé", "Formation des boutiques aux outils de suivi", "Mesure de la fidélité"], qualities: ["Rigueur", "Empathie", "Aisance avec les données"], path: "École de commerce, spécialisation marketing ou luxe.", next: "Direction de l'expérience client.", tags: ["client", "analyse", "siège"] },
  { id: "formation", title: "Chargé(e) de formation retail", family: "Transmission", mission: "Transmettre aux équipes la culture de la Maison et l'art de recevoir.", day: ["Animation d'une session en boutique", "Conception d'un module digital", "Observation de rendez-vous clients", "Bilan avec les directeurs de boutique"], qualities: ["Pédagogie", "Présence", "Culture de la Maison"], path: "Expérience de vente puis spécialisation, ou ingénierie pédagogique.", next: "Responsable formation, direction de l'académie interne.", tags: ["transmission", "terrain", "client"] },
  { id: "artisan", title: "Artisan d'art", family: "Atelier", mission: "Réaliser des pièces à la main, avec un geste transmis et perfectionné.", day: ["Préparation des matières", "Travail à l'établi", "Contrôle de qualité", "Transmission aux apprentis"], qualities: ["Patience", "Précision", "Humilité"], path: "CAP, brevet des métiers d'art, apprentissage auprès d'un maître.", next: "Chef d'atelier, meilleur ouvrier, formateur.", tags: ["création", "atelier"] },
  { id: "evenement", title: "Chargé(e) d'événementiel", family: "Image", mission: "Imaginer et orchestrer les moments qui font vivre la Maison : lancements, dîners, visites d'ateliers.", day: ["Repérage d'un lieu", "Point avec les prestataires", "Liste des invités avec la relation client", "Le soir, sur place, jusqu'au dernier invité"], qualities: ["Organisation", "Sang-froid", "Sens du détail"], path: "École de commerce, de communication ou d'événementiel.", next: "Responsable événementiel, direction de la communication.", tags: ["création", "client", "terrain"] },
  { id: "patrimoine", title: "Chargé(e) de patrimoine", family: "Transmission", mission: "Conserver, documenter et faire vivre les archives de la Maison.", day: ["Inventaire d'un fonds", "Recherche pour le studio de création", "Préparation d'une exposition", "Réponse aux demandes des boutiques"], qualities: ["Curiosité", "Rigueur", "Culture historique"], path: "Histoire de l'art, école du patrimoine, archivistique.", next: "Responsable du patrimoine, commissaire d'exposition.", tags: ["transmission", "analyse"] },
  { id: "achat", title: "Acheteur(se) et merchandiser", family: "Siège", mission: "Choisir la bonne pièce, pour la bonne boutique, en bonne quantité.", day: ["Analyse des stocks par boutique", "Sélection en showroom", "Négociation des quantités", "Arbitrages de réassort"], qualities: ["Analyse", "Intuition", "Négociation"], path: "École de commerce, spécialisation achats ou mode.", next: "Responsable merchandising, direction des achats.", tags: ["analyse", "siège"] },
];
export const MATCH_QS = [
  { q: "Une journée idéale se passe surtout…", opts: [["Avec des clients", "client"], ["À l'atelier ou en création", "création"], ["Avec des chiffres et des analyses", "analyse"], ["À transmettre à d'autres", "transmission"]] },
  { q: "On vous félicite le plus souvent pour…", opts: [["Votre écoute", "client"], ["Votre œil", "création"], ["Votre rigueur", "analyse"], ["Votre pédagogie", "transmission"]] },
  { q: "Vous préférez travailler…", opts: [["En boutique, sur le terrain", "terrain"], ["Au siège", "siège"], ["Dans un atelier", "atelier"], ["En animant une équipe", "management"]] },
  { q: "Ce qui vous rend fier(ère) :", opts: [["Un client qui revient", "client"], ["Une pièce réussie", "atelier"], ["Une décision juste", "analyse"], ["Quelqu'un qui progresse grâce à vous", "transmission"]] },
] as const;

/* ---------- Mentorat et événements (personnes inventées) ---------- */

export const MENTORS = [
  { id: "hd", first: "Hélène", last: "Darcourt", line: "Ancienne directrice de boutique en joaillerie", topics: ["Entretien en boutique", "Vente et clienteling"], slots: ["9h30", "11h00", "14h30"] },
  { id: "ab", first: "Antoine", last: "Bréval", line: "Formateur associé, art de recevoir", topics: ["Posture et présentation", "Préparer une animation"], slots: ["10h00", "15h00", "17h00"] },
  { id: "cl", first: "Clémence", last: "Lavigne", line: "Responsable relation client dans une Maison de mode", topics: ["CV et LinkedIn", "Métiers du siège"], slots: ["8h30", "12h30", "18h00"] },
  { id: "ym", first: "Yanis", last: "Moreau", line: "Indépendant depuis dix ans, conseil et formation", topics: ["Statut et facturation", "Organiser son activité"], slots: ["9h00", "13h30", "16h30"] },
];

export const EVENTS = [
  { id: "ev1", t: "Masterclass : raconter une pièce", kind: "Masterclass", d: "Une heure pour apprendre à présenter un objet par la matière, le geste et l'émotion.", inDays: 6, time: "18h30", dur: 60, place: "En ligne", seats: 24 },
  { id: "ev2", t: "Visite d'un atelier de maroquinerie", kind: "Visite", d: "Une demi-journée dans un atelier partenaire, au plus près des gestes.", inDays: 13, time: "9h30", dur: 180, place: "Paris (adresse communiquée aux inscrits)", seats: 10 },
  { id: "ev3", t: "Atelier CV et lettre", kind: "Atelier", d: "Relecture collective et conseils individuels, avec un recruteur du secteur.", inDays: 9, time: "12h30", dur: 90, place: "Bureaux Socrate", seats: 12 },
  { id: "ev4", t: "Café des stagiaires", kind: "Rencontre", d: "Un moment entre promotions pour partager les bonnes pratiques et les projets.", inDays: 3, time: "9h00", dur: 45, place: "Bureaux Socrate", seats: 20 },
  { id: "ev5", t: "Simulation d'entretien en public", kind: "Atelier", d: "Trois volontaires, un jury bienveillant, et des retours utiles à tous.", inDays: 20, time: "17h00", dur: 90, place: "En ligne", seats: 30 },
];

/* ---------- Charte graphique ---------- */

export const PALETTE = [
  { id: "warm", name: "Warm grey", hex: "#F1F0E9", use: "Les surfaces, les cartes, les encadrés." },
  { id: "sand", name: "Sandy white", hex: "#F9F8F0", use: "Le fond des pages et des diapositives." },
  { id: "latte", name: "Latte", hex: "#DCBFAA", use: "L'unique accent : un filet, un chiffre, un repère." },
  { id: "clatte", name: "Clear latte", hex: "#E3D3C5", use: "Les fonds de mise en avant, plus doux que le latte." },
  { id: "ink", name: "Charcoal", hex: "#252525", use: "Le texte et les traits. Jamais de noir pur." },
];
export const CHARTE_RULES = [
  { ok: true, t: "Couleurs à plat, sans dégradé ni ombre portée." },
  { ok: true, t: "Un seul accent latte par diapositive." },
  { ok: true, t: "Lettrine en Pinyon Script sur la première lettre d'un titre, jamais sur une phrase entière." },
  { ok: true, t: "Titres en DM Sans léger, texte courant en Arial." },
  { ok: true, t: "Illustrations au trait fin, dans une arche." },
  { ok: false, t: "Pas de photos de banque d'images ni d'icônes génériques." },
  { ok: false, t: "Pas plus de six lignes de texte par diapositive." },
  { ok: false, t: "Pas de logo de Maison cliente redessiné : on importe le sien." },
];
export const CHARTE_QUIZ = [
  { q: "Le fond d'une diapositive Socrate est :", options: ["Sandy white #F9F8F0", "Blanc pur", "Un dégradé latte"], a: 0 },
  { q: "La police des titres :", options: ["Pinyon Script", "DM Sans", "Times"], a: 1 },
  { q: "Le latte sert :", options: ["De fond à toutes les diapositives", "D'unique accent", "De couleur de texte"], a: 1 },
  { q: "La lettrine se pose :", options: ["Sur la première lettre d'un titre", "Sur tout le titre", "Sur chaque puce"], a: 0 },
];

/* ---------- Certificats ---------- */

export const CERTS = [
  { id: "fondamentaux", title: "Fondamentaux du stagiaire", line: "Onboarding du premier mois et règles de travail de Socrate" },
  { id: "entretien", title: "Prêt(e) pour l'entretien", line: "Simulations d'entretien en Maison, CV et lettre à la charte" },
  { id: "culture", title: "Culture du luxe", line: "Revue culture luxe, fiches culture, métiers et vocabulaire" },
  { id: "charte", title: "Ambassadeur de la charte", line: "Charte graphique Socrate et supports de présentation" },
];
