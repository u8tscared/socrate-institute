/* Contenu réel de Socrate Institute, tiré de son offre 2025-2026, du Trainee book Culture Luxe
   et de ses quiz. Généré depuis les documents du dossier Socrate ; aucune donnée client. */

export type QSource = { label: string; url?: string };
export type Question =
  | { type: "choice"; q: string; options: string[]; answer: number; fact: string; source: QSource }
  | { type: "truefalse"; q: string; answer: boolean; fact: string; source: QSource }
  | { type: "order"; q: string; items: string[]; fact: string; source: QSource }
  | { type: "match"; q: string; pairs: [string, string][]; fact: string; source: QSource }
  | { type: "estimate"; q: string; min: number; max: number; step: number; answer: number; unit: string; fact: string; source: QSource };
export type Quiz = { id: string; title: string; theme: string; questions: Question[] };
export type Offer = { id: string; title: string; family: string; pitch: string; duration: string; format: string; audience: string; objectives: string[]; modules: string[] };

const DATA = {
 "catalogue": [
  {
   "id": "culture-luxe",
   "title": "Culture Luxe",
   "family": "Culture luxe",
   "pitch": "Un concentré de repères pour gagner immédiatement en crédibilité dans l'industrie du luxe.",
   "duration": "2 jours",
   "format": "Présentiel, quiz interactifs, retail safari",
   "audience": "Toute personne rejoignant l'industrie du luxe",
   "objectives": [
    "Comprendre les origines, les grandes tendances et les défis du marché du luxe",
    "Analyser la structure et les dynamiques de la Mode, des Parfums & Cosmétiques, de l'Horlogerie & Joaillerie",
    "Développer sa culture produit et connaître la contribution de designers emblématiques"
   ],
   "modules": [
    "Comprendre l'industrie : des origines aux icônes d'aujourd'hui",
    "Analyser les univers et les acteurs clés",
    "Retail safari avec grille d'analyse",
    "Portraits de créateurs",
    "Enjeux 2030 : IA, développement durable, générations XYZ"
   ]
  },
  {
   "id": "intelligence-image-marque",
   "title": "L'intelligence de l'image de marque (Marketer Killer)",
   "family": "Culture luxe",
   "pitch": "Une grande marque ne s'impose pas par un slogan facile : elle se découvre comme si elle avait toujours été là.",
   "duration": "2 à 4 jours (proposition détaillée : 2 jours / 14 h)",
   "format": "Présentiel, ateliers, rencontres d'experts, 8 à 16 participants",
   "audience": "Marketing, communication, visual merchandising, architecture retail, département Image",
   "objectives": [
    "Construire une narration de marque efficace et différenciante",
    "Maîtriser la lecture sémiotique des signes de marque",
    "Concevoir et formaliser un style de marque cohérent (ton, visuel, rituels)",
    "Situer l'évolution des codes de mode pour inspirer les décisions de style"
   ],
   "modules": [
    "Storytelling : fabriquer l'évidence de la marque (atelier Brand Story Canvas)",
    "Sémiotique : lire et piloter les signes (Semiotic Audit)",
    "Maîtrise du style et construction des codes (Codebook express)",
    "Histoire de la mode : de l'héritage à la modernité (workshop Heritage to future)"
   ]
  },
  {
   "id": "etiquette-francaise",
   "title": "Étiquette à la française",
   "family": "Savoir-être",
   "pitch": "Un langage discret, un jeu de nuances : dire sans dire, faire sans montrer.",
   "duration": "2 jours (14 h)",
   "format": "Présentiel, mises en situation, jeux de rôle",
   "audience": "Grands vendeurs, hôtellerie, réception, conciergerie, accueil de clientèle internationale",
   "objectives": [
    "Maîtriser les codes essentiels de l'étiquette à la française",
    "Développer une posture élégante et confiante",
    "Entretenir une conversation raffinée avec des clients internationaux",
    "Gérer avec tact les situations délicates"
   ],
   "modules": [
    "L'art de l'accueil et de la première impression",
    "La conversation élégante et le small talk",
    "Les codes de table et de service",
    "Le raffinement dans les détails et les situations délicates"
   ]
  },
  {
   "id": "elegance-codes",
   "title": "L'élégance à la française : les codes",
   "family": "Savoir-être",
   "pitch": "Ce que les grandes Maisons attendent de chacun, sans jamais l'écrire.",
   "duration": "Micro-formation",
   "format": "Micro-formation (support de présentation)",
   "audience": "Personnel de contact et équipes en Maison",
   "objectives": [
    "Découvrir cinq codes d'une même grammaire de l'élégance",
    "Appliquer retenue, maintien, verbe, geste et attention au quotidien"
   ],
   "modules": [
    "La Retenue",
    "Le Maintien",
    "Le Verbe",
    "Le Geste",
    "L'Attention"
   ]
  },
  {
   "id": "selling-across-cultures",
   "title": "Selling across Cultures",
   "family": "Vente",
   "pitch": "L'art de la vente, réinventé par la compréhension des cultures.",
   "duration": "1 journée (programme détaillé sur 2 jours) + kit e-learning",
   "format": "Présentiel, rôle plays, e-learning",
   "audience": "Toute personne amenée à négocier ou vendre dans un contexte interculturel",
   "objectives": [
    "Appréhender les mécanismes derrière l'acte d'achat",
    "Maîtriser les outils d'analyse interculturelle (Hofstede, Culture Map d'Erin Meyer)",
    "Adapter son discours et sa posture selon les codes culturels"
   ],
   "modules": [
    "Décoder les cultures",
    "Créer la relation",
    "Maîtriser les situations de vente complexes",
    "Vers l'excellence relationnelle",
    "Kit de survie interculturel (e-learning)"
   ]
  },
  {
   "id": "fondamentaux-management",
   "title": "Les fondamentaux du management (Vibrant Management)",
   "family": "Management",
   "pitch": "Faire grandir, orienter, décider avec clarté : transformer la pression en énergie, les tensions en dialogue.",
   "duration": "2 jours",
   "format": "Présentiel, autodiagnostic, études de cas",
   "audience": "Managers qui prennent une équipe ou veulent affirmer leur posture",
   "objectives": [
    "Développer une posture alignée, authentique et crédible",
    "Déployer des leviers managériaux avancés",
    "Décider et influencer avec clarté dans l'incertitude"
   ],
   "modules": [
    "Incarner une posture crédible (Executive Presence)",
    "Maîtriser les dynamiques collectives",
    "Transmettre et faire grandir (70-20-10, feedforward)",
    "Angle manager artisan : posture, pression, transmission, décision"
   ]
  },
  {
   "id": "fantastic-leadership",
   "title": "Fantastic Leadership",
   "family": "Management",
   "pitch": "Un leadership inspirant, ancré dans la connaissance de soi et la compréhension des autres.",
   "duration": "2 jours",
   "format": "Présentiel, questionnaires DISC et WPMOT",
   "audience": "Managers expérimentés",
   "objectives": [
    "Renforcer sa posture de leader et son assertivité",
    "Développer son intelligence émotionnelle",
    "Améliorer l'impact de sa communication grâce au DISC"
   ],
   "modules": [
    "Affirmer son leadership et son assertivité",
    "Cerveau et émotions",
    "Les 6 catégories de motivations",
    "Décrypter les comportements avec le DISC",
    "Plan d'action"
   ]
  },
  {
   "id": "mastering-emotional-intelligence",
   "title": "Mastering Emotional Intelligence",
   "family": "Management",
   "pitch": "Devenir plus lucide : reconnaître ses ressorts invisibles et reprendre la main.",
   "duration": "2 jours",
   "format": "Présentiel, questionnaire EQ-i, étude de cas",
   "audience": "Professionnels de tous niveaux",
   "objectives": [
    "Développer une conscience émotionnelle pour mieux gérer ses réactions",
    "Favoriser une collaboration efficace",
    "Mettre l'intelligence émotionnelle au service de sa performance"
   ],
   "modules": [
    "Explorer l'anatomie des émotions",
    "Se servir de la puissance des émotions pour avancer",
    "Décoder les émotions pour instaurer la confiance"
   ]
  },
  {
   "id": "project-management-1",
   "title": "The art of project management (niveau 1)",
   "family": "Management",
   "pitch": "Les fondamentaux de la gestion de projet, avec méthodes et outils concrets.",
   "duration": "3 jours",
   "format": "Présentiel, études de cas, jeux de rôle",
   "audience": "Toute personne amenée à piloter ou contribuer à un projet",
   "objectives": [
    "Comprendre le processus global d'un projet, les parties prenantes et les rôles",
    "Fournir des méthodologies et des outils pour structurer son projet"
   ],
   "modules": [
    "Comprendre et lancer un projet",
    "Structurer et donner un cadre",
    "Piloter l'avancement et communiquer",
    "Animer l'équipe et fédérer"
   ]
  },
  {
   "id": "project-management-2",
   "title": "The art of project management (niveau 2)",
   "family": "Management",
   "pitch": "Renforcer son impact de chef de projet face aux crises et aux enjeux stratégiques.",
   "duration": "3 jours",
   "format": "Présentiel, études de cas, jeux de rôle",
   "audience": "Chefs de projet confrontés à l'incertitude",
   "objectives": [
    "Gérer l'incertitude dans un environnement exigeant",
    "Décider et résoudre les problèmes en situation de crise",
    "S'auto-manager et accompagner les autres sous pression"
   ],
   "modules": [
    "Maîtriser les cycles et outils de pilotage",
    "Manager dans l'incertitude",
    "Résoudre les problèmes complexes",
    "Se gérer soi-même et gérer les autres dans la crise"
   ]
  },
  {
   "id": "marketing-digital",
   "title": "Marketing digital",
   "family": "Vente",
   "pitch": "Avant la boutique, après la boutique : le digital prépare, accompagne et prolonge l'expérience physique.",
   "duration": "À définir",
   "format": "Formation",
   "audience": "Équipes des Maisons de luxe",
   "objectives": [
    "Faire du digital un amplificateur de l'expérience client"
   ],
   "modules": [
    "Omnicanalité",
    "Clienteling digital",
    "Hyperpersonnalisation",
    "Social commerce",
    "Intelligence artificielle"
   ]
  },
  {
   "id": "incarner-sa-parole",
   "title": "Incarner sa parole",
   "family": "Savoir-être",
   "pitch": "La voix, le souffle et le corps deviennent les vecteurs d'un récit qui laisse une empreinte.",
   "duration": "À définir",
   "format": "Accompagnement",
   "audience": "Celles et ceux qui souhaitent incarner leur parole avec justesse, confiance et impact",
   "objectives": [
    "Installer une présence et donner du relief à ses mots"
   ],
   "modules": [
    "Voix",
    "Souffle",
    "Corps",
    "Storytelling"
   ]
  },
  {
   "id": "sur-mesure",
   "title": "Formation sur-mesure",
   "family": "Sur-mesure",
   "pitch": "Chaque maison possède une identité propre : nous concevons des expériences d'apprentissage entièrement personnalisées.",
   "duration": "À définir",
   "format": "Séminaires, formations people, lancements produits, team building",
   "audience": "Organisations qui recherchent l'excellence dans le détail",
   "objectives": [
    "Répondre à des enjeux spécifiques",
    "Accompagner durablement le développement"
   ],
   "modules": [
    "Cadrage et entretiens exploratoires",
    "Conception sur-mesure",
    "Animation",
    "Ancrage du changement"
   ]
  },
  {
   "id": "conseil-raison-etre",
   "title": "Conseil : raison d'être et vision",
   "family": "Sur-mesure",
   "pitch": "Définir la raison d'être, établir une vision claire et construire une feuille de route.",
   "duration": "À définir avec le client",
   "format": "Mission de conseil, séminaire",
   "audience": "Équipes dirigeantes",
   "objectives": [
    "Aligner les parties prenantes",
    "Construire une trajectoire partagée"
   ],
   "modules": [
    "Cadrage de la mission",
    "Réalisation (entretiens, ateliers)",
    "Restitution et feuille de route"
   ]
  },
  {
   "id": "conseil-marque-experience",
   "title": "Conseil : marque et expérience client",
   "family": "Expérience",
   "pitch": "Définir les codes de la marque, un storytelling inspirant, et scénariser les moments clés (selling ceremony, lancement produit).",
   "duration": "À définir avec le client",
   "format": "Mission de conseil",
   "audience": "Maisons et organisations",
   "objectives": [
    "Rendre les promesses tangibles",
    "Structurer une offre efficace et désirable"
   ],
   "modules": [
    "Codes de marque",
    "Storytelling",
    "Offre",
    "Scénarisation des moments clés"
   ]
  },
  {
   "id": "conseil-attractivite-rh",
   "title": "Conseil : attractivité RH",
   "family": "Expérience",
   "pitch": "Construire une promesse employeur différenciante et un parcours collaborateur clair.",
   "duration": "À définir avec le client",
   "format": "Mission de conseil",
   "audience": "Directions RH et dirigeants",
   "objectives": [
    "Faire rayonner la marque depuis l'intérieur"
   ],
   "modules": [
    "Promesse employeur",
    "Parcours collaborateur"
   ]
  },
  {
   "id": "selling-ceremony",
   "title": "Selling ceremony (création)",
   "family": "Expérience",
   "pitch": "Concevoir la cérémonie de vente : storytelling, argumentaire et rituel.",
   "duration": "Mission en 2 phases",
   "format": "Conseil puis formation",
   "audience": "Vendeurs et direction",
   "objectives": [
    "Formaliser le storytelling et l'argumentaire",
    "Concevoir la cérémonie de vente",
    "S'approprier la cérémonie"
   ],
   "modules": [
    "Phase 1 : conseil",
    "Phase 2 : formation culture luxe et appropriation"
   ]
  },
  {
   "id": "onboarding-parcours",
   "title": "Parcours d'onboarding worldwide",
   "family": "Expérience",
   "pitch": "Refonte du parcours digital, induction day, welcome pack et écriture d'un livre.",
   "duration": "2 ans (référence)",
   "format": "Conseil, e-learning, communication interne",
   "audience": "Collaborateurs d'une Maison",
   "objectives": [
    "Intégrer les nouveaux arrivants à grande échelle"
   ],
   "modules": [
    "Guidebook",
    "Mini-séries sur l'histoire de la maison",
    "Induction day",
    "E-learning",
    "Plan de communication"
   ]
  },
  {
   "id": "disc-wpmot",
   "title": "Séminaire DISC & drivers de motivation",
   "family": "Management",
   "pitch": "Décoder son interlocuteur et révéler ses moteurs de motivation.",
   "duration": "1 journée",
   "format": "Séminaire d'équipe, tests DISC / WPMOT",
   "audience": "Équipes de direction, équipes fusionnées",
   "objectives": [
    "Fluidifier la communication en équipe",
    "Maîtriser les fondements du DISC"
   ],
   "modules": [
    "Passation des tests",
    "Présentation de l'outil",
    "Débrief collectif"
   ]
  },
  {
   "id": "reconnexion",
   "title": "(Re)connexion",
   "family": "Expérience",
   "pitch": "Réintégrer une collaboratrice après un congé maternité (idée en développement).",
   "duration": "Avant (M-1), pendant (atelier 3h), après (M+1)",
   "format": "Atelier format Tea Time",
   "audience": "Collaboratrices, RH, managers",
   "objectives": [
    "Redonner confiance et faciliter la reprise",
    "Réduire le turnover"
   ],
   "modules": [
    "Autodiagnostic",
    "Atelier de 3h avec experts",
    "Checklists collaboratrice et RH",
    "Petit-déjeuner de retour"
   ]
  },
  {
   "id": "le-cercle",
   "title": "Le Cercle",
   "family": "Expérience",
   "pitch": "Un programme annuel d'équilibre durable pour femmes à hautes responsabilités (idée en développement).",
   "duration": "1 conférence par trimestre",
   "format": "Lunch & Learn expérientiels",
   "audience": "Femmes à hautes responsabilités",
   "objectives": [
    "Moins d'arrêts, plus d'engagement"
   ],
   "modules": [
    "Automassage Kobido",
    "Huiles essentielles",
    "Énergie des pierres",
    "Sommeil régénérant"
   ]
  },
  {
   "id": "conference-energie",
   "title": "Conférence : gestion de l'énergie",
   "family": "Expérience",
   "pitch": "(Re)prendre le pouvoir sur son énergie.",
   "duration": "3h",
   "format": "Conférence",
   "audience": "Réseau d'entrepreneures",
   "objectives": [
    "Reprendre le pouvoir sur son énergie"
   ],
   "modules": [
    "Conférence"
   ]
  }
 ],
 "cultureLuxe": {
  "pitch": "Un concentré de repères pour les nouveaux entrants du luxe : comprendre l'industrie, analyser ses univers et anticiper les enjeux 2030.",
  "days": [
   {
    "title": "Jour 1 : journée type (trame du Timing)",
    "slots": [
     {
      "time": "9h00",
      "title": "Café d'accueil",
      "detail": "Accueil des participants."
     },
     {
      "time": "9h30",
      "title": "Règles et sommaire",
      "detail": "Cadre de la journée (2 min)."
     },
     {
      "time": "9h32",
      "title": "Icebreaker « Luxurious pleasure »",
      "detail": "Entrée en matière ludique."
     },
     {
      "time": "9h37",
      "title": "Objectifs et présentation de Socrate",
      "detail": "3 min."
     },
     {
      "time": "9h40",
      "title": "Quiz : définition du luxe",
      "detail": "Quiz interactif d'ouverture."
     },
     {
      "time": "9h45",
      "title": "Luxe : origine et définition",
      "detail": "Du latin luxus à la « culture de l'écart » (Cyril Chapuy)."
     },
     {
      "time": "10h00",
      "title": "Business et acteurs du luxe",
      "detail": "Mode, parfums & cosmétiques, horlogerie & joaillerie : panorama des Maisons."
     },
     {
      "time": "10h30",
      "title": "Quiz",
      "detail": "Consolidation interactive."
     },
     {
      "time": "10h40",
      "title": "Pause",
      "detail": ""
     },
     {
      "time": "10h50",
      "title": "Mode : acteurs principaux et histoire d'une grande Maison",
      "detail": "Story et ADN des grandes Maisons."
     },
     {
      "time": "11h10",
      "title": "Cycle de développement produit",
      "detail": "Du J-9 mois au J-0 : de l'idée à la mise en boutique."
     },
     {
      "time": "11h30",
      "title": "Dernières news",
      "detail": "Les grandes Maisons, directions artistiques, focus Blazy (40 min)."
     },
     {
      "time": "12h10",
      "title": "Let's discover a brand",
      "detail": "Découverte d'une marque (Loewe, YSL ou Dior)."
     },
     {
      "time": "12h35",
      "title": "Déjeuner",
      "detail": ""
     },
     {
      "time": "14h30",
      "title": "Creators",
      "detail": "Portraits : Karl Lagerfeld, Hedi Slimane, Aldo Cipullo."
     },
     {
      "time": "15h30",
      "title": "Votre onboarding",
      "detail": "Le vocabulaire et l'art de communiquer de la Maison."
     },
     {
      "time": "16h00",
      "title": "Sector challenges",
      "detail": "IA, développement durable, générations X, Y, Z : qui est votre futur client en 2030 ?"
     },
     {
      "time": "17h05",
      "title": "Conclusion",
      "detail": "Conseils : « 90 jours pour réussir sa prise de poste »."
     }
    ]
   },
   {
    "title": "Jour 2 : trame pédagogique (Book de l'offre)",
    "slots": [
     {
      "time": "Bloc 1",
      "title": "Comprendre l'industrie",
      "detail": "Définitions du luxe, origines, évolutions ; panorama 360 (chiffres-clés, grands acteurs, tendances) ; histoires des produits iconiques. Quiz interactifs et échanges collectifs."
     },
     {
      "time": "Bloc 2",
      "title": "Analyser les univers et les acteurs clés",
      "detail": "Culture business de chaque activité ; histoires des maisons emblématiques ; retail safari avec grille d'analyse. Jeux de découverte et mises en situation terrain."
     },
     {
      "time": "Bloc 3",
      "title": "Anticiper les enjeux stratégiques à horizon 2030",
      "detail": "IA, développement durable, générations XYZ ; portraits de créateurs ; projection 2030. Quiz thématiques et présentations préparées par les stagiaires."
     }
    ]
   }
  ],
  "keyFigures": [
   {
    "value": "2 jours",
    "label": "Durée de la formation Culture Luxe en présentiel",
    "source": "Book de l'offre 2025-2026"
   },
   {
    "value": "9 mois",
    "label": "Cycle de développement produit en mode (de J-9 mois à J-0)",
    "source": "Culture Luxe - Trainee book"
   },
   {
    "value": "1,5 °C",
    "label": "Objectif de limitation du réchauffement (Accord de Paris)",
    "source": "Notes Culture Luxe, Kahoot Sustainable dev"
   },
   {
    "value": "2050",
    "label": "Échéance de neutralité carbone retenue dans le Kahoot",
    "source": "Kahoot Sustainable dev"
   },
   {
    "value": "43 %",
    "label": "Baisse des émissions de GES visée d'ici 2030",
    "source": "Kahoot Sustainable dev (GIEC)"
   },
   {
    "value": "17",
    "label": "Objectifs de développement durable de l'ONU",
    "source": "Notes Culture Luxe"
   },
   {
    "value": "7 500 L",
    "label": "Eau nécessaire pour fabriquer un jean",
    "source": "Rapport ONU, Kahoot Sustainable dev"
   },
   {
    "value": "16 kg",
    "label": "Vêtements consommés par an par un Nord-Américain (12,6 kg pour l'UE, 2 kg au Moyen-Orient)",
    "source": "Greenpeace, Kahoot Sustainable dev"
   },
   {
    "value": "100 €",
    "label": "Amende par tonne de CO2 excédentaire dans le SEQE européen",
    "source": "Notes Culture Luxe"
   },
   {
    "value": "30 000",
    "label": "Collaborateurs concernés par un parcours d'onboarding worldwide conçu par Socrate",
    "source": "Présentation Socrate Institute 2026"
   },
   {
    "value": "+ 300",
    "label": "Participants aux formations soft skills worldwide",
    "source": "Présentation Socrate Institute 2026"
   },
   {
    "value": "2026",
    "label": "Une année de sélection : les gagnants acceptent une croissance plus lente, font des choix clairs et exécutent mieux",
    "source": "The State of Fashion 2026 (résumé)"
   }
  ]
 },
 "quizzes": [
  {
   "id": "fondations-luxe",
   "title": "Les fondations du luxe",
   "theme": "Origines, définitions et repères de la culture luxe",
   "questions": [
    {
     "type": "choice",
     "q": "Le mot latin « luxus », à l'origine du terme luxe, signifie…",
     "options": [
      "Excès",
      "Lumière",
      "Rareté",
      "Or"
     ],
     "answer": 0,
     "fact": "Le Trainee book rappelle l'origine latine : luxus (excès) et luxuria (débauche), avant l'évolution du sens au fil des siècles.",
     "source": {
      "label": "Merriam-Webster / Trainee book Socrate",
      "url": "https://www.merriam-webster.com/dictionary/luxury"
     }
    },
    {
     "type": "choice",
     "q": "Selon Cyril Chapuy (président de L'Oréal Luxe), le luxe est une…",
     "options": [
      "Culture de l'écart",
      "Culture du volume",
      "Culture de l'immédiat",
      "Culture du bon marché"
     ],
     "answer": 0,
     "fact": "La définition retenue dans le training : « culture de l'écart », ou culture of difference.",
     "source": {
      "label": "Cyril Chapuy, cité dans le Trainee book Socrate"
     }
    },
    {
     "type": "choice",
     "q": "Dans le training, quelle est la durée du cycle de développement produit mode ?",
     "options": [
      "3 mois",
      "6 mois",
      "9 mois",
      "12 mois"
     ],
     "answer": 2,
     "fact": "Le schéma « Dev. cycle fashion » court de J-9 mois à J-0.",
     "source": {
      "label": "Culture Luxe - Trainee book, Socrate Institute"
     }
    },
    {
     "type": "truefalse",
     "q": "Shang Xia, lancée en 2008, figure parmi les marques du groupe Hermès présentées dans le training.",
     "answer": true,
     "fact": "Le Trainee book cite Shang Xia (2008) aux côtés d'Hermès et de John Lobb.",
     "source": {
      "label": "Culture Luxe - Trainee book, Socrate Institute"
     }
    },
    {
     "type": "truefalse",
     "q": "La formation Culture Luxe de Socrate Institute dure 3 jours.",
     "answer": false,
     "fact": "Le Book de l'offre prévoit 2 jours en présentiel.",
     "source": {
      "label": "Book de l'offre 2025-2026, Socrate Institute"
     }
    },
    {
     "type": "order",
     "q": "Remettez ces Maisons dans l'ordre de leur fondation (la plus ancienne d'abord).",
     "items": [
      "Hermès (1837)",
      "Cartier (1847)",
      "Louis Vuitton (1854)",
      "Chanel (1910)"
     ],
     "fact": "Hermès 1837, Cartier 1847, Louis Vuitton 1854, Chanel 1910 : quatre maisons au programme du training.",
     "source": {
      "label": "Sites institutionnels des Maisons"
     }
    },
    {
     "type": "match",
     "q": "Associez chaque univers à une Maison citée dans le training.",
     "pairs": [
      [
       "Mode",
       "Dior"
      ],
      [
       "Horlogerie",
       "Vacheron Constantin"
      ],
      [
       "Joaillerie",
       "Van Cleef & Arpels"
      ],
      [
       "Parfums & Cosmétiques",
       "Lancôme"
      ]
     ],
     "fact": "Le Trainee book classe ces acteurs par univers : mode, horlogerie, joaillerie et parfums & cosmétiques.",
     "source": {
      "label": "Culture Luxe - Trainee book, Socrate Institute"
     }
    },
    {
     "type": "estimate",
     "q": "En quelle année Christian Dior a-t-il présenté le « New Look » ?",
     "min": 1930,
     "max": 1970,
     "step": 1,
     "answer": 1947,
     "unit": "",
     "fact": "Le New Look de 1947 est une rupture esthétique citée dans le training sur l'histoire de la mode.",
     "source": {
      "label": "Détails trainings Socrate / Victoria and Albert Museum"
     }
    }
   ]
  },
  {
   "id": "maisons-createurs",
   "title": "Maisons, créateurs et pièces iconiques",
   "theme": "Créateurs, produits emblématiques et dates clés",
   "questions": [
    {
     "type": "choice",
     "q": "Quel créateur est associé au bracelet Love de Cartier ?",
     "options": [
      "Aldo Cipullo",
      "Hedi Slimane",
      "Karl Lagerfeld",
      "Alexander McQueen"
     ],
     "answer": 0,
     "fact": "Aldo Cipullo, figure des « Creators » du training, a dessiné le bracelet Love en 1969.",
     "source": {
      "label": "Cartier / Trainee book Socrate",
      "url": "https://www.cartier.com"
     }
    },
    {
     "type": "choice",
     "q": "Karl Lagerfeld est associé à quelles Maisons dans le training ?",
     "options": [
      "Chanel et Fendi",
      "Dior et Givenchy",
      "Hermès et Loewe",
      "Gucci et Prada"
     ],
     "answer": 0,
     "fact": "La planche créateurs mentionne « Chanel / Fendi » pour Karl Lagerfeld.",
     "source": {
      "label": "Culture Luxe - Trainee book, Socrate Institute"
     }
    },
    {
     "type": "choice",
     "q": "Hedi Slimane est présenté comme ancien directeur artistique de quelle Maison ?",
     "options": [
      "Celine",
      "Loewe",
      "Berluti",
      "Chloé"
     ],
     "answer": 0,
     "fact": "Le training le rattache à « ex-Celine ».",
     "source": {
      "label": "Culture Luxe - Trainee book, Socrate Institute"
     }
    },
    {
     "type": "truefalse",
     "q": "Louis Vuitton a été fondée en 1854.",
     "answer": true,
     "fact": "Louis Vuitton ouvre sa première boutique à Paris en 1854.",
     "source": {
      "label": "Louis Vuitton - Histoire",
      "url": "https://www.louisvuitton.com"
     }
    },
    {
     "type": "truefalse",
     "q": "Le « New Look » est une création de la Maison Chanel.",
     "answer": false,
     "fact": "Le New Look (1947) est la silhouette lancée par Christian Dior.",
     "source": {
      "label": "Détails trainings Socrate"
     }
    },
    {
     "type": "order",
     "q": "Classez ces Maisons de la plus ancienne à la plus récente.",
     "items": [
      "Chaumet (1780)",
      "Guerlain (1828)",
      "Loewe (1846)",
      "Gucci (1921)"
     ],
     "fact": "Chaumet 1780, Guerlain 1828, Loewe 1846, Gucci 1921.",
     "source": {
      "label": "Sites institutionnels des Maisons"
     }
    },
    {
     "type": "match",
     "q": "Associez chaque pièce iconique à sa Maison.",
     "pairs": [
      [
       "Bracelet Love",
       "Cartier"
      ],
      [
       "Sac Baguette",
       "Fendi"
      ],
      [
       "Birkin",
       "Hermès"
      ],
      [
       "Toile Monogram",
       "Louis Vuitton"
      ]
     ],
     "fact": "Quatre produits emblématiques de maisons citées dans le Trainee book.",
     "source": {
      "label": "Culture Luxe - Trainee book, Socrate Institute"
     }
    },
    {
     "type": "estimate",
     "q": "En quelle année le parfum Chanel N°5 a-t-il été lancé ?",
     "min": 1900,
     "max": 1950,
     "step": 1,
     "answer": 1921,
     "unit": "",
     "fact": "Chanel N°5 est lancé en 1921, l'un des parfums les plus emblématiques de l'histoire.",
     "source": {
      "label": "Chanel - Histoire",
      "url": "https://www.chanel.com"
     }
    }
   ]
  },
  {
   "id": "enjeux-durabilite-2026",
   "title": "Enjeux 2030 : durabilité et mode 2026",
   "theme": "Développement durable, Accord de Paris et The State of Fashion 2026",
   "questions": [
    {
     "type": "choice",
     "q": "Quelle limite de réchauffement l'Accord de Paris cherche-t-il à poursuivre ?",
     "options": [
      "0,5 °C",
      "1 °C",
      "1,5 °C",
      "3 °C"
     ],
     "answer": 2,
     "fact": "L'Accord de Paris vise à limiter le réchauffement à 1,5 °C par rapport à l'ère préindustrielle.",
     "source": {
      "label": "Accord de Paris - UNFCCC",
      "url": "https://unfccc.int/process-and-meetings/the-paris-agreement"
     }
    },
    {
     "type": "choice",
     "q": "Pour rester sur une trajectoire 1,5 °C, de combien les émissions doivent-elles baisser d'ici 2030 ?",
     "options": [
      "23 %",
      "33 %",
      "43 %",
      "63 %"
     ],
     "answer": 2,
     "fact": "Le Kahoot sur le développement durable retient au moins 43 % d'ici 2030 (ordre de grandeur du GIEC).",
     "source": {
      "label": "GIEC / Kahoot Sustainable dev, Socrate Institute",
      "url": "https://www.ipcc.ch"
     }
    },
    {
     "type": "choice",
     "q": "Selon The State of Fashion 2026, 2026 sera une année de…",
     "options": [
      "Rattrapage",
      "Sélection",
      "Boom",
      "Stagnation totale"
     ],
     "answer": 1,
     "fact": "Le résumé de l'étude : « 2026 ne sera pas une année de rattrapage, mais une année de sélection ».",
     "source": {
      "label": "McKinsey & BoF - The State of Fashion",
      "url": "https://www.mckinsey.com/industries/retail/our-insights/state-of-fashion"
     }
    },
    {
     "type": "truefalse",
     "q": "Selon l'étude, le greenwashing est fortement sanctionné par les consommateurs.",
     "answer": true,
     "fact": "Les consommateurs sont plus sceptiques : place à une durabilité pragmatique, mesurable et transparente.",
     "source": {
      "label": "McKinsey & BoF - The State of Fashion",
      "url": "https://www.mckinsey.com/industries/retail/our-insights/state-of-fashion"
     }
    },
    {
     "type": "truefalse",
     "q": "Le SEQE européen prévoit une amende de 100 € par tonne de CO2 excédentaire.",
     "answer": true,
     "fact": "Les notes du training rappellent ce mécanisme : plafond, quotas échangeables et amende en cas de dépassement.",
     "source": {
      "label": "Système d'échange de quotas d'émission de l'UE",
      "url": "https://climate.ec.europa.eu/eu-action/eu-emissions-trading-system-eu-ets_en"
     }
    },
    {
     "type": "order",
     "q": "Remettez ces jalons climatiques dans l'ordre chronologique.",
     "items": [
      "Sommet de Rio (1992)",
      "Protocole de Kyoto (1997)",
      "Lancement du SEQE européen (2005)",
      "Accord de Paris (2015)"
     ],
     "fact": "Les notes de training citent Rio, Kyoto, le SEQE et l'Accord de Paris comme étapes successives.",
     "source": {
      "label": "Accord de Paris - UNFCCC",
      "url": "https://unfccc.int/process-and-meetings/the-paris-agreement"
     }
    },
    {
     "type": "match",
     "q": "Associez chaque repère de consommation à sa valeur.",
     "pairs": [
      [
       "Vêtements par an, Nord-Américain (Greenpeace)",
       "16 kg"
      ],
      [
       "Vêtements par an, Union européenne",
       "12,6 kg"
      ],
      [
       "Vêtements par an, Moyen-Orient",
       "2 kg"
      ],
      [
       "Eau pour fabriquer un jean (ONU)",
       "7 500 litres"
      ]
     ],
     "fact": "Chiffres du Kahoot Sustainable dev, issus de Greenpeace et d'un rapport de l'ONU.",
     "source": {
      "label": "Greenpeace et ONU, cités dans le Kahoot Sustainable dev"
     }
    },
    {
     "type": "estimate",
     "q": "Combien de litres d'eau faut-il, selon l'ONU, pour fabriquer un jean ?",
     "min": 0,
     "max": 15000,
     "step": 500,
     "answer": 7500,
     "unit": "litres",
     "fact": "Environ sept années de consommation d'eau d'un être humain, selon le rapport cité.",
     "source": {
      "label": "ONU, cité dans le Kahoot Sustainable dev"
     }
    }
   ]
  }
 ]
} as any;

export const CATALOGUE: Offer[] = DATA.catalogue;
export const CULTURE_LUXE: { pitch: string; days: { title: string; slots: { time: string; title: string; detail: string }[] }[]; keyFigures: { value: string; label: string; source: string }[] } = DATA.cultureLuxe;
export const QUIZZES: Quiz[] = DATA.quizzes;

/* ---------- Banque élargie des quiz Culture Luxe (chantier quiz2) ----------
   Deux mécaniques de plus : le vrai/faux chronométré (une rafale d'affirmations)
   et l'image à identifier (croquis SVG dessiné dans Quiz2Kit). Les dates citées sont
   de culture générale ; tout ce qui concerne une Maison de la démo est fictif. */

export type QuestionPlus =
  | Question
  | { type: "timed"; q: string; seconds: number; items: { s: string; answer: boolean }[]; fact: string; source: QSource }
  | { type: "image"; q: string; art: string; options: string[]; answer: number; fact: string; source: QSource };
export type QuizLevel = "Découverte" | "Confirmé" | "Expert";
export type QuizPlus = { id: string; title: string; theme: string; day: 1 | 2; level: QuizLevel; questions: QuestionPlus[] };

const S_BOOK: QSource = { label: "Culture Luxe - Trainee book, Socrate Institute" };
const S_METIERS: QSource = { label: "Institut national des métiers d'art, répertoire des métiers", url: "https://www.institut-metiersdart.org" };
const S_GEN: QSource = { label: "Culture générale de la mode, histoires publiques des Maisons" };
const S_FICTIF: QSource = { label: "Maison fictive de la démo Socrate (aucune donnée réelle)" };

const EXTRA_QUIZZES: QuizPlus[] = [
  {
    id: "metiers-art", day: 1, level: "Confirmé",
    title: "Les métiers d'art", theme: "Les mains derrière les pièces : gestes, outils, savoir-faire",
    questions: [
      { type: "match", q: "Associez chaque métier d'art à son geste.", pairs: [["Plumassier", "Travaille la plume pour la mode et le décor"], ["Sertisseur", "Fixe les pierres sur la monture"], ["Guillocheur", "Grave des motifs réguliers au tour"], ["Parurier floral", "Façonne des fleurs en tissu, cuir ou plume"]], fact: "Ces quatre métiers figurent au répertoire des métiers d'art : ils travaillent souvent pour plusieurs Maisons à la fois.", source: S_METIERS },
      { type: "image", q: "Quel outil d'artisan ce croquis représente-t-il ?", art: "alene", options: ["Un fer à dorer", "Une pince à sertir", "Une alêne", "Une navette"], answer: 2, fact: "L'alêne perce le cuir avant la couture main : c'est l'outil premier du sellier et du maroquinier.", source: S_METIERS },
      { type: "timed", q: "Vrai ou faux, en rafale : sept secondes par affirmation.", seconds: 7, items: [{ s: "Le point sellier se coud avec deux aiguilles.", answer: true }, { s: "Le plumassier travaille le cuir.", answer: false }, { s: "Le guillochage est une technique de gravure.", answer: true }, { s: "Un bottier fabrique des sacs.", answer: false }, { s: "L'émailleur cuit l'émail sur le métal.", answer: true }], fact: "Le point sellier croise deux aiguilles dans le même trou : si un point casse, la couture tient.", source: S_METIERS },
      { type: "order", q: "Remettez dans l'ordre les grandes étapes d'un sac cousu main.", items: ["Choix des peaux", "Coupe des pièces", "Parage des bords", "Assemblage et couture", "Finition des tranches"], fact: "On choisit la peau avant tout : c'est elle qui décide de la coupe. La tranche se teint et se polit en dernier.", source: S_BOOK },
      { type: "choice", q: "Le lapidaire…", options: ["Taille et polit les pierres", "Coud les doublures", "Grave les cadrans", "Tisse la soie"], answer: 0, fact: "Le lapidaire révèle la pierre ; le sertisseur la pose ensuite sur le bijou.", source: S_METIERS },
      { type: "match", q: "Deuxième série : qui fait quoi ?", pairs: [["Bottier", "Souliers sur mesure"], ["Doreur", "Pose la feuille d'or"], ["Brodeur", "Orne le tissu de fils et de perles"], ["Émailleur", "Cuit l'émail sur le métal"]], fact: "Un même vêtement de défilé peut réunir brodeur, plumassier et parurier floral.", source: S_METIERS },
      { type: "estimate", q: "Dans l'atelier fictif de la Maison Verlaine, combien d'heures demande un sac cousu main ?", min: 2, max: 40, step: 1, answer: 18, unit: "h", fact: "Repère de la démo : une quinzaine à une vingtaine d'heures selon la pièce, par un seul artisan du début à la fin.", source: S_FICTIF },
      { type: "truefalse", q: "Le sertisseur intervient avant le lapidaire.", answer: false, fact: "La pierre est d'abord taillée par le lapidaire, puis sertie.", source: S_METIERS },
    ],
  },
  {
    id: "chronologie-maisons", day: 1, level: "Expert",
    title: "Deux siècles de Maisons", theme: "Dates de création, premières pièces, grands tournants",
    questions: [
      { type: "order", q: "Remettez ces Maisons dans l'ordre de leur fondation (la plus ancienne d'abord).", items: ["Guerlain (1828)", "Hermès (1837)", "Cartier (1847)", "Louis Vuitton (1854)", "Boucheron (1858)"], fact: "Cinq Maisons nées en trente ans, au moment où la bourgeoisie du Second Empire invente le goût du voyage et de la parure.", source: S_GEN },
      { type: "order", q: "Et au XXe siècle ? De la plus ancienne à la plus récente.", items: ["Lanvin (1889)", "Chanel (1910)", "Dior (1946)", "Yves Saint Laurent (1961)"], fact: "Lanvin reste la plus ancienne maison de couture parisienne encore en activité.", source: S_GEN },
      { type: "timed", q: "Vrai ou faux chronométré : six secondes par date.", seconds: 6, items: [{ s: "Louis Vuitton fut d'abord malletier.", answer: true }, { s: "Le parfum N°5 de Chanel est lancé en 1921.", answer: true }, { s: "Le New Look de Dior date de 1967.", answer: false }, { s: "Hermès a commencé par le harnais et la sellerie.", answer: true }, { s: "Cartier a été fondée après Chanel.", answer: false }, { s: "Yves Saint Laurent fonde sa maison en 1961.", answer: true }], fact: "Le New Look est présenté le 12 février 1947 : vingt ans avant la date proposée.", source: S_GEN },
      { type: "estimate", q: "En quelle année Christian Dior présente-t-il le New Look ?", min: 1900, max: 2000, step: 1, answer: 1947, unit: "", fact: "Février 1947 : taille marquée, jupe ample, et la mode de l'après-guerre bascule.", source: S_GEN },
      { type: "image", q: "Ce flacon aux lignes géométriques évoque quel mouvement ?", art: "flacon", options: ["Le baroque", "L'Art déco", "Le gothique", "Le pop art"], answer: 1, fact: "Arêtes nettes, bouchon taillé, symétrie : l'Art déco des années 1920 a dessiné bien des flacons de parfum.", source: S_GEN },
      { type: "choice", q: "Quel métier exerçait Thierry Hermès en fondant sa Maison ?", options: ["Malletier", "Joaillier", "Harnacheur", "Parfumeur"], answer: 2, fact: "La Maison naît en 1837 comme atelier de harnais, rue Basse-du-Rempart à Paris.", source: S_GEN },
      { type: "image", q: "Ce coffre à couvercle plat est l'ancêtre du bagage moderne. C'est…", art: "malle", options: ["Un vanity", "Un cabas", "Une besace", "Une malle"], answer: 3, fact: "Le couvercle plat permettait d'empiler les malles dans les trains et les cales : une révolution du milieu du XIXe siècle.", source: S_GEN },
      { type: "match", q: "Associez la Maison à son premier métier.", pairs: [["Louis Vuitton", "Malletier"], ["Hermès", "Harnacheur"], ["Guerlain", "Parfumeur"], ["Cartier", "Joaillier"]], fact: "Le premier métier reste souvent le cœur de l'identité : la malle, la selle, le flacon, le bijou.", source: S_GEN },
    ],
  },
  {
    id: "sacs-icones", day: 2, level: "Découverte",
    title: "Les sacs icônes", theme: "Formes, noms et histoires des sacs qui ont fait date",
    questions: [
      { type: "image", q: "Quelle forme de sac ce croquis représente-t-il ?", art: "seau", options: ["Un sac seau", "Un cabas", "Une minaudière", "Un sac baguette"], answer: 0, fact: "Fond rond, lien coulissant : le sac seau est né pour porter des bouteilles avant d'entrer en boutique.", source: S_GEN },
      { type: "image", q: "Et celui-ci, porté court sous le bras ?", art: "baguette", options: ["Une besace", "Un sac baguette", "Un sac seau", "Un cabas"], answer: 1, fact: "Le sac baguette doit son nom à sa façon d'être porté, serré sous le bras comme une baguette de pain.", source: S_GEN },
      { type: "image", q: "Ce petit sac du soir rigide s'appelle…", art: "minaudiere", options: ["Une pochette enveloppe", "Une minaudière", "Un vanity", "Un sac seau"], answer: 1, fact: "La minaudière, boîte précieuse pour le soir, apparaît dans la joaillerie parisienne des années 1930.", source: S_GEN },
      { type: "timed", q: "Vrai ou faux en rafale : six secondes par affirmation.", seconds: 6, items: [{ s: "Une minaudière est un grand sac de voyage.", answer: false }, { s: "Le cabas est un sac à deux anses, ouvert sur le dessus.", answer: true }, { s: "Le sac seau se ferme souvent par un lien coulissant.", answer: true }, { s: "La besace se porte uniquement à la main.", answer: false }, { s: "Le 2.55 de Chanel doit son nom à février 1955.", answer: true }], fact: "2.55 : deuxième mois, année 55. La chaîne permettait de libérer les mains.", source: S_GEN },
      { type: "order", q: "Maison Verlaine (fictive) : remettez ses sacs dans l'ordre de création.", items: ["Le Malle-Ciel (1898)", "Le Porte-Lettres (1924)", "Le Sac Opéra (1957)", "Le Cabas Rive (2009)"], fact: "Une chronologie de Maison se raconte en boutique : chaque modèle répond à une époque et à une manière de voyager.", source: S_FICTIF },
      { type: "image", q: "Grand, ouvert, deux anses : c'est…", art: "cabas", options: ["Une minaudière", "Un sac baguette", "Un cabas", "Un sac seau"], answer: 2, fact: "Le cabas, d'abord sac de marché, est devenu le sac du quotidien par excellence.", source: S_GEN },
      { type: "estimate", q: "En quelle année naît le sac 2.55 de Chanel ?", min: 1900, max: 2000, step: 1, answer: 1955, unit: "", fact: "Février 1955, d'où son nom.", source: S_GEN },
      { type: "match", q: "Associez la forme à sa définition.", pairs: [["Besace", "Portée en bandoulière, sur la hanche"], ["Minaudière", "Petit sac du soir rigide"], ["Cabas", "Grand sac ouvert à deux anses"], ["Sac seau", "Fond rond, lien coulissant"]], fact: "Savoir nommer une forme, c'est déjà la conseiller.", source: S_BOOK },
    ],
  },
  {
    id: "langage-style", day: 2, level: "Expert",
    title: "Le langage du style", theme: "Motifs, matières et silhouettes à savoir nommer",
    questions: [
      { type: "image", q: "Quel motif ce carré dessine-t-il ?", art: "chevron", options: ["Le damier", "L'argyle", "Le chevron", "Les pois"], answer: 2, fact: "Le chevron, en V répétés, vient du tissage : on l'appelle aussi point de Hongrie dans le parquet.", source: S_GEN },
      { type: "image", q: "Et ces losanges superposés ?", art: "argyle", options: ["Le prince-de-galles", "Le pied-de-poule", "L'argyle", "Le chevron"], answer: 2, fact: "L'argyle tient son nom d'un clan écossais : losanges et fines lignes croisées.", source: S_GEN },
      { type: "image", q: "Ce bord de carré de soie, roulé et cousu main, s'appelle…", art: "carre", options: ["Un biais", "Un roulotté", "Une surpiqûre", "Un ourlet anglais"], answer: 1, fact: "Le roulotté se roule sur lui-même vers l'endroit et se coud à la main, point par point.", source: S_BOOK },
      { type: "order", q: "Remettez ces silhouettes dans l'ordre chronologique.", items: ["La petite robe noire (1926)", "Le New Look (1947)", "Le tailleur en tweed Chanel (1954)", "Le smoking pour femme (1966)"], fact: "Quarante ans qui ont redessiné la garde-robe féminine.", source: S_GEN },
      { type: "timed", q: "Vrai ou faux chronométré : cinq secondes par affirmation.", seconds: 5, items: [{ s: "Le tweed est un tissu de laine d'origine écossaise.", answer: true }, { s: "Le pied-de-poule est un motif à pois.", answer: false }, { s: "La petite robe noire est associée à Chanel.", answer: true }, { s: "Le prince-de-galles est un motif à carreaux.", answer: true }, { s: "Le jersey était d'abord un tissu de robe du soir.", answer: false }, { s: "Le smoking pour femme est signé Yves Saint Laurent.", answer: true }], fact: "Le jersey servait aux sous-vêtements et au sport : Chanel l'a fait entrer dans la couture.", source: S_GEN },
      { type: "estimate", q: "Combien de centimètres de côté mesure un carré de soie classique ?", min: 40, max: 140, step: 5, answer: 90, unit: "cm", fact: "90 × 90 cm : le format de référence, à nouer en foulard, en ceinture ou sur l'anse d'un sac.", source: S_GEN },
      { type: "match", q: "Associez la matière à sa description.", pairs: [["Tweed", "Laine cardée, tissée serrée"], ["Jersey", "Maille souple et extensible"], ["Organza", "Soie fine, transparente et raide"], ["Cachemire", "Duvet de chèvre, très doux"]], fact: "Décrire la main d'une matière aide le client à se projeter avant même de toucher.", source: S_BOOK },
      { type: "image", q: "Ce soulier décolleté, sans attache, à talon, est…", art: "escarpin", options: ["Un derby", "Un mocassin", "Un richelieu", "Un escarpin"], answer: 3, fact: "L'escarpin se reconnaît à son décolleté dégagé et à l'absence de lacet ou de bride.", source: S_GEN },
    ],
  },
];

const BANK_META: Record<string, { day: 1 | 2; level: QuizLevel }> = {
  "fondations-luxe": { day: 1, level: "Découverte" },
  "maisons-createurs": { day: 1, level: "Confirmé" },
  "enjeux-durabilite-2026": { day: 2, level: "Confirmé" },
};

export const QUIZ_BANK: QuizPlus[] = [
  ...QUIZZES.map((q) => ({ ...q, ...(BANK_META[q.id] ?? { day: 1 as const, level: "Confirmé" as const }) })),
  ...EXTRA_QUIZZES,
].sort((a, b) => a.day - b.day);
