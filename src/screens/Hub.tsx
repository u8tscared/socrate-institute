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
