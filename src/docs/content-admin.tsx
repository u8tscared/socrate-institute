import type { DocDef } from "./model";
import { Box, Cols, Cover, Field, Fields, H, Kicker, Lead, List, Mono, P, Page, Rule, Scale, Seal, Sign, Stat, Table } from "./parts";

/* Les documents d'une session (fictive) : Maison Verlaine, Culture Luxe, 14 et 15 janvier 2027.
   Toutes les personnes et entreprises sont inventées pour la démonstration. */

const MAISON = "Maison Verlaine";
const SESSION = "Culture Luxe · Les fondamentaux";
const DATES = "14 et 15 janvier 2027";
const LIEU = "Salon de formation, 12 rue des Archives, 75003 Paris";
const FORMATRICE = "Eva Marchetti";
const SOCRATE_ID = "Socrate Institute · organisme de formation · déclaration d'activité n° 11 75 00000 75 (fictif) · SIRET 000 000 000 00000 (fictif)";
const PEOPLE: [string, string, string][] = [
  ["Camille", "Martin", "Conseillère de vente"], ["Hugo", "Lefèvre", "Conseiller de vente"], ["Inès", "Moreau", "Conseillère de vente"], ["Léa", "Girard", "Responsable de rayon"],
  ["Nathan", "Roussel", "Conseiller de vente"], ["Chloé", "Fontaine", "Conseillère clientèle"], ["Yanis", "Chevalier", "Conseiller de vente"], ["Margaux", "Perrin", "Assistante manager"],
  ["Romain", "Blanchard", "Conseiller de vente"], ["Sarah", "Gauthier", "Conseillère de vente"], ["Lucas", "Mercier", "Stock et logistique"], ["Jade", "Bonnet", "Conseillère de vente"],
];
const Ident = () => <p className="dp-small" style={{ fontSize: 9 }}>{SOCRATE_ID}</p>;
const Timeline = ({ items }: { items: [string, string, string][] }) => (
  <div className="dp-timeline">{items.map(([t, b, s]) => <div key={t + b}><time>{t}</time><i /><div><b>{b}</b><span>{s}</span></div></div>)}</div>
);

/* ---------- Programme détaillé ---------- */
const programme: DocDef = {
  id: "programme-culture-luxe", title: "Programme détaillé Culture Luxe", short: "Programme · " + SESSION, sub: "Objectifs, public, prérequis, déroulé heure par heure, modalités d'évaluation et d'accessibilité.",
  espace: ["maison", "participant", "socrate"], type: "programme", format: "a4", picto: "agenda", ref: "SI-PG-CL · v4", updated: "Novembre 2026",
  keywords: "programme détaillé formation objectifs pédagogiques public prérequis déroulé modalités évaluation accessibilité culture luxe qualiopi",
  pages: () => [
    <Cover key="c" art="clatte" kicker="Programme de formation" title="Culture Luxe" sub="Les fondamentaux du luxe et des Maisons, pour les équipes de vente et de relation client." picto="agenda" second="diamant"
      meta={[["Durée", "14 heures · 2 jours"], ["Effectif", "6 à 14 personnes"], ["Tarif", "Sur devis, intra-entreprise"]]} note="Programme mis à jour le 18 novembre 2026. Indicateurs de résultats consultables sur demande." />,
    <Page key="1">
      <H n={1} kicker="Le cadre">Objectifs et public</H>
      <Lead>À l'issue de la formation, chaque participant saura situer sa Maison dans l'histoire du luxe, en nommer les codes et les savoir-faire, et les raconter avec justesse à une clientèle internationale.</Lead>
      <Cols n={2} gap={22}>
        <Box title="Objectifs pédagogiques" picto="boussole" tone="warm"><List mark="num" items={["Expliquer ce qui distingue le luxe du premium et de la mode", "Retracer les grandes étapes de l'histoire du luxe", "Nommer les matières et gestes d'atelier de la Maison", "Identifier et raconter trois codes iconiques", "Adapter son discours au profil du client", "Construire un récit produit en trois temps"]} /></Box>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Box title="Public" picto="participant" tone="line"><P>Conseillers de vente, responsables de rayon, équipes de relation client et de conciergerie, nouveaux arrivants.</P></Box>
          <Box title="Prérequis" picto="cle" tone="line"><P>Aucun. Un questionnaire de positionnement est envoyé dix jours avant la session.</P></Box>
          <Box title="Formatrice" picto="formateur" tone="line"><P>{FORMATRICE}, douze ans d'expérience en boutique et en formation dans la maroquinerie et la joaillerie.</P></Box>
        </div>
      </Cols>
      <Table widths={["30%", "70%"]} head={["Modalités", ""]} rows={[
        [<b>Format</b>, "Présentiel, intra-entreprise, en français ou en anglais"],
        [<b>Méthodes</b>, "Apports courts, ateliers sensoriels, mises en situation filmées, quiz live, études de cas"],
        [<b>Supports</b>, "Livret participant, support projeté, fiche mémo, capsule vidéo de rappel à J+30"],
        [<b>Évaluation</b>, "Positionnement à l'entrée, quiz en cours, mise en situation notée, évaluation à chaud et à froid (J+60)"],
        [<b>Sanction</b>, "Attestation de fin de formation et certificat de réussite au-delà de 70 % au quiz final"],
        [<b>Délai d'accès</b>, "Quatre semaines entre la demande et la première session"],
      ]} />
    </Page>,
    <Page key="2" tone="warm">
      <H n={2} kicker="Le déroulé">Deux journées</H>
      <Cols n={2} gap={26}>
        <div>
          <Kicker>Jour 1 · Comprendre</Kicker>
          <Timeline items={[["9 h 30", "Ouverture", "Accueil, attentes, retour sur le questionnaire de positionnement"], ["10 h", "Définir le luxe", "Temps, rareté, savoir-faire : atelier « trois mots »"], ["11 h", "Une histoire du luxe", "Des ateliers fondateurs aux groupes, frise collaborative"], ["12 h 30", "Déjeuner", ""], ["14 h", "Métiers et matières", "Atelier sensoriel : toucher, nommer, expliquer"], ["15 h 30", "Les savoir-faire de la Maison", "Étude d'archives et de pièces"], ["16 h 30", "Quiz live", "Classement d'équipe, correction commentée"], ["17 h 30", "Fin de journée", ""]]} />
        </div>
        <div>
          <Kicker>Jour 2 · Transmettre</Kicker>
          <Timeline items={[["9 h 30", "Rappel", "Quiz flash de la veille"], ["10 h", "Les codes d'une Maison", "Couleurs, motifs, formes, rituels"], ["11 h", "Le client d'aujourd'hui", "Profils, attentes, interculturel"], ["12 h 30", "Déjeuner", ""], ["14 h", "L'art du récit", "Méthode en trois temps, ateliers en binôme filmés"], ["16 h", "Mise en situation notée", "Accueil et présentation d'une pièce"], ["16 h 45", "Plan d'action", "Engagements individuels"], ["17 h 15", "Évaluation et clôture", ""]]} />
        </div>
      </Cols>
    </Page>,
    <Page key="3">
      <H n={3} kicker="Qualité">Suivi et accessibilité</H>
      <Cols n={3} gap={12}>
        <Stat v="9,4/10" l="satisfaction moyenne des participants (données de démonstration)" />
        <Stat v="96 %" l="de réussite au quiz final (données de démonstration)" />
        <Stat v="100 %" l="des participants recommandent la formation (données de démonstration)" />
      </Cols>
      <Box title="Accessibilité" picto="participant" tone="warm"><P>Nos formations sont accessibles aux personnes en situation de handicap. Notre référente handicap étudie avec vous, avant la session, les adaptations nécessaires (supports agrandis, rythme, accessibilité des locaux, interprétariat). Contact : accessibilite@socrate-institute.example</P></Box>
      <Box title="Après la formation" picto="agenda" tone="warm"><List items={["J+1 : fiche mémo et attestation dans l'espace participant", "J+30 : capsule vidéo de rappel et quiz d'ancrage", "J+60 : évaluation à froid du participant et du manager", "Bilan de session remis à la Maison sous dix jours"]} /></Box>
      <Box title="Réclamations" picto="bulle" tone="line"><P small>Toute difficulté ou réclamation peut être adressée à qualite@socrate-institute.example. Une réponse est apportée sous cinq jours ouvrés et chaque réclamation alimente notre plan d'amélioration continue.</P></Box>
      <div className="dp-sp" />
      <Ident />
    </Page>,
  ],
};

/* ---------- Convocation ---------- */
const convocation: DocDef = {
  id: "convocation", title: "Convocation à la formation", short: "Convocation · " + SESSION, sub: "La lettre envoyée à chaque participant : date, lieu, horaires, accès, ce qu'il faut apporter.",
  espace: ["participant", "maison", "socrate"], type: "administratif", format: "a4", picto: "enveloppe", ref: "SI-CV · " + MAISON, updated: "Décembre 2026",
  keywords: "convocation participant lettre date lieu horaires accès invitation session",
  pages: () => [
    <Cover key="c" art="clatte" kicker="Convocation" title="Vous êtes attendue" sub={`${SESSION} · ${DATES}`} picto="enveloppe" second="agenda" maison={MAISON}
      meta={[["Participante", "Camille Martin"], ["Lieu", "Paris 3e"], ["Accueil", "9 h 15"]]} />,
    <Page key="1">
      <div className="dp-row"><Mono name={MAISON} size={54} /><div className="dp-sp" /><div style={{ textAlign: "right" }} className="dp-small">Paris, le 3 décembre 2026<br />Réf. CV-2027-014</div></div>
      <div style={{ marginTop: 8 }}><span className="dp-kicker">À l'attention de</span><b style={{ font: "400 18px/1.3 'DM Sans', Arial" }}>Madame Camille Martin</b><div className="dp-small">Conseillère de vente · {MAISON}, boutique Saint-Honoré</div></div>
      <h2 style={{ fontSize: 30 }}><span className="dp-L">C</span>onvocation à la formation « Culture Luxe »</h2>
      <P>Madame,</P>
      <P>Nous avons le plaisir de vous confirmer votre inscription à la formation <b>{SESSION}</b>, organisée par Socrate Institute à la demande de la {MAISON}. Vous trouverez ci-dessous toutes les informations pratiques.</P>
      <Table widths={["28%", "72%"]} zebra={false} head={["Informations", ""]} rows={[
        [<b>Dates</b>, DATES],
        [<b>Horaires</b>, "9 h 30 – 17 h 30 (accueil café dès 9 h 15), soit 14 heures"],
        [<b>Lieu</b>, LIEU],
        [<b>Accès</b>, "Métro Hôtel de Ville ou Saint-Paul · ascenseur et accès de plain-pied"],
        [<b>Formatrice</b>, FORMATRICE],
        [<b>Déjeuner</b>, "Offert par la Maison, servi sur place"],
      ]} />
      <Cols n={2} gap={16}>
        <Box title="À apporter" picto="malle" tone="warm"><List mark="check" items={["Votre téléphone chargé, pour les quiz live", "Une pièce de la Maison que vous aimez présenter", "Une tenue confortable : nous bougerons"]} /></Box>
        <Box title="Avant la session" picto="sablier" tone="warm"><List mark="check" items={["Le questionnaire de positionnement (10 min)", "La micro-formation « Les codes de l'élégance »", "Le règlement intérieur, joint à ce courrier"]} /></Box>
      </Cols>
      <P>Si vous avez besoin d'un aménagement particulier, notre référente handicap se tient à votre disposition. En cas d'empêchement, merci de prévenir votre responsable et Socrate Institute au plus tôt.</P>
      <P>Nous nous réjouissons de vous accueillir.</P>
      <div className="dp-row" style={{ alignItems: "flex-end" }}><div><span className="dp-script" style={{ fontSize: 30 }}>L'équipe pédagogique</span><div className="dp-small">Socrate Institute</div></div><div className="dp-sp" /><Seal size={84} initials="S" text="SOCRATE INSTITUTE · CONVOCATION" tone="line" /></div>
      <div className="dp-sp" />
      <Ident />
    </Page>,
  ],
};

/* ---------- Convention de formation ---------- */
const art = (n: number, t: string, body: string) => <div className="dp-article" key={n}><h3>Article {n} · {t}</h3><p>{body}</p></div>;
const convention: DocDef = {
  id: "convention-formation", title: "Convention de formation professionnelle", short: "Convention · " + MAISON, sub: "La convention entre Socrate Institute et la Maison : objet, effectif, prix, modalités, signatures.",
  espace: ["maison", "socrate"], type: "administratif", format: "a4", picto: "sceau", ref: "SI-CF-2027-009 (fictive)", updated: "Décembre 2026",
  keywords: "convention de formation contrat article l6353-1 code du travail prix effectif signature maison organisme",
  pages: () => [
    <Cover key="c" art="clatte" kicker="Convention de formation" title="Convention de formation professionnelle" sub="Articles L.6353-1 et suivants du Code du travail" picto="sceau" second="plume" maison={MAISON}
      meta={[["Entre", "Socrate Institute"], ["Et", MAISON], ["Session", DATES]]} note="Document de démonstration : les parties, numéros et montants sont fictifs." />,
    <Page key="1">
      <H kicker="Les parties">Entre les soussignés</H>
      <Cols n={2} gap={18}>
        <Box title="L'organisme de formation" picto="academy" tone="warm"><P><b>Socrate Institute</b><br />Organisme de formation, Paris<br />Déclaration d'activité n° 11 75 00000 75 (fictif), enregistrée auprès du préfet de région d'Île-de-France. Cet enregistrement ne vaut pas agrément de l'État.<br />Représenté par sa direction.</P></Box>
        <Box title="Le client" picto="maison" tone="warm"><P><b>{MAISON} (fictive)</b><br />Société par actions simplifiée, Paris 8e<br />SIRET 000 000 000 00000 (fictif)<br />Représentée par Sophie Laurent, responsable formation retail.</P></Box>
      </Cols>
      <P>Il est convenu ce qui suit, en application des dispositions de la sixième partie du Code du travail relatives à la formation professionnelle.</P>
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        {art(1, "Objet", `Le client confie à Socrate Institute l'organisation de l'action de formation « ${SESSION} », dont le programme détaillé est annexé à la présente convention.`)}
        {art(2, "Nature et caractéristiques", "L'action relève des actions de développement des compétences au sens de l'article L.6313-1 du Code du travail. Elle a pour objectif de permettre aux participants de maîtriser les fondamentaux de la culture du luxe et de les transmettre en situation de vente.")}
        {art(3, "Dates, durée et lieu", `La formation se déroule les ${DATES}, de 9 h 30 à 17 h 30, soit une durée totale de 14 heures, au ${LIEU}.`)}
        {art(4, "Effectif", "La session accueille douze participants désignés par le client, dont la liste nominative est transmise au plus tard dix jours avant la session.")}
        {art(5, "Moyens pédagogiques et techniques", "Livret participant, support projeté, ateliers sensoriels, plateforme Socrate (quiz, émargement numérique, ressources), salle équipée fournie par le client.")}
        {art(6, "Suivi et évaluation", "Émargement par demi-journée, positionnement à l'entrée, quiz et mise en situation, évaluation à chaud et à froid. Une attestation de fin de formation est remise à chaque participant.")}
      </div>
    </Page>,
    <Page key="2">
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        {art(7, "Dispositions financières", "Le prix de l'action est fixé selon le tableau ci-dessous. Socrate Institute n'est pas assujetti à la TVA au titre de l'article 261-4-4°-a du CGI pour ses activités de formation professionnelle continue (mention de démonstration).")}
      </div>
      <Table widths={["52%", "16%", "16%", "16%"]} head={["Désignation", "Quantité", "Prix unitaire", "Total"]} rows={[
        ["Conception et adaptation du contenu à la Maison", "1", "1 800 €", "1 800 €"],
        ["Animation · journée de formation", "2", "2 400 €", "4 800 €"],
        ["Livrets participants imprimés", "12", "35 €", "420 €"],
        ["Suivi à J+30 et J+60 (capsule, quiz, bilan)", "1", "600 €", "600 €"],
        [<b>Total net</b>, "", "", <b>7 620 €</b>],
      ]} />
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        {art(8, "Modalités de règlement", "Un acompte de 30 % est versé à la signature ; le solde est réglé à réception de la facture, émise à l'issue de la formation, à trente jours. En cas de prise en charge par un opérateur de compétences, le client effectue la demande et en informe Socrate Institute avant la session.")}
        {art(9, "Dédit et annulation", "En cas d'annulation par le client moins de quinze jours avant la session, 50 % du prix reste dû à titre de dédommagement ; moins de sept jours, 100 %. Ces sommes ne peuvent être imputées sur la contribution à la formation professionnelle. Socrate Institute peut reporter une session en cas de force majeure ou si l'effectif minimal n'est pas atteint.")}
        {art(10, "Propriété intellectuelle", "Les supports remis restent la propriété de Socrate Institute. Leur usage est réservé aux participants et à la diffusion interne du client, sans reproduction commerciale.")}
        {art(11, "Confidentialité et données", "Chaque partie s'engage à garder confidentielles les informations échangées. Les données personnelles des participants sont traitées pour la seule gestion de la formation, conformément au RGPD.")}
        {art(12, "Différends", "À défaut d'accord amiable, tout litige relève de la compétence du tribunal de commerce de Paris.")}
      </div>
      <div className="dp-sp" />
      <P small>Fait en deux exemplaires originaux, à Paris, le 3 décembre 2026.</P>
      <Cols n={2} gap={24}>
        <Sign who="Pour Socrate Institute" role="La direction" signed="Socrate" place="Signature et cachet" />
        <Sign who={"Pour la " + MAISON} role="Sophie Laurent, responsable formation retail" place="Signature précédée de « Lu et approuvé »" />
      </Cols>
    </Page>,
  ],
};

/* ---------- Attestation ---------- */
const attestation: DocDef = {
  id: "attestation", title: "Attestation de fin de formation", short: "Attestation · " + SESSION, sub: "L'attestation remise à chaque participant : objectifs, durée, résultats de l'évaluation.",
  espace: ["participant", "maison", "socrate"], type: "administratif", format: "a4l", picto: "certificat", ref: "SI-AT-2027-014-01", updated: "Janvier 2027",
  keywords: "attestation de fin de formation certificat réussite participant article l6353-1 assiduité",
  pages: () => [
    <Cover key="c" art="clatte" kicker="Attestation" title="Attestation de fin de formation" sub={`${SESSION} · ${DATES}`} picto="certificat" second="laurier" maison={MAISON}
      meta={[["Participante", "Camille Martin"], ["Durée", "14 heures"], ["Résultat", "Acquis"]]} />,
    <Page key="1" bare tone="sand">
      <div style={{ position: "absolute", inset: 22, border: "1px solid var(--ln2)", outline: "1px solid var(--ln)", outlineOffset: -7 }} />
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 250px", gap: 40, padding: "48px 60px", height: "100%" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span className="dp-brand big">SOCRATE<span>·</span>INSTITUTE</span>
          <span className="dp-kicker" style={{ marginTop: 10 }}>Article L.6353-1 du Code du travail</span>
          <h1 style={{ fontSize: 44 }}><span className="dp-L">A</span>ttestation de fin de formation</h1>
          <P>Socrate Institute atteste que</P>
          <b style={{ font: "300 38px/1.1 'DM Sans', Arial", letterSpacing: "-.02em" }}>Madame Camille Martin</b>
          <P>Conseillère de vente, {MAISON}, a suivi l'action de formation <b>{SESSION}</b>, d'une durée de <b>14 heures</b>, les {DATES}, à Paris, en présentiel.</P>
          <Table compact widths={["64%", "36%"]} head={["Objectifs de la formation", "Évaluation"]} rows={[
            ["Situer sa Maison dans l'histoire du luxe", "Acquis"], ["Nommer les matières et gestes d'atelier", "Acquis"], ["Raconter trois codes iconiques", "Acquis"], ["Construire un récit produit en trois temps", "En cours d'acquisition"],
          ]} />
          <P small>Assiduité : 14 heures sur 14 · Quiz final : 88 % · Nature de l'action : développement des compétences.</P>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", textAlign: "center" }}>
          <Mono name={MAISON} size={80} />
          <Seal size={170} initials="S" text="SOCRATE INSTITUTE · ATTESTATION" date="15 janvier 2027" />
          <div><span className="dp-script" style={{ fontSize: 34 }}>Socrate</span><div className="dp-small">Pour Socrate Institute, la direction<br />Paris, le 15 janvier 2027</div></div>
        </div>
      </div>
    </Page>,
  ],
};

/* ---------- Feuille d'émargement ---------- */
const emargement: DocDef = {
  id: "feuille-emargement", title: "Feuille d'émargement", short: "Émargement · " + SESSION, sub: "La feuille de présence par demi-journée, signée par chaque participant et la formatrice.",
  espace: ["formateur", "maison", "socrate"], type: "administratif", format: "a4l", picto: "emargement", ref: "SI-EM-2027-014", updated: "Janvier 2027",
  keywords: "feuille d'émargement présence signature demi-journée participants formateur preuve qualiopi",
  pages: () => [
    <Cover key="c" art="clatte" kicker="Feuille d'émargement" title="Feuille d'émargement" sub={`${SESSION} · ${DATES}`} picto="emargement" second="plume" maison={MAISON}
      meta={[["Participants", "12"], ["Demi-journées", "4"], ["Formatrice", FORMATRICE]]} note="Version papier de secours : l'émargement se fait d'ordinaire sur téléphone, dans l'espace Socrate." />,
    ...[1, 2].map((d) => (
      <Page key={"j" + d}>
        <div className="dp-row"><div><span className="dp-kicker">Jour {d} · {d === 1 ? "jeudi 14" : "vendredi 15"} janvier 2027</span><h2 style={{ fontSize: 26 }}><span className="dp-L">É</span>margement</h2></div><div className="dp-sp" /><div className="dp-small" style={{ textAlign: "right" }}>{SESSION}<br />{LIEU}<br />Formatrice : {FORMATRICE}</div></div>
        <table className="dp-table c dp-signgrid">
          <colgroup><col style={{ width: "4%" }} /><col style={{ width: "24%" }} /><col style={{ width: "22%" }} /><col style={{ width: "25%" }} /><col style={{ width: "25%" }} /></colgroup>
          <thead><tr><th>#</th><th>Nom, prénom</th><th>Fonction</th><th>Matin · 9 h 30 – 12 h 30</th><th>Après-midi · 14 h – 17 h 30</th></tr></thead>
          <tbody>
            {PEOPLE.map(([f, l, r], k) => (
              <tr key={l}><td className="dp-small">{k + 1}</td><td><b style={{ fontWeight: 500 }}>{l.toUpperCase()}</b> {f}</td><td className="dp-small">{r}</td>
                <td>{d === 1 && k !== 6 ? <span className="dp-script" style={{ fontSize: 19 }}>{f[0]}. {l}</span> : null}</td>
                <td>{d === 1 && k !== 6 && k !== 10 ? <span className="dp-script" style={{ fontSize: 19 }}>{f[0]}. {l}</span> : null}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="dp-row" style={{ alignItems: "flex-start", gap: 24 }}>
          <P small>Chaque participant signe à chaque demi-journée. Les absences sont signalées par la formatrice, qui atteste l'exactitude de la feuille.</P>
          <div style={{ minWidth: 260 }}><span className="dp-kicker">Signature de la formatrice</span><div className="dp-sign-box" style={{ height: 50 }}>{d === 1 && <span className="dp-sign-script" style={{ fontSize: 24 }}>E. Marchetti</span>}</div></div>
        </div>
      </Page>
    )),
  ],
};

/* ---------- Questionnaire de positionnement ---------- */
const positionnement: DocDef = {
  id: "questionnaire-positionnement", title: "Questionnaire de positionnement", short: "Positionnement · " + SESSION, sub: "Envoyé dix jours avant la session : expérience, attentes, auto-évaluation, besoins d'adaptation.",
  espace: ["participant", "formateur", "socrate"], type: "evaluation", format: "a4", picto: "quiz", ref: "SI-QP-CL · v2", updated: "Novembre 2026",
  keywords: "questionnaire de positionnement entrée attentes niveau auto-évaluation besoins handicap qualiopi indicateur 8",
  pages: () => [
    <Cover key="c" art="clatte" kicker="Avant la formation" title="Questionnaire de positionnement" sub="Dix minutes pour que la formation vous ressemble." picto="quiz" second="boussole"
      meta={[["Formation", "Culture Luxe"], ["Durée", "10 minutes"], ["Retour", "J−5"]]} />,
    <Page key="1">
      <H n={1} kicker="Vous">Votre parcours</H>
      <Fields><Field label="Nom et prénom" value="Camille Martin" /><Field label="Fonction" value="Conseillère de vente" /><Field label="Maison et boutique" value="Maison Verlaine · Saint-Honoré" /><Field label="Ancienneté dans le luxe" value="2 ans" /></Fields>
      <Kicker>Avez-vous déjà suivi une formation sur la culture du luxe ?</Kicker>
      <div className="dp-row"><span className="dp-tag">Jamais</span><span className="dp-tag on">Oui, une introduction</span><span className="dp-tag">Oui, approfondie</span></div>
      <H n={2} kicker="Auto-évaluation">Où en êtes-vous ?</H>
      <P small>Notez votre aisance de 1 (débutant) à 5 (expert).</P>
      <div>
        <Scale label="Raconter l'histoire de ma Maison" left="Débutant" right="Expert" mark={3} />
        <Scale label="Nommer les matières et les techniques d'atelier" left="Débutant" right="Expert" mark={2} />
        <Scale label="Expliquer le prix d'une pièce" left="Débutant" right="Expert" mark={2} />
        <Scale label="Accueillir une clientèle internationale" left="Débutant" right="Expert" mark={4} />
        <Scale label="Adapter mon discours au client" left="Débutant" right="Expert" mark={3} />
        <Scale label="Citer les codes iconiques de la Maison" left="Débutant" right="Expert" mark={3} />
      </div>
    </Page>,
    <Page key="2" tone="warm">
      <H n={3} kicker="Vos attentes">Ce que vous espérez</H>
      <Box title="Qu'attendez-vous en priorité de ces deux journées ?" tone="sand"><P><i>« Être plus à l'aise pour parler des matières et des prix avec les clients qui connaissent déjà bien la Maison. »</i></P></Box>
      <Box title="Une situation client récente que vous auriez aimé mieux gérer" tone="sand"><div style={{ height: 70 }} /></Box>
      <Kicker>Les thèmes qui vous intéressent le plus</Kicker>
      <List mark="check" items={["Histoire du luxe et des grandes Maisons", "Matières et savoir-faire", "Clientèle internationale", "Storytelling et récit produit", "Gestion des objections sur le prix"]} />
      <H n={4} kicker="Adaptation">Besoins particuliers</H>
      <Box title="Avez-vous besoin d'un aménagement ?" picto="participant" tone="line"><P small>Situation de handicap, besoin de supports adaptés, contraintes horaires, régime alimentaire… Vos réponses restent confidentielles et ne sont partagées qu'avec la référente handicap.</P><div style={{ height: 50 }} /></Box>
      <div className="dp-sp" />
      <P small>Merci. Vos réponses sont transmises à la formatrice, qui adapte les exemples et le rythme du groupe. Elles serviront aussi à mesurer votre progression à la fin de la formation.</P>
    </Page>,
  ],
};

/* ---------- Évaluation à chaud ---------- */
const evaluation: DocDef = {
  id: "evaluation-a-chaud", title: "Évaluation à chaud", short: "Évaluation à chaud · " + SESSION, sub: "Le questionnaire de satisfaction de fin de session : contenu, animation, organisation, recommandation.",
  espace: ["participant", "formateur", "socrate"], type: "evaluation", format: "a4", picto: "etoile", ref: "SI-EV-CH · v3", updated: "Novembre 2026",
  keywords: "évaluation à chaud satisfaction fin de session questionnaire appréciation recommandation qualiopi indicateur 30",
  pages: () => [
    <Cover key="c" art="clatte" kicker="À la fin de la session" title="Évaluation à chaud" sub="Votre avis compte : il fait évoluer chaque session." picto="etoile" second="bulle"
      meta={[["Formation", "Culture Luxe"], ["Durée", "5 minutes"], ["Anonymat", "Possible"]]} />,
    <Page key="1">
      <H n={1} kicker="Le contenu">La formation</H>
      <div>
        <Scale label="Les objectifs annoncés ont été atteints" mark={5} />
        <Scale label="Les contenus sont utiles pour mon quotidien" mark={5} />
        <Scale label="Le rythme était adapté" mark={4} />
        <Scale label="Les exercices m'ont aidé à progresser" mark={5} />
        <Scale label="Les supports sont clairs et beaux" mark={5} />
      </div>
      <H n={2} kicker="L'animation">La formatrice</H>
      <div>
        <Scale label="Maîtrise du sujet" mark={5} />
        <Scale label="Clarté et qualité des explications" mark={5} />
        <Scale label="Écoute et disponibilité" mark={5} />
        <Scale label="Capacité à faire participer le groupe" mark={4} />
      </div>
      <H n={3} kicker="L'organisation">Le cadre</H>
      <div>
        <Scale label="Information reçue avant la formation" mark={4} />
        <Scale label="Qualité de la salle et des pauses" mark={4} />
        <Scale label="Facilité d'utilisation de l'espace Socrate" mark={5} />
      </div>
    </Page>,
    <Page key="2" tone="warm">
      <H n={4} kicker="En un mot">Votre bilan</H>
      <Kicker>Recommanderiez-vous cette formation à un collègue ? (0 à 10)</Kicker>
      <div className="dp-row" style={{ gap: 6 }}>{Array.from({ length: 11 }, (_, k) => <span key={k} className={"dp-tag" + (k === 10 ? " on" : "")} style={{ width: 34, justifyContent: "center" }}>{k}</span>)}</div>
      <Box title="Ce que j'ai le plus apprécié" tone="sand"><P><i>« L'atelier sur les matières : toucher les cuirs et apprendre à les nommer change vraiment la façon d'en parler. »</i></P></Box>
      <Box title="Ce qui pourrait être amélioré" tone="sand"><P><i>« Un peu plus de temps pour les mises en situation filmées. »</i></P></Box>
      <Box title="Ce que je vais appliquer dès demain" tone="sand"><P><i>« Raconter chaque pièce en trois temps et finir par le client. »</i></P></Box>
      <Kicker>Souhaitez-vous être recontacté(e) ?</Kicker>
      <div className="dp-row"><span className="dp-tag">Oui</span><span className="dp-tag on">Non</span></div>
      <div className="dp-sp" />
      <P small>Les résultats sont analysés par session et partagés avec la Maison sous forme agrégée. Une évaluation à froid vous sera proposée à J+60.</P>
    </Page>,
  ],
};

/* ---------- Compte rendu de session ---------- */
const compteRendu: DocDef = {
  id: "compte-rendu-session", title: "Compte rendu de session", short: "Compte rendu · " + MAISON, sub: "Le bilan remis à la Maison : présence, résultats, verbatims, observations de la formatrice, recommandations.",
  espace: ["maison", "formateur", "socrate"], type: "administratif", format: "a4", picto: "graphe", ref: "SI-CR-2027-014", updated: "Janvier 2027",
  keywords: "compte rendu de session bilan maison présence résultats satisfaction verbatims recommandations rapport",
  pages: () => [
    <Cover key="c" art="clatte" kicker="Compte rendu de session" title="Bilan de la session Culture Luxe" sub={`${MAISON} · ${DATES}`} picto="graphe" second="comite" maison={MAISON}
      meta={[["Participants", "12 inscrits · 11 présents"], ["Satisfaction", "9,4 / 10"], ["Remis le", "22 janvier 2027"]]} />,
    <Page key="1">
      <H n={1} kicker="En chiffres">L'essentiel</H>
      <Cols n={4} gap={10}>
        <Stat v="92 %" l="d'assiduité sur les quatre demi-journées" />
        <Stat v="+ 38 pts" l="de progression moyenne entre positionnement et quiz final" />
        <Stat v="9,4" l="satisfaction moyenne sur 10" />
        <Stat v="72" l="Net Promoter Score de la session" />
      </Cols>
      <Kicker>Progression par objectif · moyenne du groupe</Kicker>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[["Situer la Maison dans l'histoire du luxe", 42, 86], ["Nommer matières et gestes d'atelier", 35, 81], ["Raconter trois codes iconiques", 48, 90], ["Construire un récit en trois temps", 30, 74], ["Adapter son discours au client", 51, 83]].map(([l, a, b]) => (
          <div key={l as string} style={{ display: "grid", gridTemplateColumns: "42% 1fr 70px", gap: 12, alignItems: "center" }}>
            <span style={{ fontSize: 11.5 }}>{l}</span>
            <span style={{ position: "relative", height: 12, borderRadius: 99, background: "var(--warm)" }}>
              <i style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${b}%`, borderRadius: 99, background: "var(--latte)" }} />
              <i style={{ position: "absolute", left: 0, top: 3, bottom: 3, width: `${a}%`, borderRadius: 99, background: "var(--ink)" }} />
            </span>
            <span className="dp-small">{a} → <b>{b} %</b></span>
          </div>
        ))}
        <div className="dp-row dp-small"><i style={{ width: 18, height: 6, borderRadius: 9, background: "var(--ink)" }} /> positionnement <i style={{ width: 18, height: 10, borderRadius: 9, background: "var(--latte)", marginLeft: 12 }} /> quiz final</div>
      </div>
      <Table compact widths={["40%", "20%", "20%", "20%"]} head={["Indicateur", "Session", "Moyenne Socrate", "Écart"]} rows={[
        ["Satisfaction globale", "9,4", "9,1", "+ 0,3"], ["Utilité perçue", "9,6", "9,0", "+ 0,6"], ["Réussite au quiz final", "100 %", "96 %", "+ 4 pts"], ["Taux de recommandation", "100 %", "97 %", "+ 3 pts"],
      ]} />
      <P small>Données de démonstration.</P>
    </Page>,
    <Page key="2" tone="warm">
      <H n={2} kicker="Le regard de la formatrice">Observations</H>
      <Lead>Un groupe engagé, très à l'aise dans l'accueil, qui a gagné en assurance sur les matières et le récit produit. Les profils récemment arrivés ont particulièrement progressé.</Lead>
      <Cols n={2} gap={16}>
        <Box title="Points forts" picto="etoile" tone="sand"><List items={["Excellente qualité d'accueil et d'écoute", "Curiosité forte pour les archives de la Maison", "Entraide entre anciens et nouveaux arrivants", "Participation très active aux quiz live"]} /></Box>
        <Box title="Axes de progrès" picto="boussole" tone="sand"><List items={["Expliquer le prix sans se justifier", "Conclure le récit par le client", "Gagner en précision sur le vocabulaire des cuirs", "Mieux identifier le décideur dans un achat cadeau"]} /></Box>
      </Cols>
      <Kicker>Ils l'ont dit</Kicker>
      <Cols n={3} gap={12}>
        {["« Je ne parlerai plus jamais d'un sac sans parler de l'atelier. »", "« Les quiz sur téléphone, c'était génial, on a tous joué le jeu. »", "« J'ai enfin les mots pour expliquer pourquoi la piqûre sellier compte. »"].map((v) => <Box key={v} tone="latte"><P>{v}</P></Box>)}
      </Cols>
      <Box title="Faits marquants" picto="epingle" tone="line"><P small>Le binôme gagnant du quiz live a présenté la pièce d'archive « Selle havane 1898 » devant le groupe ; la vidéo a été partagée avec la direction de la boutique avec l'accord des participants. Un participant absent le second jour pour raison de santé se verra proposer la session de rattrapage de mars.</P></Box>
    </Page>,
    <Page key="3">
      <H n={3} kicker="La suite">Recommandations</H>
      <Table widths={["6%", "46%", "24%", "24%"]} head={["", "Action", "Pour qui", "Quand"]} rows={[
        ["1", "Capsule vidéo de rappel « Le récit en trois temps » et quiz d'ancrage", "Tous les participants", "J+30 · 14 février"],
        ["2", "Atelier « Expliquer le prix » de deux heures en boutique", "Conseillers de vente", "Mars 2027"],
        ["3", "Fiche mémo personnalisée « Les cuirs de la Maison Verlaine »", "Équipe et nouveaux arrivants", "Fin janvier"],
        ["4", "Session de rattrapage pour le participant absent", "1 personne", "Session de mars"],
        ["5", "Évaluation à froid participant et manager", "Tous", "J+60 · 15 mars"],
      ]} />
      <Box title="Proposition" picto="cadeau" tone="warm"><P>Prolonger le parcours par la formation « Selling across cultures » pour l'équipe Saint-Honoré, dont 40 % de la clientèle est internationale. Un devis vous est adressé séparément dans votre espace Maison.</P></Box>
      <div className="dp-sp" />
      <Rule kind="laurier" />
      <Cols n={2} gap={24}>
        <Sign who="La formatrice" role={FORMATRICE} signed="E. Marchetti" place="Paris, le 22 janvier 2027" />
        <Sign who="Socrate Institute" role="Direction pédagogique" signed="Socrate" place="Paris, le 22 janvier 2027" />
      </Cols>
    </Page>,
  ],
};

export const ADMIN_DOCS: DocDef[] = [programme, convocation, convention, attestation, emargement, positionnement, evaluation, compteRendu];
