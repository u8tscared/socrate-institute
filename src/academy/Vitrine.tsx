import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Glyph } from "../components/Illus";
import { Button, Tag, ease } from "../components/UI";
import { Arche, Cachet, Cartouche, Compteur, Ecriture, Filet, Jauge, Monogramme, Picto, Toile } from "../design";
import { eur } from "../lib/office";
import { COURSES, Trailer } from "../screens/Elearning";
import { ALL_LESSONS, BLOCS, TOTAL_HOURS } from "./curriculum";
import { AcademyEmblem } from "./kit";
import { SceneLoop } from "./Scenes";
import { FAQ, INTERVENANTS, METHODE, PARCOURS, PROMOS, TEMOIGNAGES, VOIES, frLong, parcoursById, type VoieId } from "./school";
import { promoFill, useSchool } from "./school-store";

/* ==========================================================================
   La vitrine publique de la Socrate Academy : l'école en ligne des codes du luxe.
   ========================================================================== */

const LOOP = [
  { scene: "atelier" as const, title: "Métiers d'art", caps: ["Un établi, deux aiguilles, un fil de lin ciré.", "L'alène perce, point après point.", "Les aiguilles se croisent dans chaque trou.", "Le point sellier : la solidité est une élégance."] },
  { scene: "ceremonie" as const, title: "Vente", caps: ["Accueillir, découvrir.", "Présenter, faire essayer.", "Accueillir l'objection, conclure.", "Une vente réussie ressemble à une visite."] },
  { scene: "pierre" as const, title: "Matières", caps: ["Une pierre brute.", "Le lapidaire taille ses facettes.", "La lumière entre et rebondit.", "Elle ressort vers l'œil : la brillance."] },
  { scene: "picfin" as const, title: "Sciences comportementales", caps: ["Une visite, minute après minute.", "L'émotion monte et descend.", "La mémoire retient le pic…", "… et la fin. Soignez le dernier geste."] },
];

function Sec({ id, kicker, title, children, lead, className = "" }: { id?: string; kicker: string; title: string; lead?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={"sa-sec " + className}>
      <motion.header className="sa-sec-h" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, ease }}>
        <span className="eyebrow">{kicker}</span>
        <h2><span className="L">{title.charAt(0)}</span>{title.slice(1)}</h2>
        {lead && <p className="lead">{lead}</p>}
      </motion.header>
      {children}
    </section>
  );
}

const up = (d = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.8, delay: d, ease } });

export function Vitrine() {
  return (
    <div className="sa-vitrine">
      <section className="sa-hero">
        <Toile opacity={0.06} />
        <div className="sa-hero-txt">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}><Cartouche>École en ligne · Paris</Cartouche></motion.div>
          <h1 className="sa-hero-h"><Ecriture text="L'école des codes du luxe." /></h1>
          <motion.p className="lead" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.9, ease }}>Les Maisons ne recrutent pas un diplôme : elles reconnaissent une manière d'être. La Socrate Academy transmet ces codes, de l'histoire des ateliers à la cérémonie de vente, aux étudiants qui veulent y entrer et aux actifs qui veulent y venir.</motion.p>
          <motion.div className="row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.3 }}>
            <Button onClick={() => (location.hash = "academy-orientation")} icon={<Glyph.arrow />}>Trouver mon parcours</Button>
            <Button variant="ghost" onClick={() => (location.hash = "academy-candidature")}>Candidater</Button>
            <a className="link" href="#academy-campus">Voir l'espace apprenant</a>
          </motion.div>
        </div>
        <div className="sa-hero-art">
          <motion.div className="sa-hero-arch" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4, ease }}>
            <Arche fill="latte"><div className="sa-hero-arch-in"><AcademyEmblem size={190} /></div></Arche>
          </motion.div>
          <motion.div className="sa-hero-seal" initial={{ opacity: 0, rotate: -30 }} animate={{ opacity: 1, rotate: 0 }} transition={{ duration: 1.6, delay: 0.6, ease }}><Cachet initials="SA" text="SOCRATE ACADEMY · SAVOIR · SAVOIR-ÊTRE · SAVOIR-FAIRE · " size={128} tone="ink" spin /></motion.div>
        </div>
      </section>

      <div className="sa-stats">
        {[{ n: 2, l: "voies : Talents et Reconversion" }, { n: BLOCS.length, l: "blocs de compétences" }, { n: ALL_LESSONS.length, l: "leçons, quiz et mises en situation" }, { n: TOTAL_HOURS, l: "heures de programme complet" }].map((x, i) => (
          <motion.div key={x.l} className="sa-stat" {...up(i * 0.08)}><b><Compteur to={x.n} /></b><span>{x.l}</span></motion.div>
        ))}
      </div>

      <Sec kicker="Manifeste" title="Ce qui ne s'écrit pas s'apprend" className="sa-manifeste">
        <div className="sa-manif">
          {["Le luxe est un métier de détails que personne n'écrit : la distance juste, le mot qui remplace un autre, le paquet noué devant le client.", "Ces codes se transmettent dans les Maisons, de personne à personne. Nous les avons rassemblés, expliqués, mis en scène, pour qu'ils s'apprennent avant le premier jour.", "Nous croyons qu'on apprend en pratiquant, en se trompant sans risque, et en comprenant pourquoi. C'est ce que disent les sciences comportementales ; c'est ce que font les meilleurs artisans."].map((t, i) => (
            <motion.p key={i} {...up(i * 0.12)}><span className="sa-manif-n">{["I", "II", "III"][i]}</span>{t}</motion.p>
          ))}
        </div>
      </Sec>

      <Sec id="voies" kicker="Deux voies" title="Une école, deux manières d'y entrer" lead="Que vous soyez encore en école ou déjà dans la vie active, le programme est le même ; le rythme, la certification et le financement changent.">
        <div className="sa-voies">
          {VOIES.map((v, i) => (
            <motion.a key={v.id} href={"#academy-" + v.id} className={"sa-voie v-" + v.id} {...up(i * 0.1)} whileHover={{ y: -6 }}>
              <Arche fill={i ? "ink" : "warm"}><div className="sa-voie-in"><Picto name={i ? "certificat" : "academy"} size={44} draw /><span className="eyebrow">Voie {v.label}</span><h3>{v.promise}</h3><p className="small">{v.who}</p></div></Arche>
              <ul>{v.points.map((p) => <li key={p}><Glyph.check />{p}</li>)}</ul>
              <span className="link">Découvrir la voie {v.label}</span>
            </motion.a>
          ))}
        </div>
      </Sec>

      <Sec id="programme" kicker="Le programme" title="Six blocs de compétences" lead="Chaque bloc se compose de modules, chaque module de leçons : lectures, leçons animées, quiz, études de cas sur des Maisons inventées, mises en situation à embranchements, exercices de reconnaissance.">
        <div className="sa-prog">
          {BLOCS.map((b, i) => (
            <motion.article key={b.id} className="sa-prog-b" {...up(i * 0.05)}>
              <span className="sa-bloc-n">{b.n}</span>
              <div><b>{b.title}</b><p className="muted small">{b.competence}</p><div className="sa-prog-mods">{b.modules.map((m) => <span key={m.id}>{m.title}</span>)}</div></div>
              <span className="muted small">{b.hours} h</span>
            </motion.article>
          ))}
        </div>
      </Sec>

      <Sec id="methode" kicker="La méthode Socrate" title="Les sciences du comportement au service du geste" lead="Notre méthode applique à la formation ce que la recherche sait de l'apprentissage : se tester plutôt que relire, espacer les révisions, pratiquer avec un retour immédiat. Et elle enseigne au client ce que ces mêmes sciences disent de la décision, avec une règle : éclairer, jamais manipuler.">
        <div className="sa-method">
          <div className="sa-method-l">{METHODE.map((m, i) => <motion.div key={m.n} className="sa-pillar" {...up(i * 0.08)}><Picto name={m.picto} size={34} draw /><span className="sa-pillar-n">{m.n}</span><b>{m.t}</b><p className="muted small">{m.d}</p></motion.div>)}</div>
          <motion.div className="sa-method-r" {...up(0.2)}><SceneLoop items={LOOP} /><p className="muted small">Extraits de leçons en motion design. Chaque leçon animée se rejoue, se met en pause, et se termine par « l'essentiel ».</p></motion.div>
        </div>
      </Sec>

      <Sec id="intervenants" kicker="Les intervenants" title="Des professionnels, pas des orateurs" lead="Anciens directeurs de boutique, artisans, experts de la clientèle internationale, chercheurs : ils enseignent ce qu'ils ont pratiqué. (Intervenants fictifs de démonstration.)">
        <div className="sa-people">{INTERVENANTS.map((p, i) => <motion.article key={p.id} className="sa-person" {...up(i * 0.06)}><Monogramme name={`${p.first} ${p.last}`} size={84} frame={(["arche", "medaillon", "losange", "octogone", "blason", "arche"] as const)[i]} tone={i % 2 ? "line" : "latte"} /><b>{p.first} {p.last}</b><span className="eyebrow">{p.role}</span><p className="muted small">{p.bio}</p><div className="sa-topics">{p.topics.map((t) => <span key={t}>{t}</span>)}</div></motion.article>)}</div>
      </Sec>

      <PromosSec />
      <TarifsSec />

      <Sec id="temoignages" kicker="Ils sont passés par l'Academy" title="Témoignages" lead="Témoignages fictifs, écrits pour la démonstration.">
        <div className="sa-quotes">{TEMOIGNAGES.map((t, i) => <motion.figure key={t.who} className="sa-quote-card" {...up(i * 0.08)}><blockquote>« {t.t} »</blockquote><figcaption><b>{t.who}</b><span className="muted small">{t.voie}</span></figcaption></motion.figure>)}</div>
      </Sec>

      <FaqSec />

      <section className="sa-final">
        <Arche fill="ink"><div className="sa-final-in"><Picto name="boussole" size={48} draw /><h2>Commencez par deux minutes.</h2><p>Le test d'orientation vous indique la voie et le parcours qui vous correspondent, avec leur financement possible.</p><div className="row center"><Button variant="latte" onClick={() => (location.hash = "academy-orientation")} icon={<Glyph.arrow />}>Faire le test</Button><a className="link" href="#academy-financement">Simuler mon financement</a></div></div></Arche>
      </section>
    </div>
  );
}

function PromosSec({ voie }: { voie?: VoieId }) {
  const [s] = useSchool();
  const list = PROMOS.filter((p) => !voie || parcoursById(p.parcours).voie === voie);
  return (
    <Sec id="promotions" kicker="Calendrier" title="Les prochaines promotions" lead="Chaque promotion porte le nom d'une adresse parisienne. Les places sont limitées pour que chacun soit suivi.">
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead><tr><th>Promotion</th><th>Parcours</th><th>Rentrée</th><th>Fin</th><th>Places</th><th /></tr></thead>
          <tbody>{list.map((p) => { const pc = parcoursById(p.parcours); const fill = promoFill(s, p.id); const left = Math.max(0, p.seats - fill); return (
            <tr key={p.id}>
              <td><b>{p.name}</b></td>
              <td>{pc.title}{pc.cpf && <span className="sa-cpf">CPF</span>}</td>
              <td>{frLong(p.start)}</td><td className="muted">{frLong(p.end)}</td>
              <td className="sa-fill"><Jauge value={fill} max={p.seats} tone={left ? "ink" : "latte"} /><span className="small">{p.state === "en-cours" ? "En cours" : left ? `${left} place${left > 1 ? "s" : ""}` : "Complet"}</span></td>
              <td>{p.state === "en-cours" ? <Tag>En cours</Tag> : <a className="link" href="#academy-candidature">{left ? "Candidater" : "Liste d'attente"}</a>}</td>
            </tr>); })}</tbody>
        </table>
      </div>
    </Sec>
  );
}

function TarifsSec({ voie }: { voie?: VoieId }) {
  const list = PARCOURS.filter((p) => !voie || p.voie === voie);
  return (
    <Sec id="tarifs" kicker="Parcours et tarifs" title="Choisir son parcours" lead="Tarifs de démonstration, toutes taxes comprises. Le paiement peut s'étaler sans frais ; les parcours certifiants sont éligibles au CPF.">
      <div className="sa-prices">
        {list.map((p, i) => (
          <motion.article key={p.id} className={"sa-price" + (p.id === "conseiller" || p.id === "prepa" ? " star" : "")} {...up(i * 0.07)}>
            <div className="sa-price-top"><Picto name={p.picto} size={32} /><span className="eyebrow">{p.voie === "talents" ? "Talents" : "Reconversion"}</span>{p.cpf && <span className="sa-cpf">Éligible CPF</span>}</div>
            <h3>{p.title}</h3>
            <p className="muted small">{p.sub}</p>
            <div className="sa-price-n"><b>{eur(p.price)}</b><span className="muted small">{p.duration} · {p.hours} h</span></div>
            <ul>{p.highlights.map((h) => <li key={h}><Glyph.check />{h}</li>)}<li><Glyph.check />{p.rythme}</li><li><Glyph.check />{p.format}</li></ul>
            <p className="sa-price-cert small">{p.cert}</p>
            <Button variant={p.id === "conseiller" || p.id === "prepa" ? "solid" : "ghost"} onClick={() => (location.hash = "academy-candidature")}>Candidater</Button>
          </motion.article>
        ))}
      </div>
    </Sec>
  );
}

function FaqSec() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Sec id="faq" kicker="Questions fréquentes" title="Avant de candidater">
      <div className="sa-faq">{FAQ.map((f, i) => (
        <div key={f.q} className={"sa-faq-i" + (open === i ? " on" : "")}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}><span>{f.q}</span><i aria-hidden="true">{open === i ? "−" : "+"}</i></button>
          <AnimatePresence initial={false}>{open === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }}>{f.a}</motion.p>}</AnimatePresence>
        </div>))}
      </div>
    </Sec>
  );
}

/* ---------- Page d'une voie ---------- */

export function VoiePage({ voie }: { voie: VoieId }) {
  const v = VOIES.find((x) => x.id === voie)!;
  const reco = voie === "reconversion";
  return (
    <div className="sa-vitrine">
      <section className={"sa-voie-hero" + (reco ? " ink" : "")}>
        <Toile opacity={reco ? 0.08 : 0.06} />
        <div>
          <Cartouche tone={reco ? "latte" : "line"}>Voie {v.label}</Cartouche>
          <h1 className="sa-hero-h">{v.promise}</h1>
          <p className="lead">{v.line}</p>
          <div className="row"><Button variant={reco ? "latte" : "solid"} onClick={() => (location.hash = "academy-candidature")} icon={<Glyph.arrow />}>Candidater</Button><a className="link" href="#academy-orientation">Faire le test d'orientation</a>{reco && <a className="link" href="#academy-financement">Simuler mon financement</a>}</div>
        </div>
        <ul className="sa-voie-points">{v.points.map((p, i) => <motion.li key={p} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 + i * 0.1, ease }}><span>{["I", "II", "III", "IV"][i]}</span>{p}</motion.li>)}</ul>
      </section>

      {reco && (
        <Sec kicker="Certification et CPF" title="Une formation certifiante, finançable par votre CPF" lead="Le parcours Conseiller·ère de vente luxe prépare une certification professionnelle enregistrée, organisée en blocs de compétences validables séparément. Le parcours Clienteling prépare une certification courte. (Codes de démonstration : RNCP00000 et RS0000, fictifs.)">
          <div className="sa-cpf-grid">
            <article className="card"><Picto name="bourse" size={34} /><b>Achat sur Mon Compte Formation</b><p className="muted small">L'inscription et le paiement par le CPF se font exclusivement sur la plateforme officielle, avec votre identité numérique. Socrate ne vous démarche pas par téléphone et ne vous demande jamais vos identifiants.</p></article>
            <article className="card"><Picto name="sceau" size={34} /><b>Blocs de compétences</b><p className="muted small">Six blocs, chacun évalué par une évaluation en ligne et une mise en situation. Un bloc validé reste acquis ; le jury final porte sur l'ensemble.</p></article>
            <article className="card"><Picto name="sablier" size={34} /><b>Compatible avec une activité</b><p className="muted small">Leçons en ligne à votre rythme, classes virtuelles en soirée, immersion en boutique planifiée à l'avance. Délai d'accès : à chaque rentrée de promotion.</p></article>
            <article className="card"><Picto name="participant" size={34} /><b>Accessibilité</b><p className="muted small">Un référent handicap étudie avec vous les aménagements nécessaires avant l'entrée en formation.</p></article>
          </div>
        </Sec>
      )}

      {reco && (
        <Sec kicker="Modules digitaux" title="Les trainings digitaux, à la carte" lead="Les formations à distance de Socrate font partie de la voie Reconversion : elles se suivent seules, à votre rythme, ou s'intègrent au parcours certifiant. Tarifs et indicateurs de démonstration.">
          <div className="sa-digital">
            <div className="sa-digital-trailer"><Trailer /><a className="link" href="#academy-elegance">Essayer « Élégance à la française »</a></div>
            <ul className="sa-courses">{COURSES.map((c) => <li key={c.id}><div><b>{c.title}</b><span className="muted small">{c.sub}</span></div><span className="small">{c.hours} h · {eur(c.price)}</span><span className="sa-cpf">CPF</span>{c.playable ? <a className="link" href="#academy-elegance">Essayer</a> : <span className="muted small">{c.indicators.sat}</span>}</li>)}</ul>
          </div>
        </Sec>
      )}

      {!reco && (
        <Sec kicker="Pourquoi maintenant" title="Arriver en stage en connaissant déjà les codes" lead="Les tuteurs en Maison le disent : ce qui distingue un stagiaire, c'est d'avoir compris l'esprit du lieu dès le premier jour. La voie Talents vous y prépare pendant vos études, en soirée et le samedi.">
          <div className="sa-cpf-grid">
            <article className="card"><Picto name="formation" size={34} /><b>Le programme complet</b><p className="muted small">Les six blocs de compétences, des matières à la cérémonie de vente, du merchandising au luxe durable.</p></article>
            <article className="card"><Picto name="bulle" size={34} /><b>Des mises en situation</b><p className="muted small">Jeux de rôle à embranchements, études de cas sur des Maisons inventées, jury blanc.</p></article>
            <article className="card"><Picto name="plume" size={34} /><b>Vos candidatures</b><p className="muted small">CV à la charte, lettre guidée, entretien simulé, fiches métiers : tout pour préparer stage, alternance ou premier poste.</p></article>
            <article className="card"><Picto name="laurier" size={34} /><b>Une promotion</b><p className="muted small">Un fil, de l'entraide, des masterclasses et des visites d'ateliers avec d'autres étudiants de toutes écoles.</p></article>
          </div>
        </Sec>
      )}

      <TarifsSec voie={voie} />
      <PromosSec voie={voie} />
      <FaqSec />
    </div>
  );
}
