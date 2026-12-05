import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Book, Glyph, Key } from "../components/Illus";
import { Button, Tag, ease } from "../components/UI";
import { useStore } from "../lib/store";
import { BIBLE, BIBLE_QUIZ, ONBOARD, STATUT_STEPS, MENTIONS } from "./content";
import { AcHead, Ring, Tick } from "./kit";
import { download, useAcad } from "./state";

/* La Bible du stagiaire (les règles de travail de Socrate, en modules), l'onboarding J1 → J30
   et le guide « statut et facturation ». */

export function Bible() {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const [open, setOpen] = useState<string | null>(BIBLE[0].id);
  const [tag, setTag] = useState("Tous");
  const [quiz, setQuiz] = useState<number[] | null>(null);
  const tags = ["Tous", ...new Set(BIBLE.map((b) => b.tag))];
  const list = BIBLE.filter((b) => tag === "Tous" || b.tag === tag);
  const read = (id: string) => {
    if (s.bible.includes(id)) return;
    setS((x) => ({ ...x, bible: [...x.bible, id] }));
  };
  const pct = Math.round((s.bible.length / BIBLE.length) * 100);
  const submit = () => {
    if (!quiz) return;
    const good = quiz.filter((a, k) => a === BIBLE_QUIZ[k].a).length;
    setS((x) => ({ ...x, bibleQuiz: Math.max(x.bibleQuiz ?? 0, good) }));
    log("stagiaire", `${s.cv.first} ${s.cv.last} a validé le quiz de la Bible du stagiaire (${good}/${BIBLE_QUIZ.length})`, "#academy-bible");
    notify(good >= 4 ? `Quiz réussi : ${good} sur ${BIBLE_QUIZ.length}.` : `${good} sur ${BIBLE_QUIZ.length}. Relisez les modules et retentez.`);
  };
  const macro = (code: string) => { download("ChangerPolice.bas", `Attribute VB_Name = "ChangerPolice"\r\n${code.replace(/\n/g, "\r\n")}\r\n`); notify("Macro téléchargée : importez-la dans Visual Basic."); };

  return (
    <div className="ac-bible">
      <AcHead kicker="Entrer chez Socrate" title="Bible du stagiaire" aside={<Ring pct={pct} size={78} label={`${pct} % des modules lus`} />}>
        Les règles de travail de l'Institut, rangées en modules courts. Ouvrez un module pour le marquer comme lu ; un quiz de cinq questions clôt la lecture.
      </AcHead>
      <div className="chips ac-gap">{tags.map((t) => <button key={t} type="button" className={"chip" + (tag === t ? " on" : "")} onClick={() => setTag(t)}>{t}</button>)}</div>
      <div className="ac-bible-list">
        {list.map((b) => {
          const on = open === b.id; const done = s.bible.includes(b.id);
          return (
            <section key={b.id} className={"ac-acc" + (on ? " open" : "") + (done ? " done" : "")}>
              <button type="button" className="ac-acc-head" aria-expanded={on} onClick={() => { setOpen(on ? null : b.id); read(b.id); }}>
                <span className="ac-acc-n">{String(BIBLE.indexOf(b) + 1).padStart(2, "0")}</span>
                <span className="ac-acc-t"><span className="eyebrow">{b.tag}</span><b>{b.title}</b></span>
                {done ? <Tag tone="ok">Lu</Tag> : <Tag>{b.steps.length} points</Tag>}
                <span className="ac-acc-ch" aria-hidden="true">{on ? "−" : "+"}</span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div className="ac-acc-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }}>
                    <p className="muted">{b.intro}</p>
                    <ol>{b.steps.map((x, i) => <li key={i}><span className="ac-li-n">{i + 1}</span><span>{x}</span></li>)}</ol>
                    {b.rule && <p className="ac-rule"><b>La règle d'or</b>{b.rule}</p>}
                    {b.code && (
                      <div className="ac-code">
                        <div className="ac-code-bar"><span className="eyebrow">Macro VBA · police DM Sans</span><span className="row"><button type="button" className="link" onClick={() => { navigator.clipboard?.writeText(b.code!); notify("Macro copiée."); }}>Copier</button><button type="button" className="link" onClick={() => macro(b.code!)}>Télécharger .bas</button></span></div>
                        <pre><code>{b.code}</code></pre>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          );
        })}
      </div>

      <div className="card ac-bquiz">
        <div className="ac-bquiz-head">
          <span className="ac-head-ill small"><Book play={false} /></span>
          <div><h3>Le quiz de la Bible</h3><p className="muted small">{s.bibleQuiz === null ? "Cinq questions, quatre bonnes réponses pour valider." : `Meilleur score : ${s.bibleQuiz} sur ${BIBLE_QUIZ.length}.`}</p></div>
          {!quiz && <Button variant="ghost" onClick={() => setQuiz(BIBLE_QUIZ.map(() => -1))}>{s.bibleQuiz === null ? "Commencer" : "Repasser"}</Button>}
        </div>
        {quiz && (
          <div className="ac-bquiz-qs">
            {BIBLE_QUIZ.map((q, k) => (
              <fieldset key={k}>
                <legend>{k + 1}. {q.q}</legend>
                <div className="chips">{q.options.map((o, i) => <button key={o} type="button" className={"chip" + (quiz[k] === i ? " on" : "")} onClick={() => setQuiz(quiz.map((v, j) => (j === k ? i : v)))}>{o}</button>)}</div>
              </fieldset>
            ))}
            <div className="row end"><button type="button" className="link" onClick={() => setQuiz(null)}>Annuler</button><Button disabled={quiz.includes(-1)} onClick={() => { submit(); setQuiz(null); }} icon={<Glyph.check />}>Valider</Button></div>
          </div>
        )}
      </div>
    </div>
  );
}

export function Onboarding({ go }: { go: (sec: string) => void }) {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const total = ONBOARD.reduce((a, b) => a + b.steps.length, 0);
  const done = s.onboard.length;
  const pct = Math.round((done / total) * 100);
  const toggle = (id: string, label: string) => {
    const on = s.onboard.includes(id);
    setS((x) => ({ ...x, onboard: on ? x.onboard.filter((v) => v !== id) : [...x.onboard, id] }));
    if (!on) { log("stagiaire", `${s.cv.first} ${s.cv.last} · onboarding : « ${label} »`, "#academy-onboarding"); if (done + 1 === total) notify("Votre premier mois est complet. Bravo."); }
  };
  const open = (href?: string) => { if (!href) return; if (href.startsWith("academy:")) go(href.slice(8)); else location.hash = href; };
  const exportRapport = () => {
    download(`Rapport d'étonnement - ${s.cv.first} ${s.cv.last}.txt`, `SOCRATE ACADEMY · Rapport d'étonnement\n${s.cv.first} ${s.cv.last}\n${new Date().toLocaleDateString("fr-FR", { dateStyle: "long" })}\n\n${s.etonnement}\n`);
    if (!s.onboard.includes("o17")) toggle("o17", "Rédiger votre rapport d'étonnement");
  };
  return (
    <div className="ac-onb">
      <AcHead kicker="Entrer chez Socrate" title="Le premier mois" aside={<Ring pct={pct} size={78} label={`${pct} % de l'onboarding`} />}>
        De J1 à J30, ce qu'il faut avoir fait pour prendre sa place. Chaque étape cochée apparaît dans le journal de l'équipe Socrate.
      </AcHead>
      <div className="ac-timeline">
        {ONBOARD.map((g, gi) => {
          const gd = g.steps.filter((x) => s.onboard.includes(x.id)).length;
          return (
            <motion.section key={g.when} className={"ac-tl" + (gd === g.steps.length ? " full" : "")} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: gi * 0.05, ease }}>
              <div className="ac-tl-when"><b>{g.when}</b><span className="muted small">{gd}/{g.steps.length}</span></div>
              <div className="ac-tl-body">
                <h3>{g.title}</h3>
                <ul>
                  {g.steps.map((x) => (
                    <li key={x.id} className={s.onboard.includes(x.id) ? "on" : ""}>
                      <Tick on={s.onboard.includes(x.id)} onClick={() => toggle(x.id, x.label)} label={x.label} />
                      <div><b>{x.label}</b><span className="muted small">{x.detail}</span></div>
                      {x.href && <button type="button" className="link" onClick={() => open(x.href)}>Ouvrir</button>}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.section>
          );
        })}
      </div>
      <div className="card ac-eton">
        <div><span className="eyebrow">J30</span><h3>Mon rapport d'étonnement</h3><p className="muted small">Ce qui vous a surpris, ce qui vous a manqué, ce que vous changeriez. Il est lu avec attention : beaucoup d'outils de cette plateforme en sont nés.</p></div>
        <textarea rows={6} value={s.etonnement} onChange={(e) => setS((x) => ({ ...x, etonnement: e.target.value }))} placeholder="Ce qui m'a le plus étonné(e) en arrivant…" aria-label="Rapport d'étonnement" />
        <div className="row end"><span className="muted small">{s.etonnement.split(/\s+/).filter(Boolean).length} mots</span><Button variant="ghost" disabled={s.etonnement.trim().length < 40} onClick={exportRapport}>Télécharger et valider</Button></div>
      </div>
    </div>
  );
}

export function Statut() {
  const [s, setS] = useAcad();
  const { notify } = useStore();
  const [checked, setChecked] = useState<number[]>([]);
  const toggle = (id: string) => setS((x) => ({ ...x, statut: x.statut.includes(id) ? x.statut.filter((v) => v !== id) : [...x.statut, id] }));
  const pct = Math.round((s.statut.length / STATUT_STEPS.length) * 100);
  const [num, setNum] = useState({ prefix: "F", year: String(new Date().getFullYear()), n: 1 });
  const nums = Array.from({ length: 3 }, (_, k) => `${num.prefix}${num.year}-${String(num.n + k).padStart(3, "0")}`);
  const modele = () => {
    const txt = ["FACTURE N° " + nums[0], "Date : __/__/____", "", "Émetteur : Prénom Nom, EI", "Adresse : …", "SIRET : …", "", "Client : Socrate Institute", "Adresse : …", "", "Désignation | Date | Quantité | Prix unitaire | Total", "Mission … | … | 1 jour | … € | … €", "", "Total : … €", "TVA non applicable, article 293 B du CGI", "", "Paiement à 30 jours, par virement.", "En cas de retard : pénalités au taux légal en vigueur et indemnité forfaitaire de 40 € pour frais de recouvrement."].join("\n");
    download("Modele de facture - Socrate Academy.txt", txt);
    notify("Modèle de facture téléchargé.");
  };
  return (
    <div className="ac-statut">
      <AcHead kicker="Entrer chez Socrate" title="Statut et facturation" aside={<Ring pct={pct} size={78} label={`${pct} % des étapes`} />}>
        Un guide général pour exercer en auto-entrepreneur et facturer Socrate chaque mois. Les montants et taux évoluent : référez-vous toujours aux sites officiels.
      </AcHead>
      <div className="ac-statut-grid">
        <ol className="ac-path">
          {STATUT_STEPS.map((x, k) => (
            <li key={x.id} className={s.statut.includes(x.id) ? "on" : ""}>
              <span className="ac-path-n">{k + 1}</span>
              <div><b>{x.t}</b><p className="muted small">{x.d}</p></div>
              <Tick on={s.statut.includes(x.id)} onClick={() => toggle(x.id)} label={x.t} />
            </li>
          ))}
        </ol>
        <div className="ac-statut-side">
          <div className="card">
            <h3>Les mentions de votre facture</h3>
            <p className="muted small">Cochez celles qui figurent sur votre modèle.</p>
            <ul className="ac-mentions">
              {MENTIONS.map((m, k) => <li key={m}><Tick on={checked.includes(k)} onClick={() => setChecked(checked.includes(k) ? checked.filter((v) => v !== k) : [...checked, k])} label={m} /><span>{m}</span></li>)}
            </ul>
            <div className="row"><Tag tone={checked.length === MENTIONS.length ? "ok" : "latte"}>{checked.length}/{MENTIONS.length}</Tag><button type="button" className="link" onClick={modele}>Télécharger un modèle</button></div>
          </div>
          <div className="card">
            <h3>Votre numérotation</h3>
            <p className="muted small">Continue, chronologique, sans trou. Par exemple :</p>
            <div className="ac-num">
              <input aria-label="Préfixe" value={num.prefix} maxLength={4} onChange={(e) => setNum({ ...num, prefix: e.target.value.toUpperCase() })} />
              <input aria-label="Année" value={num.year} maxLength={4} onChange={(e) => setNum({ ...num, year: e.target.value.replace(/\D/g, "") })} />
              <input aria-label="Premier numéro" type="number" min={1} value={num.n} onChange={(e) => setNum({ ...num, n: Math.max(1, +e.target.value || 1) })} />
            </div>
            <div className="ac-num-out">{nums.map((x) => <code key={x}>{x}</code>)}</div>
          </div>
          <div className="card ac-statut-cta">
            <span className="ac-head-ill small"><Key play={false} /></span>
            <div><b>Facturer Socrate</b><span className="muted small">Vos missions réalisées sont reprises automatiquement, les mentions ajoutées.</span></div>
            <a className="btn solid small" href="#stagiaire-factures"><span>Mes factures</span></a>
          </div>
        </div>
      </div>
    </div>
  );
}
