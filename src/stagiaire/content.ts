/* Contenus internes de l'espace équipe Socrate (#stagiaire).
   Copiés depuis src/academy/content.ts (Bible, statut, charte) puis adaptés à l'équipe interne :
   l'Academy est désormais l'école grand public, ces règles de travail vivent ici. Données fictives. */

export interface BibleMod { id: string; title: string; tag: string; intro: string; steps: string[]; rule?: string; code?: string }

const BIBLE_BASE: BibleMod[] = [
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


export const STATUT_STEPS = [
  { id: "s1", t: "Vérifier que le statut convient", d: "La micro-entreprise convient à une activité de prestation de services exercée en indépendant. Une convention de stage relève d'un autre cadre : demandez si vous hésitez." },
  { id: "s2", t: "Déclarer votre activité", d: "Sur le guichet unique des formalités d'entreprise, en ligne et gratuitement. Choisissez une activité de prestation de services (conseil, formation, assistance administrative)." },
  { id: "s3", t: "Recevoir votre numéro SIRET", d: "Il arrive en général sous quelques jours à quelques semaines. Il figurera sur toutes vos factures." },
  { id: "s4", t: "Créer votre espace Urssaf", d: "C'est là que vous déclarerez votre chiffre d'affaires, chaque mois ou chaque trimestre selon votre choix, même lorsqu'il est nul." },
  { id: "s5", t: "Ouvrir un compte dédié", d: "Un compte bancaire distinct pour votre activité facilite le suivi ; il est exigé au-delà d'un certain chiffre d'affaires." },
  { id: "s6", t: "Comprendre la TVA", d: "Sous le seuil de la franchise en base, vous ne facturez pas de TVA et indiquez la mention « TVA non applicable, article 293 B du CGI »." },
  { id: "s7", t: "Préparer votre modèle de facture", d: "Avec toutes les mentions obligatoires (la liste à droite). Numérotation continue, sans trou ni doublon." },
  { id: "s8", t: "Facturer Socrate chaque mois", d: "Depuis Temps et facture : vos heures du mois sont reprises, les mentions sont ajoutées, la facture part en un clic." },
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


/* Modules propres à l'équipe : le ton, le parcours d'une session, les outils. */
const BIBLE_TEAM: BibleMod[] = [
  {
    id: "ton", tag: "Le ton Socrate", title: "Écrire comme Socrate",
    intro: "Une Maison reconnaît Socrate à sa manière d'écrire autant qu'à ses supports. Le ton est sobre, précis, chaleureux sans familiarité.",
    steps: [
      "On vouvoie toujours les Maisons, les participants et les formateurs ; on se tutoie entre nous si l'on veut, jamais en copie d'un client.",
      "Des phrases courtes, un seul sujet par e-mail, l'objet dit tout (« Session du 9 décembre · liste des participants »).",
      "Pas de point d'exclamation, pas d'emoji, pas de majuscules pour insister. Le mot juste suffit.",
      "On écrit « Maison » avec une majuscule, on cite le nom exact du programme et la date complète.",
      "La signature est celle de Socrate : prénom, fonction, Socrate Institute, aucun visuel ajouté.",
      "Toute réponse à une Maison passe par la relecture de Pauline tant qu'elle ne vous a pas dit l'inverse.",
    ],
    rule: "Relire à voix haute avant d'envoyer : si une phrase vous essouffle, elle est trop longue.",
  },
  {
    id: "process", tag: "Process", title: "De la demande à l'attestation",
    intro: "Toute formation suit le même chemin. Chaque étape laisse une preuve, rangée pour Qualiopi.",
    steps: [
      "Demande entrante : on qualifie (Maison, public, nombre, dates, langue) et on la remonte à Pauline le jour même.",
      "Proposition et devis : composés dans la plateforme, à la charte, relus par Pauline avant envoi.",
      "Convention et programme : signés en ligne par la Maison ; le questionnaire de positionnement part aux participants.",
      "Logistique : salle, traiteur, matériel, hôtel du formateur, cochés dans la fiche session.",
      "Convocations à J-10, rappel à J-2, émargement électronique le jour J, évaluation à chaud en fin de session.",
      "Après : attestations, évaluation à froid à J+60, compte rendu à la Maison, facture.",
    ],
    rule: "Une étape non tracée est une étape non faite, aux yeux d'un auditeur Qualiopi.",
  },
  {
    id: "outils-equipe", tag: "Outils", title: "Les outils de l'équipe",
    intro: "Peu d'outils, bien tenus. Tous passent par le compte Socrate.",
    steps: [
      "La plateforme Socrate : sessions, Maisons, documents, factures, et cet espace pour votre travail quotidien.",
      "La messagerie et l'agenda partagés : les rendez-vous de Pauline y sont à jour, consultez-les avant de proposer un créneau.",
      "Le dossier partagé : un dossier par Maison, un sous-dossier par session, des noms de fichiers datés (AAAA-MM-JJ).",
      "Le logiciel comptable : relevé, affectations, justificatifs, notes de frais.",
      "L'outil de traduction professionnelle et l'outil d'évaluation des profils : accès transmis par Pauline.",
    ],
  },
];

export const BIBLE: BibleMod[] = [...BIBLE_BASE.slice(0, 1), ...BIBLE_TEAM, ...BIBLE_BASE.slice(1)];

export const BIBLE_QUIZ_TEAM = [
  ...BIBLE_QUIZ,
  { q: "Dans un e-mail à une Maison, on écrit…", options: ["Avec des points d'exclamation pour l'enthousiasme", "Court, vouvoyé, sans emoji", "Comme à un ami"], a: 1 },
];

/* ---------- Onboarding J1 → J30 (interne) ---------- */

export interface OnStep { id: string; label: string; detail: string; href?: string }
export const ONBOARD: { when: string; title: string; steps: OnStep[] }[] = [
  { when: "J1", title: "Le premier jour", steps: [
    { id: "o1", label: "Signer la clause de confidentialité", detail: "Dans Mes documents, avant tout accès aux dossiers des Maisons.", href: "#stagiaire-documents" },
    { id: "o2", label: "Recevoir votre ordinateur et vos accès", detail: "Messagerie, dossier partagé, outils : transmis par Pauline, jamais par e-mail." },
    { id: "o3", label: "Lire la Bible du stagiaire", detail: "Les règles de travail chez Socrate, module par module.", href: "#stagiaire-bible" },
    { id: "o4", label: "Petit-déjeuner d'accueil avec l'équipe", detail: "Le premier rendez-vous, sans ordinateur." },
  ] },
  { when: "Semaine 1", title: "Comprendre la Maison Socrate", steps: [
    { id: "o5", label: "Parcourir le catalogue des formations", detail: "Programme par programme, dans la base de connaissances.", href: "#stagiaire-outils" },
    { id: "o6", label: "Suivre la micro-formation « L'élégance à la française »", detail: "Ce que vivent les participants.", href: "#digital" },
    { id: "o7", label: "Découvrir la charte graphique", detail: "Couleurs, typographies, règles des supports, atelier de diapositives.", href: "#stagiaire-charte" },
    { id: "o8", label: "Organiser votre boîte de réception", detail: "Dossiers par Maison, règles de tri, signature à la charte." },
  ] },
  { when: "Semaine 2", title: "Les premiers gestes", steps: [
    { id: "o9", label: "Remplir votre feuille de temps", detail: "Chaque jour, en fin de journée : elle fait votre facture ou votre relevé du mois.", href: "#stagiaire-temps" },
    { id: "o10", label: "Préparer un support à la charte d'une Maison", detail: "Sur le masque, avec espaces réservés." },
    { id: "o11", label: "Assister à une session de formation", detail: "Observer l'animation, prendre des notes pour le book des méthodes.", href: "#stagiaire" },
  ] },
  { when: "J15", title: "Le point d'étape", steps: [
    { id: "o12", label: "Entretien d'intégration avec Pauline", detail: "Ce qui va, ce qui manque, vos objectifs.", href: "#stagiaire-suivi" },
    { id: "o13", label: "Choisir votre projet de fond", detail: "Formation interculturelle, veille, book des méthodes, management.", href: "#stagiaire-missions" },
  ] },
  { when: "Semaines 3 et 4", title: "Prendre sa place", steps: [
    { id: "o14", label: "Clôturer la comptabilité du mois", detail: "Avant le 7, tout validé." },
    { id: "o15", label: "Présenter l'avancée de votre projet", detail: "Dix minutes, cinq diapositives à la charte.", href: "#stagiaire-charte" },
    { id: "o16", label: "Envoyer votre première facture ou votre relevé", detail: "Depuis votre feuille de temps, en un clic.", href: "#stagiaire-temps" },
  ] },
  { when: "J30", title: "Le premier mois", steps: [
    { id: "o17", label: "Rédiger votre rapport d'étonnement", detail: "Ce qui vous a surpris, ce que vous changeriez.", href: "#stagiaire-suivi" },
    { id: "o18", label: "Faire le bilan du mois avec Pauline", detail: "Auto-évaluation envoyée avant l'entretien.", href: "#stagiaire-suivi" },
  ] },
];

/* Le premier jour, heure par heure (structure inspirée du rétroplanning d'accueil). */
export const FIRST_DAYS = [
  { day: "Jour 1", slots: [
    { h: "9h00", t: "Petit-déjeuner d'accueil", d: "Avec Pauline et l'équipe présente." },
    { h: "10h00", t: "Présentation de Socrate Institute", d: "Création, projets, équipe, stratégie ; le site, la plaquette, le réseau." },
    { h: "12h00", t: "Déjeuner", d: "" },
    { h: "13h30", t: "Présentation de l'équipe", d: "Qui fait quoi : les missions de chacun." },
    { h: "14h30", t: "Vos missions", d: "Votre fiche de poste, ce que l'on attend de vous, les premiers dossiers." },
    { h: "15h30", t: "Remise de l'ordinateur et des accès", d: "En main propre, avec la Bible du stagiaire." },
  ] },
  { day: "Jour 2", slots: [
    { h: "10h00", t: "Lecture de fond", d: "L'ouvrage de référence sur les différences culturelles, carnet ouvert." },
    { h: "12h30", t: "Déjeuner", d: "" },
    { h: "14h00", t: "Premier dossier accompagné", d: "Une vraie demande entrante, traitée à deux." },
  ] },
];
