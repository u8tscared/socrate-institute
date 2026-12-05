/* ==========================================================================
   Socrate Academy · le programme complet
   Six blocs de compétences → modules → leçons. Contenu rédigé pour la démo :
   les Maisons citées dans les études de cas sont inventées.
   Types de leçon : lecture, motion (scène animée), quiz, cas, roleplay (jeu de rôle
   à embranchements), reco (exercice de reconnaissance), elegance (le module animé
   « Élégance à la française », joué dans son lecteur).
   ========================================================================== */

export type SceneId = "atelier" | "pierre" | "ceremonie" | "vitrine" | "picfin" | "boussole";
export type ArtId =
  | "tote" | "bowling" | "baguette" | "besace" | "seau" | "pochette" | "malle" | "trapeze"
  | "grain" | "box" | "velours" | "toile" | "twill" | "mousseline" | "brillant" | "emeraude" | "perle" | "cabochon";

export interface Q { q: string; opts: string[]; a: number; why: string }
export interface Section { h: string; p: string[] }
interface Base { id: string; title: string; minutes: number }
export interface Lecture extends Base { kind: "lecture"; intro: string; sections: Section[]; keep: string[]; aside?: { t: string; p: string } }
export interface MotionL extends Base { kind: "motion"; scene: SceneId; caps: string[]; quote: string; keep: string[] }
export interface QuizL extends Base { kind: "quiz"; qs: Q[] }
export interface CasL extends Base { kind: "cas"; maison: string; context: string[]; data?: { k: string; v: string }[]; qs: Q[]; open: string }
export interface RNode { say: string; who?: "client" | "narrateur"; choices: { t: string; next: string; pts: number; fb: string }[] }
export interface RoleL extends Base { kind: "roleplay"; client: string; brief: string; start: string; nodes: Record<string, RNode> }
export interface RecoItem { art: ArtId; opts: string[]; a: number; why: string }
export interface RecoL extends Base { kind: "reco"; intro: string; items: RecoItem[] }
export interface EleganceL extends Base { kind: "elegance" }
export type Lesson = Lecture | MotionL | QuizL | CasL | RoleL | RecoL | EleganceL;
export interface Module { id: string; title: string; blurb: string; lessons: Lesson[] }
export interface Bloc { id: string; n: string; title: string; competence: string; hours: number; modules: Module[] }

export const KIND_LABEL: Record<Lesson["kind"], string> = {
  lecture: "Lecture", motion: "Leçon animée", quiz: "Quiz", cas: "Étude de cas", roleplay: "Mise en situation", reco: "Reconnaissance", elegance: "Module animé",
};

export const BLOCS: Bloc[] = [
  /* ======================================================================= */
  {
    id: "b1", n: "I", title: "Culture et patrimoine du luxe", hours: 70,
    competence: "Situer une Maison dans l'histoire du luxe, reconnaître ses savoir-faire et ses matières pour en parler avec justesse.",
    modules: [
      {
        id: "histoire", title: "Histoire des Maisons et des métiers d'art", blurb: "Des manufactures royales aux groupes mondiaux : comprendre d'où viennent les codes.",
        lessons: [
          {
            id: "histoire-1", kind: "lecture", title: "Quatre siècles de luxe à la française", minutes: 18,
            intro: "Le luxe français n'est pas né d'un coup de génie marketing : il est le fruit d'une longue alliance entre un pouvoir qui commande, des artisans qui excellent et une clientèle qui reconnaît. Comprendre cette histoire, c'est comprendre pourquoi une Maison parle de « savoir-faire » avant de parler de produit.",
            sections: [
              { h: "XVIIe siècle : l'État fait du goût une politique", p: [
                "Sous l'Ancien Régime, la monarchie organise des manufactures royales (glaces, tapisseries, porcelaine) pour que la France ne dépende plus des importations de Venise ou des Flandres. Le goût devient une affaire d'État : Versailles sert de vitrine, la cour de modèle à toute l'Europe.",
                "Les corporations encadrent alors les métiers : apprentissage long, chef-d'œuvre pour passer maître, règles strictes sur les matières. Cette exigence de la règle et du geste transmis est encore la colonne vertébrale des ateliers d'aujourd'hui.",
              ] },
              { h: "XIXe siècle : naissance des Maisons", p: [
                "La révolution industrielle crée une bourgeoisie nouvelle et de nouveaux usages. Le chemin de fer et les paquebots font naître les malletiers ; la passion du cheval fait prospérer selliers et harnacheurs, qui passeront plus tard à la maroquinerie. Rue de la Paix puis place Vendôme, les joailliers s'installent au plus près de leur clientèle.",
                "En 1858, un couturier installé rue de la Paix signe ses modèles, présente des collections sur des modèles vivants et impose son goût au lieu d'exécuter celui de ses clientes : la haute couture est née. Une Chambre syndicale encadre bientôt la profession. La Maison, avec son nom, son adresse et son style, devient une marque.",
              ] },
              { h: "XXe siècle : du salon au monde", p: [
                "Les couturiers lancent leurs parfums dans les années 1920 : pour la première fois, une Maison touche une clientèle bien plus large que celle de ses salons. Après-guerre, la haute couture connaît un âge d'or, puis le prêt-à-porter des années 1960 démocratise la signature des créateurs.",
                "À partir des années 1980, des groupes rassemblent plusieurs Maisons, structurent la distribution en boutiques en propre et partent à la conquête de l'Asie. Le luxe devient une industrie mondiale, sans renoncer au récit de l'atelier.",
              ] },
              { h: "Aujourd'hui : patrimoine vivant et nouveaux équilibres", p: [
                "Les Maisons investissent dans leurs ateliers, leurs écoles internes et leurs fournisseurs, car le savoir-faire est leur meilleure preuve. Le label d'État « Entreprise du Patrimoine Vivant » distingue depuis 2005 les entreprises aux savoir-faire rares.",
                "Le client a changé : plus jeune, plus international, plus informé, il achète aussi en ligne, revend, fait réparer, interroge la provenance. Le conseiller de vente est devenu un passeur de culture : il raconte une histoire vraie, au bon moment, sans réciter.",
              ] },
            ],
            keep: ["Le luxe français naît d'une alliance entre commande, excellence artisanale et reconnaissance", "Les Maisons du XIXe siècle naissent souvent d'un usage : le voyage, le cheval, la cour", "Le savoir-faire est la preuve ; le récit n'a de valeur que s'il est vrai"],
            aside: { t: "Le mot juste", p: "On dit « une Maison » (avec une majuscule) pour l'entreprise et son héritage, « une pièce » pour l'objet, « une collection » pour un ensemble créé pour une saison ou un thème." },
          },
          {
            id: "histoire-2", kind: "motion", title: "Le point sellier, geste fondateur", minutes: 6, scene: "atelier",
            caps: ["Un établi, deux aiguilles, un fil de lin ciré.", "La pince tient le cuir ; l'alène perce, point après point.", "Les deux aiguilles se croisent dans chaque trou : si un point casse, la couture tient.", "Un geste de sellier, transmis depuis l'époque des harnais."],
            quote: "La solidité est une forme d'élégance.",
            keep: ["Le point sellier se coud à la main avec deux aiguilles", "Chaque point est verrouillé : la couture ne se défait pas", "C'est un argument de durée, pas seulement de beauté"],
          },
          {
            id: "histoire-3", kind: "reco", title: "Reconnaître les formes de sacs", minutes: 10,
            intro: "Le vocabulaire des formes permet de décrire une pièce sans citer de nom de Maison. Observez la silhouette, la poignée, la fermeture.",
            items: [
              { art: "tote", opts: ["Cabas (tote)", "Besace", "Pochette"], a: 0, why: "Grand, ouvert, deux anses parallèles : le cabas se porte à l'épaule ou à la main." },
              { art: "bowling", opts: ["Sac seau", "Sac polochon (bowling)", "Baguette"], a: 1, why: "Forme cylindrique allongée, fermeture éclair sur le dessus, deux poignées : hérité des sacs de sport et de voyage." },
              { art: "baguette", opts: ["Baguette", "Cabas", "Malle"], a: 0, why: "Petit, allongé, une courte anse : il se porte sous le bras, comme une baguette de pain." },
              { art: "besace", opts: ["Pochette", "Sac seau", "Besace"], a: 2, why: "Un rabat, une longue bandoulière, porté en travers du corps : c'est la besace." },
              { art: "seau", opts: ["Sac seau", "Polochon", "Cabas"], a: 0, why: "Base ronde, fermeture par un cordon coulissant : la forme d'un seau." },
              { art: "trapeze", opts: ["Sac à rabat trapèze", "Baguette", "Besace"], a: 0, why: "Silhouette trapèze, rabat, poignée unique sur le dessus, sangles et fermoir : une forme issue des sacs de selle et des porte-documents." },
              { art: "malle", opts: ["Pochette", "Malle de voyage", "Polochon"], a: 1, why: "Coins renforcés, lattes, serrure : la malle est l'origine de plusieurs Maisons nées du voyage." },
            ],
          },
          {
            id: "histoire-4", kind: "quiz", title: "Quiz · histoire et métiers", minutes: 6,
            qs: [
              { q: "Pourquoi tant de Maisons de maroquinerie descendent-elles de selliers ?", opts: ["Parce que le cuir était bon marché", "Parce que le cheval était au cœur des usages de la clientèle aisée au XIXe siècle", "Parce que les selliers étaient protégés par l'État"], a: 1, why: "Harnais et selles exigeaient un cuir et des coutures très résistants : avec l'automobile, ces artisans ont transposé leur savoir-faire aux sacs et bagages." },
              { q: "Qu'est-ce qui distingue la naissance de la haute couture au XIXe siècle ?", opts: ["Le couturier impose son style et présente des collections", "Les vêtements sont fabriqués en usine", "Les clientes dessinent elles-mêmes leurs robes"], a: 0, why: "Le créateur signe, présente des modèles sur des mannequins vivants et propose son goût : la Maison devient une signature." },
              { q: "Que distingue le label « Entreprise du Patrimoine Vivant » ?", opts: ["Les entreprises les plus anciennes", "Les entreprises aux savoir-faire artisanaux ou industriels d'excellence", "Les entreprises cotées en Bourse"], a: 1, why: "C'est un label d'État qui reconnaît la rareté et l'excellence d'un savoir-faire, pas l'âge ni la taille." },
              { q: "Un client vous demande l'histoire d'une pièce que vous ne connaissez pas bien. Que faites-vous ?", opts: ["J'improvise une belle histoire", "Je dis ce que je sais avec certitude et je propose de vérifier le reste", "Je change de sujet"], a: 1, why: "Le récit n'a de valeur que s'il est vrai. Proposer de vérifier montre du sérieux et crée une occasion de recontacter le client." },
            ],
          },
        ],
      },
      {
        id: "matieres", title: "Les matières : cuirs, soies, pierres", blurb: "Toucher, nommer, expliquer : la matière est le premier argument.",
        lessons: [
          {
            id: "matieres-1", kind: "lecture", title: "Lire une matière comme un artisan", minutes: 20,
            intro: "Une cliente touche une pièce avant de demander son prix. Si vous savez nommer la matière, expliquer comment elle vieillit et comment l'entretenir, vous transformez un geste machinal en moment de découverte.",
            sections: [
              { h: "Les cuirs", p: [
                "La qualité commence à la peau. La « pleine fleur » garde la surface naturelle de la peau, avec ses pores : c'est la plus noble et la plus durable. La « fleur corrigée » est poncée puis recouverte pour masquer les défauts. Le veau, au grain fin, est le cuir de référence ; l'agneau est plus souple et plus fragile ; le chèvre est réputé pour sa résistance.",
                "Le tannage transforme la peau en cuir imputrescible. Le tannage végétal, aux tanins d'écorces, est lent ; il donne un cuir ferme qui se patine et prend une couleur miel avec le temps. Le tannage minéral, plus rapide, donne un cuir souple et des couleurs stables. Ni l'un ni l'autre n'est « mieux » : ils servent des usages différents.",
                "La finition change tout : un cuir lisse et brillant (le « box ») se raye mais se lustre ; un cuir grainé, imprimé ou naturellement grenu, résiste aux rayures ; un cuir velours (poncé côté chair) ou un nubuck (poncé côté fleur) est doux mais craint l'eau.",
              ] },
              { h: "Les soies", p: [
                "La soie est un fil naturel produit par le ver à soie. Son poids s'exprime en « mommes » : plus le chiffre est élevé, plus l'étoffe est dense. Le twill, tissé en diagonale, est l'étoffe des carrés imprimés : il tient bien les couleurs et le roulotté. Le crêpe de Chine est mat et fluide ; la mousseline, légère et transparente ; le satin, brillant d'un côté.",
                "Un carré se reconnaît à son ourlet « roulotté » à la main, roulé vers l'endroit et cousu à petits points. L'impression peut compter des dizaines de couleurs, chacune posée par un écran différent : c'est un argument de savoir-faire que l'on peut montrer en dépliant la pièce.",
              ] },
              { h: "Les pierres", p: [
                "Pour le diamant, on parle des « 4 C » : la taille (cut), la couleur (colour), la pureté (clarity) et le poids en carats (un carat pèse 0,2 gramme). La taille brillant, ronde à 57 ou 58 facettes, est celle qui renvoie le plus de lumière.",
                "Rubis et saphirs sont deux couleurs d'un même minéral, le corindon. L'émeraude, un béryl, contient presque toujours des inclusions que l'on appelle son « jardin » : ce n'est pas un défaut à cacher mais une signature à expliquer. Une perle fine se forme sans intervention humaine ; une perle de culture naît d'un nucléus introduit par l'homme. Les deux sont de vraies perles.",
              ] },
              { h: "En boutique : trois réflexes", p: [
                "Nommer précisément (« un veau grainé », « un twill de soie ») plutôt que « un beau cuir ». Expliquer le vieillissement : « il va se patiner et prendre une teinte plus chaude ». Donner l'entretien sans attendre la question : c'est une preuve d'honnêteté qui rassure et fidélise.",
              ] },
            ],
            keep: ["Pleine fleur, tannage, finition : trois mots pour décrire un cuir", "Le twill de soie porte les carrés ; le roulotté se fait à la main", "Les 4 C du diamant ; le « jardin » de l'émeraude s'explique, il ne se cache pas"],
            aside: { t: "Le saviez-vous", p: "Une pierre ne se « vend » pas au poids seul : deux diamants de même carat peuvent avoir des valeurs très différentes selon leur taille, leur couleur et leur pureté." },
          },
          {
            id: "matieres-2", kind: "motion", title: "Pourquoi une pierre brille", minutes: 6, scene: "pierre",
            caps: ["Une pierre brute : rien ne laisse deviner son éclat.", "Le lapidaire taille des facettes, une à une.", "La lumière entre par la table, rebondit sur les facettes du pavillon…", "… et ressort vers l'œil : c'est la brillance. Une taille juste, et la pierre s'allume."],
            quote: "La lumière est la signature du lapidaire.",
            keep: ["La taille compte autant que la pierre", "La table reçoit la lumière, le pavillon la renvoie", "Une pierre trop profonde ou trop plate « fuit » la lumière"],
          },
          {
            id: "matieres-3", kind: "reco", title: "Reconnaître matières et pierres", minutes: 10,
            intro: "Observez la texture dessinée : grain, reflet, tissage, taille. Choisissez le bon nom.",
            items: [
              { art: "grain", opts: ["Veau grainé", "Cuir box", "Nubuck"], a: 0, why: "Une surface en relief régulier : le grain résiste aux rayures, idéal pour un sac de tous les jours." },
              { art: "box", opts: ["Cuir velours", "Cuir box lisse", "Toile enduite"], a: 1, why: "Lisse et lustré, le box prend la lumière ; il se raye mais se lustre et se patine." },
              { art: "velours", opts: ["Cuir velours", "Twill", "Veau grainé"], a: 0, why: "Une surface poncée, mate et douce : elle craint l'eau, se brosse et se protège." },
              { art: "toile", opts: ["Mousseline", "Toile enduite", "Cuir box"], a: 1, why: "Un motif répété sur un textile enduit : léger, résistant, souvent bordé de cuir." },
              { art: "twill", opts: ["Twill de soie", "Satin", "Crêpe"], a: 0, why: "Les côtes en diagonale sont la signature du twill, l'étoffe des carrés imprimés." },
              { art: "mousseline", opts: ["Twill", "Mousseline de soie", "Cuir velours"], a: 1, why: "Transparente et aérienne : la mousseline laisse passer la lumière." },
              { art: "brillant", opts: ["Taille émeraude", "Cabochon", "Taille brillant"], a: 2, why: "Ronde, à facettes en étoile : la taille qui renvoie le plus de lumière." },
              { art: "emeraude", opts: ["Taille émeraude", "Taille brillant", "Perle"], a: 0, why: "Rectangulaire à pans coupés, facettes en gradins : elle met en valeur la couleur plutôt que l'éclat." },
              { art: "cabochon", opts: ["Taille brillant", "Cabochon", "Taille émeraude"], a: 1, why: "Une pierre polie en dôme, sans facettes : réservée aux pierres que l'on regarde pour leur couleur ou leur reflet." },
              { art: "perle", opts: ["Cabochon", "Perle", "Diamant"], a: 1, why: "Ronde, à l'orient doux : on évalue sa forme, son lustre, sa surface et sa taille." },
            ],
          },
          {
            id: "matieres-4", kind: "quiz", title: "Quiz · matières", minutes: 6,
            qs: [
              { q: "Une cliente hésite : « Ce cuir lisse va-t-il s'abîmer ? » Que répondez-vous ?", opts: ["Non, il est inusable", "Il peut se marquer ; il se lustre et se patine avec le temps, je vous montre comment l'entretenir", "Prenez plutôt un autre modèle"], a: 1, why: "L'honnêteté sur le vieillissement, suivie d'un conseil d'entretien, rassure davantage qu'une promesse impossible." },
              { q: "Que mesure le poids en « mommes » d'une soie ?", opts: ["Sa densité", "Sa couleur", "Son origine"], a: 0, why: "Plus le momme est élevé, plus l'étoffe est dense et opaque." },
              { q: "Les inclusions d'une émeraude sont…", opts: ["Un défaut rédhibitoire", "Une caractéristique attendue, appelée « jardin »", "Le signe d'une imitation"], a: 1, why: "Presque toutes les émeraudes en ont : on les explique comme une empreinte naturelle." },
              { q: "Le tannage végétal donne un cuir…", opts: ["Qui ne change jamais", "Ferme, qui se patine et fonce avec le temps", "Toujours plus fragile"], a: 1, why: "Les tanins végétaux donnent un cuir qui évolue et prend une patine chaude." },
            ],
          },
        ],
      },
    ],
  },
  /* ======================================================================= */
  {
    id: "b2", n: "II", title: "Savoir-être et art de recevoir", hours: 56,
    competence: "Accueillir et accompagner une clientèle internationale exigeante selon les codes de l'élégance française.",
    modules: [
      {
        id: "etiquette", title: "Savoir-être et étiquette à la française", blurb: "Le maintien, le verbe, le geste : ce que les Maisons attendent sans l'écrire.",
        lessons: [
          { id: "etiquette-1", kind: "elegance", title: "Élégance à la française · le module animé", minutes: 60 },
          {
            id: "etiquette-2", kind: "lecture", title: "Les usages, du bonjour à la lettre", minutes: 16,
            intro: "L'étiquette n'est pas un code de cour poussiéreux : c'est une manière de rendre l'autre à l'aise. Bien appliquée, elle ne se voit pas ; mal appliquée, elle se remarque immédiatement.",
            sections: [
              { h: "Saluer", p: [
                "On dit « Bonjour Madame », « Bonsoir Monsieur », sans le nom tant qu'on ne le connaît pas. On ne tend pas la main le premier à un client : on la serre s'il la tend, fermement et brièvement, en le regardant. Le sourire est dans les yeux avant d'être sur les lèvres.",
                "Le vouvoiement est la règle, même si le client tutoie, même s'il est plus jeune que vous. On ne coupe jamais la parole ; on laisse un temps après une question.",
              ] },
              { h: "Se tenir", p: [
                "Mains visibles et calmes : ni dans les poches, ni croisées sur la poitrine, qui fermerait la relation. Debout, le poids réparti sur les deux pieds. On ne s'adosse pas au comptoir, on ne mâche pas, on ne consulte pas son téléphone devant un client.",
                "La tenue suit la même règle que la retenue : un seul détail, jamais deux. Les ongles soignés, le parfum discret (le client doit sentir les créations de la Maison, pas le vôtre).",
              ] },
              { h: "Écrire", p: [
                "Une carte de remerciement s'écrit à la main, en quelques lignes, dans les 48 heures. Un message écrit reprend les formules de la Maison : « Je me permets de revenir vers vous… », « Je reste à votre entière disposition ». On évite les abréviations, les points d'exclamation en série et les émoticônes, sauf si la Maison l'autorise sur ses messageries.",
              ] },
              { h: "Les petites choses qui comptent", p: [
                "Raccompagner à la porte, la tenir. Proposer un siège à une personne qui attend. Annoncer son retour quand on s'absente (« Je vais chercher votre taille en réserve, j'en ai pour deux minutes »). Ne jamais parler d'un client à un collègue devant un autre client.",
              ] },
            ],
            keep: ["Le client tend la main en premier", "Toujours le vouvoiement, toujours des formules complètes", "Annoncer chaque absence et chaque retour"],
          },
          {
            id: "etiquette-3", kind: "quiz", title: "Quiz · étiquette", minutes: 5,
            qs: [
              { q: "Un jeune client vous tutoie d'emblée. Que faites-vous ?", opts: ["Je le tutoie aussi, pour créer la complicité", "Je garde le vouvoiement, avec chaleur", "Je lui fais remarquer qu'on vouvoie en boutique"], a: 1, why: "Le vouvoiement reste la règle de la Maison ; la chaleur passe par le ton, pas par le tutoiement." },
              { q: "Vous devez aller en réserve. Que dites-vous ?", opts: ["Rien, je reviens vite", "« Je vais chercher votre taille, j'en ai pour deux minutes »", "« Bougez pas »"], a: 1, why: "Annoncer l'absence et sa durée évite au client le sentiment d'être abandonné." },
              { q: "Quand envoyer une carte de remerciement après un achat important ?", opts: ["Dans les 48 heures", "Au bout d'un mois", "Seulement si le client revient"], a: 0, why: "Le remerciement rapide prolonge l'émotion de l'achat ; plus tard, il paraît administratif." },
            ],
          },
        ],
      },
      {
        id: "cultures", title: "Cultures clients internationales", blurb: "Des repères pour accueillir le monde, sans jamais enfermer quelqu'un dans un cliché.",
        lessons: [
          {
            id: "cultures-1", kind: "lecture", title: "Accueillir le monde avec tact", minutes: 18,
            intro: "Une boutique parisienne reçoit chaque jour des clients venus de dizaines de pays. Les repères culturels aident à éviter une maladresse, mais une règle les précède toutes : on accueille une personne, pas une nationalité. Observez, écoutez, adaptez-vous à ce que la personne vous montre.",
            sections: [
              { h: "Le cadre : contexte fort, contexte faible", p: [
                "Dans les cultures dites « à contexte fort » (une grande partie de l'Asie, le Moyen-Orient), beaucoup de choses se disent sans être dites : le non est rarement frontal, la relation précède la transaction, le temps se prend. Dans les cultures « à contexte faible » (Amérique du Nord, Europe du Nord), on attend une information claire, directe, efficace.",
                "Ce cadre explique bien des malentendus : un « ce sera peut-être difficile » peut être un refus poli ; un « je veux voir les trois modèles, maintenant » n'est pas de l'impolitesse.",
              ] },
              { h: "Quelques repères utiles", p: [
                "Clientèle chinoise : l'achat est souvent un cadeau ; l'emballage et la remise comptent. On remet une carte ou un objet à deux mains. Certains chiffres ont une connotation (le 4 évoque la mort, le 8 la prospérité) : on évite par exemple de proposer quatre pièces identiques en cadeau. Une horloge offerte peut être mal perçue ; une montre est en revanche un achat courant pour soi.",
                "Clientèle japonaise : un sens aigu du détail, de la présentation et de la qualité de l'emballage. Une grande attention au respect des formes ; le pourboire n'est pas d'usage. La précision des informations (entretien, garantie) est très appréciée.",
                "Clientèle du Moyen-Orient : une hospitalité réciproque, un temps de visite souvent long, des achats parfois pour toute une famille. La discrétion est essentielle ; on tend et reçoit les objets de la main droite. Les salons privés sont souvent préférés.",
                "Clientèle nord-américaine : une communication directe, enthousiaste, l'usage rapide du prénom (que vous n'adoptez qu'à l'invitation du client). On apprécie l'efficacité, la transparence sur les délais, les retours et la détaxe.",
              ] },
              { h: "Ce qui marche partout", p: [
                "Apprendre trois mots de bienvenue dans les langues de vos clients les plus fréquents. Prononcer correctement un nom (demandez si besoin, c'est une marque de respect). Connaître les procédures de détaxe et d'expédition. Ne jamais commenter le pouvoir d'achat supposé d'une nationalité.",
              ] },
            ],
            keep: ["On accueille une personne, pas une nationalité", "Contexte fort : le non est indirect ; contexte faible : l'information est attendue", "Deux mains pour remettre, main droite au Moyen-Orient, prononcer juste le nom"],
            aside: { t: "Socrate le rappelle", p: "Ces repères sont des hypothèses de départ, jamais des vérités. Le comportement de la personne en face prime toujours sur la règle générale." },
          },
          {
            id: "cultures-2", kind: "roleplay", title: "Un cadeau pour une famille", minutes: 10,
            client: "Monsieur Wen, voyageur d'affaires", brief: "Fin d'après-midi. Un client entre, pressé ; il cherche des cadeaux pour la famille de son associé, avec laquelle il dîne ce soir.",
            start: "a",
            nodes: {
              a: { who: "client", say: "« Bonjour. Je dois offrir des cadeaux ce soir, à la famille d'un associé. Quatre personnes. Je n'ai pas beaucoup de temps. »", choices: [
                { t: "« Bonjour Monsieur, bienvenue. Avec plaisir : pour qui exactement, et pour quelle occasion ? »", next: "b", pts: 2, fb: "Vous accueillez, puis vous découvrez : on ne choisit pas un cadeau sans connaître ses destinataires." },
                { t: "« Je vous propose quatre carrés identiques, c'est rapide et élégant. »", next: "b2", pts: 0, fb: "Quatre pièces identiques : une maladresse possible, et une proposition faite avant toute découverte." },
                { t: "« Nos best-sellers sont par ici. »", next: "b", pts: 1, fb: "Efficace, mais impersonnel : un cadeau engage celui qui l'offre." },
              ] },
              b: { who: "client", say: "« Le père, la mère, et deux enfants adolescents. C'est une famille importante pour moi. »", choices: [
                { t: "« Je vous propose une pièce différente pour chacun, choisie selon la personne, et un emballage soigné que nous préparons pendant que vous choisissez. »", next: "c", pts: 2, fb: "Personnaliser et anticiper l'emballage : vous respectez à la fois l'enjeu et le temps du client." },
                { t: "« Pour les enfants, peut-être un petit porte-clés ? »", next: "c", pts: 1, fb: "Pourquoi pas, mais l'enjeu est la relation avec les parents : commencez par eux." },
              ] },
              b2: { who: "client", say: "Le client marque un temps, l'air gêné : « Quatre fois la même chose… non, je préférerais autre chose. »", choices: [
                { t: "« Bien sûr. Parlez-moi de chacun : je vous propose une pièce différente par personne. »", next: "c", pts: 1, fb: "Vous rattrapez la situation en revenant à la découverte." },
              ] },
              c: { who: "client", say: "« Pour le père, quelque chose de classique. Il a déjà beaucoup de montres. »", choices: [
                { t: "« Une pièce de maroquinerie de bureau, en veau grainé, que nous pouvons faire marquer à ses initiales ? »", next: "d", pts: 2, fb: "Vous écoutez (« déjà beaucoup de montres ») et vous proposez un objet durable et personnel." },
                { t: "« Une horloge de bureau, alors ? »", next: "d", pts: 0, fb: "Offrir une horloge peut être mal perçu dans certaines cultures : mieux vaut l'éviter en cadeau." },
              ] },
              d: { who: "narrateur", say: "Les quatre pièces sont choisies. Le client regarde sa montre.", choices: [
                { t: "Remettre les paquets à deux mains, rappeler la carte de la Maison, raccompagner jusqu'à la porte.", next: "fin", pts: 2, fb: "La remise à deux mains et le raccompagnement concluent avec respect." },
                { t: "Poser les sacs sur le comptoir et encaisser le client suivant.", next: "fin", pts: 0, fb: "La dernière impression est celle qui reste : on raccompagne toujours." },
              ] },
              fin: { who: "narrateur", say: "Le client vous remercie et prend votre carte : « Je reviendrai pour moi. »", choices: [] },
            },
          },
          {
            id: "cultures-3", kind: "quiz", title: "Quiz · cultures", minutes: 5,
            qs: [
              { q: "Un client vous répond « ce sera peut-être compliqué » à une proposition. Que comprenez-vous d'abord ?", opts: ["Il accepte", "Il refuse peut-être poliment : je propose une autre option", "Il n'a pas compris"], a: 1, why: "Dans une culture à contexte fort, un refus peut être indirect : proposer une alternative évite de le mettre dans l'embarras." },
              { q: "Comment remettre une carte de visite à un client venu d'Asie de l'Est ?", opts: ["D'une main, rapidement", "À deux mains, tournée vers lui pour qu'il puisse la lire", "La poser sur le comptoir"], a: 1, why: "Deux mains et la carte lisible : un geste de respect très apprécié." },
              { q: "Quelle règle prime sur tous les repères culturels ?", opts: ["Le pays d'origine", "Le comportement de la personne en face", "La langue parlée"], a: 1, why: "Les repères sont des hypothèses ; la personne réelle les confirme ou les dément." },
            ],
          },
        ],
      },
    ],
  },
  /* ======================================================================= */
  {
    id: "b3", n: "III", title: "Relation client et vente", hours: 84,
    competence: "Conduire une vente en cérémonie, construire une relation durable et comprendre les ressorts du comportement d'achat.",
    modules: [
      {
        id: "service", title: "Service client et clienteling", blurb: "Connaître, se souvenir, revenir : la relation au-delà de l'achat.",
        lessons: [
          {
            id: "service-1", kind: "lecture", title: "Le clienteling, ou l'art de se souvenir", minutes: 18,
            intro: "Dans le luxe, une part importante du chiffre d'affaires vient de clients qui reviennent. Le clienteling est l'ensemble des gestes qui transforment un acheteur d'un jour en client d'une Maison : se souvenir, proposer, inviter, sans jamais importuner.",
            sections: [
              { h: "La fiche client", p: [
                "Après l'accord du client, on note ce qui permettra de mieux le servir : ses préférences (couleurs, tailles, matières), les occasions (anniversaire, cadeau prévu), son canal préféré pour être contacté. On n'y note jamais de jugement, ni d'information sensible (santé, religion, opinions) : la fiche peut être consultée par le client, et la loi encadre les données personnelles.",
                "Une bonne fiche se relit avant chaque rendez-vous : « La dernière fois, vous cherchiez ce modèle en bleu nuit : il vient d'arriver. »",
              ] },
              { h: "Le rythme des contacts", p: [
                "Un remerciement après l'achat. Une nouvelle utile (arrivée d'une pièce attendue, retouche prête). Une invitation (présentation privée, événement en boutique). Puis le silence : le client doit avoir envie de recevoir votre message, pas l'impression d'être relancé.",
                "Chaque message a une raison d'être pour le client, pas seulement pour vos objectifs. La question à se poser : « Est-ce que je l'enverrais si je n'avais pas d'objectif ce mois-ci ? »",
              ] },
              { h: "Le service après-vente", p: [
                "Une réparation, un retour, une réclamation sont des moments de vérité : la Maison y prouve sa promesse de durée. On accueille la réclamation sans se justifier, on reformule, on propose une solution et un délai réalistes, on tient le client informé. Un client bien traité après un problème devient souvent plus fidèle qu'avant.",
              ] },
            ],
            keep: ["Une fiche client se remplit avec l'accord du client, sans donnée sensible", "Chaque contact doit avoir une raison d'être pour le client", "Une réclamation bien traitée crée de la fidélité"],
          },
          {
            id: "service-2", kind: "roleplay", title: "La cliente mécontente", minutes: 10,
            client: "Madame Laurent, cliente fidèle", brief: "Samedi, 15 h, la boutique est pleine. Une cliente entre avec un sac acheté il y a huit mois : une anse s'est décousue.",
            start: "a",
            nodes: {
              a: { who: "client", say: "« Bonjour. Regardez : huit mois, et l'anse est déjà décousue. Pour ce prix-là, je suis très déçue. »", choices: [
                { t: "« Bonjour Madame. Je comprends votre déception, et je vous remercie de nous l'apporter. Puis-je regarder avec vous ? »", next: "b", pts: 2, fb: "Accueillir l'émotion sans se justifier : la cliente se sent entendue." },
                { t: "« Ça arrive, vous l'avez peut-être trop chargé. »", next: "b2", pts: 0, fb: "Rejeter la faute sur la cliente ferme immédiatement la relation." },
                { t: "« Il faut voir avec le service après-vente. »", next: "b", pts: 0, fb: "Vous êtes le service : renvoyer ailleurs donne le sentiment d'être éconduite." },
              ] },
              b: { who: "client", say: "« J'avais besoin de ce sac pour un mariage dans trois semaines. »", choices: [
                { t: "« Je vous propose de l'envoyer à notre atelier dès aujourd'hui ; je vérifie le délai et je vous appelle lundi pour vous le confirmer. »", next: "c", pts: 2, fb: "Une solution, un délai vérifié, un engagement de rappel : c'est concret." },
                { t: "« L'atelier répond en quelques jours, ce sera prêt à temps, c'est sûr. »", next: "c", pts: 0, fb: "Ne promettez jamais un délai que vous n'avez pas vérifié." },
              ] },
              b2: { who: "client", say: "La cliente se raidit : « Je ne l'ai pas surchargé. Je voudrais parler à la responsable. »", choices: [
                { t: "« Pardonnez-moi, je me suis mal exprimé. Regardons ensemble ce qui s'est passé. »", next: "b", pts: 1, fb: "S'excuser de la formulation permet de réouvrir le dialogue." },
              ] },
              c: { who: "client", say: "« Et si ce n'est pas prêt pour le mariage ? »", choices: [
                { t: "« Je regarde avec ma responsable si nous pouvons vous prêter un modèle proche pour l'occasion. Je vous le confirme lundi avec le délai. »", next: "d", pts: 2, fb: "Vous anticipez le pire scénario avec une solution réaliste, sans la promettre seul." },
                { t: "« Nous ferons au mieux. »", next: "d", pts: 1, fb: "Correct, mais vague : la cliente repart avec son inquiétude." },
              ] },
              d: { who: "narrateur", say: "Vous remplissez le bon de réparation et notez dans la fiche client la date du mariage.", choices: [
                { t: "Lundi, appeler comme promis, même si vous n'avez pas encore toutes les réponses.", next: "fin", pts: 2, fb: "Tenir l'engagement de rappel compte plus que d'avoir toutes les réponses." },
                { t: "Attendre que l'atelier réponde avant d'appeler.", next: "fin", pts: 0, fb: "Le silence est vécu comme un oubli : rappelez à la date promise." },
              ] },
              fin: { who: "narrateur", say: "Trois semaines plus tard, la cliente revient chercher son sac et vous remercie pour le suivi.", choices: [] },
            },
          },
          {
            id: "service-3", kind: "quiz", title: "Quiz · clienteling", minutes: 5,
            qs: [
              { q: "Que ne note-t-on jamais dans une fiche client ?", opts: ["Sa couleur préférée", "Une information sur sa santé ou ses opinions", "La date d'anniversaire de son conjoint, s'il l'a donnée pour un cadeau"], a: 1, why: "Les données sensibles n'ont pas leur place dans une fiche client : la loi les protège et le client peut consulter ce qui le concerne." },
              { q: "Quel message de clienteling est le plus juste ?", opts: ["« Nos nouveautés sont arrivées, passez nous voir ! »", "« Le modèle bleu nuit que vous cherchiez en octobre vient d'arriver ; je vous le garde jusqu'à samedi si vous le souhaitez. »", "« Il reste quelques jours pour profiter de la collection. »"], a: 1, why: "Personnalisé, utile, sans pression : il prouve que vous vous souvenez de la personne." },
              { q: "Face à une réclamation, la première étape est…", opts: ["Expliquer pourquoi ce n'est pas la faute de la Maison", "Accueillir l'émotion et remercier le client d'être venu", "Proposer un geste commercial"], a: 1, why: "Un client qui se sent entendu est prêt à examiner une solution." },
            ],
          },
        ],
      },
      {
        id: "vente", title: "La cérémonie de vente", blurb: "Accueil, découverte, présentation, conclusion, au revoir : sept temps, un seul fil.",
        lessons: [
          {
            id: "vente-1", kind: "motion", title: "Les sept temps de la cérémonie", minutes: 7, scene: "ceremonie",
            caps: ["Accueillir : le seuil, le regard, le premier mot.", "Découvrir : des questions ouvertes, et l'écoute.", "Présenter, faire essayer, accueillir l'objection.", "Conclure, remettre, raccompagner, puis entretenir le lien."],
            quote: "Une vente réussie ressemble à une visite.",
            keep: ["Accueil, découverte, présentation, essayage, objection, conclusion, suivi", "La découverte prend plus de temps que la présentation", "Le suivi fait partie de la vente"],
          },
          {
            id: "vente-2", kind: "lecture", title: "Découvrir, présenter, conclure", minutes: 20,
            intro: "La vente de luxe n'est pas une technique pour convaincre : c'est une conversation qui aide une personne à trouver ce qu'elle cherche, parfois sans le savoir. Elle suit pourtant une structure précise, que l'on apprend pour mieux l'oublier.",
            sections: [
              { h: "La découverte", p: [
                "On pose des questions ouvertes (« Pour quelle occasion ? », « Comment le porterez-vous ? », « Qu'aimez-vous dans ce que vous portez déjà ? ») et l'on écoute vraiment, sans préparer sa réponse. On reformule : « Si je comprends bien, vous cherchez une pièce que vous porterez au bureau comme le soir. »",
                "Une découverte réussie se reconnaît à un signe : le client parle plus que vous.",
              ] },
              { h: "La présentation", p: [
                "On présente peu de pièces, choisies, plutôt qu'une collection entière : trop de choix fatigue et fait reporter la décision. On raconte la pièce selon la méthode « caractéristique, avantage, bénéfice » : « Ce cuir est grainé (caractéristique), il résiste aux rayures (avantage) : vous pourrez le porter tous les jours sans y penser (bénéfice). »",
                "On fait toucher, essayer, porter : une pièce tenue en main devient un peu la sienne.",
              ] },
              { h: "L'objection", p: [
                "Une objection est une demande d'information. On l'accueille (« C'est une vraie question »), on la précise (« Quand vous dites que c'est lourd, vous pensez au porté à l'épaule ? »), on répond, puis on vérifie. Le prix n'est jamais justifié par la comparaison : on parle de matière, de fabrication, de durée.",
              ] },
              { h: "La conclusion et la remise", p: [
                "Les signaux d'achat (le client revient à une pièce, demande l'entretien, imagine un usage) invitent à une question simple : « Souhaitez-vous que je vous la prépare ? ». Puis viennent l'emballage, fait devant le client, la remise à deux mains, l'explication de l'entretien et de la garantie, et le raccompagnement jusqu'à la porte.",
              ] },
            ],
            keep: ["Le client parle plus que vous pendant la découverte", "Peu de pièces, bien choisies, racontées en caractéristique, avantage, bénéfice", "Une objection est une demande d'information"],
          },
          {
            id: "vente-3", kind: "roleplay", title: "Le client hésitant", minutes: 10,
            client: "Monsieur Achour, premier achat dans la Maison", brief: "Un homme d'une trentaine d'années regarde depuis plusieurs minutes un porte-documents en vitrine intérieure, sans oser demander.",
            start: "a",
            nodes: {
              a: { who: "narrateur", say: "Le client fait un pas vers la vitrine, puis recule.", choices: [
                { t: "S'approcher à distance respectueuse : « Bonjour Monsieur. C'est l'une de nos pièces de bureau ; souhaitez-vous que je vous la montre ? »", next: "b", pts: 2, fb: "Vous offrez une porte d'entrée sans pression." },
                { t: "« Il est à 2 400 euros. »", next: "b", pts: 0, fb: "Annoncer le prix d'emblée réduit la pièce à son coût." },
                { t: "Attendre qu'il vienne demander.", next: "b", pts: 0, fb: "Un client intimidé ne demande pas : c'est à vous d'aller vers lui." },
              ] },
              b: { who: "client", say: "« Oui… C'est pour mon nouveau poste. Mais je ne sais pas si c'est raisonnable. »", choices: [
                { t: "« Félicitations pour ce nouveau poste. Comment l'utiliserez-vous au quotidien ? »", next: "c", pts: 2, fb: "Vous reconnaissez l'événement et vous passez à la découverte." },
                { t: "« C'est un investissement, il durera toute votre vie. »", next: "c", pts: 1, fb: "Vrai, mais prématuré : vous ne savez encore rien de son usage." },
              ] },
              c: { who: "client", say: "« Ordinateur, dossiers, en train deux fois par semaine. Je le trouve un peu lourd. »", choices: [
                { t: "« C'est une vraie question. Je vous propose de le porter avec votre ordinateur dedans, pour en juger vous-même. »", next: "d", pts: 2, fb: "Vous transformez l'objection en essai : la pièce tenue en main devient la sienne." },
                { t: "« Non, il n'est pas lourd. »", next: "d", pts: 0, fb: "Contredire une perception ne la change pas." },
                { t: "« Nous avons aussi un modèle plus léger en toile, je vous montre les deux. »", next: "d", pts: 1, fb: "Une alternative peut aider, mais commencez par traiter l'objection sur la pièce qui l'attire." },
              ] },
              d: { who: "client", say: "Il fait quelques pas avec le porte-documents à l'épaule, revient au miroir. « Il est vraiment beau. Et pour l'entretien ? »", choices: [
                { t: "Répondre sur l'entretien, puis : « Souhaitez-vous que je vous le prépare ? »", next: "e", pts: 2, fb: "La question sur l'entretien est un signal d'achat : vous concluez simplement." },
                { t: "« Vous savez, il en reste très peu. »", next: "e", pts: 0, fb: "La fausse urgence est une pression ; elle abîme la confiance." },
              ] },
              e: { who: "narrateur", say: "Le client accepte. Vous préparez l'emballage devant lui.", choices: [
                { t: "Lui proposer un marquage à ses initiales pour plus tard, noter son poste dans la fiche (avec son accord), le raccompagner.", next: "fin", pts: 2, fb: "Vous ouvrez la suite de la relation, avec tact." },
                { t: "Encaisser et lui souhaiter une bonne journée depuis le comptoir.", next: "fin", pts: 0, fb: "Une première vente mérite un raccompagnement." },
              ] },
              fin: { who: "narrateur", say: "Deux mois plus tard, il revient pour le marquage, et demande à vous voir.", choices: [] },
            },
          },
          {
            id: "vente-4", kind: "quiz", title: "Quiz · vente", minutes: 5,
            qs: [
              { q: "Combien de pièces présenter à un client qui hésite ?", opts: ["Toute la collection, pour qu'il ait le choix", "Peu de pièces, choisies selon la découverte", "Une seule, toujours"], a: 1, why: "Trop de choix fatigue et fait reporter la décision ; peu de pièces bien choisies aident à décider." },
              { q: "« Ce cuir résiste aux rayures » est…", opts: ["Une caractéristique", "Un avantage", "Un bénéfice"], a: 1, why: "La caractéristique est le cuir grainé ; l'avantage, la résistance ; le bénéfice, ce que le client y gagne." },
              { q: "Le client demande comment entretenir la pièce. C'est…", opts: ["Une objection", "Un signal d'achat", "Une perte de temps"], a: 1, why: "Il se projette dans l'usage : c'est le moment de conclure simplement." },
            ],
          },
        ],
      },
      {
        id: "comportement", title: "Sciences comportementales appliquées", blurb: "Comprendre comment on décide, pour mieux servir, jamais pour manipuler.",
        lessons: [
          {
            id: "comportement-1", kind: "lecture", title: "Comment décide-t-on vraiment ?", minutes: 20,
            intro: "Les sciences comportementales étudient la manière dont nous décidons réellement, loin du modèle du consommateur parfaitement rationnel. Chez Socrate, elles servent deux choses : mieux comprendre le client, et mieux apprendre. Leur règle d'usage est éthique : on éclaire une décision, on ne la force pas.",
            sections: [
              { h: "Deux vitesses de pensée", p: [
                "Les chercheurs distinguent souvent un mode rapide, intuitif, émotionnel, et un mode lent, réfléchi, analytique. Dans une boutique, le premier juge l'accueil, la lumière, le geste en quelques secondes ; le second pèse ensuite le prix, l'usage, l'entretien. Une vente réussie parle aux deux : l'émotion de la pièce et des réponses précises.",
              ] },
              { h: "Quelques biais à connaître", p: [
                "L'effet de halo : une première impression positive (un accueil soigné) colore tout le reste. L'ancrage : le premier chiffre entendu sert de référence aux suivants. L'aversion à la perte : renoncer à quelque chose pèse plus lourd que de l'obtenir. L'effet de dotation : on attribue plus de valeur à un objet que l'on a tenu ou porté. La surcharge de choix : au-delà de quelques options, on reporte la décision.",
                "Chacun de ces biais peut servir le client (un essai aide vraiment à se projeter) ou le desservir (une fausse rareté crée une urgence artificielle). La ligne est claire : on ne dit rien de faux, on ne crée aucune pression.",
              ] },
              { h: "La règle du pic et de la fin", p: [
                "Nous ne gardons pas d'une expérience la moyenne de ses moments, mais son moment le plus intense et sa fin. Une attente un peu longue s'oublie si la remise est belle et l'au revoir chaleureux. C'est pourquoi le dernier geste compte autant : le paquet, la porte, le mot de la fin.",
              ] },
              { h: "Pour apprendre, aussi", p: [
                "La méthode Socrate applique les mêmes sciences à la formation : la répétition espacée (revoir une notion à intervalles croissants), l'effet test (se tester fixe mieux que relire), l'alternance des sujets, et l'apprentissage par la pratique, avec un retour immédiat. C'est pourquoi chaque module mêle lecture, quiz, mise en situation et carnet.",
              ] },
            ],
            keep: ["Une vente parle à l'intuition et à la réflexion", "Halo, ancrage, aversion à la perte, dotation, surcharge de choix", "Pic et fin : la dernière impression est celle qui reste"],
            aside: { t: "La charte Socrate", p: "Comprendre un biais pour mieux servir : oui. L'exploiter pour faire acheter ce dont le client n'a pas besoin : jamais." },
          },
          {
            id: "comportement-2", kind: "motion", title: "Le pic et la fin", minutes: 6, scene: "picfin",
            caps: ["Une visite en boutique, minute après minute.", "Une attente, un essayage, une découverte : l'émotion monte et descend.", "Pourtant la mémoire ne retient que deux points : le pic…", "… et la fin. Soignez le dernier geste : c'est lui qui reste."],
            quote: "On ne se souvient pas d'une moyenne.",
            keep: ["La mémoire retient le moment le plus fort et le dernier", "Une fin soignée rachète une attente", "Le raccompagnement est un investissement"],
          },
          {
            id: "comportement-3", kind: "cas", title: "Étude de cas · la file d'attente de décembre", minutes: 14, maison: "Maison Ombelle, boutique de la rive gauche",
            context: [
              "Décembre. La boutique de la Maison Ombelle reçoit deux fois plus de visiteurs qu'en temps normal. Le temps d'attente avant d'être servi atteint vingt minutes le samedi.",
              "Les avis en ligne baissent : les clients parlent de l'attente, mais aussi d'une remise « expédiée » et d'emballages faits « en arrière-boutique ».",
              "La directrice vous demande des propositions fondées sur ce que vous savez du comportement des clients.",
            ],
            data: [{ k: "Attente moyenne le samedi", v: "20 min" }, { k: "Visiteurs le samedi", v: "≈ 600" }, { k: "Note moyenne des avis", v: "4,1 / 5 (contre 4,6 en octobre)" }],
            qs: [
              { q: "Quelle action aura le plus d'effet sur le souvenir laissé ?", opts: ["Réduire l'attente de deux minutes", "Soigner la remise : emballage devant le client, raccompagnement", "Mettre de la musique plus forte"], a: 1, why: "Selon la règle du pic et de la fin, la fin pèse lourd dans le souvenir ; elle est aujourd'hui « expédiée »." },
              { q: "Comment rendre l'attente plus acceptable ?", opts: ["Ne rien dire, pour ne pas inquiéter", "Accueillir chaque arrivant, annoncer un délai honnête, proposer un siège ou une boisson", "Promettre « deux minutes » à tout le monde"], a: 1, why: "Une attente annoncée et accompagnée paraît plus courte qu'une attente incertaine ; une promesse fausse aggrave la déception." },
              { q: "Faut-il afficher « dernières pièces disponibles » pour accélérer les décisions ?", opts: ["Oui, toujours", "Seulement si c'est vrai, et sans en faire un argument de pression", "Oui, c'est le principe de rareté"], a: 1, why: "Une rareté inventée est une tromperie ; une rareté vraie peut être mentionnée comme une information." },
            ],
            open: "Rédigez en quelques lignes le « script d'accueil » d'un samedi de décembre pour l'hôte ou l'hôtesse à l'entrée.",
          },
        ],
      },
    ],
  },
  /* ======================================================================= */
  {
    id: "b4", n: "IV", title: "Retail et expérience boutique", hours: 63,
    competence: "Mettre en scène l'offre, piloter la performance d'une boutique et animer une équipe de vente.",
    modules: [
      {
        id: "merch", title: "Merchandising et vitrine", blurb: "Composer un espace comme une page : rythme, respiration, point focal.",
        lessons: [
          {
            id: "merch-1", kind: "lecture", title: "Les règles de la mise en scène", minutes: 16,
            intro: "Le visual merchandising traduit l'univers d'une Maison dans l'espace : la vitrine attire, la boutique raconte, la table invite à toucher. Dans le luxe, la règle d'or est la respiration : chaque pièce doit avoir l'espace d'être regardée.",
            sections: [
              { h: "La vitrine", p: [
                "Une vitrine se lit en trois secondes depuis le trottoir. Elle a un point focal (une pièce, une scène), une composition (souvent en triangle ou en pyramide, la pièce majeure au sommet), une lumière qui sculpte plutôt qu'elle n'inonde. Elle change à chaque temps fort de la Maison : lancement, fêtes, saison.",
              ] },
              { h: "La boutique", p: [
                "La zone la plus vue se situe à hauteur des yeux ; c'est là que l'on place les pièces que l'on veut faire découvrir. Les familles de produits se regroupent par univers ou par usage, avec un fil logique d'un espace à l'autre. Le rythme alterne pleins et vides : un mur chargé appelle une table dégagée.",
                "La règle de trois (trois pièces, trois hauteurs, trois couleurs) aide à composer un ensemble harmonieux. Les pièces icônes ont une place fixe, que les clients fidèles savent retrouver.",
              ] },
              { h: "L'entretien de la mise en scène", p: [
                "Une pièce manipulée est remise en place immédiatement. Les vitres, miroirs et présentoirs sont impeccables avant l'ouverture. Une boutique se regarde chaque matin avec les yeux d'un client qui entre pour la première fois.",
              ] },
            ],
            keep: ["Un point focal, une composition, une lumière qui sculpte", "Hauteur des yeux pour les pièces à découvrir", "La respiration : chaque pièce a l'espace d'être regardée"],
          },
          {
            id: "merch-2", kind: "motion", title: "Composer une vitrine", minutes: 6, scene: "vitrine",
            caps: ["Une vitrine vide, une arche, une lumière.", "Trois hauteurs : un socle, une colonne, un plateau.", "La pièce majeure au sommet du triangle, les autres l'accompagnent.", "Un seul accent de couleur. Le regard sait où se poser."],
            quote: "Le vide est un matériau.",
            keep: ["Composer en triangle ou en pyramide", "Trois hauteurs, un point focal", "Un accent de couleur, pas plus"],
          },
          {
            id: "merch-3", kind: "quiz", title: "Quiz · merchandising", minutes: 5,
            qs: [
              { q: "Où placer une pièce que l'on veut faire découvrir ?", opts: ["Au sol", "À hauteur des yeux", "En hauteur, hors de portée"], a: 1, why: "La zone à hauteur des yeux est la plus regardée." },
              { q: "Un mur est très chargé. Que faire de la table devant lui ?", opts: ["La charger aussi, pour la cohérence", "La dégager, pour créer une respiration", "La retirer"], a: 1, why: "Le rythme alterne pleins et vides : la respiration valorise chaque pièce." },
              { q: "Combien de temps un passant regarde-t-il une vitrine avant de décider d'entrer ou non ?", opts: ["Quelques secondes", "Une minute", "Cinq minutes"], a: 0, why: "Une vitrine doit se lire en un instant : d'où l'importance du point focal." },
            ],
          },
        ],
      },
      {
        id: "kpi", title: "Retail et indicateurs de boutique", blurb: "Trafic, transformation, panier moyen : lire les chiffres pour mieux servir.",
        lessons: [
          {
            id: "kpi-1", kind: "lecture", title: "Les indicateurs qui comptent", minutes: 16,
            intro: "Les chiffres d'une boutique ne sont pas une fin en soi : ils racontent comment les clients vivent la visite. Un conseiller qui sait les lire comprend où concentrer ses efforts.",
            sections: [
              { h: "Les quatre indicateurs de base", p: [
                "Le trafic : le nombre de visiteurs qui entrent. Le taux de transformation : la part des visiteurs qui achètent (nombre de tickets divisé par le trafic). Le panier moyen : le chiffre d'affaires divisé par le nombre de tickets. L'indice de vente (ou UPT) : le nombre moyen d'articles par ticket.",
                "Chiffre d'affaires = trafic × taux de transformation × panier moyen. Cette équation montre qu'il y a trois leviers, et qu'ils ne demandent pas les mêmes gestes.",
              ] },
              { h: "Les indicateurs de relation", p: [
                "Le taux de recrutement (part des ventes à de nouveaux clients), le taux de réachat (clients revenus dans l'année), le taux de fiches clients complétées avec accord, et la satisfaction, souvent mesurée par une question simple après l'achat.",
              ] },
              { h: "Lire un chiffre sans se tromper", p: [
                "Une baisse de transformation un samedi très fréquenté n'a pas la même cause qu'une baisse un mardi calme. On compare toujours à une période comparable, on regarde les chiffres ensemble, et on cherche la cause dans le terrain avant de conclure.",
              ] },
            ],
            keep: ["CA = trafic × transformation × panier moyen", "Transformation = tickets ÷ visiteurs ; panier moyen = CA ÷ tickets", "Comparer à une période comparable, chercher la cause sur le terrain"],
          },
          {
            id: "kpi-2", kind: "cas", title: "Étude de cas · la boutique de l'avenue", minutes: 15, maison: "Joaillerie Vasseur, boutique de l'avenue",
            context: [
              "La boutique de la Joaillerie Vasseur compare deux semaines de novembre. Le trafic a augmenté grâce à une vitrine très remarquée, mais le chiffre d'affaires n'a presque pas bougé.",
              "L'équipe est passée de cinq à quatre conseillers la deuxième semaine.",
            ],
            data: [
              { k: "Semaine 1 · trafic / tickets / CA", v: "400 visiteurs · 40 tickets · 120 000 €" },
              { k: "Semaine 2 · trafic / tickets / CA", v: "600 visiteurs · 42 tickets · 121 800 €" },
            ],
            qs: [
              { q: "Quel est le taux de transformation de la semaine 2 ?", opts: ["10 %", "7 %", "4,2 %"], a: 1, why: "42 tickets ÷ 600 visiteurs = 7 %. Il était de 10 % la semaine 1 (40 ÷ 400)." },
              { q: "Quel est le panier moyen de la semaine 2 ?", opts: ["2 900 €", "3 000 €", "2 030 €"], a: 0, why: "121 800 € ÷ 42 tickets = 2 900 €, contre 3 000 € la semaine 1." },
              { q: "Quelle hypothèse explique le mieux ces chiffres ?", opts: ["La vitrine fait fuir les clients", "Plus de visiteurs, moins de conseillers : une partie des visiteurs n'a pas été accueillie", "Les prix ont augmenté"], a: 1, why: "Le trafic a bondi pendant que l'équipe diminuait : la transformation chute, signe d'un accueil saturé." },
            ],
            open: "Proposez deux actions concrètes pour la semaine suivante, en précisant l'indicateur que chacune doit améliorer.",
          },
          {
            id: "kpi-3", kind: "quiz", title: "Quiz · indicateurs", minutes: 5,
            qs: [
              { q: "Une boutique fait 50 000 € avec 25 tickets. Son panier moyen ?", opts: ["2 000 €", "1 250 €", "2 500 €"], a: 0, why: "50 000 € ÷ 25 = 2 000 €." },
              { q: "300 visiteurs, 15 tickets : le taux de transformation ?", opts: ["15 %", "5 %", "20 %"], a: 1, why: "15 ÷ 300 = 5 %." },
              { q: "Que mesure l'indice de vente (UPT) ?", opts: ["Le nombre d'articles par ticket", "Le nombre de visiteurs par heure", "Le prix moyen d'un article"], a: 0, why: "C'est le nombre moyen d'articles vendus par ticket." },
            ],
          },
        ],
      },
      {
        id: "management", title: "Management en boutique", blurb: "Le brief du matin, le feedback, le coaching : faire grandir une équipe.",
        lessons: [
          {
            id: "management-1", kind: "lecture", title: "Animer une équipe de vente", minutes: 16,
            intro: "Un responsable de boutique ne vend plus seul : il crée les conditions pour que chacun vende bien, avec plaisir. Son outil principal est le rituel.",
            sections: [
              { h: "Les rituels", p: [
                "Le brief du matin, dix minutes avant l'ouverture : les chiffres de la veille, l'objectif du jour, une nouveauté produit, un rendez-vous client important, un point de culture. Le débrief du soir, plus court : ce qui a marché, ce qui a manqué. Un point individuel régulier avec chaque conseiller.",
              ] },
              { h: "Le feedback", p: [
                "Un retour utile décrit une situation précise, un comportement observable et son effet (« Tout à l'heure, quand tu as raccompagné la cliente jusqu'à la porte, elle s'est retournée pour te remercier »). On le donne vite, en privé quand il est correctif, en public quand il est positif et que la personne l'accepte.",
              ] },
              { h: "Le coaching de vente", p: [
                "Observer une vente, puis poser des questions plutôt que donner des réponses : « Qu'est-ce qui t'a fait proposer cette pièce ? », « Que ferais-tu autrement ? ». Fixer un seul axe de progrès à la fois. Célébrer les progrès, pas seulement les résultats.",
              ] },
            ],
            keep: ["Brief du matin, débrief du soir, point individuel", "Feedback : situation, comportement, effet", "Coacher par questions, un axe à la fois"],
          },
          {
            id: "management-2", kind: "roleplay", title: "Le feedback difficile", minutes: 8,
            client: "Léa, conseillère de vente depuis deux ans", brief: "Vous êtes responsable de boutique. Ce matin, Léa a consulté son téléphone devant une cliente qui attendait. Vous la voyez en pause.",
            start: "a",
            nodes: {
              a: { who: "narrateur", say: "Léa revient de sa pause. Vous êtes seuls dans la réserve.", choices: [
                { t: "« Léa, je peux te parler deux minutes ? Ce matin, pendant que la cliente attendait au comptoir, tu regardais ton téléphone. Elle l'a remarqué. »", next: "b", pts: 2, fb: "En privé, factuel : situation, comportement, effet." },
                { t: "« Tu es toujours sur ton téléphone. »", next: "b2", pts: 0, fb: "« Toujours » est un jugement : il provoque la défense, pas le changement." },
              ] },
              b: { who: "client", say: "« Oui… ma fille était malade, j'attendais un message de l'école. Je suis désolée. »", choices: [
                { t: "« Je comprends. La prochaine fois, préviens-moi : je te remplace quelques minutes et tu regardes tranquillement en réserve. »", next: "c", pts: 2, fb: "Vous écoutez la cause et vous proposez une solution qui respecte la personne et la cliente." },
                { t: "« Ce n'est pas mon problème. »", next: "c", pts: 0, fb: "Ignorer la cause abîme la confiance ; le comportement reviendra." },
              ] },
              b2: { who: "client", say: "« Ce n'est pas vrai, c'était juste ce matin… »", choices: [
                { t: "« Tu as raison, je reformule : ce matin, devant la cliente qui attendait. Qu'est-ce qui s'est passé ? »", next: "b", pts: 1, fb: "Revenir aux faits permet de reprendre la conversation." },
              ] },
              c: { who: "client", say: "« Merci. Ça ne se reproduira pas. »", choices: [
                { t: "« Merci à toi. Et bravo pour la vente de cet après-midi, la cliente était ravie. »", next: "fin", pts: 2, fb: "Terminer sur une reconnaissance sincère équilibre l'échange." },
                { t: "« J'espère bien. »", next: "fin", pts: 0, fb: "Une fin sèche laisse un souvenir amer : pic et fin, encore." },
              ] },
              fin: { who: "narrateur", say: "Le lendemain, Léa vous prévient avant de prendre un appel. L'incident est clos.", choices: [] },
            },
          },
        ],
      },
    ],
  },
  /* ======================================================================= */
  {
    id: "b5", n: "V", title: "Marque, produit et digital", hours: 56,
    competence: "Comprendre comment naît une collection, comment une Maison se raconte et comment elle dialogue avec ses clients en ligne.",
    modules: [
      {
        id: "produit", title: "Développement produit", blurb: "Du brief à la boutique : le long chemin d'une pièce.",
        lessons: [
          {
            id: "produit-1", kind: "lecture", title: "La vie d'une collection", minutes: 16,
            intro: "Une pièce que le client découvre en boutique a souvent commencé sa vie plus d'un an auparavant. Comprendre ce chemin permet d'en parler avec respect et précision.",
            sections: [
              { h: "Du brief au prototype", p: [
                "Tout commence par un brief : à qui s'adresse la collection, quel usage, quel prix, quelle place dans l'offre. La direction artistique compose un univers (planches d'inspiration, matières, couleurs). Les modélistes et les ateliers réalisent des prototypes, ajustés plusieurs fois.",
              ] },
              { h: "De l'échantillon à la production", p: [
                "Une fois validés, les modèles sont présentés aux équipes commerciales, qui décident des quantités. Le développement industriel organise l'approvisionnement des matières, les contrôles qualité, la fabrication. Le cycle complet, de l'idée à la boutique, dure souvent douze à dix-huit mois.",
              ] },
              { h: "Permanent et saisonnier", p: [
                "Une Maison équilibre des pièces permanentes, souvent ses icônes, qui traversent les années, et des pièces saisonnières ou en édition limitée, qui créent la nouveauté. Le conseiller doit savoir à laquelle des deux familles appartient chaque pièce : on ne raconte pas de la même façon une icône et une création de saison.",
              ] },
            ],
            keep: ["Brief, univers, prototype, validation, production", "Douze à dix-huit mois de l'idée à la boutique", "Icônes permanentes et créations de saison ne se racontent pas pareil"],
          },
          {
            id: "produit-2", kind: "cas", title: "Étude de cas · une capsule pour l'été", minutes: 14, maison: "Maison Céleste, maroquinerie et accessoires",
            context: [
              "La Maison Céleste souhaite lancer une petite collection capsule pour l'été : trois pièces de maroquinerie légère pour une clientèle plus jeune, sans affaiblir son image.",
              "Le studio propose une toile enduite bordée de cuir, deux couleurs saisonnières et une réinterprétation miniature du sac icône de la Maison.",
            ],
            data: [{ k: "Délai avant le lancement", v: "11 mois" }, { k: "Pièces", v: "3 modèles · 2 couleurs" }, { k: "Clientèle visée", v: "25-35 ans, premier achat" }],
            qs: [
              { q: "Pourquoi réinterpréter l'icône en miniature ?", opts: ["Pour vendre moins cher la même pièce", "Pour offrir une porte d'entrée dans l'univers de la Maison, reconnaissable", "Pour remplacer l'icône"], a: 1, why: "Une version accessible et reconnaissable invite de nouveaux clients sans diluer l'icône, qui reste permanente." },
              { q: "Le délai de 11 mois est-il confortable ?", opts: ["Oui, très large", "Il est serré au regard d'un cycle habituel de douze à dix-huit mois", "Il est sans importance"], a: 1, why: "Il impose de choisir des matières déjà maîtrisées et de limiter le nombre de prototypes." },
              { q: "En boutique, comment présenter cette capsule à une cliente fidèle des icônes ?", opts: ["Comme le remplacement de son sac préféré", "Comme un clin d'œil saisonnier, complémentaire de ses pièces permanentes", "Ne pas la lui présenter"], a: 1, why: "La capsule complète l'univers ; elle ne remplace pas l'icône." },
            ],
            open: "Rédigez en trois phrases l'histoire que vous raconteriez en boutique pour présenter la capsule.",
          },
        ],
      },
      {
        id: "marketing", title: "Marketing du luxe et storytelling", blurb: "Rareté, prix, récit : pourquoi le luxe ne se vend pas comme le reste.",
        lessons: [
          {
            id: "marketing-1", kind: "lecture", title: "Les règles à rebours du luxe", minutes: 18,
            intro: "Des chercheurs ont décrit le marketing du luxe comme un ensemble de règles « à rebours » du marketing classique. Le luxe ne cherche pas à plaire à tous, ne justifie pas son prix par la comparaison et ne cède pas à la demande à tout prix.",
            sections: [
              { h: "Rareté et désir", p: [
                "Une Maison entretient une distance : tout le monde ne peut pas tout avoir, tout de suite. Cette rareté peut être naturelle (une matière, un temps d'atelier) ou maîtrisée (des quantités limitées). Elle doit toujours être vraie.",
              ] },
              { h: "Le prix", p: [
                "Dans le luxe, on ne baisse pas les prix pour vendre davantage : on les tient, et souvent on les augmente. Le prix ne se compare pas, il s'explique par la matière, le temps, le geste. Les soldes et les promotions sont rares ou absentes.",
              ] },
              { h: "Le récit", p: [
                "Une Maison se raconte autour de cinq piliers : un fondateur, un lieu, un geste, une matière, une pièce icône. Un bon récit est vrai, court, incarné : il tient en une phrase que le client pourra répéter. On ne récite pas le récit de la Maison ; on choisit le fragment qui touche cette personne-là.",
              ] },
              { h: "La communication", p: [
                "La communication du luxe parle d'univers plus que de produits : des images, des lieux, des artisans. Les événements (présentations privées, expositions, défilés) créent des moments rares. Les célébrités incarnent une Maison ; en boutique, on ne les cite pas pour vendre.",
              ] },
            ],
            keep: ["La rareté doit être vraie", "Le prix s'explique, il ne se compare pas", "Fondateur, lieu, geste, matière, icône : choisir le fragment qui touche"],
          },
          {
            id: "marketing-2", kind: "quiz", title: "Quiz · marketing et récit", minutes: 5,
            qs: [
              { q: "Un client demande pourquoi la pièce coûte plus cher qu'une autre, ailleurs. Vous…", opts: ["Comparez les deux prix", "Expliquez la matière, le temps de fabrication et la durée de vie", "Proposez une remise"], a: 1, why: "Le prix s'explique par la valeur de la pièce, jamais par la comparaison." },
              { q: "Qu'est-ce qu'un bon récit en boutique ?", opts: ["L'histoire complète de la Maison", "Un fragment vrai, court, choisi pour la personne", "Une anecdote sur une célébrité"], a: 1, why: "Le client doit pouvoir le retenir et le répéter." },
              { q: "Une rareté inventée pour pousser à l'achat est…", opts: ["Une technique classique", "Une tromperie, contraire à l'éthique et à la confiance", "Une forme de storytelling"], a: 1, why: "La rareté est un argument seulement lorsqu'elle est vraie." },
            ],
          },
        ],
      },
      {
        id: "digital", title: "Digital et luxe", blurb: "La boutique continue en ligne : messageries, rendez-vous, contenus.",
        lessons: [
          {
            id: "digital-1", kind: "lecture", title: "Une seule Maison, tous les canaux", minutes: 16,
            intro: "Le client d'aujourd'hui découvre une pièce sur un réseau social, la réserve en ligne, l'essaie en boutique, se la fait livrer et pose ses questions par messagerie. Pour lui, c'est une seule Maison. Pour vous, c'est une seule relation.",
            sections: [
              { h: "L'omnicanal", p: [
                "Réserver en ligne et retirer en boutique, prendre rendez-vous pour un essayage privé, se faire livrer depuis la boutique : ces parcours mélangent les canaux. Le conseiller doit connaître chacun d'eux pour ne jamais répondre « ça, c'est le site ».",
              ] },
              { h: "Le clienteling digital", p: [
                "Les messageries professionnelles permettent d'envoyer une photo, une vidéo d'essayage, une invitation. Le ton reste celui de la Maison : vouvoiement, formules complètes, horaires raisonnables. On n'utilise que les outils autorisés par la Maison, jamais son téléphone personnel, et on respecte le choix du client de ne plus être contacté.",
              ] },
              { h: "Les contenus et les données", p: [
                "Les Maisons produisent des contenus (vidéos d'atelier, récits, conseils d'entretien) que le conseiller peut partager pour enrichir une conversation. Les données clients aident à personnaliser, à condition d'être collectées avec consentement et utilisées pour servir le client. Les outils d'intelligence artificielle aident à préparer et à traduire ; ils ne remplacent ni le regard ni la relation.",
              ] },
            ],
            keep: ["Pour le client, une seule Maison quel que soit le canal", "Messagerie : les outils de la Maison, le ton de la Maison", "Les données servent le client, avec son consentement"],
          },
          {
            id: "digital-2", kind: "cas", title: "Étude de cas · le message du dimanche soir", minutes: 12, maison: "Atelier Morel, horlogerie",
            context: [
              "Un client de l'Atelier Morel écrit un dimanche à 22 h sur la messagerie de la Maison : il hésite entre deux montres essayées samedi et demande une vidéo du bracelet acier porté.",
              "Vous êtes en repos le dimanche. Votre collègue de permanence n'a pas accès à votre portefeuille clients.",
            ],
            qs: [
              { q: "Que faites-vous ?", opts: ["Je réponds tout de suite depuis mon téléphone personnel", "Un message automatique de la Maison accuse réception ; je réponds lundi matin, avec la vidéo", "J'attends qu'il relance"], a: 1, why: "On utilise les outils de la Maison, à des horaires raisonnables, et l'on répond vite et bien le jour ouvré." },
              { q: "La vidéo du bracelet porté doit être…", opts: ["Filmée avec soin sur un fond neutre, sous la lumière de la boutique", "Prise rapidement, l'important est d'envoyer", "Remplacée par une photo du catalogue"], a: 0, why: "Une vidéo soignée prolonge l'essayage ; le soin du contenu est celui de la Maison." },
              { q: "Le client ne répond pas après votre vidéo. Vous…", opts: ["Relancez le soir même", "Laissez quelques jours, puis proposez un rendez-vous pour réessayer les deux modèles", "Ne relancez jamais"], a: 1, why: "Une relance utile et espacée, avec une proposition concrète, respecte le rythme du client." },
            ],
            open: "Rédigez le message que vous enverriez lundi matin, avec la vidéo.",
          },
        ],
      },
    ],
  },
  /* ======================================================================= */
  {
    id: "b6", n: "VI", title: "Luxe responsable et projet professionnel", hours: 42,
    competence: "Expliquer les engagements de durabilité d'une Maison avec exactitude et construire son projet dans le luxe.",
    modules: [
      {
        id: "rse", title: "RSE et luxe durable", blurb: "Traçabilité, réparation, seconde main : parler vrai de durabilité.",
        lessons: [
          {
            id: "rse-1", kind: "lecture", title: "Le luxe, la durée et la preuve", minutes: 18,
            intro: "Le luxe a un argument naturel de durabilité : des pièces faites pour durer, réparées, transmises. Mais les clients attendent désormais des preuves, et la loi encadre ce qu'une entreprise peut affirmer.",
            sections: [
              { h: "Traçabilité des matières", p: [
                "Savoir d'où vient un cuir, une soie, une pierre est devenu un enjeu central. Des certifications et des organisations sectorielles encadrent les tanneries, la joaillerie ou l'approvisionnement en diamants bruts. Le conseiller ne doit citer que les engagements publiés par sa Maison, avec exactitude.",
              ] },
              { h: "Réparer, transmettre, revendre", p: [
                "Les services de réparation et d'entretien prolongent la vie des pièces. La seconde main et la revente certifiée se développent, parfois organisées par les Maisons elles-mêmes. L'upcycling réutilise des matières existantes. Chacun de ces services est aussi un prétexte à revoir un client.",
              ] },
              { h: "Dire vrai", p: [
                "En France, la loi encadre les allégations environnementales et interdit la destruction des invendus non alimentaires. Un terme vague (« écologique », « responsable ») sans preuve peut tromper le client. On préfère une information précise : « Ce cuir provient d'une tannerie certifiée », « Cette pièce peut être réparée dans nos ateliers ».",
              ] },
              { h: "La dimension sociale", p: [
                "La transmission des savoir-faire, la formation des artisans, les conditions de travail chez les fournisseurs font partie de la responsabilité d'une Maison. Ce sont aussi des récits vrais, souvent plus touchants qu'un slogan.",
              ] },
            ],
            keep: ["Ne citer que les engagements publiés par la Maison", "Réparation, seconde main, upcycling prolongent la vie des pièces", "Une information précise plutôt qu'un mot vague"],
          },
          {
            id: "rse-2", kind: "cas", title: "Étude de cas · « est-ce que c'est écologique ? »", minutes: 12, maison: "Maison Daussange, prêt-à-porter",
            context: [
              "Une cliente demande si le manteau qu'elle essaie est « écologique ». La fiche produit indique : laine vierge, filature européenne, doublure en viscose. La Maison a publié un rapport de durabilité, et propose un service de réparation.",
            ],
            qs: [
              { q: "Quelle réponse est la plus juste ?", opts: ["« Oui, totalement écologique. »", "« La laine est filée en Europe et la Maison propose de le réparer dans ses ateliers ; je peux vous montrer les engagements publiés. »", "« Je ne sais pas. »"], a: 1, why: "Des faits précis et vérifiables, plus une source : c'est honnête et utile." },
              { q: "Pourquoi éviter le mot « écologique » seul ?", opts: ["Il est trop long", "C'est une allégation vague qui peut tromper le client", "Il est interdit de parler d'écologie"], a: 1, why: "Les allégations environnementales doivent être précises et justifiées." },
              { q: "Le service de réparation est aussi…", opts: ["Une contrainte", "Une occasion de revoir la cliente et de prolonger la relation", "Sans rapport avec la vente"], a: 1, why: "Chaque service après-vente est un moment de relation." },
            ],
            open: "Écrivez la réponse que vous feriez à la cliente, en trois phrases au plus.",
          },
        ],
      },
      {
        id: "projet", title: "Construire son projet dans le luxe", blurb: "Métiers, réseaux, entretiens : préparer son entrée.",
        lessons: [
          {
            id: "projet-1", kind: "motion", title: "Trouver sa place", minutes: 6, scene: "boussole",
            caps: ["Une boussole, quatre directions.", "Le client, le produit, l'image, l'organisation.", "Chaque métier du luxe penche vers l'une d'elles.", "Votre place est là où votre talent rencontre un besoin de la Maison."],
            quote: "On ne choisit pas un métier, on choisit une manière de servir.",
            keep: ["Quatre familles : client, produit, image, organisation", "Le test des métiers vous aide à vous situer", "Un projet se construit avec des rencontres, pas seulement des candidatures"],
          },
          {
            id: "projet-2", kind: "lecture", title: "Préparer son entrée", minutes: 14,
            intro: "Que vous sortiez d'école ou que vous changiez de voie, l'entrée dans le luxe se prépare comme une visite de Maison : on se renseigne, on se présente avec soin, on revient.",
            sections: [
              { h: "Se renseigner", p: [
                "Connaître l'histoire, les pièces icônes, les engagements et l'actualité de chaque Maison visée. Visiter ses boutiques en client, observer l'accueil, la mise en scène, les tenues. Lire ses rapports publics.",
              ] },
              { h: "Se présenter", p: [
                "Un CV sobre, d'une page, qui met en avant les expériences de relation client, les langues, les preuves d'exigence. Une lettre qui parle de la Maison avant de parler de soi. Une présence en ligne cohérente.",
              ] },
              { h: "Votre force, si vous changez de voie", p: [
                "Une expérience dans l'hôtellerie, la restauration, la santé, l'enseignement, la banque ou l'artisanat se traduit en compétences précieuses : l'écoute, la gestion des situations délicates, la rigueur, la discrétion. Le parcours Reconversion vous aide à les nommer et à les prouver.",
              ] },
            ],
            keep: ["Visiter les boutiques en client", "Parler de la Maison avant de parler de soi", "Une reconversion apporte des compétences : nommez-les"],
          },
        ],
      },
    ],
  },
];

/* ---------- Accès rapides ---------- */

export const ALL_MODULES = BLOCS.flatMap((b) => b.modules.map((m) => ({ ...m, bloc: b })));
export const ALL_LESSONS = BLOCS.flatMap((b) => b.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m, bloc: b }) as Lesson & { module: Module; bloc: Bloc })));
export const lessonById = (id: string) => ALL_LESSONS.find((l) => l.id === id);
export const blocOfLesson = (id: string) => lessonById(id)?.bloc;
export const TOTAL_HOURS = BLOCS.reduce((a, b) => a + b.hours, 0);

/* Les questions d'une évaluation de bloc : toutes les questions de quiz et d'études de cas du bloc. */
export function blocQuestions(b: Bloc): Q[] {
  return b.modules.flatMap((m) => m.lessons.flatMap((l) => (l.kind === "quiz" || l.kind === "cas" ? l.qs : [])));
}

/* Sujets du jury blanc : une mise en situation tirée au sort, à présenter à l'oral. */
export const JURY_SUJETS = [
  { id: "j1", t: "La cliente pressée", d: "Une cliente entre dix minutes avant la fermeture pour un cadeau de dernière minute. Conduisez la vente, de l'accueil au raccompagnement." },
  { id: "j2", t: "La réclamation au téléphone", d: "Un client appelle : la pièce livrée ne correspond pas à sa commande. Traitez la réclamation et proposez une solution." },
  { id: "j3", t: "La présentation d'une icône", d: "Présentez la pièce icône d'une Maison fictive de votre choix en deux minutes : fondateur, lieu, geste, matière." },
  { id: "j4", t: "Le client international", d: "Un couple en voyage cherche une montre pour leur fils. Ils parlent peu français. Accueillez et accompagnez." },
  { id: "j5", t: "Le brief du matin", d: "Vous êtes responsable de boutique. Animez le brief du samedi de décembre, chiffres de la veille à l'appui." },
];
export const JURY_GRILLE = [
  { id: "accueil", t: "Accueil et savoir-être", d: "Posture, vouvoiement, premier contact" },
  { id: "decouverte", t: "Découverte et écoute", d: "Questions ouvertes, reformulation" },
  { id: "culture", t: "Culture et argumentation", d: "Matières, récit, caractéristique · avantage · bénéfice" },
  { id: "objection", t: "Gestion des moments délicats", d: "Objection, réclamation, tact" },
  { id: "conclusion", t: "Conclusion et suivi", d: "Remise, raccompagnement, suite de la relation" },
];
