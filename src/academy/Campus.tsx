import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Wordmark } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { Button, Tag, ease } from "../components/UI";
import { Anneau, Cachet, Compteur, Filet, Jauge, Picto, type PictoName } from "../design";
import { ics } from "../lib/office";
import { useStore } from "../lib/store";
import { ELEGANCE_KEY } from "../screens/Elearning";
import { FilmPlayer } from "./studio/Film";
import { PEAK_END } from "./studio/model";
import "./studio/studio.css";
import { BLOCS, JURY_GRILLE, JURY_SUJETS, KIND_LABEL, blocQuestions, lessonById, type Bloc, type CasL, type Lecture, type Lesson, type Module, type MotionL, type Q, type RecoL, type RoleL } from "./curriculum";
import { AcHead, usePrint } from "./kit";
import { Art, MotionPlayer } from "./Scenes";
import { COACHS, MASTERCLASSES, parcoursById, promoById, frLong, frShort } from "./school";
import { blocPct, lessonsOf, markDay, pctOf, streak, uidS, useSchool, type LearnerId, type Progress } from "./school-store";
import { addDays, download, esc, iso, nextWorkdays, wordDoc } from "./state";

/* ==========================================================================
   L'espace apprenant : tableau de bord, parcours en blocs → modules → leçons,
   lecteur de leçons (lecture, motion, quiz, cas, jeu de rôle, reconnaissance),
   carnet, évaluations certifiantes, jury blanc, certificat.
   ========================================================================== */

const PASS = 70;
const KIND_PICTO: Record<Lesson["kind"], PictoName> = { lecture: "formation", motion: "live", quiz: "quiz", cas: "graphe", roleplay: "bulle", reco: "oeil", elegance: "flacon", film: "live" };

export function useLearner() {
  const [s, set] = useSchool();
  const id = s.viewer;
  const learner = s.learners[id] ?? s.learners.ines!;
  const pr = s.progress[id];
  const setPr = (f: (p: Progress) => Progress) => set((x) => ({ ...x, progress: { ...x.progress, [id]: markDay(f(x.progress[id])) } }));
  return { s, set, id, learner, pr, setPr };
}

/* Valider une leçon : progression, journal Socrate quand un module se termine. */
function useComplete() {
  const { learner, pr, setPr } = useLearner();
  const { log, notify } = useStore();
  return (l: Lesson, score?: number) => {
    const first = !pr.done[l.id];
    setPr((p) => ({ ...p, done: { ...p.done, [l.id]: p.done[l.id] ?? Date.now() }, scores: score !== undefined ? { ...p.scores, [l.id]: Math.max(score, p.scores[l.id] ?? 0) } : p.scores }));
    const info = lessonById(l.id);
    if (first && info) {
      const left = info.module.lessons.filter((x) => x.id !== l.id && !pr.done[x.id]).length;
      if (left === 0) log("participant", `Socrate Academy · ${learner.first} ${learner.last} a terminé le module « ${info.module.title} »`, "#academy-parcours");
      notify(left === 0 ? `Module terminé : ${info.module.title}` : "Leçon validée" + (score !== undefined ? ` · ${score} %` : ""));
    }
  };
}

/* ---------- Tableau de bord ---------- */

export function Dashboard() {
  const { s, learner, pr, id } = useLearner();
  const p = parcoursById(learner.parcours);
  const promo = promoById(learner.promo);
  const pct = pctOf(pr, p.id);
  const ls = lessonsOf(p.id);
  const next = ls.find((l) => !pr.done[l.id]);
  const st = streak(pr);
  const evalsOk = p.blocs.filter((b) => (pr.evals[b]?.score ?? 0) >= PASS).length;
  const myMc = MASTERCLASSES.filter((m) => (s.mc[m.id] ?? []).includes(id));
  const myCoach = s.coaching.filter((c) => c.learner === id);
  const hours = Math.round(ls.filter((l) => pr.done[l.id]).reduce((a, l) => a + l.minutes, 0) / 6) / 10;
  const recent = Object.entries(pr.done).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => lessonById(k)).filter(Boolean);
  const hour = new Date().getHours();
  return (
    <div className="sa-dash">
      <section className="sa-dash-hero">
        <div>
          <div className="eyebrow">{hour >= 18 ? "Bonsoir" : "Bonjour"} {learner.first} · {promo?.name}</div>
          <h1 className="sa-h1"><span className="L">{p.title.charAt(0)}</span>{p.title.slice(1)}</h1>
          <p className="muted">{p.sub}. {p.voie === "reconversion" ? "Parcours certifiant, éligible au CPF." : "Voie Talents."} {promo ? `Du ${frLong(promo.start)} au ${frLong(promo.end)}.` : ""}</p>
          <div className="row">
            {next ? <Button onClick={() => (location.hash = "academy-lecon-" + next.id)} icon={<Glyph.arrow />}>{pct === 0 ? "Commencer" : "Reprendre"} : {next.title}</Button> : <Button onClick={() => (location.hash = "academy-evaluations")} icon={<Glyph.arrow />}>Passer les évaluations</Button>}
            <a className="link" href="#academy-parcours">Voir tout le parcours</a>
          </div>
        </div>
        <div className="sa-dash-ring"><Anneau value={pct} size={168} label={`Progression : ${pct} %`}><b className="sa-ring-n"><Compteur to={pct} suffix=" %" /></b><small className="muted">du parcours</small></Anneau></div>
      </section>

      <div className="sa-kpis">
        <div className="sa-kpi"><Picto name="sablier" size={28} /><b><Compteur to={hours} decimals={1} /> h</b><span className="muted small">de formation suivies</span></div>
        <div className="sa-kpi"><Picto name="etoile" size={28} /><b>{st} jour{st > 1 ? "s" : ""}</b><span className="muted small">d'affilée</span></div>
        <div className="sa-kpi"><Picto name="sceau" size={28} /><b>{evalsOk} / {p.blocs.length}</b><span className="muted small">blocs validés</span></div>
        <div className="sa-kpi"><Picto name="plume" size={28} /><b>{pr.carnet.length + Object.keys(pr.notes).length}</b><span className="muted small">notes au carnet</span></div>
      </div>

      <div className="sa-dash-grid">
        <section className="card sa-blocs-mini">
          <h3>Mes blocs de compétences</h3>
          {p.blocs.map((bid) => { const b = BLOCS.find((x) => x.id === bid)!; const v = blocPct(pr, bid); const ev = pr.evals[bid]; return (
            <a key={bid} href={"#academy-parcours"} className="sa-bm">
              <span className="sa-bm-n">{b.n}</span>
              <span className="sa-bm-t"><b>{b.title}</b><Jauge value={v} tone={v === 100 ? "latte" : "ink"} /></span>
              <span className="small">{ev && ev.score >= PASS ? <Tag tone="ok">Validé · {ev.score} %</Tag> : `${v} %`}</span>
            </a>); })}
        </section>
        <section className="card">
          <h3>Mon agenda</h3>
          {myMc.length === 0 && myCoach.length === 0 && <p className="muted small">Rien de prévu. <a className="link" href="#academy-masterclasses">Voir les masterclasses</a></p>}
          <ul className="sa-agenda">
            {myCoach.map((c) => { const co = COACHS.find((x) => x.id === c.coach); return <li key={c.id}><span className="sa-date"><b>{new Date(c.date + "T12:00").getDate()}</b><small>{new Date(c.date + "T12:00").toLocaleDateString("fr-FR", { month: "short" })}</small></span><span><b>Coaching · {c.topic}</b><span className="muted small">{co?.first} {co?.last} · {c.time}</span></span></li>; })}
            {myMc.map((m) => { const d = addDays(new Date(), m.inDays); return <li key={m.id}><span className="sa-date"><b>{d.getDate()}</b><small>{d.toLocaleDateString("fr-FR", { month: "short" })}</small></span><span><b>{m.kind} · {m.t}</b><span className="muted small">{m.who} · {m.time}</span></span></li>; })}
          </ul>
          <Filet kind="perles" />
          <h3 className="sa-mt">Dernières leçons</h3>
          <ul className="sa-recent">{recent.map((l) => <li key={l!.id}><a href={"#academy-lecon-" + l!.id}><Picto name={KIND_PICTO[l!.kind]} size={20} /><span>{l!.title}</span><span className="muted small">{KIND_LABEL[l!.kind]}</span></a></li>)}</ul>
        </section>
      </div>
    </div>
  );
}

/* ---------- Le parcours ---------- */

export function ParcoursView() {
  const { learner, pr } = useLearner();
  const p = parcoursById(learner.parcours);
  const blocs = BLOCS.filter((b) => p.blocs.includes(b.id));
  const firstOpen = blocs.find((b) => blocPct(pr, b.id) < 100)?.id ?? blocs[0].id;
  const [open, setOpen] = useState<string>(firstOpen);
  return (
    <>
      <AcHead kicker={`${p.title} · ${p.hours} heures`} title="Mon parcours">Six familles de compétences au plus, chacune en modules et en leçons. Chaque bloc se valide par une évaluation ; le parcours se termine par un jury.</AcHead>
      <div className="sa-blocs">
        {blocs.map((b) => { const v = blocPct(pr, b.id); const on = open === b.id; const ev = pr.evals[b.id]; return (
          <section key={b.id} className={"sa-bloc" + (on ? " on" : "")}>
            <button type="button" className="sa-bloc-h" aria-expanded={on} onClick={() => setOpen(on ? "" : b.id)}>
              <span className="sa-bloc-n">{b.n}</span>
              <span className="sa-bloc-t"><span className="eyebrow">Bloc de compétences · {b.hours} h</span><b>{b.title}</b><span className="muted small">{b.competence}</span></span>
              <span className="sa-bloc-r"><Anneau value={v} size={58}>{v}<small>%</small></Anneau>{ev && ev.score >= PASS && <Tag tone="ok">Bloc validé</Tag>}</span>
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div className="sa-bloc-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.6, ease }}>
                  {b.modules.map((m, mi) => <ModuleRow key={m.id} m={m} i={mi} pr={pr} />)}
                  <div className="sa-bloc-eval">
                    <Picto name="sceau" size={26} />
                    <span><b>Évaluation du bloc {b.n}</b><span className="muted small">{blocQuestions(b).length} questions · {PASS} % requis · {ev ? `dernier résultat ${ev.score} %` : "pas encore passée"}</span></span>
                    <a className="link" href={"#academy-evaluations"}>{ev ? "Repasser" : "Passer l'évaluation"}</a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>); })}
      </div>
    </>
  );
}

function ModuleRow({ m, i, pr }: { m: Module; i: number; pr: Progress }) {
  const done = m.lessons.filter((l) => pr.done[l.id]).length;
  return (
    <div className="sa-mod">
      <div className="sa-mod-h"><span className="sa-mod-i">{String(i + 1).padStart(2, "0")}</span><div><b>{m.title}</b><span className="muted small">{m.blurb}</span></div><span className="muted small">{done}/{m.lessons.length}</span></div>
      <ol className="sa-lessons">
        {m.lessons.map((l) => { const d = !!pr.done[l.id]; return (
          <li key={l.id}><a href={"#academy-lecon-" + l.id} className={d ? "done" : ""}>
            <span className="sa-ls-ic">{d ? <Glyph.check /> : <Picto name={KIND_PICTO[l.kind]} size={18} />}</span>
            <span className="sa-ls-t">{l.title}</span>
            <span className="sa-ls-k">{KIND_LABEL[l.kind]} · {l.minutes} min{pr.scores[l.id] !== undefined ? ` · ${pr.scores[l.id]} %` : ""}</span>
          </a></li>); })}
      </ol>
    </div>
  );
}

/* ---------- Le lecteur de leçon ---------- */

export function LessonView({ lid }: { lid: string }) {
  const info = lessonById(lid);
  const { pr, setPr } = useLearner();
  const complete = useComplete();
  const [note, setNote] = useState(pr.notes[lid] ?? "");
  useEffect(() => { setNote(pr.notes[lid] ?? ""); }, [lid]);
  if (!info) return <div className="empty"><p className="muted">Leçon introuvable. <a className="link" href="#academy-parcours">Retour au parcours</a></p></div>;
  const l = info as Lesson;
  const siblings = info.module.lessons;
  const k = siblings.findIndex((x) => x.id === lid);
  const all = BLOCS.flatMap((b) => b.modules.flatMap((m) => m.lessons));
  const gi = all.findIndex((x) => x.id === lid);
  const prev = all[gi - 1], next = all[gi + 1];
  const saveNote = () => { setPr((p) => ({ ...p, notes: { ...p.notes, [lid]: note } })); };
  return (
    <div className="sa-lesson">
      <nav className="sa-crumbs" aria-label="Fil d'Ariane"><a href="#academy-parcours">Bloc {info.bloc.n}</a><span>›</span><span>{info.module.title}</span><span>›</span><b>{k + 1}/{siblings.length}</b></nav>
      <header className="sa-lesson-h">
        <span className="sa-kind"><Picto name={KIND_PICTO[l.kind]} size={22} draw />{KIND_LABEL[l.kind]} · {l.minutes} min</span>
        <h1 className="sa-h1">{l.title}</h1>
        <div className="sa-lesson-steps">{siblings.map((x) => <a key={x.id} href={"#academy-lecon-" + x.id} className={(x.id === lid ? "on " : "") + (pr.done[x.id] ? "done" : "")} aria-label={x.title} />)}</div>
      </header>
      <AnimatePresence mode="wait">
        <motion.div key={lid} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
          {l.kind === "lecture" && <LectureView l={l} done={!!pr.done[lid]} onDone={() => complete(l)} />}
          {l.kind === "motion" && <MotionView l={l} done={!!pr.done[lid]} onDone={() => complete(l)} />}
          {l.kind === "quiz" && <QuizRun qs={l.qs} onFinish={(sc) => complete(l, sc)} />}
          {l.kind === "cas" && <CasView l={l} onFinish={(sc) => complete(l, sc)} />}
          {l.kind === "roleplay" && <RolePlay l={l} onFinish={(sc) => complete(l, sc)} />}
          {l.kind === "reco" && <RecoView l={l} onFinish={(sc) => complete(l, sc)} />}
          {l.kind === "film" && <FilmLesson done={!!pr.done[lid]} onDone={() => complete(l)} />}
          {l.kind === "elegance" && <EleganceCard done={!!pr.done[lid]} onDone={(sc) => complete(l, sc)} />}
        </motion.div>
      </AnimatePresence>
      <section className="sa-note card">
        <div className="sa-note-h"><Picto name="plume" size={22} /><b>Mon carnet · cette leçon</b><span className="muted small">{pr.notes[lid] ? "Enregistré" : "Une idée, une question, un exemple vécu"}</span></div>
        <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} onBlur={saveNote} placeholder="Ce que je retiens, ce que je ferai autrement en boutique…" aria-label="Note de carnet pour cette leçon" />
      </section>
      <div className="sa-lesson-nav">
        {prev ? <a className="sa-pn" href={"#academy-lecon-" + prev.id}><Glyph.back /><span><small className="muted">Précédente</small>{prev.title}</span></a> : <span />}
        {next ? <a className="sa-pn r" href={"#academy-lecon-" + next.id}><span><small className="muted">Suivante</small>{next.title}</span><Glyph.arrow /></a> : <a className="sa-pn r" href="#academy-evaluations"><span><small className="muted">Fin du programme</small>Évaluations</span><Glyph.arrow /></a>}
      </div>
    </div>
  );
}

function FilmLesson({ done, onDone }: { done: boolean; onDone: () => void }) {
  return (
    <div className="sa-motionlesson">
      <FilmPlayer film={PEAK_END} compact onDone={() => { if (!done) onDone(); }} />
      <p className="muted small">Aussi en podcast et en plein écran dans le <a className="link" href="#academy-studio">Studio</a>.</p>
      <DoneBar done={done} onDone={onDone} />
    </div>
  );
}

function DoneBar({ done, onDone, label = "J'ai terminé cette leçon" }: { done: boolean; onDone: () => void; label?: string }) {
  return <div className="sa-donebar">{done ? <Tag tone="ok">Leçon validée</Tag> : <Button onClick={onDone} icon={<Glyph.check />}>{label}</Button>}</div>;
}

function LectureView({ l, done, onDone }: { l: Lecture; done: boolean; onDone: () => void }) {
  return (
    <article className="sa-read">
      <p className="sa-chapo">{l.intro}</p>
      {l.sections.map((s, i) => (
        <motion.section key={s.h} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7, delay: 0.05 * i, ease }}>
          <h2><span className="sa-sec-n">{["I", "II", "III", "IV", "V"][i]}</span>{s.h}</h2>
          {s.p.map((p, k) => <p key={k}>{p}</p>)}
        </motion.section>
      ))}
      {l.aside && <aside className="sa-aside"><span className="eyebrow">{l.aside.t}</span><p>{l.aside.p}</p></aside>}
      <div className="el-keep"><div className="eyebrow">À retenir</div><p className="el-quote">L'essentiel</p><ul>{l.keep.map((k, i) => <li key={k}><span className="el-roman">{["I", "II", "III"][i]}</span>{k}</li>)}</ul></div>
      <DoneBar done={done} onDone={onDone} />
    </article>
  );
}

function MotionView({ l, done, onDone }: { l: MotionL; done: boolean; onDone: () => void }) {
  const [ended, setEnded] = useState(false);
  return (
    <div className="sa-motionlesson">
      <MotionPlayer scene={l.scene} caps={l.caps} title={l.title} kicker="Leçon animée" onEnd={() => setEnded(true)} />
      <AnimatePresence>{(ended || done) && (
        <motion.div className="el-keep" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
          <div className="eyebrow">À retenir</div><p className="el-quote">« {l.quote} »</p><ul>{l.keep.map((k, i) => <li key={k}><span className="el-roman">{["I", "II", "III"][i]}</span>{k}</li>)}</ul>
        </motion.div>)}
      </AnimatePresence>
      <DoneBar done={done} onDone={onDone} />
    </div>
  );
}

/* Un quiz, question après question, réponse commentée. Sert aux leçons, aux études de cas et aux évaluations. */
export function QuizRun({ qs, onFinish, pass = PASS, title }: { qs: Q[]; onFinish: (pct: number) => void; pass?: number; title?: string }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [good, setGood] = useState(0);
  const [end, setEnd] = useState<number | null>(null);
  const cur = qs[i];
  const answer = (k: number) => { if (pick !== null) return; setPick(k); if (k === cur.a) setGood((g) => g + 1); };
  const next = () => {
    if (i < qs.length - 1) { setI(i + 1); setPick(null); return; }
    const pct = Math.round((good / qs.length) * 100);
    setEnd(pct); onFinish(pct);
  };
  const again = () => { setI(0); setPick(null); setGood(0); setEnd(null); };
  if (end !== null) return (
    <motion.div className="card sa-result" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease }}>
      <Anneau value={end} size={120} tone={end >= pass ? "latte" : "ink"}><b>{end}</b><small>%</small></Anneau>
      <h3>{end >= pass ? "Acquis" : "À retravailler"}</h3>
      <p className="muted">{good} bonne{good > 1 ? "s" : ""} réponse{good > 1 ? "s" : ""} sur {qs.length}. {end >= pass ? "Vous pouvez passer à la suite." : `Il faut ${pass} % : relisez la leçon, puis recommencez.`}</p>
      <div className="row center"><Button variant="ghost" onClick={again}>Recommencer</Button></div>
    </motion.div>
  );
  return (
    <AnimatePresence mode="wait">
      <motion.div key={i} className="card acad-quiz" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5, ease }}>
        <div className="acad-quiz-top"><span className="eyebrow">{title ?? "Question"} · {i + 1} sur {qs.length}</span><span className="acad-dots">{qs.map((_, k) => <i key={k} className={k < i ? "done" : k === i ? "now" : ""} />)}</span></div>
        <h3>{cur.q}</h3>
        <div className="acad-opts">
          {cur.opts.map((o, k) => { const st = pick === null ? "" : k === cur.a ? " right" : k === pick ? " wrong" : " dim"; return <button key={o} type="button" className={"acad-opt" + st} disabled={pick !== null} onClick={() => answer(k)}><span className="acad-opt-l">{"ABCD"[k]}</span>{o}</button>; })}
        </div>
        <AnimatePresence>{pick !== null && (
          <motion.div className="acad-why" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.5, ease }}>
            <p><b>{pick === cur.a ? "Juste." : "Pas tout à fait."}</b> {cur.why}</p>
            <div className="row end"><Button onClick={next} icon={<Glyph.arrow />}>{i < qs.length - 1 ? "Question suivante" : "Voir le résultat"}</Button></div>
          </motion.div>)}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}

function CasView({ l, onFinish }: { l: CasL; onFinish: (pct: number) => void }) {
  const { pr, setPr } = useLearner();
  const { notify } = useStore();
  const [phase, setPhase] = useState<"lire" | "quiz" | "ecrit">("lire");
  const [txt, setTxt] = useState("");
  const saved = pr.carnet.find((c) => c.t === "Étude de cas · " + l.title);
  const save = () => {
    if (txt.trim().length < 20) { notify("Quelques lignes de plus : vingt caractères au moins."); return; }
    setPr((p) => ({ ...p, carnet: [{ id: uidS(), at: Date.now(), t: "Étude de cas · " + l.title, body: l.open + "\n\n" + txt.trim() }, ...p.carnet.filter((c) => c.t !== "Étude de cas · " + l.title)] }));
    notify("Réponse rangée dans votre carnet.");
  };
  return (
    <div className="sa-cas">
      <div className="sa-cas-dossier">
        <div className="sa-cas-head"><Picto name="maison" size={30} /><div><span className="eyebrow">Dossier · Maison fictive</span><b>{l.maison}</b></div></div>
        {l.context.map((p, i) => <p key={i}>{p}</p>)}
        {l.data && <dl className="sa-cas-data">{l.data.map((d) => <div key={d.k}><dt>{d.k}</dt><dd>{d.v}</dd></div>)}</dl>}
      </div>
      {phase === "lire" && <div className="row end"><Button onClick={() => setPhase("quiz")} icon={<Glyph.arrow />}>Analyser le cas</Button></div>}
      {phase === "quiz" && <QuizRun qs={l.qs} title="Analyse" onFinish={(sc) => { onFinish(sc); setPhase("ecrit"); }} />}
      {phase === "ecrit" && (
        <div className="card sa-open">
          <span className="eyebrow">À vous d'écrire</span>
          <h3>{l.open}</h3>
          <textarea rows={5} value={txt || (saved ? saved.body.split("\n\n").slice(1).join("\n\n") : "")} onChange={(e) => setTxt(e.target.value)} aria-label="Votre réponse" />
          <div className="row end"><button type="button" className="link" onClick={() => setPhase("quiz")}>Refaire l'analyse</button><Button onClick={save} icon={<Glyph.check />}>Ranger dans mon carnet</Button></div>
        </div>
      )}
    </div>
  );
}

function RolePlay({ l, onFinish }: { l: RoleL; onFinish: (pct: number) => void }) {
  const [node, setNode] = useState(l.start);
  const [path, setPath] = useState<{ say: string; choice: string; fb: string; pts: number }[]>([]);
  const cur = l.nodes[node];
  const max = useMemo(() => { // meilleur score possible sur le chemin idéal
    let n = l.start, total = 0, guard = 0;
    while (l.nodes[n]?.choices.length && guard++ < 20) { const best = [...l.nodes[n].choices].sort((a, b) => b.pts - a.pts)[0]; total += best.pts; n = best.next; }
    return total || 1;
  }, [l]);
  const choose = (c: RoleL["nodes"][string]["choices"][number]) => {
    const np = [...path, { say: cur.say, choice: c.t, fb: c.fb, pts: c.pts }];
    setPath(np); setNode(c.next);
    if (!l.nodes[c.next]?.choices.length) onFinish(Math.min(100, Math.round((np.reduce((a, x) => a + x.pts, 0) / max) * 100)));
  };
  const restart = () => { setNode(l.start); setPath([]); };
  const ended = !cur.choices.length;
  const score = Math.min(100, Math.round((path.reduce((a, x) => a + x.pts, 0) / max) * 100));
  return (
    <div className="sa-rp">
      <div className="sa-rp-brief"><Picto name="bulle" size={28} /><div><span className="eyebrow">Mise en situation · {l.client}</span><p>{l.brief}</p></div></div>
      <div className="sa-rp-thread">
        {path.map((p, i) => (
          <div key={i} className="sa-rp-step">
            <p className="sa-rp-say">{p.say}</p>
            <p className="sa-rp-me"><span>Vous</span>{p.choice}</p>
            <p className={"sa-rp-fb" + (p.pts >= 2 ? " good" : p.pts === 0 ? " bad" : "")}>{p.fb}</p>
          </div>
        ))}
        <AnimatePresence mode="wait">
          <motion.div key={node} className="sa-rp-step now" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <p className={"sa-rp-say" + (cur.who === "narrateur" ? " narr" : "")}>{cur.say}</p>
            {!ended && <div className="sa-rp-choices">{cur.choices.map((c, i) => <button key={i} type="button" className="acad-opt" onClick={() => choose(c)}><span className="acad-opt-l">{"ABC"[i]}</span>{c.t}</button>)}</div>}
          </motion.div>
        </AnimatePresence>
      </div>
      {ended && (
        <motion.div className="card sa-result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <Anneau value={score} size={110} tone={score >= PASS ? "latte" : "ink"}><b>{score}</b><small>%</small></Anneau>
          <h3>{score >= 90 ? "Une conduite de Maison" : score >= PASS ? "Une belle conduite" : "À rejouer"}</h3>
          <p className="muted">Chaque choix est commenté ci-dessus. Rejouez pour explorer les autres embranchements.</p>
          <div className="row center"><Button variant="ghost" onClick={restart}>Rejouer la scène</Button></div>
        </motion.div>
      )}
    </div>
  );
}

function RecoView({ l, onFinish }: { l: RecoL; onFinish: (pct: number) => void }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [good, setGood] = useState(0);
  const [end, setEnd] = useState(false);
  const it = l.items[i];
  const next = () => {
    if (i < l.items.length - 1) { setI(i + 1); setPick(null); return; }
    setEnd(true); onFinish(Math.round((good / l.items.length) * 100));
  };
  if (end) { const pct = Math.round((good / l.items.length) * 100); return (
    <div className="card sa-result"><Anneau value={pct} size={110} tone={pct >= PASS ? "latte" : "ink"}><b>{pct}</b><small>%</small></Anneau><h3>{good} sur {l.items.length} reconnus</h3><p className="muted">L'œil s'éduque par la répétition : refaites l'exercice dans quelques jours.</p><div className="row center"><Button variant="ghost" onClick={() => { setI(0); setPick(null); setGood(0); setEnd(false); }}>Recommencer</Button></div></div>); }
  return (
    <div className="sa-reco">
      <p className="muted">{l.intro}</p>
      <div className="sa-reco-card card">
        <div className="sa-reco-art">
          <AnimatePresence mode="wait"><motion.div key={i} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}><Art id={it.art} /></motion.div></AnimatePresence>
          <span className="sa-reco-n">{i + 1} / {l.items.length}</span>
        </div>
        <div className="sa-reco-q">
          <span className="eyebrow">Qu'est-ce que c'est ?</span>
          <div className="acad-opts">{it.opts.map((o, k) => { const st = pick === null ? "" : k === it.a ? " right" : k === pick ? " wrong" : " dim"; return <button key={o} type="button" className={"acad-opt" + st} disabled={pick !== null} onClick={() => { setPick(k); if (k === it.a) setGood((g) => g + 1); }}><span className="acad-opt-l">{"ABC"[k]}</span>{o}</button>; })}</div>
          {pick !== null && <motion.div className="acad-why" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p><b>{pick === it.a ? "Juste." : "Regardez mieux."}</b> {it.why}</p><div className="row end"><Button onClick={next} icon={<Glyph.arrow />}>{i < l.items.length - 1 ? "Suivant" : "Résultat"}</Button></div></motion.div>}
        </div>
      </div>
    </div>
  );
}

function EleganceCard({ done, onDone }: { done: boolean; onDone: (score: number) => void }) {
  let p: any = null;
  try { p = JSON.parse(localStorage.getItem(ELEGANCE_KEY) || "null"); } catch { /* ignoré */ }
  const answered = p?.answers ? Object.keys(p.answers).length : 0;
  const finished = !!p?.doneAt;
  useEffect(() => { if (finished && !done) onDone(Math.round(((p?.score ?? answered) / 8) * 100)); }, [finished, done]);
  return (
    <div className="sa-eleg">
      <div className="sa-eleg-art"><Picto name="flacon" size={88} draw /></div>
      <div>
        <span className="eyebrow">Module animé · 8 chapitres · 7 heures</span>
        <h2>Élégance à la française</h2>
        <p className="muted">Le seuil, la retenue, le maintien, le verbe, le geste, l'art de recevoir, l'attention, le dernier geste. Huit chapitres en motion design, un quiz entre chacun, une attestation à la fin.</p>
        <div className="sa-eleg-prog"><Jauge value={Math.round((answered / 8) * 100)} tone="latte" /><span className="muted small">{finished ? "Module terminé · attestation disponible" : answered ? `${answered} chapitre${answered > 1 ? "s" : ""} sur 8` : "Pas encore commencé"}</span></div>
        <div className="row"><Button onClick={() => (location.hash = "academy-elegance")} icon={<Glyph.arrow />}>{finished ? "Revoir le module" : answered ? "Reprendre le module" : "Ouvrir le lecteur"}</Button>{done && <Tag tone="ok">Leçon validée</Tag>}</div>
      </div>
    </div>
  );
}

/* ---------- Carnet d'apprentissage ---------- */

export function Carnet() {
  const { learner, pr, setPr } = useLearner();
  const { notify } = useStore();
  const [t, setT] = useState("");
  const [body, setBody] = useState("");
  const notes = Object.entries(pr.notes).filter(([, v]) => v.trim()).map(([k, v]) => ({ id: k, t: lessonById(k)?.title ?? k, body: v, href: "#academy-lecon-" + k, at: pr.done[k] ?? 0 }));
  const entries = [...pr.carnet.map((c) => ({ ...c, href: "" })), ...notes].sort((a, b) => b.at - a.at);
  const add = () => {
    if (!body.trim()) return;
    setPr((p) => ({ ...p, carnet: [{ id: uidS(), at: Date.now(), t: t.trim() || "Note libre", body: body.trim() }, ...p.carnet] }));
    setT(""); setBody(""); notify("Note ajoutée au carnet.");
  };
  const exportDoc = () => {
    const html = `<h1>Carnet d'apprentissage · ${esc(learner.first)} ${esc(learner.last)}</h1><p>Socrate Academy · ${new Date().toLocaleDateString("fr-FR")}</p>` + entries.map((e) => `<h2>${esc(e.t)}</h2>${e.body.split("\n").map((l) => `<p>${esc(l)}</p>`).join("")}`).join("");
    download(`Carnet ${learner.first} ${learner.last}.doc`, wordDoc("Carnet d'apprentissage", html), "application/msword");
    notify("Carnet exporté au format Word.");
  };
  const remove = (id: string) => setPr((p) => ({ ...p, carnet: p.carnet.filter((c) => c.id !== id), notes: Object.fromEntries(Object.entries(p.notes).filter(([k]) => k !== id)) }));
  return (
    <>
      <AcHead kicker="Apprendre" title="Mon carnet" aside={<Button variant="ghost" onClick={exportDoc} disabled={!entries.length}>Exporter en Word</Button>}>Tout ce que vous notez dans les leçons, vos réponses aux études de cas et vos notes libres. Écrire fixe ce que l'on apprend.</AcHead>
      <div className="sa-carnet">
        <div className="card sa-carnet-new">
          <h3>Nouvelle note</h3>
          <label className="mini-field">Titre<input value={t} onChange={(e) => setT(e.target.value)} placeholder="Une observation en boutique" /></label>
          <label className="mini-field">Note<textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Ce que j'ai vu, ce que j'en retiens…" /></label>
          <div className="row end"><Button onClick={add} disabled={!body.trim()} icon={<Glyph.plus />}>Ajouter</Button></div>
        </div>
        <div className="sa-carnet-list">
          {entries.length === 0 && <div className="empty"><Picto name="plume" size={40} /><p className="muted">Votre carnet est encore vide.</p></div>}
          {entries.map((e) => (
            <motion.article key={e.id} layout className="sa-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
              <header><span className="eyebrow">{e.at ? new Date(e.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : ""}</span><b>{e.t}</b></header>
              {e.body.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
              <footer>{e.href && <a className="link" href={e.href}>Revoir la leçon</a>}<button type="button" className="link" onClick={() => remove(e.id)}>Supprimer</button></footer>
            </motion.article>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------- Évaluations certifiantes et jury blanc ---------- */

function sample<T>(arr: T[], n: number, seed: number) { const a = [...arr]; let x = seed; for (let i = a.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = Math.floor((x / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }

export function Evaluations() {
  const { learner, pr, setPr, id } = useLearner();
  const { log, notify } = useStore();
  const p = parcoursById(learner.parcours);
  const blocs = BLOCS.filter((b) => p.blocs.includes(b.id));
  const [run, setRun] = useState<Bloc | null>(null);
  const [seed, setSeed] = useState(1);
  if (run) {
    const qs = sample(blocQuestions(run), 8, seed);
    return (
      <div className="sa-evalrun">
        <button type="button" className="link acad-back" onClick={() => setRun(null)}><Glyph.back />Toutes les évaluations</button>
        <AcHead kicker={`Évaluation certifiante · bloc ${run.n}`} title={run.title}>{qs.length} questions tirées de l'ensemble du bloc. Seuil de validation : {PASS} %.</AcHead>
        <QuizRun key={seed} qs={qs} title={`Bloc ${run.n}`} onFinish={(sc) => {
          setPr((x) => ({ ...x, evals: { ...x.evals, [run.id]: { score: Math.max(sc, x.evals[run.id]?.score ?? 0), at: Date.now() } } }));
          log("participant", `Socrate Academy · ${learner.first} ${learner.last} a passé l'évaluation du bloc ${run.n} (${sc} %${sc >= PASS ? ", validé" : ""})`, "#academy-evaluations");
          notify(sc >= PASS ? `Bloc ${run.n} validé · ${sc} %` : `Bloc ${run.n} : ${sc} %, à repasser`);
        }} />
      </div>
    );
  }
  const ok = blocs.filter((b) => (pr.evals[b.id]?.score ?? 0) >= PASS).length;
  return (
    <>
      <AcHead kicker="Certification" title="Évaluations">Chaque bloc de compétences se valide séparément. Quand tous les blocs sont validés et le jury blanc passé, le certificat peut être délivré.</AcHead>
      <div className="sa-evals">
        {blocs.map((b) => { const ev = pr.evals[b.id]; const v = blocPct(pr, b.id); const passed = (ev?.score ?? 0) >= PASS; return (
          <article key={b.id} className={"card sa-eval" + (passed ? " ok" : "")}>
            <span className="sa-bloc-n">{b.n}</span>
            <div><b>{b.title}</b><span className="muted small">{v} % des leçons faites · {ev ? `meilleur résultat ${ev.score} % le ${new Date(ev.at).toLocaleDateString("fr-FR")}` : "pas encore passée"}</span></div>
            {passed ? <Tag tone="ok">Validé</Tag> : null}
            <Button variant={passed ? "ghost" : "solid"} onClick={() => { setSeed(Date.now() % 9973); setRun(b); }}>{ev ? "Repasser" : "Commencer"}</Button>
          </article>); })}
      </div>
      <Filet kind="laurier" />
      <JuryBlanc key={id} ready={ok} total={blocs.length} />
    </>
  );
}

function JuryBlanc({ ready, total }: { ready: number; total: number }) {
  const { learner, pr, setPr } = useLearner();
  const { log, notify } = useStore();
  const [sujet, setSujet] = useState<(typeof JURY_SUJETS)[number] | null>(null);
  const [phase, setPhase] = useState<"prep" | "passage" | "grille" | "avis">("prep");
  const [left, setLeft] = useState(600);
  const [notes, setNotes] = useState("");
  const [sc, setSc] = useState<Record<string, number>>({});
  const [slot, setSlot] = useState("");
  useEffect(() => { if (!sujet || phase !== "prep" || left <= 0) return; const t = setTimeout(() => setLeft((x) => x - 1), 1000); return () => clearTimeout(t); }, [sujet, phase, left]);
  const draw = () => { const s = JURY_SUJETS[Math.floor(Math.random() * JURY_SUJETS.length)]; setSujet(s); setPhase("prep"); setLeft(600); setNotes(""); setSc({}); };
  const avg = JURY_GRILLE.length ? Math.round((Object.values(sc).reduce((a, b) => a + b, 0) / JURY_GRILLE.length) * 10) / 10 : 0;
  const finish = () => {
    setPr((x) => ({ ...x, jury: [{ id: uidS(), at: Date.now(), sujet: sujet!.t, scores: sc, avg }, ...x.jury] }));
    log("participant", `Socrate Academy · ${learner.first} ${learner.last} a passé un jury blanc (« ${sujet!.t} », ${avg}/4)`, "#academy-evaluations");
    setPhase("avis"); notify("Jury blanc enregistré.");
  };
  const days = nextWorkdays(6);
  const book = () => {
    if (!slot) return;
    const [d, h] = slot.split("|");
    const start = `${d}T${h.replace("h", ":")}:00`;
    const endH = String(Number(h.slice(0, 2)) + 1).padStart(2, "0") + h.slice(2).replace("h", ":");
    ics([{ title: "Jury blanc · Socrate Academy", start, end: `${d}T${endH}:00`, place: "Classe virtuelle Socrate Academy", detail: "Mise en situation tirée au sort, 10 minutes de préparation, 20 minutes de passage, 10 minutes de retour du jury." }], "jury-blanc-socrate-academy.ics");
    setPr((x) => ({ ...x, jury: x.jury.length ? [{ ...x.jury[0], slot: `${d} ${h}` }, ...x.jury.slice(1)] : [{ id: uidS(), at: Date.now(), sujet: "À tirer le jour J", scores: {}, avg: 0, slot: `${d} ${h}` }] }));
    log("participant", `Socrate Academy · ${learner.first} ${learner.last} a réservé un jury blanc le ${frShort(d)} à ${h}`, "#academy-evaluations");
    notify("Jury blanc réservé · invitation ajoutée au calendrier.");
  };
  const COMMENT = ["", "À construire : revoyez la leçon correspondante avec votre coach.", "En progrès : la structure est là, il manque la précision.", "Solide : quelques détails à polir.", "Remarquable : un niveau de Maison."];
  return (
    <section className="sa-jury">
      <AcHead kicker={`Jury blanc · ${ready}/${total} blocs validés`} title="Le jury blanc">Une mise en situation tirée au sort, dix minutes de préparation, un passage, une grille. Entraînez-vous ici, puis réservez un jury blanc en direct avec l'équipe pédagogique.</AcHead>
      <div className="sa-jury-grid">
        <div className="card sa-jury-run">
          {!sujet ? (
            <div className="sa-jury-start"><Picto name="comite" size={56} draw /><p className="muted">Le sujet est tiré au sort parmi {JURY_SUJETS.length} mises en situation du référentiel.</p><Button onClick={draw} icon={<Glyph.arrow />}>Tirer un sujet</Button></div>
          ) : (
            <>
              <div className="sa-jury-sujet"><span className="eyebrow">Sujet tiré au sort</span><h3>{sujet.t}</h3><p>{sujet.d}</p></div>
              {phase === "prep" && <div className="sa-jury-prep"><span className="sa-chrono" aria-live="polite">{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</span><textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Votre plan : accueil, découverte, présentation, conclusion…" aria-label="Notes de préparation" /><div className="row end"><button type="button" className="link" onClick={draw}>Autre sujet</button><Button onClick={() => setPhase("passage")} icon={<Glyph.arrow />}>Je suis prêt·e</Button></div></div>}
              {phase === "passage" && <div className="sa-jury-prep"><p className="muted">Jouez la scène à voix haute, devant un miroir ou un proche, en suivant votre plan. Prenez le temps qu'il faut, puis évaluez-vous honnêtement.</p>{notes && <blockquote className="sa-quote">{notes}</blockquote>}<div className="row end"><Button onClick={() => setPhase("grille")} icon={<Glyph.arrow />}>Passer à la grille</Button></div></div>}
              {phase === "grille" && (
                <div className="sa-grille">
                  {JURY_GRILLE.map((g) => (
                    <div key={g.id} className="sa-crit"><div><b>{g.t}</b><span className="muted small">{g.d}</span></div><div className="sa-dots">{[1, 2, 3, 4].map((n) => <button key={n} type="button" className={(sc[g.id] ?? 0) >= n ? "on" : ""} aria-label={`${g.t} : ${n} sur 4`} onClick={() => setSc((x) => ({ ...x, [g.id]: n }))}>{n}</button>)}</div></div>
                  ))}
                  <div className="row end"><Button onClick={finish} disabled={Object.keys(sc).length < JURY_GRILLE.length} icon={<Glyph.check />}>Recevoir l'avis du jury</Button></div>
                </div>
              )}
              {phase === "avis" && (
                <div className="sa-avis">
                  <Anneau value={Math.round((avg / 4) * 100)} size={110} tone="latte"><b>{avg}</b><small>/4</small></Anneau>
                  <ul>{JURY_GRILLE.map((g) => <li key={g.id}><b>{g.t}</b><span>{COMMENT[sc[g.id] ?? 0]}</span></li>)}</ul>
                  <div className="row center"><Button variant="ghost" onClick={draw}>Nouveau sujet</Button></div>
                </div>
              )}
            </>
          )}
        </div>
        <div className="card sa-jury-book">
          <h3>Réserver un jury blanc en direct</h3>
          <p className="muted small">Quarante minutes en classe virtuelle avec deux membres de l'équipe pédagogique.</p>
          <div className="sa-slots">{days.flatMap((d) => ["10h00", "17h30"].map((h) => { const v = `${iso(d)}|${h}`; return <button key={v} type="button" className={"chip" + (slot === v ? " on" : "")} onClick={() => setSlot(v)}>{d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · {h}</button>; }))}</div>
          <Button onClick={book} disabled={!slot} icon={<Glyph.today />}>Réserver et ajouter au calendrier</Button>
          {pr.jury.length > 0 && (<><Filet kind="perles" /><div className="lbl">Mes jurys blancs</div><ul className="sa-hist">{pr.jury.slice(0, 5).map((j) => <li key={j.id}><span>{j.sujet}</span><span className="muted small">{j.slot ? "Réservé · " + j.slot : new Date(j.at).toLocaleDateString("fr-FR")}{j.avg ? ` · ${j.avg}/4` : ""}</span></li>)}</ul></>)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Le certificat ---------- */

export function Certificat() {
  const { learner, pr, setPr } = useLearner();
  const { log, notify } = useStore();
  const p = parcoursById(learner.parcours);
  const blocs = BLOCS.filter((b) => p.blocs.includes(b.id));
  const evOk = blocs.every((b) => (pr.evals[b.id]?.score ?? 0) >= PASS);
  const juryOk = pr.jury.some((j) => j.avg >= 2.5);
  const crit = [
    ...blocs.map((b) => ({ t: `Bloc ${b.n} · ${b.title}`, ok: (pr.evals[b.id]?.score ?? 0) >= PASS, href: "#academy-evaluations" })),
    { t: "Jury blanc passé (2,5 / 4 au moins)", ok: juryOk, href: "#academy-evaluations" },
  ];
  const ready = evOk && juryOk;
  const [portal, print] = usePrint(`Certificat ${learner.first} ${learner.last}`, true);
  const deliver = () => {
    const no = "SA-" + new Date().getFullYear() + "-" + String(Math.floor(Math.random() * 90000) + 10000);
    setPr((x) => ({ ...x, cert: { no, at: Date.now() } }));
    log("participant", `Socrate Academy · certificat délivré à ${learner.first} ${learner.last} (${p.title}, n° ${no})`, "#academy-certificat");
    notify("Certificat délivré · n° " + no);
  };
  const sheet = <CertSheet name={`${learner.first} ${learner.last}`} title={p.title} cert={p.cert} hours={p.hours} blocs={blocs} no={pr.cert?.no ?? "APERÇU"} at={pr.cert?.at ?? Date.now()} />;
  return (
    <>
      <AcHead kicker="Certification" title="Mon certificat" aside={<div className="row">{pr.cert ? <Button onClick={() => print(sheet)} icon={<Glyph.documents />}>Imprimer ou enregistrer en PDF</Button> : ready ? <Button onClick={deliver} icon={<Glyph.seal />}>Obtenir mon certificat</Button> : <Button variant="ghost" onClick={() => print(sheet)}>Imprimer l'aperçu</Button>}</div>}>
        {pr.cert ? `Délivré le ${new Date(pr.cert.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.` : "Il se délivre quand tous les blocs sont validés et le jury blanc passé."}
      </AcHead>
      {!pr.cert && <ul className="sa-crit-list">{crit.map((c) => <li key={c.t} className={c.ok ? "ok" : ""}><span className="sa-tick">{c.ok ? <Glyph.check /> : null}</span><span>{c.t}</span>{!c.ok && <a className="link" href={c.href}>Y aller</a>}</li>)}</ul>}
      <motion.div className={"sa-cert-wrap" + (pr.cert ? "" : " is-preview")} initial={{ opacity: 0, y: 24, rotate: -0.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1.1, ease }}>{sheet}</motion.div>
      {portal}
    </>
  );
}

function CertSheet({ name, title, cert, hours, blocs, no, at }: { name: string; title: string; cert: string; hours: number; blocs: Bloc[]; no: string; at: number }) {
  return (
    <article className="sa-cert">
      <div className="sa-cert-in">
        <div className="sa-cert-top"><Wordmark width={130} /><span>N° {no}</span></div>
        <div className="sa-cert-kind">Socrate Academy · Certificat</div>
        <p className="sa-cert-small">décerné à</p>
        <div className="sa-cert-name">{name}</div>
        <p className="sa-cert-text">pour avoir suivi le parcours <b>« {title} »</b> ({hours} heures) et validé les blocs de compétences suivants :</p>
        <ul className="sa-cert-blocs">{blocs.map((b) => <li key={b.id}><span>{b.n}</span>{b.title}</li>)}</ul>
        <div className="sa-cert-foot">
          <div><span>Fait à Paris, le {new Date(at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span><span className="sa-cert-sign">Hélène Variot</span><span>Directrice pédagogique</span></div>
          <Cachet initials="SA" text="SOCRATE ACADEMY · L'ÉCOLE DU LUXE · " size={110} tone="latte" date={new Date(at).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })} />
        </div>
        <p className="sa-cert-legal">{cert} · document de démonstration, organisme, intervenants et références fictifs.</p>
      </div>
    </article>
  );
}

export type { LearnerId };
