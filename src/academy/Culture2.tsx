import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Glyph } from "../components/Illus";
import { Button, Modal, Tag, ease } from "../components/UI";
import { useStore } from "../lib/store";
import { MATCH_QS, METIERS, REVUE, type Article, type Metier } from "./content";
import { AcHead, usePrint } from "./kit";
import { useAcad } from "./state";

/* La revue culture luxe (des cahiers intemporels) et les fiches métiers, avec le test « quel métier pour moi ». */

export function Revue() {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const [open, setOpen] = useState<Article | null>(null);
  const [quiz, setQuiz] = useState<number[] | null>(null);
  const [portal, print] = usePrint(open ? open.title : "Revue Socrate");
  const read = (a: Article) => { setOpen(a); if (!s.press.includes(a.id)) setS((x) => ({ ...x, press: [...x.press, a.id] })); };
  const sub = () => {
    setS((x) => ({ ...x, subscribed: !x.subscribed }));
    if (!s.subscribed) log("participant", `Socrate Academy · ${s.cv.first} ${s.cv.last} s'est abonné(e) à la revue culture luxe de l'Academy`, "#academy-revue");
    notify(s.subscribed ? "Abonnement suspendu." : "Abonné(e) : chaque nouveau cahier arrivera dans votre boîte.");
  };
  const submit = () => {
    if (!quiz) return;
    const good = quiz.filter((a, k) => a === REVUE[k].q.a).length;
    setS((x) => ({ ...x, pressQuiz: Math.max(x.pressQuiz ?? 0, good) }));
    notify(`${good} sur ${REVUE.length} au questionnaire de la revue.`);
    setQuiz(null);
  };
  const [lead, ...rest] = REVUE;
  return (
    <div className="ac-revue">
      <AcHead kicker="Culture" title="La revue culture luxe" aside={<Button variant={s.subscribed ? "ghost" : "latte"} onClick={sub}>{s.subscribed ? "Abonné(e)" : "S'abonner"}</Button>}>
        Des cahiers courts sur les constantes du luxe : le temps, la rareté, le geste, l'hospitalité. Pas d'actualité qui vieillit, des idées qui restent. {s.press.length}/{REVUE.length} lus.
      </AcHead>
      <motion.article className={"ac-une" + (s.press.includes(lead.id) ? " read" : "")} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
        <div className="ac-une-ill" aria-hidden="true">
          <svg viewBox="0 0 200 240" fill="none" stroke="currentColor" strokeWidth={1.1}>
            <path d="M30 230V90a70 70 0 0 1 140 0v140" /><path d="M44 230V92a56 56 0 0 1 112 0v138" strokeOpacity={0.35} />
            <circle cx={100} cy={120} r={34} fill="var(--latte)" stroke="none" opacity={0.7} /><circle cx={100} cy={120} r={34} />
            <path d="M100 96v24l16 10" /><path d="M10 230h180" />
          </svg>
        </div>
        <div className="ac-une-text">
          <span className="eyebrow">À la une · {lead.cahier}</span>
          <h3>{lead.title}</h3>
          <p className="muted">{lead.chapo}</p>
          <p className="ac-dropcap">{lead.body[0]}</p>
          <button type="button" className="link" onClick={() => read(lead)}>Lire le cahier</button>
        </div>
      </motion.article>
      <div className="ac-cahiers">
        {rest.map((a, k) => (
          <motion.button key={a.id} type="button" className={"ac-cahier" + (s.press.includes(a.id) ? " read" : "")} onClick={() => read(a)} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: k * 0.05, ease }}>
            <span className="eyebrow">{a.cahier}</span><b>{a.title}</b><span className="muted small">{a.chapo}</span>
            <span className="ac-cahier-foot">{s.press.includes(a.id) ? <Tag tone="ok">Lu</Tag> : <span className="link">Lire</span>}</span>
          </motion.button>
        ))}
      </div>
      <div className="card ac-bquiz">
        <div className="ac-bquiz-head">
          <div><h3>Le questionnaire de la revue</h3><p className="muted small">{s.pressQuiz === null ? "Une question par cahier." : `Meilleur score : ${s.pressQuiz} sur ${REVUE.length}.`}</p></div>
          {!quiz && <Button variant="ghost" onClick={() => setQuiz(REVUE.map(() => -1))}>{s.pressQuiz === null ? "Commencer" : "Repasser"}</Button>}
        </div>
        {quiz && (
          <div className="ac-bquiz-qs">
            {REVUE.map((a, k) => (
              <fieldset key={a.id}><legend>{k + 1}. {a.q.q}</legend>
                <div className="chips">{a.q.options.map((o, i) => <button key={o} type="button" className={"chip" + (quiz[k] === i ? " on" : "")} onClick={() => setQuiz(quiz.map((v, j) => (j === k ? i : v)))}>{o}</button>)}</div>
              </fieldset>
            ))}
            <div className="row end"><button type="button" className="link" onClick={() => setQuiz(null)}>Annuler</button><Button disabled={quiz.includes(-1)} onClick={submit} icon={<Glyph.check />}>Valider</Button></div>
          </div>
        )}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} label={open?.title ?? "Cahier"}>
        {open && (
          <div className="acad-read">
            <span className="eyebrow">{open.cahier}</span>
            <h2>{open.title}</h2>
            <p className="acad-chapo">{open.chapo}</p>
            {open.body.map((p, i) => <p key={i} className={i === 0 ? "ac-dropcap" : ""}>{p}</p>)}
            <p className="ac-rule"><b>À retenir</b>{open.keep}</p>
            <div className="row end">
              <button type="button" className="link" onClick={() => print(<CahierSheet a={open} />)}>Imprimer le cahier</button>
              <Button variant="ghost" onClick={() => setOpen(null)}>Fermer</Button>
            </div>
          </div>
        )}
      </Modal>
      {portal}
    </div>
  );
}

function CahierSheet({ a }: { a: Article }) {
  return (
    <article className="ac-psheet">
      <div className="ac-psheet-top"><span>Socrate Academy · La revue</span><span>{a.cahier}</span></div>
      <h1><span className="L">{a.title.charAt(0)}</span>{a.title.slice(1)}</h1>
      <p className="ac-psheet-chapo">{a.chapo}</p>
      {a.body.map((p, i) => <p key={i}>{p}</p>)}
      <p className="ac-psheet-keep"><b>À retenir · </b>{a.keep}</p>
    </article>
  );
}

export function Metiers() {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const [fam, setFam] = useState("Tous");
  const [open, setOpen] = useState<Metier | null>(null);
  const [test, setTest] = useState<number[] | null>(null);
  const fams = ["Tous", ...new Set(METIERS.map((m) => m.family)), "Mes favoris"];
  const list = METIERS.filter((m) => fam === "Tous" || (fam === "Mes favoris" ? s.metiers.includes(m.id) : m.family === fam));
  const fav = (id: string) => setS((x) => ({ ...x, metiers: x.metiers.includes(id) ? x.metiers.filter((v) => v !== id) : [...x.metiers, id] }));
  const match = s.metierMatch ? METIERS.find((m) => m.id === s.metierMatch) : null;
  const runTest = () => {
    if (!test) return;
    const tags = test.map((a, k) => MATCH_QS[k].opts[a][1] as string);
    const scored = METIERS.map((m) => ({ m, n: m.tags.filter((t) => tags.includes(t)).length + tags.filter((t) => m.tags.includes(t)).length })).sort((a, b) => b.n - a.n);
    const best = scored[0].m;
    setS((x) => ({ ...x, metierMatch: best.id, metiers: x.metiers.includes(best.id) ? x.metiers : [...x.metiers, best.id] }));
    log("participant", `Socrate Academy · ${s.cv.first} ${s.cv.last} a fait le test des métiers du luxe : ${best.title}`, "#academy-metiers");
    notify(`Votre piste : ${best.title}.`);
    setTest(null);
  };
  return (
    <div className="ac-metiers">
      <AcHead kicker="Culture" title="Les métiers du luxe">
        Dix métiers racontés de l'intérieur : la mission, une journée, les qualités, le parcours. Et un test de quatre questions pour trouver votre piste.
      </AcHead>
      <div className="card ac-match">
        <AnimatePresence mode="wait">
          {!test ? (
            <motion.div key="m" className="ac-match-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div>
                <span className="eyebrow">Quel métier pour moi ?</span>
                {match ? <h3>Votre piste : {match.title}</h3> : <h3>Quatre questions, une piste.</h3>}
                {match && <p className="muted small">{match.mission}</p>}
              </div>
              <div className="row">{match && <button type="button" className="link" onClick={() => setOpen(match)}>Voir la fiche</button>}<Button variant={match ? "ghost" : "solid"} onClick={() => setTest(MATCH_QS.map(() => -1))}>{match ? "Refaire le test" : "Faire le test"}</Button></div>
            </motion.div>
          ) : (
            <motion.div key="t" className="ac-bquiz-qs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
              {MATCH_QS.map((q, k) => (
                <fieldset key={k}><legend>{q.q}</legend>
                  <div className="chips">{q.opts.map(([label]: readonly [string, string], i: number) => <button key={label} type="button" className={"chip" + (test[k] === i ? " on" : "")} onClick={() => setTest(test.map((v, j) => (j === k ? i : v)))}>{label}</button>)}</div>
                </fieldset>
              ))}
              <div className="row end"><button type="button" className="link" onClick={() => setTest(null)}>Annuler</button><Button disabled={test.includes(-1)} onClick={runTest} icon={<Glyph.arrow />}>Découvrir ma piste</Button></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="chips ac-gap">{fams.map((f) => <button key={f} type="button" className={"chip" + (fam === f ? " on" : "")} onClick={() => setFam(f)}>{f}{f === "Mes favoris" && s.metiers.length ? ` (${s.metiers.length})` : ""}</button>)}</div>
      <motion.div className="ac-mgrid" layout>
        <AnimatePresence>
          {list.map((m) => (
            <motion.article key={m.id} layout className={"card ac-mcard" + (s.metierMatch === m.id ? " match" : "")} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.5, ease }}>
              <div className="ac-mcard-top"><span className="eyebrow">{m.family}</span>
                <button type="button" className={"acad-mark" + (s.metiers.includes(m.id) ? " on" : "")} aria-pressed={s.metiers.includes(m.id)} aria-label="Garder en favori" onClick={() => fav(m.id)}>
                  <svg viewBox="0 0 24 24" width={20} height={20} fill={s.metiers.includes(m.id) ? "var(--latte)" : "none"} stroke="currentColor" strokeWidth={1.3}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
                </button>
              </div>
              <h3>{m.title}</h3>
              <p className="muted small">{m.mission}</p>
              <div className="ac-mcard-q">{m.qualities.map((q) => <span key={q}>{q}</span>)}</div>
              <button type="button" className="link" onClick={() => setOpen(m)}>La fiche complète</button>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && <div className="empty"><Glyph.book /><p className="muted">Aucun favori pour l'instant.</p></div>}
      <Modal open={!!open} onClose={() => setOpen(null)} label={open?.title ?? "Métier"}>
        {open && (
          <div className="acad-read">
            <span className="eyebrow">Fiche métier · {open.family}</span>
            <h2>{open.title}</h2>
            <p className="acad-chapo">{open.mission}</p>
            <div className="lbl">Une journée</div>
            <ol className="ac-day">{open.day.map((d, i) => <li key={i}><span>{["Le matin", "En fin de matinée", "L'après-midi", "En fin de journée"][i]}</span>{d}</li>)}</ol>
            <div className="lbl">Les qualités</div>
            <div className="ac-mcard-q">{open.qualities.map((q) => <span key={q}>{q}</span>)}</div>
            <div className="lbl">Le parcours</div><p>{open.path}</p>
            <div className="lbl">Et ensuite</div><p>{open.next}</p>
            <div className="row end"><button type="button" className="link" onClick={() => fav(open.id)}>{s.metiers.includes(open.id) ? "Retirer des favoris" : "Garder en favori"}</button><Button variant="ghost" onClick={() => setOpen(null)}>Fermer</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
