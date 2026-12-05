import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ease } from "../../components/UI";
import { AcademyEmblem } from "../kit";
import { FilmPlayer } from "./Film";
import { fmt, PEAK_END, ROMAN, segDur, type PaulineSeg } from "./model";
import { PodcastPlayer } from "./Podcast";
import "./studio.css";

/* ==========================================================================
   Le Studio de la Socrate Academy : la leçon narrée de démonstration,
   son podcast, et la fabrique (comment on produit toute la formation ainsi).
   #academy-studio, #academy-studio-podcast, #academy-studio-fabrique
   ========================================================================== */

const TABS = [{ id: "", t: "La leçon" }, { id: "podcast", t: "Le podcast" }, { id: "fabrique", t: "Comment c'est fait" }];

export default function Studio({ tab }: { tab: string }) {
  const f = PEAK_END;
  return (
    <div className="sx-app">
      <header className="sx-top">
        <a href="#academy" className="sa-brand" aria-label="Socrate Academy"><AcademyEmblem size={38} play={false} /><span><span className="L">S</span>ocrate Academy</span></a>
        <span className="sx-top-pill">Studio</span>
        <nav className="sx-tabs" aria-label="Studio">
          {TABS.map((x) => (
            <a key={x.id} href={"#academy-studio" + (x.id ? "-" + x.id : "")} className={tab === x.id ? "on" : ""} aria-current={tab === x.id ? "page" : undefined}>
              {tab === x.id && <motion.span layoutId="sx-tab" className="sx-tab-pill" transition={{ duration: 0.5, ease }} />}<span>{x.t}</span>
            </a>
          ))}
        </nav>
        <a className="link sx-hide-s" href="#academy-campus">Espace apprenant</a>
      </header>
      <AnimatePresence mode="wait">
        <motion.main key={tab} className="sx-main" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
          {tab === "" && <>
            <div className="sx-hero">
              <span className="eyebrow">Nouveau format · leçon narrée</span>
              <h1><span className="L">A</span>pprendre comme on regarde un film</h1>
              <p className="muted">Une voix qui raconte, des scènes dessinées dans la maison Socrate, une question au milieu pour rester acteur, et Pauline qui prend la parole aux moments clés. Anglais sous-titré en français, ou tout en français.</p>
            </div>
            <FilmPlayer film={f} />
            <Transcript />
          </>}
          {tab === "podcast" && <>
            <div className="sx-hero">
              <span className="eyebrow">Le podcast de la leçon</span>
              <h1><span className="L">L</span>a même leçon, dans les oreilles</h1>
              <p className="muted">Pour le métro ou la pause : deux voix qui discutent de la leçon, avec la transcription et sa traduction. Cliquez une réplique pour y aller.</p>
            </div>
            <PodcastPlayer film={f} />
          </>}
          {tab === "fabrique" && <Fabrique />}
        </motion.main>
      </AnimatePresence>
      <footer className="sa-foot">
        <span className="muted small">Démonstration. Voix de synthèse (Kokoro, open source). Expérience de l'eau froide : Kahneman, Fredrickson, Schreiber et Redelmeier, Psychological Science, 1993.</span>
        <a className="link" href="#academy">Socrate Academy</a>
      </footer>
    </div>
  );
}

function Transcript() {
  const [open, setOpen] = useState(false);
  const f = PEAK_END;
  return (
    <section className="sx-transcribe">
      <button type="button" className="sx-pill" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? "Masquer" : "Lire"} la transcription</button>
      <AnimatePresence>
        {open && (
          <motion.div className="sx-tr-body" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.6, ease }}>
            {f.segments.map((s, i) => (
              <div key={s.id} className="sx-tr-sec">
                <h3><span className="sx-ch-n">{ROMAN[i]}</span>{s.chapter.fr}</h3>
                {s.kind === "pauline" ? <p className="sx-tr-pauline"><b>Pauline</b> « {s.script.fr} »</p>
                  : s.lines.map((l, k) => <p key={k}>{l.en}<small>{l.fr}</small></p>)}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Fabrique() {
  const f = PEAK_END;
  const voice = f.segments.reduce((a, s) => a + (s.kind === "pauline" ? 0 : segDur(f, s, "en")), 0);
  const paul = f.segments.filter((s): s is PaulineSeg => s.kind === "pauline");
  const steps = [
    { t: "Le texte", d: "La leçon s'écrit phrase par phrase, en anglais et en français, à partir des supports Socrate. Un seul fichier, relu par l'équipe." },
    { t: "Les voix", d: "Les voix off sont générées en une minute, dans les deux langues, sans studio ni comédien. On peut changer une phrase et la regénérer seule." },
    { t: "Les scènes", d: "Chaque phrase déclenche son animation, dessinée dans la direction artistique. Les scènes vont dans une bibliothèque et resservent d'une leçon à l'autre." },
    { t: "Pauline", d: "Deux prises de 30 secondes au téléphone, texte fourni. Elle incarne la leçon sans avoir à tout tourner. Sans vidéo, le cadre affiche son texte." },
  ];
  return (
    <div className="sx-fab">
      <div className="sx-hero">
        <span className="eyebrow">La fabrique</span>
        <h1><span className="L">T</span>oute une formation, sans tout tourner</h1>
        <p className="muted">Le format est pensé pour se répéter : chaque leçon suit la même recette, et le gros du contenu ne demande aucun tournage.</p>
      </div>
      <div className="sx-figures">
        <div><b>{fmt(voice)}</b><span>de narration animée</span></div>
        <div><b>{paul.reduce((a, s) => a + s.seconds, 0)} s</b><span>de vidéo de Pauline</span></div>
        <div><b>0</b><span>jour de tournage</span></div>
        <div><b>2</b><span>langues, une seule source</span></div>
      </div>
      <ol className="sx-steps">
        {steps.map((s, i) => (
          <motion.li key={s.t} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08 * i, ease }}>
            <span className="sx-step-n">{ROMAN[i]}</span><b>{s.t}</b><p className="muted">{s.d}</p>
          </motion.li>
        ))}
      </ol>
      <section className="sx-scripts">
        <h2><span className="L">C</span>e que Pauline tourne pour cette leçon</h2>
        <div className="sx-scripts-g">
          {paul.map((s) => (
            <article key={s.id} className="sx-script">
              <span className="sx-tag">{s.chapter.fr} · {s.seconds} s</span>
              <p className="sx-script-fr">« {s.script.fr} »</p>
              <p className="muted small">{s.script.en}</p>
            </article>
          ))}
        </div>
        <p className="muted small">Conseils de tournage : lumière du jour face à elle, téléphone à hauteur des yeux, fond clair et uni, une prise en français suffit (les sous-titres anglais se font tout seuls).</p>
      </section>
      <section className="sx-next card">
        <b>Pour aller plus loin</b>
        <ul>
          <li>Voix premium ou voix de Pauline elle-même, clonée avec son accord, pour narrer toutes les leçons.</li>
          <li>Chaque leçon exportée en vidéo MP4 pour LinkedIn ou les réseaux.</li>
          <li>Les points d'étape comptent dans la progression et le certificat de l'apprenant.</li>
        </ul>
      </section>
    </div>
  );
}
