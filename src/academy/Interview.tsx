import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Facade, Glyph } from "../components/Illus";
import { Button, Tag, ease } from "../components/UI";
import { useStore } from "../lib/store";
import { DREAM_HOUSES } from "../screens/academy-content";
import { CRITERIA, INTERVIEW_QS, ROLES, type IQ } from "./content";
import { AcHead } from "./kit";
import { download, uid, useAcad } from "./state";

/* Le simulateur d'entretien en Maison : questions tirées au sort, chrono, réponse écrite ou vocale, grille d'auto-évaluation. */

type Phase = "setup" | "draw" | "q" | "grid" | "done";
interface Ans { text: string; audio?: string; secs: number }
const LEVELS = ["À travailler", "En progrès", "Solide", "Remarquable"];

function shuffle<T>(a: T[]) { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
const canRecord = () => typeof window !== "undefined" && typeof (window as any).MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

export default function Interview() {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const [phase, setPhase] = useState<Phase>("setup");
  const [maison, setMaison] = useState(s.cv.dreams[0] ?? DREAM_HOUSES[0]);
  const [role, setRole] = useState(ROLES[0]);
  const [n, setN] = useState(5);
  const [limit, setLimit] = useState(120);
  const [mode, setMode] = useState<"ecrit" | "vocal">("ecrit");
  const [qs, setQs] = useState<IQ[]>([]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Ans>>({});
  const [scores, setScores] = useState<Record<string, number>>({});
  const [startAt, setStartAt] = useState(0);
  const [result, setResult] = useState<{ avg: number; minutes: number } | null>(null);

  const start = () => {
    setQs(shuffle(INTERVIEW_QS).slice(0, n));
    setAnswers({}); setScores({}); setI(0); setResult(null);
    setPhase("draw");
    setTimeout(() => { setPhase("q"); setStartAt(Date.now()); }, 2200);
  };
  const reroll = () => {
    const used = new Set(qs.map((q) => q.id));
    const pool = INTERVIEW_QS.filter((q) => !used.has(q.id));
    if (!pool.length) return;
    const nq = pool[Math.floor(Math.random() * pool.length)];
    setQs((x) => x.map((q, k) => (k === i ? nq : q)));
  };
  const save = (a: Ans) => setAnswers((x) => ({ ...x, [qs[i].id]: a }));
  const next = () => (i < qs.length - 1 ? setI(i + 1) : setPhase("grid"));

  const finish = () => {
    const vals = CRITERIA.map((c) => scores[c.id] ?? 0);
    const avg = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
    const minutes = Math.max(1, Math.round((Date.now() - startAt) / 60000));
    setS((x) => ({ ...x, interviews: [{ id: uid(), at: Date.now(), maison, role, n: qs.length, scores, avg, minutes }, ...x.interviews].slice(0, 20) }));
    log("participant", `Socrate Academy · ${s.cv.first} ${s.cv.last} a passé une simulation d'entretien (${maison}, ${qs.length} questions, ${avg}/4)`, "#academy-entretien");
    notify("Simulation enregistrée dans votre historique.");
    setResult({ avg, minutes });
    setPhase("done");
  };

  const debrief = () => {
    const lines = [
      `SOCRATE ACADEMY · Simulation d'entretien`, `${maison} · ${role}`, `${new Date().toLocaleDateString("fr-FR", { dateStyle: "long" })}`, "",
      ...qs.flatMap((q, k) => [`${k + 1}. ${q.q}`, `   Ce que l'on cherche : ${q.look}`, `   Ma réponse (${mmss(answers[q.id]?.secs ?? 0)}) : ${answers[q.id]?.audio ? "[réponse orale enregistrée] " : ""}${answers[q.id]?.text || "—"}`, ""]),
      "Auto-évaluation", ...CRITERIA.map((c) => `- ${c.label} : ${LEVELS[(scores[c.id] ?? 1) - 1]} (${scores[c.id] ?? "—"}/4)`),
      "", `Moyenne : ${result?.avg ?? "—"}/4`,
    ];
    download(`Entretien ${maison} ${new Date().toISOString().slice(0, 10)}.txt`, lines.join("\n"));
  };

  const best = s.interviews.length ? Math.max(...s.interviews.map((x) => x.avg)) : 0;

  return (
    <div className="ac-int">
      <AcHead kicker="Se préparer" title="Simulateur d'entretien" aside={<span className="ac-head-ill"><Facade play={false} /></span>}>
        Des questions tirées au sort, comme en Maison. Un chrono, une réponse écrite ou à voix haute, puis votre propre regard sur la prestation.
      </AcHead>

      <AnimatePresence mode="wait">
        {phase === "setup" && (
          <motion.div key="setup" className="ac-int-setup" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease }}>
            <div className="card ac-int-form">
              <label className="mini-field">La Maison qui vous reçoit
                <select value={maison} onChange={(e) => setMaison(e.target.value)}>{[...new Set([...s.cv.dreams, ...DREAM_HOUSES])].map((h) => <option key={h}>{h}</option>)}</select>
              </label>
              <label className="mini-field">Le poste
                <select value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
              </label>
              <div className="lbl">Nombre de questions</div>
              <div className="chips">{[3, 5, 8].map((x) => <button key={x} type="button" className={"chip" + (n === x ? " on" : "")} onClick={() => setN(x)}>{x} questions</button>)}</div>
              <div className="lbl">Temps par réponse</div>
              <div className="chips">{[60, 120, 180].map((x) => <button key={x} type="button" className={"chip" + (limit === x ? " on" : "")} onClick={() => setLimit(x)}>{x / 60} min</button>)}</div>
              <div className="lbl">Répondre</div>
              <div className="chips">
                <button type="button" className={"chip" + (mode === "ecrit" ? " on" : "")} onClick={() => setMode("ecrit")}>Par écrit</button>
                <button type="button" className={"chip" + (mode === "vocal" ? " on" : "")} onClick={() => setMode("vocal")}>À voix haute{canRecord() ? "" : " (non disponible ici)"}</button>
              </div>
              {mode === "vocal" && !canRecord() && <p className="muted small">L'enregistrement n'est pas disponible dans ce navigateur : vous pourrez répondre à voix haute et noter l'essentiel par écrit.</p>}
              <div className="row end"><Button onClick={start} icon={<Glyph.arrow />}>Tirer les questions au sort</Button></div>
            </div>
            <div className="card ac-int-hist">
              <h3>Mon historique</h3>
              {s.interviews.length === 0 ? <p className="muted small">Aucune simulation pour l'instant. Trois simulations à 3 sur 4 ou plus ouvrent le certificat « Prêt(e) pour l'entretien ».</p> : (
                <>
                  <Spark vals={[...s.interviews].reverse().map((x) => x.avg)} />
                  <ul className="ac-int-list">
                    {s.interviews.slice(0, 6).map((x) => (
                      <li key={x.id}><span><b>{x.maison}</b><span className="muted small">{x.role} · {x.n} questions · {x.minutes} min · {new Date(x.at).toLocaleDateString("fr-FR")}</span></span><Tag tone={x.avg >= 3 ? "ok" : "latte"}>{x.avg}/4</Tag></li>
                    ))}
                  </ul>
                  <p className="muted small">Meilleure note : {best}/4 · {s.interviews.length} simulation{s.interviews.length > 1 ? "s" : ""}</p>
                </>
              )}
            </div>
          </motion.div>
        )}

        {phase === "draw" && (
          <motion.div key="draw" className="ac-draw" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <div className="ac-draw-deck">
              {qs.map((q, k) => (
                <motion.span key={q.id} className="ac-draw-card" initial={{ rotate: 0, x: 0, y: 0 }} animate={{ rotate: (k - qs.length / 2) * 7, x: (k - qs.length / 2) * 26, y: [0, -30, Math.abs(k - qs.length / 2) * 6] }} transition={{ duration: 1.4, delay: 0.2 + k * 0.08, ease }}>
                  <i>{q.cat}</i><b>?</b>
                </motion.span>
              ))}
            </div>
            <p className="muted">{maison} · {role}<br />Les questions sont tirées au sort…</p>
          </motion.div>
        )}

        {phase === "q" && qs[i] && (
          <QuestionStep key={qs[i].id + i} q={qs[i]} idx={i} total={qs.length} limit={limit} mode={mode} maison={maison}
            prev={answers[qs[i].id]} onSave={save} onNext={next} onReroll={reroll} />
        )}

        {phase === "grid" && (
          <motion.div key="grid" className="card ac-grid" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
            <h3>Votre regard sur la prestation</h3>
            <p className="muted small">Soyez exigeant(e) mais juste. Relisez ou réécoutez vos réponses si besoin : elles sont juste en dessous.</p>
            <div className="ac-grid-rows">
              {CRITERIA.map((c) => (
                <div key={c.id} className="ac-grid-row">
                  <div><b>{c.label}</b><span className="muted small">{c.hint}</span></div>
                  <div className="ac-scale" role="radiogroup" aria-label={c.label}>
                    {LEVELS.map((l, k) => (
                      <button key={l} type="button" role="radio" aria-checked={scores[c.id] === k + 1} className={scores[c.id] === k + 1 ? "on" : ""} onClick={() => setScores((x) => ({ ...x, [c.id]: k + 1 }))}>
                        <i>{k + 1}</i><span>{l}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <details className="ac-recap">
              <summary>Relire mes réponses</summary>
              {qs.map((q, k) => <div key={q.id} className="ac-recap-item"><b>{k + 1}. {q.q}</b>{answers[q.id]?.audio && <audio controls src={answers[q.id].audio} />}<p className="muted small">{answers[q.id]?.text || "Pas de réponse écrite."}</p></div>)}
            </details>
            <div className="row end">
              <span className="muted small">{Object.keys(scores).length} critère{Object.keys(scores).length > 1 ? "s" : ""} sur {CRITERIA.length}</span>
              <Button disabled={Object.keys(scores).length < CRITERIA.length} onClick={finish} icon={<Glyph.check />}>Enregistrer ma simulation</Button>
            </div>
          </motion.div>
        )}

        {phase === "done" && result && (
          <motion.div key="done" className="card ac-done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease }}>
            <div className="ac-done-score"><b>{result.avg}</b><span>/ 4</span></div>
            <h3>{result.avg >= 3 ? "Une prestation solide." : result.avg >= 2 ? "Une bonne base, à affiner." : "Un premier essai, c'est le plus difficile."}</h3>
            {(() => { const weak = [...CRITERIA].sort((a, b) => (scores[a.id] ?? 0) - (scores[b.id] ?? 0))[0]; return <p className="muted">À travailler en priorité : <b>{weak.label.toLowerCase()}</b>. {weak.hint}</p>; })()}
            <p className="muted small">{qs.length} questions en {result.minutes} min · {maison}</p>
            <div className="row center">
              <button type="button" className="link" onClick={debrief}>Télécharger le compte rendu</button>
              <Button variant="ghost" onClick={() => setPhase("setup")}>Historique</Button>
              <Button onClick={start} icon={<Glyph.arrow />}>Nouvelle simulation</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function QuestionStep({ q, idx, total, limit, mode, maison, prev, onSave, onNext, onReroll }: {
  q: IQ; idx: number; total: number; limit: number; mode: "ecrit" | "vocal"; maison: string; prev?: Ans;
  onSave: (a: Ans) => void; onNext: () => void; onReroll: () => void;
}) {
  const [text, setText] = useState(prev?.text ?? "");
  const [left, setLeft] = useState(limit);
  const [running, setRunning] = useState(true);
  const [hint, setHint] = useState(false);
  const [rec, setRec] = useState<"idle" | "rec" | "done" | "denied">(prev?.audio ? "done" : "idle");
  const [audio, setAudio] = useState<string | undefined>(prev?.audio);
  const mr = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => {
    if (!running) return;
    const t0 = Date.now() - (limit - left) * 1000;
    const id = setInterval(() => {
      const l = limit - Math.floor((Date.now() - t0) / 1000);
      setLeft(l);
      if (l <= 0) { setRunning(false); if (mr.current?.state === "recording") mr.current.stop(); }
    }, 250);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => () => { if (mr.current?.state === "recording") mr.current.stop(); }, []);

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); const url = URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType || "audio/webm" })); setAudio(url); setRec("done"); };
      r.start(); mr.current = r; setRec("rec"); setRunning(true);
    } catch { setRec("denied"); }
  };
  const stopRec = () => mr.current?.state === "recording" && mr.current.stop();

  const secs = limit - Math.max(0, left);
  const go = () => { stopRec(); onSave({ text, audio, secs }); onNext(); };
  const pct = Math.max(0, left) / limit;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <motion.div className="ac-q" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.55, ease }}>
      <div className="ac-q-top">
        <span className="eyebrow">Question {idx + 1} sur {total} · {q.cat}</span>
        <span className="acad-dots">{Array.from({ length: total }, (_, k) => <i key={k} className={k < idx ? "done" : k === idx ? "now" : ""} />)}</span>
      </div>
      <div className="ac-q-body">
        <div className="ac-q-main">
          <p className="ac-q-who">Le recruteur de {maison} vous demande :</p>
          <h3 className="ac-q-text">« {q.q} »</h3>
          {mode === "vocal" && canRecord() && (
            <div className="ac-rec">
              {rec === "idle" && <Button variant="latte" onClick={startRec}>Enregistrer ma réponse</Button>}
              {rec === "rec" && <button type="button" className="ac-rec-on" onClick={stopRec}><span className="ac-rec-dot" />Enregistrement… Arrêter</button>}
              {rec === "done" && audio && <><audio controls src={audio} /><button type="button" className="link" onClick={() => { setAudio(undefined); setRec("idle"); }}>Recommencer</button><a className="link" href={audio} download={`reponse-${idx + 1}.webm`}>Télécharger</a></>}
              {rec === "denied" && <p className="muted small">Le micro n'a pas été autorisé. Répondez à voix haute et notez l'essentiel ci-dessous.</p>}
            </div>
          )}
          <label className="mini-field ac-q-area">{mode === "vocal" ? "Notes (facultatif)" : "Votre réponse"}
            <textarea rows={mode === "vocal" ? 3 : 7} value={text} onChange={(e) => setText(e.target.value)} placeholder="Situation, action, résultat…" />
          </label>
          <div className="ac-q-meta muted small"><span>{words} mot{words > 1 ? "s" : ""}</span>{words > 0 && words < 40 && mode === "ecrit" && <span>Développez avec un exemple vécu.</span>}</div>
        </div>
        <aside className="ac-q-side">
          <div className={"ac-clock" + (left <= 15 ? " late" : "")} aria-live="off">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx={50} cy={50} r={44} fill="none" stroke="var(--clatte)" strokeWidth={3} />
              <circle cx={50} cy={50} r={44} fill="none" stroke="var(--ink)" strokeWidth={3} pathLength={100} strokeDasharray={`${pct * 100} 100`} transform="rotate(-90 50 50)" style={{ transition: "stroke-dasharray .3s linear" }} />
            </svg>
            <b>{left > 0 ? mmss(left) : "Temps écoulé"}</b>
          </div>
          <div className="ac-q-ctrl">
            <button type="button" className="link" onClick={() => setRunning((r) => !r)} disabled={left <= 0}>{running ? "Pause" : "Reprendre"}</button>
            <button type="button" className="link" onClick={() => { setLeft(limit); setRunning(true); }}>Remettre à zéro</button>
          </div>
          <button type="button" className={"ac-hint" + (hint ? " on" : "")} onClick={() => setHint(!hint)} aria-expanded={hint}>Ce que cherche le recruteur</button>
          <AnimatePresence>{hint && <motion.p className="ac-hint-text" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease }}>{q.look}</motion.p>}</AnimatePresence>
        </aside>
      </div>
      <div className="row end ac-q-foot">
        <button type="button" className="link" onClick={onReroll}>Tirer une autre question</button>
        <Button onClick={go} icon={<Glyph.arrow />}>{idx < total - 1 ? "Question suivante" : "M'évaluer"}</Button>
      </div>
    </motion.div>
  );
}

function Spark({ vals }: { vals: number[] }) {
  const w = 240, h = 56;
  const pts = vals.map((v, k) => [vals.length === 1 ? w / 2 : (k / (vals.length - 1)) * (w - 12) + 6, h - 6 - ((v - 1) / 3) * (h - 12)]);
  return (
    <svg className="ac-spark" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Évolution des notes">
      <path d={`M6 ${h - 6 - (2 / 3) * (h - 12)}H${w - 6}`} stroke="var(--latte)" strokeDasharray="3 4" />
      <motion.path d={pts.map((p, k) => (k ? "L" : "M") + p.join(" ")).join("")} fill="none" stroke="var(--ink)" strokeWidth={1.4} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease }} />
      {pts.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={3} fill="var(--sand)" stroke="var(--ink)" />)}
    </svg>
  );
}
