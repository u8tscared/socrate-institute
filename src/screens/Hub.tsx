import { motion } from "motion/react";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { ArchScene, Bag, Balance, Book, CalendarArch, Chandelier, Column, Envelope, Facade, Hourglass, Key, Laurel, Medal, Quill } from "../components/Illus";
import { startTour, TOUR } from "../components/Shell";
import { Reveal, Rule, ease } from "../components/UI";
import { Compteur, Filet } from "../design";
import { AcademyEmblem } from "../academy/kit";
import { ALL_MODULES } from "../academy/curriculum";
import { useStore } from "../lib/store";
import "../styles/hub-home.css";

/* L'accueil de la plateforme : une porte par univers, une visite guidée de cinq minutes,
   et le sommaire complet de ce qui est faisable. */

const Phone = (p: { play?: boolean }) => (
  <svg viewBox="0 0 120 140" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <motion.rect x={38} y={20} width={44} height={84} rx={8} initial={p.play === false ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6 }} />
    <rect x={44} y={34} width={32} height={20} rx={3} fill="var(--latte)" stroke="none" />
    <path d="M44 62h32M44 70h22M44 78h26M56 96h8" />
    <path d="M14 128h92M24 128v-30M96 128v-30M24 98c0-10 8-18 18-18M96 98c0-10-8-18-18-18" strokeOpacity={0.4} />
  </svg>
);
const Podium = (p: { play?: boolean }) => (
  <svg viewBox="0 0 120 140" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <motion.path d="M16 30h88v56H16z" initial={p.play === false ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6 }} />
    <rect x={30} y={60} width={14} height={20} fill="var(--latte)" stroke="none" />
    <path d="M30 80V60h14v20M53 80V46h14v34M76 80V66h14v14M60 86v14M44 108h32" />
    <circle cx={60} cy={40} r={2} fill="currentColor" />
    <path d="M14 128h92" strokeOpacity={0.4} />
    <path d="M22 116l6-6M98 116l-6-6M60 118v-8" strokeOpacity={0.5} />
  </svg>
);

interface Univ { href: string; who: string; t: string; d: string; Ill: (p: any) => any; links: { href: string; l: string }[]; cls?: string }
const UNIVERS: Univ[] = [
  { href: "#admin", who: "Socrate · l'administration", t: "Le cockpit de l'Institut", d: "Propositions, sessions, Maisons, formateurs, facturation, Qualiopi : tout se pilote d'ici.", Ill: Column, cls: "wide", links: [{ href: "#admin-proposition", l: "Composer" }, { href: "#admin-facturation", l: "Facturation" }, { href: "#admin-equipe", l: "Équipe" }, { href: "#admin-qualiopi", l: "Qualiopi" }] },
  { href: "#maison", who: "Les Maisons", t: "L'espace client", d: "Signer, inscrire ses collaborateurs, suivre le programme et le bilan.", Ill: Facade, links: [{ href: "#maison-participants", l: "Participants" }, { href: "#maison-bilan", l: "Bilan" }] },
  { href: "#participant", who: "Les participants", t: "La journée, du premier e-mail au certificat", d: "Invitation scellée, présence, quiz en direct, distinctions.", Ill: Chandelier, links: [{ href: "#onboarding", l: "Onboarding" }, { href: "#emails", l: "E-mails" }] },
  { href: "#formateur", who: "Formateurs et stagiaires", t: "Les freelances de Socrate", d: "Missions, contrats à signer, factures qui se font seules.", Ill: Quill, links: [{ href: "#formateur", l: "Trainer" }, { href: "#stagiaire", l: "Stagiaire" }, { href: "#stagiaire-factures", l: "Facturer" }] },
  { href: "#academy", who: "Socrate Academy", t: "L'école qui forme aux métiers du luxe", d: "Étudiants d'école de commerce et personnes en reconversion (CPF) : parcours certifiant, candidature en ligne, espace apprenant, coaching et préparation à l'emploi.", Ill: AcademyEmblem, cls: "acad-card", links: [{ href: "#academy-talents", l: "Talents" }, { href: "#academy-reconversion", l: "Reconversion" }, { href: "#academy-candidature", l: "Candidater" }, { href: "#academy-campus", l: "Espace apprenant" }] },
  { href: "#academy-reconversion", who: "Digital et CPF", t: "Apprendre entre deux sessions", d: "Formations éligibles au CPF via la Socrate Academy, parcours Culture Luxe, quiz sourcés.", Ill: Phone, links: [{ href: "#academy-reconversion", l: "CPF" }, { href: "#parcours", l: "Parcours" }, { href: "#quiz", l: "Quiz" }] },
  { href: "#pilote", who: "En direct", t: "La salle de formation", d: "Le formateur pilote, la salle répond sur son téléphone, le classement s'anime.", Ill: Podium, links: [{ href: "#pilote", l: "Pilote" }, { href: "#salle", l: "Salle" }, { href: "#live-fondations-luxe", l: "Quiz projeté" }] },
  { href: "#cabinet", who: "Espace réel protégé", t: "Le cabinet de Socrate", d: "Connexion protégée : vraies Maisons, devis, factures et calendrier, hors de la démo.", Ill: Key, cls: "real", links: [] },
];

const TOOLS = [
  { href: "#fonctionnalites", t: "Le champ des possibles", d: "Toutes les fonctionnalités, espace par espace.", n: "00" },
  { href: "#quiz", t: "Quiz Culture Luxe", d: "Trois quiz, cinq mécaniques, sources à l'appui.", n: "01" },
  { href: "#live-fondations-luxe", t: "Quiz projeté en live", d: "Code de salle, réponses en direct, classement.", n: "02" },
  { href: "#admin-proposition", t: "Composer une proposition", d: "Chiffrée et envoyée à la Maison en une minute.", n: "03" },
  { href: "#admin-catalogue", t: "Le catalogue", d: "L'offre 2025-2026, programme par programme.", n: "04" },
  { href: "#academy-elegance", t: "Micro-formation digitale", d: "L'élégance à la française, en cinq codes.", n: "05" },
  { href: "#emargement", t: "Émargement et satisfaction", d: "Signé sur le téléphone, prêt pour Qualiopi.", n: "06" },
  { href: "#admin-qualiopi", t: "Qualiopi sans ressaisie", d: "Indicateurs et preuves, rangés tout seuls.", n: "07" },
  { href: "#parcours", t: "Parcours Culture Luxe", d: "Avant la formation : programme, jeu des sacs, niveau, carnet.", n: "08" },
  { href: "#admin-facturation", t: "Devis et factures", d: "Du devis signé à la facture, jusqu'à la compta.", n: "09" },
  { href: "#admin-contacts", t: "Import des contacts", d: "Chaque adresse rangée dans sa Maison et son groupe.", n: "10" },
  { href: "#admin-equipe", t: "Trainers et stagiaires", d: "Dossiers, documents signés, missions.", n: "11" },
  { href: "#academy-entretien", t: "Simulateur d'entretien", d: "Tirage au sort, chrono, réponse vocale, grille.", n: "12" },
  { href: "#academy-lettre", t: "Lettre de motivation guidée", d: "Cinq temps, un Word et un PDF à la charte.", n: "13" },
  { href: "#stagiaire-charte", t: "Atelier de diapositives", d: "Composer à la charte Socrate, exporter en SVG ou PDF.", n: "14" },
  { href: "#langage", t: "Le langage visuel", d: "Pictogrammes, ornements, sceaux, monogrammes.", n: "15" },
];

const SET = [ArchScene, Envelope, Chandelier, Column, Laurel, Quill, Book, Balance, Key, Hourglass, CalendarArch, Facade, Bag, Medal];

export default function Hub() {
  const { reset, maisons, freelancers, bills, activity } = useStore();
  const total = TOUR.reduce((a, b) => a + b.sec, 0);
  return (
    <div className="hub">
      <header className="hub-top">
        <Wordmark width={128} />
        <nav className="hh-topnav" aria-label="Accès rapides">
          <a href="#academy" className="link">Socrate Academy</a>
          <a href="#cabinet" className="link">Espace réel</a>
          <button type="button" className="hh-tour-mini" onClick={startTour}>Démo en 5 minutes</button>
        </nav>
      </header>

      <section className="hub-hero">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease }}>
          <div className="eyebrow">La plateforme Socrate Institute</div>
          <h1><Lettrine>Knowledge</Lettrine> is Power</h1>
          <p className="lead">Un seul lieu pour les Maisons qui confient leurs équipes à Socrate, pour les collaborateurs qui suivent les programmes, pour les formateurs et les jeunes talents, et pour l'Institut qui orchestre le tout.</p>
          <div className="hh-cta">
            <motion.button type="button" className="hh-tour" onClick={startTour} whileTap={{ scale: 0.98 }}>
              <span className="hh-tour-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" /></svg></span>
              <span><b>Démo en 5 minutes</b><small>{TOUR.length} écrans clés, enchaînés · {Math.round(total / 60)} min</small></span>
            </motion.button>
            <a href="#academy" className="link">Découvrir la Socrate Academy</a>
          </div>
        </motion.div>
        <motion.div className="hub-seal" initial={{ opacity: 0, scale: 0.8, rotate: -40 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.6, ease }}>
          <Seal size={210} />
        </motion.div>
      </section>

      <section className="hh-kpis" aria-label="La démo en chiffres">
        {[
          { n: maisons.length, l: "Maisons clientes" },
          { n: freelancers.length, l: "Formateurs et stagiaires" },
          { n: bills.length, l: "Devis et factures" },
          { n: ALL_MODULES.length, l: "Modules de l'Academy" },
        ].map((k, i) => (
          <Reveal key={k.l} delay={i * 0.06} className="hh-kpi"><b><Compteur to={k.n} /></b><span>{k.l}</span></Reveal>
        ))}
      </section>

      <div className="hh-filet"><Filet kind="losange" /></div>

      <section className="hh-univ">
        <Reveal>
          <div className="eyebrow">Les univers de la plateforme</div>
          <h2><Lettrine>Huit</Lettrine> portes, un seul Institut</h2>
        </Reveal>
        <div className="hh-grid">
          {UNIVERS.map((u, i) => (
            <motion.article key={u.href} className={"hh-card " + (u.cls ?? "")} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.9, delay: (i % 4) * 0.07, ease }}>
              <a href={u.href} className="hh-card-main">
                <span className="hh-arch"><u.Ill play={false} /></span>
                <span className="hh-card-text">
                  <span className="hh-who">{u.who}</span>
                  <b>{u.t}</b>
                  <span className="hh-d">{u.d}</span>
                  {u.cls === "acad-card" && (
                    <span className="hh-chapters">
                      {[["I", "Se présenter", "CV, lettre, entretien, conseils"], ["II", "Entrer chez Socrate", "J1 → J30, Bible, statut, charte"], ["III", "Culture", "Fiches, revue, métiers, glossaire"], ["IV", "Grandir", "Mentorat, événements, certificats"]].map(([n, t, d]) => (
                        <span key={n}><i>{n}</i><b>{t}</b><small>{d}</small></span>
                      ))}
                    </span>
                  )}
                </span>
                <span className="hh-go" aria-hidden="true">→</span>
              </a>
              {u.links.length > 0 && <div className="hh-links">{u.links.map((l) => <a key={l.href + l.l} href={l.href}>{l.l}</a>)}</div>}
              {u.cls === "real" && <div className="hh-links"><span className="hh-lock">Mot de passe requis · données réelles</span></div>}
            </motion.article>
          ))}
        </div>
      </section>

      <section className="hh-tourband">
        <Reveal className="hh-tourband-text">
          <div className="eyebrow">Visite guidée</div>
          <h2><Lettrine>Cinq</Lettrine> minutes pour tout voir</h2>
          <p className="lead">Un panneau discret vous accompagne écran après écran, avec ce qu'il faut montrer et dire. Vous gardez la main : précédent, suivant, quitter.</p>
          <button type="button" className="btn latte" onClick={startTour}><span>Lancer la visite</span></button>
        </Reveal>
        <ol className="hh-steps">
          {TOUR.map((s, i) => (
            <motion.li key={s.href} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.05, ease }}>
              <span className="hh-step-n">{i + 1}</span><a href={s.href}>{s.t}</a><span className="hh-step-s">{s.sec} s</span>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="tools">
        <Reveal>
          <div className="eyebrow">Le contenu et les outils</div>
          <h2><Lettrine>Tout</Lettrine> ce qui est faisable</h2>
        </Reveal>
        <div className="tool-list">
          {TOOLS.map((x, i) => (
            <motion.a key={x.href} href={x.href} className="tool" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.04, ease }}>
              <span className="tool-n">{x.n}</span><b>{x.t}</b><span className="muted">{x.d}</span><span className="tool-go">→</span>
            </motion.a>
          ))}
        </div>
      </section>

      {activity.length > 0 && (
        <section className="hh-feed">
          <Reveal><div className="eyebrow">En ce moment dans la démo</div></Reveal>
          <ul>
            {activity.slice(0, 6).map((a) => (
              <li key={a.id}><span className="hh-feed-dot" /><span className="hh-feed-t">{a.text}</span><span className="muted">{new Date(a.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>{a.href && <a className="link" href={a.href}>Voir</a>}</li>
            ))}
          </ul>
        </section>
      )}

      <Rule />
      <section className="band-set">
        <Reveal>
          <div className="eyebrow">Notre propre langage visuel</div>
          <h2><Lettrine>Dessiné</Lettrine> pour Socrate</h2>
          <p className="lead">Pas de photos qui vieillissent, pas d'icônes que tout le monde utilise. Un trait fin, celui de la gravure du logo, et un seul aplat latte. Chaque dessin se trace quand il apparaît. <a href="#langage" className="link hh-light">Voir le langage complet</a></p>
        </Reveal>
        <div className="set">
          {SET.map((Ill, i) => (
            <Reveal key={i} delay={(i % 7) * 0.05} className="set-cell"><Ill play={false} /></Reveal>
          ))}
        </div>
      </section>
      <footer className="hub-foot">
        <span className="muted">Toutes les données de la démo sont fictives. Les Maisons de la démo sont inventées ; chaque vraie Maison importe son logo. Les données réelles vivent uniquement dans l'espace protégé.</span>
        <button type="button" className="link" onClick={reset}>Réinitialiser la démo</button>
      </footer>
    </div>
  );
}
