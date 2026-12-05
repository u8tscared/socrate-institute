import type { DocDef } from "./model";
import { Box, Cols, Cover, H, Keys, Kicker, Lead, List, P, Page, Picto, Quote, Rule, Sign, Stat, Table, type PictoName } from "./parts";

/* Les documents de la maison Socrate : lettre de mission, règlement intérieur,
   livret d'accueil formateur, kit Qualiopi. Exemples et noms fictifs. */

const art = (n: number, t: string, body: string) => <div className="dp-article" key={n}><h3>Article {n} · {t}</h3><p>{body}</p></div>;
const Hint = ({ children }: { children: string }) => <span style={{ background: "var(--clatte)", borderRadius: 4, padding: "0 4px", fontSize: 10.5 }}>{children}</span>;

/* ---------- Lettre de mission ---------- */
const lettre: DocDef = {
  id: "lettre-de-mission", title: "Lettre de mission", short: "Lettre de mission · modèle", sub: "Le modèle Socrate pour cadrer une mission de conseil ou d'ingénierie pédagogique, illustré d'un exemple.",
  espace: ["socrate", "formateur", "maison"], type: "modele", format: "a4", picto: "plume", ref: "SI-LM · modèle v2", updated: "Octobre 2026",
  keywords: "lettre de mission modèle cadrage contexte enjeux question centrale résultats attendus périmètre livrables conseil ingénierie",
  pages: () => [
    <Cover key="c" art="ink" kicker="Modèle · bonnes pratiques" title="Lettre de mission" sub="Cinq rubriques pour dire ce que nous avons compris, ce que nous allons faire, et ce que cela rendra possible." picto="plume" second="enveloppe" maison="Maison Céleste"
      meta={[["Exemple", "Maison Céleste (fictive)"], ["Sujet", "Onboarding des nouveaux talents"], ["Date", "Février 2027"]]} />,
    <Page key="1">
      <div className="dp-row"><span className="dp-cart">Maison Céleste · Onboarding des talents · Février 2027</span></div>
      <H n={1} kicker="Ce que nous croyons comprendre de votre réalité">Contexte</H>
      <P>La Maison Céleste accueille chaque année une cinquantaine de nouveaux conseillers dans ses boutiques européennes. L'intégration repose aujourd'hui sur le binôme avec un conseiller expérimenté, ce qui fonctionne bien dans les grandes boutiques mais reste inégal dans les plus petites.</P>
      <P>Les managers nous disent manquer de temps pour transmettre l'histoire et les codes de la Maison ; les nouveaux arrivants, eux, apprennent vite les gestes de vente mais peinent à raconter ce qui rend la Maison singulière.</P>
      <P><b>L'enjeu n'est plus seulement d'intégrer vite, mais d'intégrer juste : que chaque nouveau talent parle de la Maison comme s'il y était depuis toujours.</b></P>
      <H n={2} kicker="Ce qui semble se jouer derrière les sujets évoqués">Enjeux</H>
      <List items={["Le premier enjeu consiste à harmoniser le socle culturel transmis, quelle que soit la boutique.", "Le deuxième porte sur le temps des managers : leur donner des outils qui transmettent à leur place.", "Enfin, il s'agit de mesurer ce qui est acquis, pour savoir où accompagner."]} />
      <H n={3} kicker="La question qui mérite d'être posée">Question centrale</H>
      <Box tone="latte"><p style={{ font: "300 20px/1.35 'DM Sans', Arial" }}>Comment faire en sorte qu'au bout de trente jours, chaque nouveau conseiller sache raconter la Maison Céleste avec ses propres mots ?</p></Box>
      <P small>Dans le modèle, chaque rubrique est accompagnée d'une consigne : <Hint>[deux à quatre paragraphes courts : la situation, ce qui a changé, ce qui fonctionne, ce qui frotte]</Hint> · <Hint>[une seule question, en gras]</Hint></P>
    </Page>,
    <Page key="2" tone="warm">
      <H n={4} kicker="Ce que cette réflexion devra rendre possible">Résultats attendus</H>
      <P>À l'issue de la mission, la Maison disposera de :</P>
      <Keys cols={3} items={[["Un parcours de 30 jours", "Commun à toutes les boutiques, mêlant présentiel et capsules."], ["Des outils pour les managers", "Guide du binôme, rituels hebdomadaires, grille d'observation."], ["Une mesure", "Quiz d'entrée et de sortie, tableau de bord par boutique."]]} />
      <H n={5} kicker="Le périmètre et ce que nous remettrons">Périmètre et livrables</H>
      <P>La mission couvre les boutiques de France, d'Italie et d'Espagne, pour les conseillers de vente et les équipes de réception.</P>
      <Table widths={["34%", "46%", "20%"]} head={["Livrable", "Précision", "Échéance"]} rows={[
        ["Diagnostic", "Entretiens avec 8 managers et 12 nouveaux arrivants", "Mars"],
        ["Architecture du parcours", "Séquences, durées, modalités, évaluations", "Avril"],
        ["Livret d'accueil Maison", "24 pages, version imprimée et numérique", "Mai"],
        ["Six capsules vidéo", "Trois minutes chacune, sous-titrées en trois langues", "Juin"],
        ["Guide du manager-binôme", "Rituels, grille d'observation, questions types", "Juin"],
      ]} />
      <Cols n={3} gap={12}>
        <Box title="Calendrier" picto="agenda" tone="sand"><P small>Février à juin 2027, avec deux points d'étape et un comité de validation par phase.</P></Box>
        <Box title="Décideur final" picto="couronne" tone="sand"><P small>La direction retail Europe, sur proposition de la responsable formation.</P></Box>
        <Box title="Itérations" picto="bulle" tone="sand"><P small>Deux allers-retours par livrable, puis une validation écrite.</P></Box>
      </Cols>
      <div className="dp-sp" />
      <Cols n={2} gap={24}>
        <Sign who="Pour Socrate Institute" role="Direction des projets" signed="Socrate" place="Paris, le …………" />
        <Sign who="Pour la Maison Céleste" role="Anaïs Roux, Learning & Development" place="Bon pour accord" />
      </Cols>
    </Page>,
  ],
};

/* ---------- Règlement intérieur ---------- */
const reglement: DocDef = {
  id: "reglement-interieur", title: "Règlement intérieur des stagiaires", short: "Règlement intérieur", sub: "Le règlement applicable aux participants des formations Socrate Institute, conformément au Code du travail.",
  espace: ["participant", "socrate", "formateur"], type: "qualite", format: "a4", picto: "colonne", ref: "SI-RI · v2026", updated: "Septembre 2026",
  keywords: "règlement intérieur stagiaires participants discipline hygiène sécurité sanctions représentation article l6352-3 code du travail",
  pages: () => [
    <Cover key="c" art="ink" kicker="Règlement intérieur" title="Règlement intérieur" sub="Applicable aux participants des actions de formation · articles L.6352-3 et R.6352-1 et suivants du Code du travail" picto="colonne" second="sceau"
      meta={[["Version", "Septembre 2026"], ["Affiché", "Dans chaque salle"], ["Remis", "Avec la convocation"]]} />,
    <Page key="1">
      <H n={1} kicker="Section I">Dispositions générales</H>
      <div className="dp-two">
        {art(1, "Objet et champ d'application", "Le présent règlement s'applique à toute personne participant à une action de formation organisée par Socrate Institute, pour toute la durée de la formation, quel qu'en soit le lieu (locaux de Socrate Institute, d'un client ou d'un tiers). Lorsque la formation se déroule dans une entreprise dotée d'un règlement intérieur, les mesures d'hygiène et de sécurité applicables sont celles de ce dernier.")}
        {art(2, "Hygiène et sécurité", "Chaque participant veille à sa sécurité et à celle des autres en respectant les consignes générales et particulières en vigueur sur le lieu de formation. Les consignes d'incendie et le plan d'évacuation sont affichés ; chacun est tenu d'en prendre connaissance.")}
        {art(3, "Boissons et tabac", "Il est interdit de pénétrer ou de séjourner en état d'ivresse dans les locaux, d'y introduire des boissons alcoolisées, et de fumer ou vapoter dans les salles de formation.")}
        {art(4, "Accident", "Tout accident survenu à l'occasion de la formation doit être immédiatement déclaré par le participant ou les témoins à la formatrice ou au formateur, qui en informe Socrate Institute et l'employeur.")}
      </div>
      <H n={2} kicker="Section II">Discipline</H>
      <div className="dp-two">
        {art(5, "Horaires et assiduité", "Les participants respectent les horaires communiqués dans la convocation. Toute absence ou tout retard est signalé au plus tôt à Socrate Institute et à l'employeur. La présence est attestée par l'émargement de chaque demi-journée.")}
        {art(6, "Tenue et comportement", "Les participants adoptent une tenue et un comportement respectueux de chacun. Le téléphone est utilisé pour les activités proposées (quiz, émargement, ressources) et reste en silencieux le reste du temps.")}
        {art(7, "Matériel et supports", "Chacun conserve en bon état le matériel confié. Les supports remis sont réservés à un usage personnel et interne ; leur diffusion commerciale est interdite.")}
        {art(8, "Enregistrements", "Les mises en situation peuvent être filmées à des fins pédagogiques, avec l'accord des personnes concernées. Les vidéos ne sont pas conservées au-delà de la session, sauf accord écrit.")}
      </div>
    </Page>,
    <Page key="2" tone="warm">
      <H n={3} kicker="Section III">Sanctions et procédure</H>
      <div className="dp-two">
        {art(9, "Sanctions", "Tout manquement au présent règlement peut, selon sa gravité, faire l'objet d'un avertissement écrit ou d'une exclusion temporaire ou définitive de la formation. L'employeur et, le cas échéant, le financeur en sont informés.")}
        {art(10, "Garanties", "Aucune sanction ne peut être prononcée sans que le participant ait été informé par écrit des griefs retenus et convoqué à un entretien, au cours duquel il peut se faire assister. La sanction est motivée et notifiée par écrit.")}
      </div>
      <H n={4} kicker="Section IV">Représentation et réclamations</H>
      <div className="dp-two">
        {art(11, "Représentation des stagiaires", "Pour les actions d'une durée supérieure à 500 heures, un délégué titulaire et un suppléant sont élus selon les modalités prévues par le Code du travail. Les formations de Socrate Institute, plus courtes, ne sont pas concernées.")}
        {art(12, "Réclamations", "Toute réclamation peut être formulée oralement à la formatrice ou au formateur, ou par écrit à qualite@socrate-institute.example. Elle reçoit une réponse sous cinq jours ouvrés et est consignée au registre des réclamations.")}
        {art(13, "Accessibilité", "Toute personne en situation de handicap peut solliciter la référente handicap afin d'étudier les adaptations nécessaires à son parcours.")}
        {art(14, "Publicité", "Le présent règlement est remis à chaque participant avec sa convocation et affiché dans les salles de formation. Il entre en vigueur le 1er septembre 2026.")}
      </div>
      <div className="dp-sp" />
      <Rule kind="laurier" />
      <div className="dp-row"><P small>Socrate Institute · Paris · document de démonstration</P><div className="dp-sp" /><Picto name="colonne" size={34} /></div>
    </Page>,
  ],
};

/* ---------- Livret d'accueil formateur ---------- */
const livretFormateur: DocDef = {
  id: "livret-accueil-formateur", title: "Livret d'accueil formateur", short: "Livret d'accueil · formateurs associés", sub: "Tout ce qu'un formateur associé doit savoir : la maison Socrate, nos standards, le jour J, l'après, la facturation.",
  espace: ["formateur", "socrate"], type: "livret", format: "a4", picto: "formateur", ref: "SI-LAF · v2027", updated: "Décembre 2026",
  keywords: "livret d'accueil formateur associé freelance intervenant standards animation jour j checklist facturation qualité kit",
  pages: () => [
    <Cover key="c" art="ink" kicker="Formateurs associés" title="Livret d'accueil formateur" sub="Bienvenue dans la maison. Voici comment nous travaillons, ensemble." picto="formateur" second="cle"
      meta={[["Pour", "Formateurs associés"], ["Lecture", "15 minutes"], ["Édition", "2027"]]} />,
    <Page key="1">
      <H n={1} kicker="Qui nous sommes">La maison Socrate</H>
      <Lead>Socrate Institute conçoit et anime des formations pour les Maisons du luxe et de l'hospitalité : culture luxe, étiquette, vente internationale, management. Notre devise : <i>knowledge is power</i>. Notre promesse : des formations aussi soignées que les Maisons qui nous les confient.</Lead>
      <Cols n={3} gap={12}>
        {([["diamant", "L'exigence", "Chaque détail compte, du support au café d'accueil."], ["bulle", "La transmission", "Nous formons des conteurs, pas des récitants."], ["laurier", "La bienveillance", "Un groupe en confiance apprend deux fois plus."]] as [PictoName, string, string][]).map(([p, t, d], k) => (
          <div key={t} className={"dp-arch" + (k === 1 ? " l" : "")}><Picto name={p} size={34} /><b>{t}</b><span>{d}</span></div>
        ))}
      </Cols>
      <Kicker>Votre parcours d'intégration</Kicker>
      <Table widths={["18%", "52%", "30%"]} head={["Quand", "Étape", "Avec qui"]} rows={[
        ["Semaine 1", "Entretien d'accueil, lecture du kit, accès à votre espace formateur", "Responsable pédagogique"],
        ["Semaine 2", "Observation d'une session animée par un formateur référent", "Formateur référent"],
        ["Semaine 3", "Co-animation d'une demi-journée", "Formateur référent"],
        ["Semaine 4", "Première session en autonomie, débrief à chaud", "Responsable pédagogique"],
        ["Chaque année", "Entretien de développement et journée de l'équipe pédagogique", "Toute l'équipe"],
      ]} />
      <Quote by="Charte des formateurs associés">Nous ne vendons pas des journées de formation, nous laissons une trace dans les équipes.</Quote>
    </Page>,
    <Page key="2" tone="warm">
      <H n={2} kicker="Nos standards">Animer à la Socrate</H>
      <Keys items={[["Ouvrir avec une question", "Jamais avec un plan : on part de l'expérience du groupe."], ["Vingt minutes maximum", "Au-delà, on change de modalité : atelier, quiz, binôme."], ["Le récit d'abord", "Chaque notion s'appuie sur un exemple vécu en boutique."], ["Faire toucher", "Matières, pièces, archives : le luxe s'apprend aussi par les mains."], ["Le quiz live", "Au moins un par demi-journée, projeté depuis le Pilote."], ["Nommer les progrès", "Un retour positif précis vaut dix compliments vagues."], ["Le vouvoiement", "Toujours, avec les participants comme avec la Maison."], ["La tenue", "Sobre et soignée, en cohérence avec la Maison cliente."], ["La confidentialité", "Rien de ce qui est dit en salle ne sort de la salle."], ["Le bilan", "Compte rendu remis sous cinq jours ouvrés."]]} />
    </Page>,
    <Page key="3">
      <H n={3} kicker="Le jour J">Votre check-list</H>
      <Cols n={3} gap={14}>
        <Box title="J−7" picto="agenda" tone="warm"><List mark="check" items={["Relire le programme adapté et les positionnements", "Confirmer la logistique avec la Maison", "Tester le Pilote et le quiz de la session", "Préparer les pièces et matières à faire toucher"]} /></Box>
        <Box title="Le matin" picto="sablier" tone="warm"><List mark="check" items={["Arriver 45 minutes avant", "Ouvrir l'émargement numérique", "Vérifier vidéoprojecteur, son, réseau", "Disposer livrets et chevalets"]} /></Box>
        <Box title="Le soir" picto="coche" tone="warm"><List mark="check" items={["Clôturer l'émargement", "Lancer l'évaluation à chaud", "Noter trois observations par participant", "Ranger la salle comme à l'arrivée"]} /></Box>
      </Cols>
      <H n={4} kicker="Si quelque chose arrive">Les imprévus</H>
      <Table widths={["32%", "68%"]} head={["Situation", "Réflexe"]} rows={[
        ["Un participant absent", "Le signaler dans l'émargement ; Socrate prévient la Maison et propose un rattrapage."],
        ["Un participant en difficulté", "Échanger en aparté à la pause ; alerter la responsable pédagogique si besoin d'adaptation."],
        ["Un conflit dans le groupe", "Recentrer sur l'objectif, poser le cadre du règlement intérieur, consigner le fait."],
        ["Une panne technique", "Le livret et le support imprimé suffisent ; le quiz se fait à main levée."],
        ["Une réclamation", "L'écouter, la noter, la transmettre le jour même à qualite@socrate-institute.example."],
      ]} />
    </Page>,
    <Page key="4" tone="warm">
      <H n={5} kicker="Après la session">Bilan et facturation</H>
      <Cols n={2} gap={16}>
        <Box title="Sous 5 jours ouvrés" picto="graphe" tone="sand"><List items={["Compte rendu de session dans l'espace formateur", "Feuilles d'émargement vérifiées et signées", "Observations individuelles pour les attestations", "Photos et vidéos supprimées si non autorisées"]} /></Box>
        <Box title="Votre facture" picto="facture" tone="sand"><List items={["Émise depuis votre espace, en fin de mois", "Une ligne par journée animée, frais sur justificatifs", "Mentions légales de votre statut à jour", "Règlement à trente jours, par virement"]} /></Box>
      </Cols>
      <H n={6} kicker="Qualité">Votre rôle dans Qualiopi</H>
      <P>Socrate Institute est certifié Qualiopi au titre des actions de formation. Vous y contribuez directement : chaque document que vous produisez est une preuve.</P>
      <Table compact widths={["20%", "80%"]} head={["Indicateur", "Ce que l'on attend de vous"]} rows={[
        ["8", "Prendre connaissance des positionnements et adapter vos exemples"], ["11", "Évaluer l'atteinte des objectifs (quiz, mise en situation)"], ["17", "Signaler tout manque de moyens ou de locaux adaptés"], ["21 et 22", "Tenir à jour votre CV et vos actions de développement"], ["30", "Lancer l'évaluation à chaud à chaque session"], ["31", "Transmettre toute réclamation le jour même"],
      ]} />
      <div className="dp-sp" />
      <Rule kind="laurier" />
      <p className="dp-small" style={{ textAlign: "center" }}>Une question ? Votre responsable pédagogique répond dans la journée, depuis la messagerie de votre espace.</p>
    </Page>,
  ],
};

/* ---------- Kit Qualiopi ---------- */
const IND: [number, string, string, string][] = [
  [1, "Information du public sur les prestations, délais, tarifs, accessibilité", "Site, programmes, catalogue", "c"],
  [2, "Indicateurs de résultats adaptés à la nature des prestations", "Taux de satisfaction publiés", "c"],
  [3, "Taux d'obtention des certifications préparées", "Non applicable", "na"],
  [4, "Analyse du besoin du bénéficiaire", "Fiche de besoin, échanges Maison", "c"],
  [5, "Objectifs opérationnels et évaluables", "Programmes détaillés", "c"],
  [6, "Contenus et modalités adaptés aux objectifs", "Programmes, supports", "c"],
  [7, "Adéquation aux exigences d'une certification", "Non applicable", "na"],
  [8, "Positionnement et évaluation des acquis à l'entrée", "Questionnaire de positionnement", "c"],
  [9, "Information sur les conditions de déroulement", "Convocation, règlement intérieur", "c"],
  [10, "Adaptation de la prestation et accompagnement", "Ajustements tracés par session", "c"],
  [11, "Évaluation de l'atteinte des objectifs", "Quiz, mises en situation, attestations", "c"],
  [12, "Engagement des bénéficiaires et prévention des ruptures", "Relances e-learning, suivi J+30", "c"],
  [13, "Coordination de l'alternance", "Non applicable (CFA)", "na"],
  [14, "Exercice de la citoyenneté", "Non applicable (CFA)", "na"],
  [15, "Droits et devoirs de l'apprenti", "Non applicable (CFA)", "na"],
  [16, "Conditions de présentation aux certifications", "Non applicable", "na"],
  [17, "Moyens humains et techniques adaptés", "Fiches salles, plateforme, matériel", "c"],
  [18, "Coordination des intervenants", "Kit formateur, réunions pédagogiques", "c"],
  [19, "Ressources pédagogiques à disposition", "Espace participant, bibliothèque", "c"],
  [20, "Personnels dédiés à l'appui (CFA)", "Non applicable", "na"],
  [21, "Compétences des intervenants", "CV, grille de recrutement, observations", "c"],
  [22, "Développement des compétences des salariés", "Plan de développement annuel", "p"],
  [23, "Veille légale et réglementaire", "Registre de veille, abonnements", "c"],
  [24, "Veille emplois, métiers, compétences", "Notes de veille sectorielle luxe", "c"],
  [25, "Veille pédagogique et technologique", "Journée d'innovation pédagogique", "c"],
  [26, "Mobilisation d'expertises handicap", "Référente handicap, réseau partenaires", "c"],
  [27, "Conformité de la sous-traitance", "Contrats et lettres de mission formateurs", "c"],
  [28, "Partenaires des formations en situation de travail", "Non applicable", "na"],
  [29, "Insertion professionnelle (CFA)", "Non applicable", "na"],
  [30, "Recueil des appréciations", "Évaluations à chaud et à froid", "c"],
  [31, "Traitement des difficultés et réclamations", "Registre des réclamations", "c"],
  [32, "Mesures d'amélioration continue", "Plan d'amélioration, revues trimestrielles", "p"],
];
const STATE = { c: "Conforme", p: "À consolider", na: "Non applicable" } as const;

const qualiopi: DocDef = {
  id: "kit-qualiopi", title: "Kit Qualiopi", short: "Kit Qualiopi · référentiel national qualité", sub: "Les sept critères, les trente-deux indicateurs, nos preuves et le calendrier de l'audit de surveillance.",
  espace: ["socrate", "formateur"], type: "qualite", format: "a4", picto: "sceau", ref: "SI-QL-KIT · 2027", updated: "Décembre 2026",
  keywords: "qualiopi kit indicateurs critères référentiel national qualité rnq preuves audit surveillance certification amélioration continue",
  pages: () => [
    <Cover key="c" art="ink" kicker="Qualité · Qualiopi" title="Kit Qualiopi" sub="Sept critères, trente-deux indicateurs : où sont nos preuves, qui en est garant, ce qui reste à consolider." picto="sceau" second="coche"
      meta={[["Certification", "Actions de formation"], ["Audit", "Surveillance · 2027"], ["Statut", "26 / 26 applicables"]]} note="Les données de ce kit sont des données de démonstration." />,
    <Page key="1">
      <H n={1} kicker="Le référentiel">Les sept critères</H>
      <Lead>Le référentiel national qualité s'organise en sept critères. Pour chacun, l'auditeur vérifie que nous faisons ce que nous disons, et que nous pouvons le prouver.</Lead>
      <Keys cols={1} items={[
        ["Informer le public", "Conditions d'information sur les prestations, les délais d'accès et les résultats obtenus. Indicateurs 1 à 3."],
        ["Définir les objectifs", "Identification précise des objectifs et adaptation des prestations aux publics. Indicateurs 4 à 8."],
        ["Accompagner et évaluer", "Adaptation, accompagnement, suivi et évaluation des bénéficiaires. Indicateurs 9 à 16."],
        ["Donner les moyens", "Adéquation des moyens pédagogiques, techniques et d'encadrement. Indicateurs 17 à 20."],
        ["Qualifier les équipes", "Qualification et développement des compétences des personnels. Indicateurs 21 et 22."],
        ["S'inscrire dans l'environnement", "Veille, handicap, sous-traitance, partenaires. Indicateurs 23 à 29."],
        ["Écouter et améliorer", "Recueil des appréciations, réclamations et amélioration continue. Indicateurs 30 à 32."],
      ]} />
      <Cols n={4} gap={10}>
        <Stat v="32" l="indicateurs au référentiel" />
        <Stat v="26" l="applicables à Socrate" />
        <Stat v="24" l="conformes et prouvés" />
        <Stat v="2" l="à consolider avant l'audit" />
      </Cols>
    </Page>,
    ...[[0, 16], [16, 32]].map(([a, b], pi) => (
      <Page key={"t" + pi} tone={pi ? "warm" : "sand"}>
        <H n={2 + pi} kicker={pi ? "Indicateurs 17 à 32" : "Indicateurs 1 à 16"}>{pi ? "Moyens, équipes, amélioration" : "Information, objectifs, suivi"}</H>
        <Table compact widths={["7%", "47%", "30%", "16%"]} head={["N°", "Indicateur", "Nos preuves", "Statut"]} rows={IND.slice(a, b).map(([n, t, pr, s]) => [
          <b>{n}</b>, t, <span className="dp-small">{pr}</span>, <span className={"dp-tag" + (s === "p" ? " on" : "")} style={s === "na" ? { opacity: 0.55 } : undefined}>{STATE[s as keyof typeof STATE]}</span>,
        ])} />
      </Page>
    )),
    <Page key="4">
      <H n={4} kicker="La préparation">Calendrier et responsabilités</H>
      <div className="dp-timeline">
        {[["Janvier", "Revue des preuves", "Chaque responsable vérifie ses indicateurs dans l'espace Qualiopi."], ["Février", "Plan de développement", "Formaliser les actions de développement des compétences (indicateur 22)."], ["Mars", "Audit blanc", "Un formateur associé joue l'auditeur sur deux sessions tirées au sort."], ["Avril", "Revue de direction", "Analyse des réclamations, des évaluations et du plan d'amélioration (indicateur 32)."], ["Mai", "Audit de surveillance", "Une journée à distance ; échantillon de trois actions de formation."]].map(([t, b, s]) => <div key={t}><time>{t}</time><i /><div><b>{b}</b><span>{s}</span></div></div>)}
      </div>
      <Table widths={["40%", "60%"]} head={["Rôle", "Indicateurs suivis"]} rows={[
        ["Direction", "1, 2, 22, 23, 32 · revue de direction, veille, plan de développement"],
        ["Responsable pédagogique", "4 à 12, 17 à 19, 21, 25 · programmes, positionnement, évaluations"],
        ["Responsable administrative", "9, 26, 27, 30, 31 · convocations, handicap, contrats, réclamations"],
        ["Formateurs associés", "8, 11, 30 · adaptation, évaluation des acquis, évaluation à chaud"],
      ]} />
      <Box title="Les deux points à consolider" picto="epingle" tone="latte"><List items={["Indicateur 22 : formaliser le plan de développement des compétences de l'équipe permanente, avec un entretien annuel tracé.", "Indicateur 32 : documenter chaque action d'amélioration avec sa source (réclamation, évaluation, veille) et sa date de clôture."]} /></Box>
    </Page>,
  ],
};

export const SOCRATE_DOCS: DocDef[] = [lettre, reglement, livretFormateur, qualiopi];
