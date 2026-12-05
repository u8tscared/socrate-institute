import type { ReactNode } from "react";
import type { DocDef } from "./model";
import { Box, Cols, Cover, H, Keys, Kicker, Lead, List, P, Page, Picto, Quote, Rule, Table, type PictoName } from "./parts";

/* Les six fiches mémo post-formation : couverture, les dix clés, l'outil, le passage à l'action. */

type FicheIn = {
  id: string; title: string; sub: string; picto: PictoName; second?: PictoName; theme: string; keywords: string; ref: string;
  lead: string; keys: [string, string][]; quote: [string, string];
  tool: { h: string; kicker: string; body: ReactNode };
  action: string[]; deeper: string[]; mistakes?: [string, string][];
};

const fiche = (f: FicheIn): DocDef => ({
  id: f.id, title: f.title, short: "Fiche mémo · " + f.theme, sub: f.sub, espace: ["participant", "maison"], type: "fiche", format: "a4",
  picto: f.picto, ref: f.ref, updated: "Décembre 2026", keywords: f.keywords,
  pages: () => [
    <Cover key="c" kicker="Fiche mémo · après la formation" title={f.title} sub={f.sub} picto={f.picto} second={f.second}
      meta={[["Thème", f.theme], ["Lecture", "6 minutes"], ["Format", "3 pages"]]} note="À garder près de soi : en réserve, dans le carnet, sur le téléphone." />,
    <Page key="1">
      <H n={1} kicker="L'essentiel en une page">Les dix clés</H>
      <Lead>{f.lead}</Lead>
      <Keys items={f.keys} />
      <div className="dp-sp" />
      <Rule kind="laurier" />
      <Quote by={f.quote[1]}>{f.quote[0]}</Quote>
    </Page>,
    <Page key="2" tone="warm">
      <H n={2} kicker={f.tool.kicker}>{f.tool.h}</H>
      {f.tool.body}
      <div className="dp-sp" />
      <Cols n={2} gap={18}>
        <Box title="Demain, en boutique" picto="coche" tone="line"><List mark="check" items={f.action} /></Box>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {f.mistakes && <Box title="Les faux pas" picto="oeil" tone="clatte"><List mark="dash" items={f.mistakes.map(([a, b]) => <><b>{a}</b> {b}</>)} /></Box>}
          <Box title="Pour aller plus loin" picto="formation" tone="latte"><List items={f.deeper} /></Box>
        </div>
      </Cols>
    </Page>,
  ],
});

/* ---------- 1 · Culture Luxe ---------- */
const culture = fiche({
  id: "fiche-culture-luxe", title: "Culture Luxe", sub: "Comprendre ce qui fait une Maison, pour mieux la raconter.", picto: "diamant", second: "malle",
  theme: "Culture Luxe", ref: "SI-FM-01 · v3", keywords: "culture luxe maison héritage savoir-faire fondamentaux histoire récit",
  lead: "Le luxe ne se définit pas par le prix mais par le temps : le temps de l'artisan, le temps de la Maison, le temps que le client choisit de vous accorder. Voici ce qu'il faut retenir.",
  keys: [
    ["Le temps long", "Une Maison pense en générations, pas en saisons. Chaque geste s'inscrit dans une histoire."],
    ["La rareté maîtrisée", "Le désirable n'est pas l'introuvable : c'est ce qui se mérite, se patiente, se transmet."],
    ["Le savoir-faire", "Derrière chaque pièce, des heures de main, un atelier, un nom. Racontez la main avant l'objet."],
    ["Le récit fondateur", "Un fondateur, un lieu, un geste. Trois éléments suffisent à faire vivre une Maison."],
    ["Les codes iconiques", "Une couleur, un motif, une forme : on reconnaît une Maison à dix mètres. Nommez-les."],
    ["La création", "La mode suit ; le luxe propose. La direction artistique fait évoluer les codes sans les trahir."],
    ["L'expérience", "On n'achète pas un objet, on vit un moment. L'accueil fait partie de la pièce."],
    ["Le prix comme signe", "Il ne se justifie pas, il s'explique : matière, heures, rareté, service à vie."],
    ["L'héritage réinventé", "Les archives nourrissent les collections. Le passé est une ressource, pas un musée."],
    ["La responsabilité", "Traçabilité, réparation, durabilité : la pièce qui dure est la plus moderne qui soit."],
  ],
  quote: ["Le luxe, c'est ce qui se répare.", "Proverbe d'atelier"],
  tool: {
    h: "Luxe, premium, mode", kicker: "L'outil · savoir situer",
    body: (
      <>
        <P>Trois univers que les clients confondent souvent. Savoir les distinguer vous permet de placer la Maison au bon endroit dans la conversation, sans jamais dénigrer.</P>
        <Table widths={["22%", "26%", "26%", "26%"]} head={["", "Luxe", "Premium", "Mode"]} rows={[
          [<b>Promesse</b>, "L'exception, la transmission", "La qualité supérieure", "La nouveauté, la tendance"],
          [<b>Temps</b>, "Intemporel, pièces patrimoniales", "Durable, renouvelé", "Saisonnier, rapide"],
          [<b>Fabrication</b>, "Ateliers, métiers d'art, main", "Industrielle soignée", "Industrielle, volume"],
          [<b>Distribution</b>, "Sélective, boutiques en propre", "Large mais choisie", "Massive, multicanal"],
          [<b>Prix</b>, "Signe de valeur, jamais remisé", "Juste, parfois promu", "Accessible, soldé"],
          [<b>Relation</b>, "Personnelle, à vie", "Fidélisation", "Transactionnelle"],
        ]} />
        <Kicker>Les grandes étapes</Kicker>
        <div className="dp-timeline">
          {[
            ["XIXe s.", "Les ateliers fondateurs", "Malletiers, selliers, joailliers, parfumeurs : les métiers d'art deviennent des Maisons."],
            ["1950", "La haute couture rayonne", "Paris impose la silhouette ; les accessoires et le parfum ouvrent le luxe à de nouveaux publics."],
            ["1990", "Les groupes se forment", "Les Maisons se rassemblent ; le luxe devient une industrie mondiale de la création."],
            ["2020", "Le luxe responsable", "Seconde main, réparation, traçabilité : la durabilité devient un code du luxe."],
          ].map(([t, b, s]) => <div key={t}><time>{t}</time><i /><div><b>{b}</b><span>{s}</span></div></div>)}
        </div>
      </>
    ),
  },
  action: ["Citer un code iconique de la Maison à chaque présentation", "Raconter l'atelier en trois phrases", "Expliquer un prix par la matière et les heures", "Proposer le service après-vente comme une promesse"],
  mistakes: [["« C'est cher parce que c'est la marque. »", "Le prix se raconte, il ne s'impose pas."], ["Comparer à une autre Maison.", "On parle de la sienne, toujours."]],
  deeper: ["Livret participant Culture Luxe, chapitres 2 et 3", "Podcast « Les Dialogues de Socrate », épisode 4", "Quiz de rappel à J+30 dans votre espace"],
});

/* ---------- 2 · DISC ---------- */
const disc = fiche({
  id: "fiche-disc", title: "Les profils comportementaux", sub: "La méthode DISC appliquée à la relation client du luxe.", picto: "boussole", second: "participant",
  theme: "DISC · profils", ref: "SI-FM-02 · v2", keywords: "disc profils comportementaux dominant influent stable consciencieux vente adaptation client",
  lead: "Chaque client a une manière d'être servi. Le modèle DISC décrit quatre tendances, que nous portons tous à des degrés différents. Le but n'est pas d'étiqueter, mais d'ajuster votre rythme et vos mots.",
  keys: [
    ["Observer avant d'agir", "Rythme de la marche, du débit, du regard : les dix premières secondes disent beaucoup."],
    ["Deux axes simples", "Rapide ou posé ; tourné vers la tâche ou vers les personnes. Quatre quadrants en découlent."],
    ["D · Dominant", "Direct, pressé, orienté résultat. Allez à l'essentiel, proposez des choix, laissez-le décider."],
    ["I · Influent", "Chaleureux, expressif, enthousiaste. Racontez, partagez, valorisez son goût."],
    ["S · Stable", "Calme, loyal, prudent. Rassurez, prenez le temps, évitez toute pression."],
    ["C · Consciencieux", "Précis, analytique, exigeant. Donnez les faits : matières, origine, entretien."],
    ["Se connaître soi-même", "Votre profil naturel colore votre vente. Repérez vos excès sous pression."],
    ["S'adapter sans se trahir", "On change de rythme et de mots, jamais de sincérité."],
    ["Lire les signaux", "Questions sur le prix, sur l'histoire, sur la garantie : chacune trahit un profil."],
    ["Conclure à sa façon", "Le D veut décider, l'I veut partager, le S veut être sûr, le C veut être certain."],
  ],
  quote: ["Servir chacun comme il souhaite être servi, et non comme nous aimerions l'être.", "Principe d'accueil Socrate"],
  tool: {
    h: "Ajuster sa vente", kicker: "L'outil · la grille des quatre profils",
    body: (
      <>
        <Cols n={4} gap={10}>
          {[["D", "Dominant", "Rapide · tâche", "fleche"], ["I", "Influent", "Rapide · personnes", "bulle"], ["S", "Stable", "Posé · personnes", "laurier"], ["C", "Consciencieux", "Posé · tâche", "oeil"]].map(([l, n, a, p], k) => (
            <div key={l} className={"dp-arch" + (k === 1 ? " l" : k === 3 ? " c" : "")}><Picto name={p as PictoName} size={30} /><span className="dp-script" style={{ fontSize: 40, lineHeight: 0.9, color: "var(--ink)" }}>{l}</span><b>{n}</b><span>{a}</span></div>
          ))}
        </Cols>
        <Table widths={["18%", "20.5%", "20.5%", "20.5%", "20.5%"]} head={["Étape", "D", "I", "S", "C"]} rows={[
          [<b>Accueil</b>, "Bref, assuré, sans détour", "Souriant, personnel", "Doux, sans hâte", "Courtois, sobre"],
          [<b>Découverte</b>, "« Quel est votre objectif ? »", "« Racontez-moi l'occasion »", "« Pour qui est-ce ? »", "« Quels critères comptent ? »"],
          [<b>Présentation</b>, "Deux options, pas plus", "Le récit, l'émotion", "La garantie, le service", "La matière, la fabrication"],
          [<b>Objection</b>, "Répondre vite et net", "Rassurer par l'image", "Reformuler, laisser du temps", "Documenter, prouver"],
          [<b>Conclusion</b>, "Lui laisser la décision", "Célébrer le choix", "Proposer un essai, un suivi", "Récapituler par écrit"],
        ]} />
      </>
    ),
  },
  action: ["Identifier le profil dominant de trois clients par jour", "Noter vos propres réflexes sous pression", "Préparer une phrase d'accueil par profil", "Débriefer une vente avec un collègue à l'aide de la grille"],
  mistakes: [["Coller une étiquette.", "Le profil décrit une tendance du moment, pas une personne."], ["Tout adapter.", "On ajuste le rythme ; la sincérité reste."]],
  deeper: ["Auto-diagnostic DISC dans votre espace participant", "Atelier « Vibrant management » pour les managers", "Fiche « Intelligence émotionnelle »"],
});

/* ---------- 3 · Intelligence émotionnelle ---------- */
const ie = fiche({
  id: "fiche-intelligence-emotionnelle", title: "Intelligence émotionnelle", sub: "Reconnaître, accueillir et transformer les émotions, les siennes et celles du client.", picto: "bulle", second: "laurier",
  theme: "Intelligence émotionnelle", ref: "SI-FM-03 · v2", keywords: "intelligence émotionnelle émotions empathie gestion stress client difficile écoute",
  lead: "Dans le luxe, l'émotion est la matière première de la relation. Savoir la lire, la nommer et la réguler fait la différence entre une vente et un souvenir.",
  keys: [
    ["Conscience de soi", "Sentir monter l'agacement ou la fatigue avant qu'ils ne se voient."],
    ["Maîtrise de soi", "Respirer, ralentir, choisir sa réponse plutôt que réagir."],
    ["Motivation", "Relier chaque journée à ce qui vous fait aimer ce métier."],
    ["Empathie", "Comprendre ce que le client ressent, même s'il ne le dit pas."],
    ["Aptitudes sociales", "Créer le lien, apaiser une tension, fédérer une équipe."],
    ["Nommer l'émotion", "« Je comprends que ce retard vous contrarie » : nommer apaise."],
    ["Écouter jusqu'au bout", "Ne pas préparer sa réponse pendant que l'autre parle."],
    ["Le corps parle d'abord", "Épaules, mains, regard : 70 % du message passe sans mots."],
    ["La contagion", "Votre calme se transmet, votre stress aussi. Choisissez lequel."],
    ["Récupérer", "Après une situation difficile, s'accorder deux minutes avant le client suivant."],
  ],
  quote: ["Les gens oublieront ce que vous avez dit, mais jamais ce que vous leur avez fait ressentir.", "Adage de la relation client"],
  tool: {
    h: "Le réflexe en quatre temps", kicker: "L'outil · face à une émotion forte",
    body: (
      <>
        <Cols n={4} gap={10}>
          {[["Accueillir", "Se taire, se tourner, regarder."], ["Nommer", "Mettre un mot juste sur ce qui est ressenti."], ["Reformuler", "Montrer que l'on a compris la demande."], ["Proposer", "Une solution concrète, un délai précis."]].map(([t, d], k) => (
            <div key={t} className={"dp-arch" + (k % 2 ? " c" : "")}><span className="dp-script" style={{ fontSize: 34, lineHeight: 0.9, color: "var(--ink)" }}>{k + 1}</span><b>{t}</b><span>{d}</span></div>
          ))}
        </Cols>
        <Table widths={["20%", "36%", "44%"]} head={["Émotion du client", "Ce que l'on observe", "Ce qui apaise"]} rows={[
          ["Impatience", "Regards vers la montre, piétinement", "Annoncer un délai précis, proposer de s'asseoir"],
          ["Doute", "Questions répétées, hésitation", "Donner un fait, proposer un essai sans engagement"],
          ["Colère", "Voix plus forte, phrases courtes", "Accueillir en aparté, nommer, ne jamais se justifier"],
          ["Joie", "Sourire, partage d'une anecdote", "S'en réjouir sincèrement, prolonger le moment"],
          ["Gêne", "Évitement du regard, budget évoqué à mi-voix", "Discrétion, alternatives proposées sans insister"],
        ]} />
      </>
    ),
  },
  action: ["Pratiquer une respiration lente avant chaque rendez-vous", "Nommer une émotion par jour chez un client", "Tenir trois lignes de journal émotionnel le soir", "Demander un retour à un collègue sur votre calme"],
  mistakes: [["« Calmez-vous. »", "La phrase qui n'a jamais calmé personne."], ["Se justifier d'abord.", "On écoute, on nomme, puis on explique."]],
  deeper: ["Fiche « Les profils comportementaux »", "Capsule vidéo « Le client difficile »", "Atelier de mise en situation en boutique"],
});

/* ---------- 4 · Étiquette à la française ---------- */
const etiquette = fiche({
  id: "fiche-etiquette", title: "L'étiquette à la française", sub: "Les dix clés du savoir-être qui signe l'élégance d'une Maison.", picto: "plume", second: "couronne",
  theme: "Étiquette", ref: "SI-FM-04 · v3", keywords: "étiquette française savoir-être élégance politesse accueil art de table vouvoiement conversation",
  lead: "L'étiquette n'est pas une liste de règles figées : c'est une attention constante portée à l'autre. Elle se voit dans les détails, et c'est dans les détails que le client juge une Maison.",
  keys: [
    ["La première impression", "Posture droite, regard franc, sourire mesuré : sept secondes suffisent."],
    ["Le vouvoiement", "Toujours, jusqu'à ce que le client propose autre chose, et même alors avec retenue."],
    ["Les formules", "« Je vous en prie », « Avec plaisir », « Permettez-moi » : la langue est un écrin."],
    ["Le nom du client", "Retenu, prononcé juste, utilisé avec parcimonie."],
    ["La conversation légère", "Arts, gastronomie, voyages, patrimoine. Jamais politique, argent, religion."],
    ["Le silence", "Savoir se taire pendant un essayage est une forme de respect."],
    ["Les mains", "Visibles, calmes, jamais dans les poches. On présente un objet à deux mains."],
    ["La tenue", "Impeccable et cohérente avec la Maison ; le parfum, discret."],
    ["Le tact", "Refuser sans froisser : « Je crains que ce ne soit pas possible, mais je peux vous proposer… »"],
    ["Le raccompagnement", "On raccompagne jusqu'à la porte. Le dernier moment est celui qu'on retient."],
  ],
  quote: ["La politesse est à l'esprit ce que la grâce est au visage.", "Maxime classique"],
  tool: {
    h: "Dire, ne pas dire", kicker: "L'outil · les mots justes",
    body: (
      <>
        <Table widths={["50%", "50%"]} head={["Préférer", "Éviter"]} rows={[
          ["« Bonjour Madame, bienvenue. »", "« Bonjour, je peux vous aider ? »"],
          ["« Avec plaisir. »", "« Pas de souci. »"],
          ["« Cette pièce est façonnée à la main. »", "« C'est fait main, du coup c'est cher. »"],
          ["« Puis-je vous proposer un rafraîchissement ? »", "« Vous voulez boire un truc ? »"],
          ["« Je me renseigne et je reviens vers vous. »", "« Je sais pas. »"],
          ["« Au plaisir de vous revoir. »", "« Bonne journée, au revoir ! » lancé de loin"],
        ]} />
        <Cols n={3} gap={12}>
          <Box title="À table" picto="couronne" tone="warm"><List mark="dash" items={["Le pain se rompt, il ne se coupe pas", "Les mains restent sur la table, jamais les coudes", "On attend l'hôte pour commencer"]} /></Box>
          <Box title="Au téléphone" picto="bulle" tone="warm"><List mark="dash" items={["Décrocher avant la troisième sonnerie", "Se présenter, puis la Maison", "Reformuler avant de raccrocher"]} /></Box>
          <Box title="Par écrit" picto="enveloppe" tone="warm"><List mark="dash" items={["« Chère Madame » plutôt que « Bonjour »", "Une idée par paragraphe", "Signature complète et sobre"]} /></Box>
        </Cols>
      </>
    ),
  },
  action: ["Remplacer « pas de souci » par « avec plaisir » pendant une semaine", "Raccompagner chaque client jusqu'à la porte", "Préparer trois sujets de conversation légère du moment", "Relire ses e-mails clients à voix haute avant envoi"],
  mistakes: [["Le tutoiement spontané.", "Même avec un client fidèle, on attend son invitation."], ["Parler d'argent en premier.", "La valeur avant le prix, toujours."]],
  deeper: ["Formation « L'étiquette à la française », jour 2 : art de table", "Micro-formation « Les codes de l'élégance »", "Glossaire du luxe dans votre bibliothèque"],
});

/* ---------- 5 · Gestion de projet ---------- */
const projet = fiche({
  id: "fiche-gestion-projet", title: "Gestion de projet", sub: "Piloter un lancement, un événement ou une ouverture de boutique avec méthode et élégance.", picto: "graphe", second: "agenda",
  theme: "Gestion de projet", ref: "SI-FM-05 · v1", keywords: "gestion de projet planning rétroplanning raci jalons risques lancement événement boutique pilotage",
  lead: "Un lancement réussi semble toujours facile. C'est qu'il a été préparé. Cette fiche rassemble les outils simples qui sécurisent un projet, de la note de cadrage au bilan.",
  keys: [
    ["Cadrer en une page", "Objectif, périmètre, budget, échéance, décideur. Si cela ne tient pas sur une page, ce n'est pas clair."],
    ["Un seul responsable", "Chaque livrable a un nom. Un « on » ne livre jamais rien."],
    ["Le rétroplanning", "Partir de la date finale et remonter le temps, jalon par jalon."],
    ["Les jalons", "Quatre à six moments de décision, pas davantage. Chacun a un critère de réussite."],
    ["La matrice RACI", "Qui réalise, qui valide, qui est consulté, qui est informé."],
    ["Les risques", "Les lister tôt, les noter de 1 à 3 en probabilité et en impact, traiter les plus élevés."],
    ["Le point hebdomadaire", "Trente minutes, toujours le même jour : fait, à faire, points de blocage."],
    ["La marge", "Garder 15 % de temps et de budget pour l'imprévu. Il vient toujours."],
    ["Communiquer", "Une information claire au bon moment évite dix réunions."],
    ["Le bilan", "Ce qui a marché, ce qu'on change, ce qu'on garde : écrit, partagé, rangé."],
  ],
  quote: ["Ce qui est bien conçu s'énonce clairement.", "D'après une maxime classique"],
  tool: {
    h: "RACI et rétroplanning", kicker: "L'outil · ouverture d'un corner éphémère",
    body: (
      <>
        <Table compact widths={["34%", "16.5%", "16.5%", "16.5%", "16.5%"]} head={["Livrable", "Directeur boutique", "Visual merchandiser", "Responsable formation", "Siège retail"]} rows={[
          ["Note de cadrage", "R", "C", "C", "A"],
          ["Scénographie", "C", "R", "I", "A"],
          ["Formation des équipes", "A", "I", "R", "I"],
          ["Invitations clients", "R", "I", "I", "A"],
          ["Bilan à J+15", "R", "C", "C", "A"],
        ]} />
        <P small>R : réalise · A : approuve · C : consulté · I : informé.</P>
        <div className="dp-timeline">
          {[["J−60", "Cadrage validé", "Note signée, budget alloué, équipe projet nommée."], ["J−45", "Concept arrêté", "Scénographie, assortiment, récit de la collection."], ["J−21", "Formation des équipes", "Récit, gestes, questions clients ; quiz de validation."], ["J−7", "Répétition générale", "Mise en place, parcours client, tests du matériel."], ["J", "Ouverture", "Accueil, ventes, remontées en direct."], ["J+15", "Bilan", "Chiffres, retours clients, décisions pour la suite."]].map(([t, b, s]) => <div key={t}><time>{t}</time><i /><div><b>{b}</b><span>{s}</span></div></div>)}
        </div>
      </>
    ),
  },
  action: ["Rédiger la note de cadrage du prochain projet sur une page", "Construire le RACI avec l'équipe en vingt minutes", "Fixer le point hebdomadaire dans les agendas", "Lister cinq risques et leur parade"],
  mistakes: [["Planifier depuis aujourd'hui.", "On remonte depuis l'échéance."], ["Oublier le bilan.", "Sans bilan, on refait les mêmes erreurs."]],
  deeper: ["Modèle de rétroplanning dans votre espace", "Fiche « Les profils comportementaux » pour animer l'équipe", "Atelier « Vibrant management »"],
});

/* ---------- 6 · Selling across cultures ---------- */
const cultures = fiche({
  id: "fiche-selling-across-cultures", title: "Selling across cultures", sub: "Vendre avec justesse à une clientèle internationale, sans faux pas.", picto: "boussole", second: "enveloppe",
  theme: "Interculturel", ref: "SI-FM-06 · v2", keywords: "selling across cultures interculturel international clientèle asie moyen-orient états-unis europe vente codes culture map",
  lead: "Une même attention peut être perçue comme élégante ici et maladroite ailleurs. Les repères ci-dessous décrivent des tendances culturelles, jamais des certitudes : chaque client reste une personne.",
  keys: [
    ["Observer avant de supposer", "Laissez le client donner le ton : distance, regard, rythme."],
    ["Contexte fort ou faible", "Certaines cultures disent tout, d'autres suggèrent. Écoutez aussi les silences."],
    ["La décision", "Individuelle ici, collective ailleurs : identifiez le vrai décideur, parfois absent."],
    ["La confiance", "Fondée sur la compétence pour les uns, sur la relation pour les autres."],
    ["Le temps", "Ponctualité stricte ou souple : ne jamais presser, ne jamais faire attendre."],
    ["Le désaccord", "Un « oui » peut vouloir dire « j'ai entendu ». Reformulez sans mettre en défaut."],
    ["Le cadeau", "Sa présentation compte autant que lui : deux mains, emballage soigné, chiffres choisis."],
    ["La langue", "Quelques mots dans la langue du client valent mieux qu'un long discours."],
    ["Le récit adapté", "Héritage pour certains, innovation pour d'autres : choisissez l'angle."],
    ["Le suivi", "Message après l'achat, au bon canal et au bon moment selon le pays."],
  ],
  quote: ["Ce n'est pas la culture qui fait le faux pas, c'est l'inattention.", "Atelier Selling across cultures"],
  tool: {
    h: "Repères par zone", kicker: "L'outil · des tendances, pas des règles",
    body: (
      <Table compact widths={["16%", "21%", "21%", "21%", "21%"]} head={["Zone", "Accueil", "Décision", "Ce qui touche", "Attention à"]} rows={[
        [<b>Japon</b>, "Inclinaison légère, distance respectée", "Réfléchie, parfois différée", "La perfection du détail, l'emballage", "Ne pas insister ; le silence n'est pas un refus"],
        [<b>Chine</b>, "Cordial, attention au groupe", "Souvent partagée avec les proches", "L'héritage, la pièce rare, le statut", "Les chiffres et couleurs symboliques"],
        [<b>Moyen-Orient</b>, "Chaleureux, temps de la relation", "Personnelle, parfois rapide", "Le service sur-mesure, la discrétion", "La main gauche, le rythme imposé"],
        [<b>États-Unis</b>, "Direct, prénom vite proposé", "Rapide, individuelle", "L'enthousiasme, le récit d'innovation", "Le formalisme excessif"],
        [<b>Europe du Nord</b>, "Simple, sans emphase", "Rationnelle, documentée", "La durabilité, la transparence", "Le discours trop vendeur"],
        [<b>Europe du Sud</b>, "Expressif, chaleureux", "Émotionnelle, conversationnelle", "Le style, l'élégance du geste", "La froideur, l'expédition du rendez-vous"],
      ]} />
    ),
  },
  action: ["Apprendre « bonjour » et « merci » dans les cinq langues de vos clients", "Préparer deux angles de récit pour la même pièce", "Vérifier le canal de suivi préféré de chaque client", "Partager en équipe un faux pas évité cette semaine"],
  mistakes: [["Généraliser.", "Les repères ouvrent l'écoute, ils ne la remplacent pas."], ["Parler plus fort.", "La clarté vient de la lenteur, pas du volume."]],
  deeper: ["Kit de survie interculturel en e-learning (40 min)", "Atelier de storytelling interculturel", "Fiche « L'étiquette à la française »"],
});

export const FICHES: DocDef[] = [culture, disc, ie, etiquette, projet, cultures];
