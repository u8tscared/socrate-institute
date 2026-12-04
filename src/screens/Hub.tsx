import { motion } from "motion/react";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { ArchScene, Bag, Balance, Book, CalendarArch, Chandelier, Column, Envelope, Facade, Hourglass, Key, Laurel, Medal, Quill } from "../components/Illus";
import { Reveal, Rule, ease } from "../components/UI";
import { useStore } from "../lib/store";

/* Le sommaire de la démo : une porte par espace. */

const DOORS = [
  { href: "#onboarding", t: "L'onboarding", d: "De l'invitation scellée au laissez-passer, en six temps.", Ill: Envelope, who: "Participant" },
  { href: "#maison", t: "L'espace Maison", d: "Signer, inscrire ses collaborateurs, suivre le programme.", Ill: Facade, who: "Client" },
  { href: "#participant", t: "L'espace participant", d: "La journée, la présence, le quiz en direct, le podium.", Ill: Chandelier, who: "Participant" },
  { href: "#admin", t: "L'espace Socrate", d: "Les propositions, les Maisons, les sessions, les formateurs.", Ill: Column, who: "Pauline" },
  { href: "#emails", t: "Les e-mails", d: "Six messages, de l'invitation au certificat.", Ill: Quill, who: "Tous" },
];

const TOOLS = [
  { href: "#cabinet", t: "L'espace réel de Socrate", d: "Connexion protégée : vraies Maisons, devis, factures, calendrier.", n: "★" },
  { href: "#fonctionnalites", t: "Le champ des possibles", d: "Toutes les fonctionnalités, espace par espace.", n: "00" },
  { href: "#quiz", t: "Quiz Culture Luxe", d: "Trois quiz, cinq mécaniques, sources à l'appui.", n: "01" },
  { href: "#live-fondations-luxe", t: "Quiz projeté en live", d: "Code de salle, réponses en direct, classement.", n: "02" },
  { href: "#admin-proposition", t: "Composer une proposition", d: "Chiffrée et envoyée à la Maison en une minute.", n: "03" },
  { href: "#admin-catalogue", t: "Le catalogue", d: "L'offre 2025-2026, programme par programme.", n: "04" },
  { href: "#digital", t: "Micro-formation digitale", d: "L'élégance à la française, en cinq codes.", n: "05" },
  { href: "#emargement", t: "Émargement et satisfaction", d: "Signé sur le téléphone, prêt pour Qualiopi.", n: "06" },
  { href: "#admin-qualiopi", t: "Qualiopi sans ressaisie", d: "Indicateurs et preuves, rangés tout seuls.", n: "07" },
  { href: "#parcours", t: "Parcours Culture Luxe", d: "Avant la formation : programme, jeu des sacs, niveau, carnet.", n: "08" },
  { href: "#admin-facturation", t: "Devis et factures", d: "Du devis signé à la facture, jusqu'à la compta.", n: "09" },
  { href: "#admin-contacts", t: "Import des contacts", d: "Chaque adresse rangée dans sa Maison et son groupe.", n: "10" },
  { href: "#admin-equipe", t: "Trainers et stagiaires", d: "Dossiers, documents signés, missions.", n: "11" },
  { href: "#formateur", t: "L'espace trainer", d: "Missions, signature des contrats, factures.", n: "12" },
  { href: "#stagiaire", t: "L'espace stagiaire", d: "Factures en un clic et Socrate Academy.", n: "13" },
];

const SET = [ArchScene, Envelope, Chandelier, Column, Laurel, Quill, Book, Balance, Key, Hourglass, CalendarArch, Facade, Bag, Medal];

export default function Hub() {
  const { reset } = useStore();
  return (
    <div className="hub">
      <header className="hub-top">
        <Wordmark width={128} />
        <span className="muted">Démonstration · décembre 2026</span>
      </header>
      <section className="hub-hero">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease }}>
          <div className="eyebrow">La plateforme Socrate Institute</div>
          <h1><Lettrine>Knowledge</Lettrine> is Power</h1>
          <p className="lead">Un seul lieu pour les Maisons qui confient leurs équipes à Socrate, pour les collaborateurs qui suivent les programmes, et pour l'Institut qui les orchestre.</p>
        </motion.div>
        <motion.div className="hub-seal" initial={{ opacity: 0, scale: 0.8, rotate: -40 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.6, ease }}>
          <Seal size={210} />
        </motion.div>
      </section>
      <Rule />
      <section className="doors">
        {DOORS.map((x, i) => (
          <motion.a key={x.href} href={x.href} className="door" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 + i * 0.1, ease }} whileHover={{ y: -10 }}>
            <span className="door-arch"><x.Ill /></span>
            <span className="door-who">{x.who}</span>
            <b>{x.t}</b>
            <span className="muted">{x.d}</span>
          </motion.a>
        ))}
      </section>
      <section className="tools">
        <Reveal>
          <div className="eyebrow">Le contenu et les outils</div>
          <h2><Lettrine>Tout</Lettrine> ce qui est faisable</h2>
        </Reveal>
        <div className="tool-list">
          {TOOLS.map((x, i) => (
            <motion.a key={x.href} href={x.href} className={"tool" + (i === 0 ? " first" : "")} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.05, ease }}>
              <span className="tool-n">{x.n}</span><b>{x.t}</b><span className="muted">{x.d}</span><span className="tool-go">→</span>
            </motion.a>
          ))}
        </div>
      </section>
      <section className="band-set">
        <Reveal>
          <div className="eyebrow">Notre propre langage visuel</div>
          <h2><Lettrine>Dessiné</Lettrine> pour Socrate</h2>
          <p className="lead">Pas de photos qui vieillissent, pas d'icônes que tout le monde utilise. Un trait fin, celui de la gravure du logo, et un seul aplat latte. Chaque dessin se trace quand il apparaît.</p>
        </Reveal>
        <div className="set">
          {SET.map((Ill, i) => (
            <Reveal key={i} delay={(i % 7) * 0.05} className="set-cell"><Ill play={false} /></Reveal>
          ))}
        </div>
      </section>
      <footer className="hub-foot">
        <span className="muted">Toutes les données sont fictives. Les Maisons de la démo sont inventées ; chaque vraie Maison importe son logo.</span>
        <button type="button" className="link" onClick={reset}>Réinitialiser la démo</button>
      </footer>
    </div>
  );
}
