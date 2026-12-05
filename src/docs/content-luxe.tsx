import type { DocDef } from "./model";
import { Box, Cols, Cover, Field, Fields, H, Keys, Kicker, Lead, List, P, Page, Picto, Quote, Rule, Slide, Stat, Table, type PictoName } from "./parts";

/* Le livret participant Culture Luxe et le support projeté de la journée 1. */

const Timeline = ({ items }: { items: [string, string, string][] }) => (
  <div className="dp-timeline">{items.map(([t, b, s]) => <div key={t + b}><time>{t}</time><i /><div><b>{b}</b><span>{s}</span></div></div>)}</div>
);

export const LIVRET: DocDef = {
  id: "livret-culture-luxe", title: "Livret participant Culture Luxe", short: "Livret participant · Culture Luxe", sub: "Le compagnon des deux journées : repères, exercices, quiz et plan d'action personnel.",
  espace: ["participant", "maison", "formateur"], type: "livret", format: "a4", picto: "malle", ref: "SI-LP-CL · édition 2027", updated: "Décembre 2026",
  keywords: "livret participant culture luxe trainee book onboarding histoire métiers matières codes client récit quiz plan d'action",
  pages: () => [
    <Cover key="c" kicker="Livret participant" title="Culture Luxe" sub="Les fondamentaux du luxe et de ses Maisons, pour les conseillers qui les font vivre chaque jour." picto="malle" second="diamant"
      meta={[["Durée", "2 jours · 14 h"], ["Format", "Présentiel"], ["Édition", "2027"]]} note="Ce livret vous appartient. Annotez-le, cornez-le, emportez-le en boutique." />,
    <Page key="s">
      <H kicker="Votre parcours">Sommaire</H>
      <div style={{ display: "flex", flexDirection: "column", gap: 0, marginTop: 6 }}>
        {[["01", "Bienvenue", "Le mot de l'équipe pédagogique et le déroulé", "03"], ["02", "Une histoire du luxe", "Des ateliers aux groupes, deux siècles en une page", "04"], ["03", "Métiers et matières", "Savoir nommer ce que l'on montre", "05"], ["04", "Les codes d'une Maison", "Ce qui se reconnaît à dix mètres", "06"], ["05", "Le client d'aujourd'hui", "Qui il est, ce qu'il attend", "07"], ["06", "L'art du récit", "Raconter une pièce en trois temps", "08"], ["07", "Quiz d'auto-évaluation", "Dix questions pour ancrer l'essentiel", "09"], ["08", "Mon plan d'action", "Ce que je change dès lundi", "10"]].map(([n, t, d, p]) => (
          <div key={n} style={{ display: "grid", gridTemplateColumns: "64px 1fr auto", alignItems: "baseline", gap: 16, padding: "16px 0", borderBottom: "1px solid var(--ln)" }}>
            <span className="dp-script" style={{ fontSize: 38, color: "var(--latte)", lineHeight: 0.8 }}>{n}</span>
            <div><b style={{ font: "400 19px/1.2 'DM Sans', Arial" }}>{t}</b><div className="dp-small">{d}</div></div>
            <span className="dp-mini">page {p}</span>
          </div>
        ))}
      </div>
      <div className="dp-sp" />
      <Rule kind="grecque" />
    </Page>,
    <Page key="b" tone="warm">
      <H n={1} kicker="Chapitre premier">Bienvenue</H>
      <Lead>Pendant deux jours, nous allons parler de ce qui rend une Maison unique, et surtout de la façon dont vous, qui la représentez, pouvez la raconter avec justesse.</Lead>
      <P>Cette formation n'est pas un cours d'histoire. C'est un atelier de transmission : chaque repère que nous partageons doit pouvoir servir dès votre retour en boutique, dans une conversation avec un client, une présentation de collection, un accueil. Nous alternerons apports, échanges, mises en situation et quiz en direct sur votre téléphone.</P>
      <Cols n={2} gap={18}>
        <Box title="Jour 1 · Comprendre" picto="formation" tone="sand" ><Timeline items={[["9 h 30", "Ouverture", "Tour de table, attentes, quiz de positionnement"], ["10 h 30", "Une histoire du luxe", "Ateliers fondateurs, couture, groupes"], ["14 h", "Métiers et matières", "Toucher, nommer, expliquer"], ["16 h 30", "Quiz live", "Classement d'équipe"]]} /></Box>
        <Box title="Jour 2 · Transmettre" picto="plume" tone="sand"><Timeline items={[["9 h 30", "Les codes des Maisons", "Iconiques, couleurs, motifs"], ["11 h", "Le client d'aujourd'hui", "Attentes, générations, nouveaux usages"], ["14 h", "L'art du récit", "Ateliers en binôme, filmés"], ["16 h 30", "Plan d'action", "Évaluation et clôture"]]} /></Box>
      </Cols>
      <Box title="Nos engagements" picto="sceau" tone="latte"><List items={["Des contenus actualisés chaque saison et adaptés à votre Maison", "Un formateur issu du terrain du luxe", "Un suivi à trente jours : quiz de rappel et capsule vidéo", "Une attestation de fin de formation et une évaluation de vos acquis"]} /></Box>
      <div className="dp-sp" />
      <Quote by="L'équipe pédagogique Socrate Institute">Connaître, c'est déjà pouvoir transmettre. Nous sommes très heureux de vous accueillir.</Quote>
    </Page>,
    <Page key="h">
      <H n={2} kicker="Chapitre deux">Une histoire du luxe</H>
      <Lead>Le luxe moderne naît au XIXe siècle, dans les ateliers d'artisans qui équipent une clientèle de voyageurs, de cavaliers et de cours européennes. Deux siècles plus tard, il est devenu l'une des grandes industries de la création.</Lead>
      <Cols n={2} gap={28}>
        <Timeline items={[
          ["1830 – 1880", "Les ateliers fondateurs", "Malletiers, selliers, joailliers et parfumeurs ouvrent boutique à Paris. Le nom du fondateur devient une signature."],
          ["1900 – 1930", "La modernité", "La femme active invente un nouveau vestiaire ; le parfum devient une création à part entière."],
          ["1947 – 1960", "L'âge d'or de la couture", "Paris dicte la silhouette au monde ; les défilés deviennent des événements."],
          ["1970 – 1980", "Le prêt-à-porter", "Les Maisons ouvrent leur création à un public plus large ; les licences se multiplient."],
        ]} />
        <Timeline items={[
          ["1990 – 2000", "Les groupes", "Rapprochement des Maisons, mondialisation, flagships dans les grandes capitales."],
          ["2000 – 2015", "L'Asie, nouveau cœur", "Une nouvelle clientèle redessine la carte des boutiques et des voyages d'achat."],
          ["2015 – 2020", "Le numérique", "Réseaux sociaux, vente en ligne, clienteling : la relation devient continue."],
          ["Aujourd'hui", "Le luxe responsable", "Traçabilité, réparation, seconde main, transmission des savoir-faire."],
        ]} />
      </Cols>
      <Cols n={3} gap={12}>
        <Stat v="2" l="siècles d'histoire pour les plus anciennes Maisons françaises" />
        <Stat v="≈ 300" l="métiers d'art recensés en France, dont beaucoup au service du luxe" />
        <Stat v="1 sur 3" l="ordre de grandeur des achats réalisés par des clients en voyage avant 2020" />
      </Cols>
      <Box title="À retenir" picto="epingle" tone="warm"><P>Une Maison n'est jamais née « de luxe ». Elle l'est devenue en servant mieux que les autres une clientèle exigeante, puis en transmettant ce savoir-faire. Votre rôle prolonge cette histoire.</P></Box>
    </Page>,
    <Page key="m" tone="warm">
      <H n={3} kicker="Chapitre trois">Métiers et matières</H>
      <Lead>Nommer juste, c'est déjà rassurer. Le client qui entend « cuir pleine fleur tanné végétal » comprend qu'il parle à quelqu'un qui sait.</Lead>
      <Cols n={3} gap={10}>
        {([["ciseaux", "Maroquinerie", "Coupe, parage, piqûre sellier à deux aiguilles, teinture des tranches."], ["diamant", "Joaillerie", "Dessin, maquette, sertissage, polissage. Une pièce peut demander des centaines d'heures."], ["flacon", "Parfum", "Matières premières, accords, concentration : extrait, eau de parfum, eau de toilette."], ["fil", "Textile", "Soie, cachemire, laine vierge : l'origine et le tissage font la tenue."], ["aiguille", "Couture", "Toile, essayages, finitions main : la mesure du temps de l'atelier."], ["sablier", "Horlogerie", "Mouvement, complications, finitions : la précision devenue art."]] as [PictoName, string, string][]).map(([p, t, d], k) => (
          <div key={t} className={"dp-arch" + (k === 1 ? " l" : "")} style={{ padding: "40px 14px 16px" }}><Picto name={p} size={34} /><b>{t}</b><span>{d}</span></div>
        ))}
      </Cols>
      <Table compact widths={["26%", "40%", "34%"]} head={["Matière", "Ce qu'il faut dire", "Conseil d'entretien"]} rows={[
        ["Cuir pleine fleur", "La couche la plus noble de la peau, qui garde son grain naturel", "Éviter l'eau, nourrir une à deux fois par an"],
        ["Veau grainé", "Grain marqué, résistant aux rayures, idéal au quotidien", "Un chiffon doux suffit"],
        ["Soie", "Fibre naturelle, éclat et fluidité ; le grammage dit la tenue", "Nettoyage à sec, ranger à plat"],
        ["Cachemire", "Duvet de chèvre, chaud et léger ; la longueur des fibres fait la qualité", "Laver à froid, sécher à plat, plier"],
        ["Or 18 carats", "75 % d'or pur, allié pour la solidité et la couleur", "Ranger séparément, polir chez l'artisan"],
      ]} />
      <Box title="Exercice" picto="plume" tone="line"><P>Choisissez une pièce de votre Maison. Décrivez en deux phrases sa matière et le geste d'atelier qui la rend unique.</P><Fields><Field label="Ma pièce" /><Field label="Matière et geste" w="100%" /></Fields></Box>
    </Page>,
    <Page key="cd">
      <H n={4} kicker="Chapitre quatre">Les codes d'une Maison</H>
      <Lead>Un code est un signe que l'on reconnaît sans lire le nom : une couleur, un motif, une forme, une fermeture, une manière d'emballer. Connaître les codes, c'est savoir ce qui ne change jamais.</Lead>
      <Keys cols={3} items={[["Le nom et la signature", "La typographie, le monogramme, le chiffre."], ["La couleur", "Une teinte devenue propriété de la Maison."], ["Le motif", "Une toile, un imprimé, un tressage."], ["La forme iconique", "Un sac, un flacon, une silhouette."], ["Le geste d'atelier", "Une couture visible, un sertissage."], ["Le lieu", "La première adresse, l'atelier, la ville."], ["Le fondateur", "Son caractère, sa phrase, son goût."], ["Le rituel", "Emballage, ruban, carte écrite à la main."], ["L'univers", "Le voyage, l'équitation, le jardin, la nuit…"]]} />
      <Cols n={2} gap={18}>
        <Box title="Le cas de la Maison Verlaine (fictive)" picto="maison" tone="warm"><P>Fondée en 1898 par un sellier, la Maison Verlaine a gardé de ses origines la piqûre à deux aiguilles, visible sur chaque pièce, la couleur « havane » de ses premières selles et le ruban de lin de ses paquets. Trois codes, un récit.</P></Box>
        <Box title="À vous" picto="plume" tone="line"><P small>Listez trois codes de votre Maison et l'histoire qui les explique.</P><Fields><Field label="Code 1" w="100%" /><Field label="Code 2" w="100%" /><Field label="Code 3" w="100%" /></Fields></Box>
      </Cols>
    </Page>,
    <Page key="cl" tone="warm">
      <H n={5} kicker="Chapitre cinq">Le client d'aujourd'hui</H>
      <Lead>Le client du luxe est devenu pluriel : plus jeune, plus connecté, plus informé, et plus attentif au sens de ce qu'il achète. Il attend moins une vente qu'une relation.</Lead>
      <Cols n={4} gap={10}>
        <Stat v="+ jeune" l="Les nouvelles générations pèsent une part croissante des achats" />
        <Stat v="Omni" l="La plupart des achats commencent ou se poursuivent en ligne" />
        <Stat v="Sens" l="Origine, durabilité, engagement : des questions désormais courantes" />
        <Stat v="Lien" l="La fidélité naît d'un conseiller que l'on connaît par son nom" />
      </Cols>
      <Table widths={["24%", "38%", "38%"]} head={["Profil", "Ce qu'il attend", "Comment l'accueillir"]} rows={[
        [<b>Le connaisseur</b>, "Expertise, pièces rares, archives", "Parler atelier, proposer une présentation privée"],
        [<b>Le premier achat</b>, "Être rassuré, ne pas se sentir jugé", "Accueil chaleureux, pas de jargon, pièce d'entrée bien racontée"],
        [<b>Le voyageur</b>, "Efficacité, détaxe, souvenir du lieu", "Rapidité, langue, récit de la ville et de la Maison"],
        [<b>Le cadeau</b>, "Être guidé, emballage parfait", "Questions sur la personne, carte écrite, échange facilité"],
        [<b>Le fidèle</b>, "Reconnaissance, avant-premières", "Son nom, ses goûts, un message personnel après la visite"],
      ]} />
      <Quote by="Un directeur de boutique, en atelier">Le client ne revient pas pour la Maison. Il revient pour la Maison et pour vous.</Quote>
    </Page>,
    <Page key="r">
      <H n={6} kicker="Chapitre six">L'art du récit</H>
      <Lead>Une pièce se raconte en trois temps : d'où elle vient, comment elle est faite, ce qu'elle dira de celui qui la porte.</Lead>
      <Cols n={3} gap={12}>
        {[["Hier", "L'origine", "Le fondateur, l'archive, le voyage qui a inspiré la pièce."], ["Aujourd'hui", "Le geste", "La matière, l'atelier, les heures, la main qui la façonne."], ["Demain", "La promesse", "Ce qu'elle deviendra : patine, transmission, réparation."]].map(([t, b, s], k) => (
          <div key={t} className={"dp-arch" + (k === 1 ? " l" : " c")}><span className="dp-script" style={{ fontSize: 40, lineHeight: 0.9 }}>{t}</span><b>{b}</b><span>{s}</span></div>
        ))}
      </Cols>
      <Box title="Exemple · le carré de soie" picto="fil" tone="warm"><P>« Ce motif vient d'un dessin d'archive de 1937, retrouvé dans un carnet de voyage. Il est imprimé à Lyon, cadre par cadre, jusqu'à quarante couleurs, puis roulotté à la main. Avec le temps, la soie prend la forme de votre façon de le nouer : il devient le vôtre. »</P></Box>
      <Box title="Atelier en binôme" picto="bulle" tone="line">
        <P small>Écrivez votre récit en trois phrases, puis racontez-le à votre binôme en moins de quarante secondes.</P>
        <Fields><Field label="Hier" w="100%" /><Field label="Aujourd'hui" w="100%" /><Field label="Demain" w="100%" /></Fields>
      </Box>
      <Kicker>Les grilles d'observation du binôme</Kicker>
      <List mark="check" items={["Le récit tient en moins de quarante secondes", "Il contient un détail concret et vérifiable", "Il se termine par le client, pas par la Maison"]} />
    </Page>,
    <Page key="q" tone="warm">
      <H n={7} kicker="Chapitre sept">Quiz d'auto-évaluation</H>
      <Lead>Dix questions pour vérifier ce qui est acquis. Les réponses sont en bas de page, à l'envers.</Lead>
      <ol className="dp-list m-num" style={{ listStyle: "none", gap: 11 }}>
        {[
          ["Qu'est-ce qui distingue d'abord le luxe du premium ?", "le prix · le temps et la transmission · la distribution en ligne"],
          ["Une « piqûre sellier » se fait…", "à la machine · à deux aiguilles, à la main · à la colle"],
          ["Que signifie « pleine fleur » ?", "un cuir teint · la couche supérieure de la peau · un cuir de veau uniquement"],
          ["Un code iconique est…", "un slogan · un signe reconnaissable sans le nom · une collection"],
          ["L'or 18 carats contient…", "50 % d'or · 75 % d'or · 99 % d'or"],
          ["Face à un client « consciencieux », on privilégie…", "l'émotion · les faits · la rapidité"],
          ["Le récit d'une pièce se termine par…", "le prix · le fondateur · le client"],
          ["Le prix d'une pièce de luxe…", "se négocie · s'explique · se tait"],
          ["La seconde main, pour une Maison, c'est…", "un concurrent · une preuve de durabilité · un tabou"],
          ["Le dernier moment de la visite est…", "l'encaissement · le raccompagnement · l'emballage"],
        ].map(([q, a], k) => <li key={k}><span className="dp-num">{String(k + 1).padStart(2, "0")}</span><span><b style={{ fontWeight: 500 }}>{q}</b><br /><span className="dp-small">{a}</span></span></li>)}
      </ol>
      <div className="dp-sp" />
      <p className="dp-small" style={{ transform: "rotate(180deg)", textAlign: "center" }}>Réponses : 1 le temps · 2 deux aiguilles · 3 couche supérieure · 4 signe reconnaissable · 5 75 % · 6 les faits · 7 le client · 8 s'explique · 9 durabilité · 10 raccompagnement</p>
    </Page>,
    <Page key="pa">
      <H n={8} kicker="Chapitre huit">Mon plan d'action</H>
      <Lead>Trois engagements, datés. Votre manager et votre formateur en recevront une copie si vous le souhaitez ; nous vous les rappellerons à trente jours.</Lead>
      <Table widths={["6%", "44%", "26%", "24%"]} head={["", "Ce que je change", "Comment je le mesure", "D'ici le"]} rows={[1, 2, 3].map((k) => [<span className="dp-script" style={{ fontSize: 26, color: "var(--latte)" }}>{k}</span>, <span style={{ display: "block", height: 54 }} />, "", ""])} />
      <Cols n={2} gap={18}>
        <Box title="Ce que je retiens" picto="epingle" tone="warm"><div style={{ height: 160 }} /></Box>
        <Box title="Ce que je veux approfondir" picto="boussole" tone="warm"><div style={{ height: 160 }} /></Box>
      </Cols>
      <div className="dp-sp" />
      <Rule kind="laurier" />
      <p className="dp-small dp-center" style={{ textAlign: "center" }}>Merci pour votre présence et votre engagement. Votre attestation et vos ressources vous attendent dans votre espace participant.</p>
    </Page>,
  ],
};

/* ---------- Support de formation projeté (16:9) ---------- */
export const SUPPORT: DocDef = {
  id: "support-culture-luxe-j1", title: "Culture Luxe · Journée 1", short: "Culture Luxe · J1", sub: "Le support projeté de la première journée : 14 diapositives au style Socrate.",
  espace: ["formateur", "participant", "maison"], type: "support", format: "slide", picto: "formation", ref: "SI-SP-CL1", updated: "Novembre 2026",
  keywords: "support formation diapositives slides présentation culture luxe journée projeté powerpoint",
  pages: () => [
    <Slide key="1" tone="sand" title="Titre">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 40, alignItems: "center", height: "100%" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <span className="dp-cart" style={{ alignSelf: "flex-start" }}>Formation · Journée 1</span>
          <h1 className="dp-s-title"><span className="dp-L">C</span>ulture Luxe</h1>
          <p className="dp-s-lead">Comprendre ce qui fait une Maison, pour mieux la raconter.</p>
          <Rule kind="laurier" w={320} />
          <span className="dp-mini">Session de janvier · Maison Verlaine</span>
        </div>
        <div style={{ display: "grid", placeItems: "center" }}><ArchSlide picto="malle" /></div>
      </div>
    </Slide>,
    <Slide key="2" tone="warm" title="Programme">
      <span className="dp-kicker">Au programme aujourd'hui</span>
      <h2 className="dp-s-h"><span className="dp-L">L</span>a journée</h2>
      <Cols n={4} gap={16}>
        {[["9 h 30", "Ouverture", "Attentes et quiz de positionnement"], ["10 h 30", "Histoire", "Des ateliers aux groupes"], ["14 h", "Matières", "Toucher, nommer, expliquer"], ["16 h 30", "Quiz live", "Classement d'équipe"]].map(([t, b, s], k) => (
          <div key={t} className={"dp-arch" + (k === 3 ? " l" : "")} style={{ background: k === 3 ? undefined : "var(--sand)", padding: "64px 16px 26px" }}><span className="dp-script" style={{ fontSize: 44, lineHeight: 0.9 }}>{t}</span><b>{b}</b><span>{s}</span></div>
        ))}
      </Cols>
    </Slide>,
    <Slide key="3" tone="ink" title="Question">
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: "100%", gap: 26 }}>
        <span className="dp-kicker">Pour commencer</span>
        <p style={{ font: "300 64px/1.1 'DM Sans', Arial", letterSpacing: "-.03em", maxWidth: 960 }}>Selon vous, qu'est-ce qui rend un objet <span className="dp-script" style={{ color: "var(--latte)" }}>luxueux</span> ?</p>
        <p className="dp-s-lead" style={{ color: "var(--ink2)" }}>Trois mots chacun, sur votre téléphone. Le nuage se forme en direct.</p>
      </div>
    </Slide>,
    <Slide key="4" title="Définition">
      <span className="dp-kicker">Chapitre 1 · Définir</span>
      <h2 className="dp-s-h"><span className="dp-L">L</span>e luxe, c'est le temps</h2>
      <Cols n={3} gap={20} style={{ marginTop: 10 }}>
        {[["sablier", "Le temps de l'artisan", "Des heures de main, des gestes transmis."], ["colonne", "Le temps de la Maison", "Des générations, des archives, un récit."], ["participant", "Le temps du client", "Un moment choisi, une relation qui dure."]].map(([p, t, d]) => (
          <div key={t} className="dp-box t-warm" style={{ padding: 34, gap: 16 }}><Picto name={p as PictoName} size={64} /><b style={{ font: "400 30px/1.2 'DM Sans', Arial" }}>{t}</b><span style={{ fontSize: 19, color: "var(--ink2)" }}>{d}</span></div>
        ))}
      </Cols>
    </Slide>,
    <Slide key="5" tone="warm" title="Comparatif">
      <span className="dp-kicker">Savoir situer</span>
      <h2 className="dp-s-h"><span className="dp-L">L</span>uxe, premium, mode</h2>
      <Table widths={["22%", "26%", "26%", "26%"]} head={["", "Luxe", "Premium", "Mode"]} rows={[
        [<b>Promesse</b>, "L'exception", "La qualité", "La nouveauté"],
        [<b>Temps</b>, "Intemporel", "Durable", "Saisonnier"],
        [<b>Fabrication</b>, "Ateliers, main", "Industrielle soignée", "Volume"],
        [<b>Prix</b>, "Jamais remisé", "Parfois promu", "Soldé"],
      ]} />
    </Slide>,
    <Slide key="6" title="Histoire">
      <span className="dp-kicker">Chapitre 2 · Raconter</span>
      <h2 className="dp-s-h"><span className="dp-L">D</span>eux siècles en une frise</h2>
      <div style={{ position: "relative", marginTop: 40 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 23, height: 1, background: "var(--ln2)" }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 18 }}>
          {[["1830", "Les ateliers", "Malletiers, selliers, joailliers"], ["1950", "La couture", "Paris dicte la silhouette"], ["1990", "Les groupes", "Une industrie mondiale"], ["2010", "L'Asie", "Une nouvelle carte du monde"], ["Demain", "Responsable", "Réparer, tracer, transmettre"]].map(([y, t, d], k) => (
            <div key={y} style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
              <span style={{ width: 16, height: 16, background: k === 4 ? "var(--ink)" : "var(--latte)", border: "1px solid var(--ink)", transform: "rotate(45deg)", margin: "16px 0 10px 4px" }} />
              <span className="dp-script" style={{ fontSize: 60, lineHeight: 0.9 }}>{y}</span>
              <b style={{ font: "400 26px/1.2 'DM Sans', Arial" }}>{t}</b>
              <span style={{ fontSize: 17, color: "var(--ink2)" }}>{d}</span>
            </div>
          ))}
        </div>
      </div>
    </Slide>,
    <Slide key="7" tone="latte" title="Citation">
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: "100%", maxWidth: 940, margin: "0 auto" }}>
        <Quote by="Proverbe d'atelier">Le luxe, c'est ce qui se répare.</Quote>
      </div>
    </Slide>,
    <Slide key="8" tone="warm" title="Métiers">
      <span className="dp-kicker">Chapitre 3 · Nommer</span>
      <h2 className="dp-s-h"><span className="dp-L">S</span>ix métiers d'art</h2>
      <Cols n={6} gap={12} style={{ marginTop: 8 }}>
        {([["ciseaux", "Maroquinerie"], ["diamant", "Joaillerie"], ["flacon", "Parfum"], ["fil", "Textile"], ["aiguille", "Couture"], ["sablier", "Horlogerie"]] as [PictoName, string][]).map(([p, t], k) => (
          <div key={t} className={"dp-arch" + (k % 2 ? " c" : "")} style={{ background: k % 2 ? undefined : "var(--sand)", padding: "56px 10px 22px" }}><Picto name={p} size={64} /><b>{t}</b></div>
        ))}
      </Cols>
      <p className="dp-s-lead" style={{ fontSize: 18 }}>Atelier : chaque binôme reçoit une matière à toucher et doit la présenter en trente secondes.</p>
    </Slide>,
    <Slide key="9" title="Matières">
      <span className="dp-kicker">Le vocabulaire juste</span>
      <h2 className="dp-s-h"><span className="dp-L">C</span>e que l'on dit des matières</h2>
      <Keys cols={2} items={[["Cuir pleine fleur", "La couche noble de la peau, grain naturel préservé."], ["Piqûre sellier", "Deux aiguilles, à la main : la couture qui ne se défait pas."], ["Soie roulottée", "Bord roulé et cousu main, signe d'un carré d'exception."], ["Or 18 carats", "75 % d'or pur, allié pour la solidité et la teinte."]]} />
    </Slide>,
    <Slide key="10" tone="ink" title="Chiffre">
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 60, alignItems: "center", height: "100%" }}>
        <span className="dp-s-big" style={{ color: "var(--latte)" }}>18 h</span>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span className="dp-kicker">Ordre de grandeur</span>
          <p style={{ font: "300 34px/1.25 'DM Sans', Arial" }}>de travail à la main pour un sac de maroquinerie d'exception, du choix des peaux à la teinture des tranches.</p>
          <p style={{ fontSize: 16, color: "var(--ink2)" }}>À raconter avant de parler du prix.</p>
        </div>
      </div>
    </Slide>,
    <Slide key="11" tone="warm" title="Mise en situation">
      <span className="dp-kicker">Mise en situation · 20 min</span>
      <h2 className="dp-s-h"><span className="dp-L">À</span> vous de raconter</h2>
      <Cols n={3} gap={16}>
        {[["1", "Choisir", "Une pièce de la vitrine de démonstration."], ["2", "Préparer", "Hier, aujourd'hui, demain : trois phrases."], ["3", "Raconter", "Quarante secondes devant votre binôme, puis on inverse."]].map(([n, t, d]) => (
          <div key={n} className="dp-box t-warm" style={{ background: "var(--sand)", padding: 34, gap: 12 }}><span className="dp-script" style={{ fontSize: 80, lineHeight: 0.8, color: "var(--latte)" }}>{n}</span><b style={{ font: "400 30px/1.2 'DM Sans', Arial" }}>{t}</b><span style={{ fontSize: 19, color: "var(--ink2)" }}>{d}</span></div>
        ))}
      </Cols>
    </Slide>,
    <Slide key="12" title="Quiz">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 50, alignItems: "center", height: "100%" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span className="dp-kicker">Quiz live</span>
          <h2 className="dp-s-h"><span className="dp-L">S</span>ortez vos téléphones</h2>
          <p className="dp-s-lead">Scannez le code ou rendez-vous sur l'espace Socrate. Dix questions, un classement d'équipe, et une surprise pour le binôme gagnant.</p>
          <span className="dp-pill" style={{ alignSelf: "flex-start", fontSize: 14, padding: "10px 18px" }}>Code de salle · CL-2701</span>
        </div>
        <div style={{ display: "grid", placeItems: "center" }}><ArchSlide picto="quiz" tone="clatte" /></div>
      </div>
    </Slide>,
    <Slide key="13" tone="latte" title="À retenir">
      <span className="dp-kicker">À retenir de la journée</span>
      <h2 className="dp-s-h"><span className="dp-L">T</span>rois idées</h2>
      <List mark="num" items={["Le luxe se mesure en temps, pas en prix.", "Nommer juste une matière, c'est rassurer le client.", "Un récit se termine toujours par la personne qui porte la pièce."]} />
    </Slide>,
    <Slide key="14" tone="ink" title="Clôture">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 22, textAlign: "center" }}>
        <span className="dp-script" style={{ fontSize: 96, lineHeight: 0.9, color: "var(--latte)" }}>Merci</span>
        <p className="dp-s-lead" style={{ color: "var(--ink2)" }}>Rendez-vous demain à 9 h 30 pour « Transmettre ». Votre fiche mémo vous attend dans votre espace.</p>
        <Rule kind="laurier" w={300} />
      </div>
    </Slide>,
  ],
};

function ArchSlide({ picto, tone = "latte" }: { picto: PictoName; tone?: "latte" | "clatte" }) {
  return (
    <div className="dp-arch" style={{ width: 320, height: 420, background: tone === "latte" ? "var(--latte)" : "var(--clatte)", justifyContent: "center", padding: 30 }}>
      <Picto name={picto} size={150} stroke={1.1} />
    </div>
  );
}
