import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { Book, Glyph, Hourglass, Laurel, Medal } from "../components/Illus";
import { QuestionView, Source, TYPE_LABEL, bare } from "../components/QuizKit";
import { Button, ease } from "../components/UI";
import { QUIZZES, type Quiz } from "../lib/content";
import { go } from "../lib/router";

/* Les quiz en solo : choisis un quiz, joue-le, retrouve tes points et les sources. */

const ILL = [Book, Medal, Hourglass];

export function QuizHome() {
  return (
    <div className="solo">
      <header className="solo-top"><a href="#"><Wordmark width={108} /></a><span className="muted">Quiz Culture Luxe</span></header>
      <div className="solo-hero">
        <div className="eyebrow">Tirés de la formation Culture Luxe</div>
        <h1><Lettrine>Trois</Lettrine> quiz, cinq mécaniques</h1>
        <p className="lead">Choix, vrai ou faux, remise en ordre, association, estimation. Chaque réponse révèle l'anecdote et sa source. À faire seul sur son téléphone, ou en direct, projeté dans la salle.</p>
      </div>
      <div className="quiz-cards">
        {QUIZZES.map((q, i) => {
          const Ill = ILL[i % ILL.length];
          const types = [...new Set(q.questions.map((x) => x.type))];
          return (
            <motion.div key={q.id} className="quiz-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15 + i * 0.1, ease }}>
              <div className="quiz-card-ill"><Ill play={false} /></div>
              <div className="eyebrow">{q.theme}</div>
              <h3>{q.title}</h3>
              <div className="quiz-types">{types.map((t) => <span key={t}>{TYPE_LABEL[t]}</span>)}</div>
              <div className="row">
                <Button onClick={() => go("quiz", q.id)} icon={<Glyph.arrow />}>Jouer · {q.questions.length} questions</Button>
                <a className="link" href={"#live-" + q.id}>Projeter en live</a>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function QuizPlay({ id }: { id: string }) {
  const quiz = QUIZZES.find((q) => q.id === id);
  const [i, setI] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  if (!quiz) return <QuizHome />;
  const q = quiz.questions[i];
  const answered = scores.length > i;
  const total = scores.reduce((a, b) => a + b, 0);
  const end = i >= quiz.questions.length;
  return (
    <div className="solo">
      <header className="solo-top">
        <a href="#quiz" className="row small"><Glyph.back /> Les quiz</a>
        <div className="solo-progress" aria-label={`Question ${Math.min(i + 1, quiz.questions.length)} sur ${quiz.questions.length}`}>
          {quiz.questions.map((_, k) => <span key={k} className={k < scores.length ? (scores[k] >= 70 ? "ok" : "ko") : k === i ? "now" : ""} />)}
        </div>
        <motion.b className="solo-score" key={total} initial={{ scale: 1.3 }} animate={{ scale: 1 }}>{total} pts</motion.b>
      </header>
      <AnimatePresence mode="wait">
        {!end ? (
          <motion.div key={i} className="solo-q" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.6, ease }}>
            <div className="eyebrow">{quiz.title} · {i + 1} / {quiz.questions.length}</div>
            <QuestionView q={q} seed={i + 7} onDone={(s) => setScores((a) => [...a, s])} />
            {answered && (
              <motion.div className="row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <Button onClick={() => setI(i + 1)} icon={<Glyph.arrow />}>{i === quiz.questions.length - 1 ? "Voir mon résultat" : "Question suivante"}</Button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <Result key="r" quiz={quiz} scores={scores} onAgain={() => { setI(0); setScores([]); }} />
        )}
      </AnimatePresence>
    </div>
  );
}

function Result({ quiz, scores, onAgain }: { quiz: Quiz; scores: number[]; onAgain: () => void }) {
  const total = scores.reduce((a, b) => a + b, 0);
  const max = quiz.questions.length * 100;
  const pct = Math.round((total / max) * 100);
  const title = pct >= 80 ? "Esprit Socrate" : pct >= 55 ? "Fine connaisseuse" : "Belle curiosité";
  return (
    <motion.div className="result" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
      <div className="result-medal">
        <div className="result-laurel"><Laurel /></div>
        <motion.b initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}>{pct}%</motion.b>
      </div>
      <h1><Lettrine>{title}</Lettrine></h1>
      <p className="lead">{total} points sur {max}. Les réponses et leurs sources restent dans votre espace, à relire avant un rendez-vous client.</p>
      <ol className="recap">
        {quiz.questions.map((q, k) => (
          <motion.li key={k} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + k * 0.06, duration: 0.5 }}>
            <span className={"recap-dot" + (scores[k] >= 70 ? " ok" : "")}>{scores[k] >= 70 ? <Glyph.check /> : k + 1}</span>
            <div><b>{q.type === "order" ? q.q : bare(q.q)}</b><Source s={q.source} /></div>
            <em>+{scores[k]}</em>
          </motion.li>
        ))}
      </ol>
      <div className="row center">
        <Button onClick={onAgain} icon={<Glyph.arrow />}>Rejouer</Button>
        <a className="link" href="#participant-classement">Voir le classement</a>
      </div>
    </motion.div>
  );
}

/* ---------- Mode live : l'écran projeté par le formateur ---------- */

const CROWD = ["Camille", "Julie", "Thomas", "Léa", "Hugo", "Sarah", "Inès", "Paul", "Nora", "Adèle", "Victor", "Mila"];
type Phase = "lobby" | "question" | "reveal" | "board" | "end";

export function Live({ id }: { id: string }) {
  const quiz = QUIZZES.find((q) => q.id === id) ?? QUIZZES[0];
  const [phase, setPhase] = useState<Phase>("lobby");
  const [i, setI] = useState(0);
  const [joined, setJoined] = useState(0);
  const [left, setLeft] = useState(20);
  const [answers, setAnswers] = useState(0);
  const [pts, setPts] = useState<Record<string, number>>(() => Object.fromEntries(CROWD.map((n) => [n, 0])));
  const q = quiz.questions[i];

  useEffect(() => {
    if (phase !== "lobby" || joined >= CROWD.length) return;
    const t = setTimeout(() => setJoined((j) => j + 1), 380 + Math.random() * 500);
    return () => clearTimeout(t);
  }, [phase, joined]);
  useEffect(() => {
    if (phase !== "question") return;
    if (left <= 0 || answers >= CROWD.length) { const t = setTimeout(() => setPhase("reveal"), 600); return () => clearTimeout(t); }
    const t = setTimeout(() => { setLeft((l) => l - 1); setAnswers((a) => Math.min(CROWD.length, a + (Math.random() < 0.75 ? 1 : 0) + (left < 14 ? 1 : 0))); }, 700);
    return () => clearTimeout(t);
  }, [phase, left, answers]);

  /* Répartition simulée des réponses : la bonne réponse l'emporte, le reste se partage. */
  const dist = useMemo(() => {
    const n = q.type === "choice" ? q.options.length : q.type === "truefalse" ? 2 : 0;
    if (!n) return [];
    const good = q.type === "choice" ? q.answer : q.type === "truefalse" ? (q.answer ? 0 : 1) : 0;
    const v = Array.from({ length: n }, (_, k) => (k === good ? 6 + (i % 3) : 1 + ((i + k) % 3)));
    const s = v.reduce((a, b) => a + b, 0);
    return v.map((x) => Math.round((x / s) * 100));
  }, [q, i]);

  const start = () => { setPhase("question"); setLeft(20); setAnswers(0); };
  const reveal = () => {
    setPts((p) => {
      const n = { ...p };
      CROWD.forEach((c, k) => { if ((k + i * 5) % 4 !== 0) n[c] += 400 + ((k * 137 + i * 61) % 600); });
      return n;
    });
    setPhase("board");
  };
  const next = () => {
    if (i + 1 >= quiz.questions.length) return setPhase("end");
    setI(i + 1); start();
  };
  const board = Object.entries(pts).sort((a, b) => b[1] - a[1]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== " " && e.key !== "ArrowRight") return;
      e.preventDefault();
      if (phase === "lobby") start(); else if (phase === "question") setPhase("reveal"); else if (phase === "reveal") reveal(); else if (phase === "board") next();
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  return (
    <div className="live">
      <header className="live-top">
        <Wordmark width={110} />
        <span className="live-title">{quiz.title}</span>
        <span className="live-code">Code <b>4821</b></span>
      </header>
      <AnimatePresence mode="wait">
        {phase === "lobby" && (
          <motion.section key="lobby" className="live-lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.7, ease }}>
            <div className="lobby-join">
              <Seal size={190} text="REJOIGNEZ LE QUIZ · SOCRATE INSTITUTE · " />
              <div>
                <div className="eyebrow">Sur votre téléphone</div>
                <h1>socrate.app<br /><span className="muted">code</span> 4821</h1>
                <p className="lead">Ou ouvrez votre espace participant : le quiz s'affiche tout seul.</p>
              </div>
            </div>
            <div className="lobby-crowd">
              <AnimatePresence>
                {CROWD.slice(0, joined).map((n) => (
                  <motion.span key={n} initial={{ opacity: 0, scale: 0.4, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}>{n}</motion.span>
                ))}
              </AnimatePresence>
            </div>
            <div className="row center"><span className="muted">{joined} / {CROWD.length} connectés</span><Button onClick={start} icon={<Glyph.arrow />}>Lancer le quiz</Button></div>
          </motion.section>
        )}

        {(phase === "question" || phase === "reveal") && (
          <motion.section key={"q" + i} className="live-q" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.7, ease }}>
            <div className="live-meta">
              <span>Question {i + 1} / {quiz.questions.length} · {TYPE_LABEL[q.type]}</span>
              <div className="live-timer"><motion.i animate={{ scaleX: left / 20 }} transition={{ duration: 0.7, ease: "linear" }} /><b>{phase === "question" ? left : "·"}</b></div>
              <span>{answers} réponses</span>
            </div>
            <h1 className="live-question">{q.q}</h1>
            {(q.type === "choice" || q.type === "truefalse") && (
              <div className="live-opts">
                {(q.type === "choice" ? q.options : ["Vrai", "Faux"]).map((o, k) => {
                  const good = q.type === "choice" ? k === q.answer : (k === 0) === q.answer;
                  return (
                    <div key={o} className={"live-opt" + (phase === "reveal" ? (good ? " good" : " dim") : "")}>
                      <span className="answer-k">{"ABCD"[k]}</span><span>{o}</span>
                      {phase === "reveal" && <motion.i className="live-bar" initial={{ scaleX: 0 }} animate={{ scaleX: dist[k] / 100 }} transition={{ duration: 1.1, ease }} />}
                      {phase === "reveal" && <b>{dist[k]}%</b>}
                    </div>
                  );
                })}
              </div>
            )}
            {q.type === "order" && (
              <div className="live-list">{(phase === "reveal" ? q.items : [...q.items].reverse().map(bare)).map((x, k) => <motion.span key={x} layout transition={{ duration: 0.8, ease }}>{phase === "reveal" && <em>{k + 1}</em>}{x}</motion.span>)}</div>
            )}
            {q.type === "match" && (
              <div className="live-pairs">{q.pairs.map((p) => <div key={p[0]}><span>{p[0]}</span><motion.i animate={{ scaleX: phase === "reveal" ? 1 : 0 }} transition={{ duration: 0.8, ease }} /><span className={phase === "reveal" ? "" : "hidden"}>{p[1]}</span></div>)}</div>
            )}
            {q.type === "estimate" && (
              <div className="live-est">
                <div className="est-scale"><span>{q.min}</span><span>{q.max}</span></div>
                <div className="live-est-track">
                  {CROWD.map((c, k) => <motion.i key={c} style={{ left: `${Math.min(96, Math.max(2, ((q.answer - q.min) / (q.max - q.min)) * 100 + ((k * 37) % 30) - 15))}%` }} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: k < answers ? 1 : 0 }} />)}
                  {phase === "reveal" && <motion.b style={{ left: ((q.answer - q.min) / (q.max - q.min)) * 100 + "%" }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}>{q.answer.toLocaleString("fr-FR")} {q.unit}</motion.b>}
                </div>
              </div>
            )}
            {phase === "reveal" && (
              <motion.div className="live-fact" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }}>
                <p>{q.fact}</p><Source s={q.source} />
              </motion.div>
            )}
            <div className="row center">
              {phase === "question" ? <Button variant="ghost" onClick={() => setPhase("reveal")}>Révéler la réponse</Button> : <Button onClick={reveal} icon={<Glyph.arrow />}>Classement</Button>}
            </div>
          </motion.section>
        )}

        {(phase === "board" || phase === "end") && (
          <motion.section key={"b" + i + phase} className="live-board" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <h1><Lettrine>{phase === "end" ? "Podium" : "Classement"}</Lettrine></h1>
            <ol>
              {board.slice(0, phase === "end" ? 3 : 6).map(([n, p], k) => (
                <motion.li key={n} layout transition={{ duration: 0.9, ease }} className={k === 0 ? "first" : ""}>
                  <span>{k + 1}</span><b>{n}</b>
                  <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: p / (board[0][1] || 1) }} transition={{ duration: 1.2, ease, delay: 0.2 + k * 0.08 }} />
                  <em>{p.toLocaleString("fr-FR")}</em>
                </motion.li>
              ))}
            </ol>
            <div className="row center">
              {phase === "board" ? <Button onClick={next} icon={<Glyph.arrow />}>{i + 1 >= quiz.questions.length ? "Podium final" : "Question suivante"}</Button> : <Button onClick={() => go("participant", "classement")} icon={<Glyph.arrow />}>Envoyer les résultats aux participants</Button>}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      <footer className="live-foot muted small">Espace ou flèche droite pour avancer · les réponses de la salle sont simulées dans la démo</footer>
    </div>
  );
}
