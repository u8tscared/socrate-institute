import { AnimatePresence, animate, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { Bag, Book, Glyph, Hourglass, Laurel, Medal, Quill } from "../components/Illus";
import { Source, bare } from "../components/QuizKit";
import { Art, BadgeMark, QuestionPlusView, TYPE_LABEL2 } from "../components/Quiz2Kit";
import { Button, Tabs, ease } from "../components/UI";
import { QUIZ_BANK, type QuestionPlus, type QuizPlus } from "../lib/content";
import { BADGES, GOOD, byMaison, individuals, recordRun, resetProgress, streakBonus, useProgress, type Badge, type Run } from "../lib/quiz2";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import "../styles/quiz2.css";
import { readHost } from "../live/host";
import { QrCode } from "../live/kit";
import { roomUrl } from "../live/protocol";

/* Les quiz Culture Luxe : une banque par journée, trois niveaux, sept mécaniques,
   des badges qui restent, la revanche sur ses erreurs, un classement par Maison. */

const ILL = [Book, Medal, Hourglass, Quill, Bag];
const LEVELS = ["Découverte", "Confirmé", "Expert"] as const;
const WORDS: Record<number, string> = { 3: "trois", 4: "quatre", 5: "cinq", 6: "six", 7: "sept", 8: "huit", 9: "neuf", 10: "dix", 11: "onze", 12: "douze" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const qText = (q: QuestionPlus) => (q.type === "order" ? q.q : bare(q.q));

/* La personne qui joue : la participante de la démo (fictive), lue dans l'état partagé. */
function usePlayer() {
  const { maison } = useStore();
  const m = maison("verlaine");
  const me = m.participants.find((p) => p.id === "p1") ?? m.participants[0];
  return { first: me?.first ?? "Camille", full: me ? `${me.first} ${me.last}` : "Camille Martin", maison: m.name };
}

export function QuizHome() {
  const prog = useProgress();
  const { maisons, notify, log } = useStore();
  const player = usePlayer();
  const [day, setDay] = useState<"tout" | "1" | "2">("tout");
  const list = QUIZ_BANK.filter((q) => day === "tout" || String(q.day) === day);
  const owned = BADGES.filter((b) => prog.badges[b.id]);
  const ranks = byMaison(individuals(maisons, prog));
  const mechanics = new Set(QUIZ_BANK.flatMap((q) => q.questions.map((x) => x.type))).size;
  const total = QUIZ_BANK.reduce((a, q) => a + q.questions.length, 0);
  const wipe = () => {
    if (!confirm("Effacer vos scores, vos erreurs à rejouer et vos badges ?")) return;
    resetProgress();
    log("participant", `${player.first} a remis sa progression de quiz à zéro`, "#quiz");
    notify("Progression des quiz effacée");
  };

  return (
    <div className="solo">
      <header className="solo-top"><a href="#"><Wordmark width={108} /></a><a href="#participant-quiz" className="muted small">Mon espace participant</a></header>
      <div className="solo-hero">
        <div className="eyebrow">Tirés de la formation Culture Luxe</div>
        <h1><Lettrine>{cap(WORDS[QUIZ_BANK.length] ?? String(QUIZ_BANK.length))}</Lettrine> quiz, {WORDS[mechanics] ?? mechanics} mécaniques</h1>
        <p className="lead">{total} questions réparties sur les deux journées, de la découverte à l'expertise. Choix, vrai ou faux chronométré, chronologie, association, estimation, image à identifier. Chaque réponse révèle l'anecdote et sa source.</p>
      </div>

      <section className="q2-me">
        <div className="q2-me-id">
          <span className="avatar dark">{player.full.split(" ").map((x) => x[0]).join("")}</span>
          <div><b>{player.full}</b><span className="muted small">{player.maison}</span></div>
        </div>
        <div className="q2-kpis">
          <div><b>{Object.keys(prog.best).length}<small>/{QUIZ_BANK.length}</small></b><span>quiz joués</span></div>
          <div><b>{owned.length}<small>/{BADGES.length}</small></b><span>badges</span></div>
          <div><b>{prog.bestStreak}</b><span>meilleure série</span></div>
          <div><b>{Object.values(prog.wrong).reduce((a, w) => a + w.length, 0)}</b><span>erreurs à revoir</span></div>
        </div>
      </section>

      <div className="q2-filter">
        <Tabs<"tout" | "1" | "2"> value={day} onChange={setDay} layoutId="q2day" items={[{ id: "tout", label: "Toute la banque" }, { id: "1", label: "Jour 1" }, { id: "2", label: "Jour 2" }]} />
        <span className="muted small">Niveaux : {LEVELS.join(" · ")}</span>
      </div>

      <div className="quiz-cards q2-cards">
        {list.map((q, i) => {
          const Ill = ILL[QUIZ_BANK.indexOf(q) % ILL.length];
          const types = [...new Set(q.questions.map((x) => x.type))];
          const best = prog.best[q.id];
          const wrong = prog.wrong[q.id]?.length ?? 0;
          const pct = best ? Math.round((best.good / best.total) * 100) : 0;
          return (
            <motion.div key={q.id} layout className="quiz-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.06, ease }}>
              <div className="quiz-card-ill"><Ill /></div>
              <div className="q2-card-meta"><span>Jour {q.day}</span><span className={"q2-level l" + LEVELS.indexOf(q.level)}>{q.level}</span></div>
              <h3>{q.title}</h3>
              <p className="muted small">{q.theme}</p>
              <div className="quiz-types">{types.map((t) => <span key={t}>{TYPE_LABEL2[t]}</span>)}</div>
              <div className="q2-best">
                <div className="q2-best-bar"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: pct / 100 }} transition={{ duration: 1.1, ease, delay: 0.3 }} /></div>
                <span className="small">{best ? `Meilleur : ${best.good}/${best.total} · ${best.points} pts` : "Pas encore joué"}</span>
              </div>
              <div className="row">
                <Button onClick={() => go("quiz", q.id)} icon={<Glyph.arrow />}>{best ? "Rejouer" : "Jouer"} · {q.questions.length} questions</Button>
              </div>
              <div className="row q2-card-links">
                {wrong > 0 && <a className="link" href={"#quiz-revanche-" + q.id}>Rejouer mes erreurs ({wrong})</a>}
                <a className="link" href={"#live-" + q.id}>Projeter en live</a>
              </div>
            </motion.div>
          );
        })}
      </div>

      <section className="q2-section">
        <div className="section-head"><h2>Vos badges</h2><span className="muted small">{owned.length} débloqué{owned.length > 1 ? "s" : ""} sur {BADGES.length}, gardés dans ce navigateur</span></div>
        <div className="q2-badges">
          {BADGES.map((b, k) => (
            <div key={b.id} className={"q2-badge" + (prog.badges[b.id] ? " on" : "")}>
              <BadgeMark badge={b} on={!!prog.badges[b.id]} delay={k * 0.05} />
              <b>{b.label}</b><span>{b.desc}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="q2-section q2-two">
        <div>
          <div className="section-head"><h2>Classement des Maisons</h2></div>
          <ol className="q2-houses">
            {ranks.map((r, k) => (
              <li key={r.maison} className={r.maison === player.maison ? "me" : ""}>
                <span>{k + 1}</span><b>{r.maison}</b>
                <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: r.avg / (ranks[0]?.avg || 1) }} transition={{ duration: 1.1, ease, delay: k * 0.08 }} />
                <em>{r.avg.toLocaleString("fr-FR")} pts / pers.</em>
              </li>
            ))}
          </ol>
          <a className="link" href="#participant-classement">Classement individuel complet</a>
        </div>
        <div>
          <div className="section-head"><h2>Dernières parties</h2></div>
          {prog.runs.length === 0 ? <p className="muted">Vos parties apparaîtront ici, avec leur score et la série la plus longue.</p> : <RunList runs={prog.runs.slice(0, 6)} />}
          {prog.runs.length > 0 && <button type="button" className="link q2-wipe" onClick={wipe}>Effacer ma progression</button>}
        </div>
      </section>
    </div>
  );
}

export function RunList({ runs }: { runs: Run[] }) {
  return (
    <ul className="q2-runs">
      {runs.map((r) => {
        const q = QUIZ_BANK.find((x) => x.id === r.quiz);
        return (
          <li key={r.at}>
            <div><b>{q?.title ?? r.quiz}</b><span className="muted small">{r.mode === "revanche" ? "Revanche · " : ""}{new Date(r.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}{r.streak >= 3 ? ` · série de ${r.streak}` : ""}</span></div>
            <em>{r.good}/{r.total}</em>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Une partie ---------- */

export function QuizPlay({ id }: { id: string }) {
  const revanche = id.startsWith("revanche-");
  const qid = revanche ? id.slice(9) : id;
  const quiz = QUIZ_BANK.find((q) => q.id === qid);
  const prog = useProgress();
  const { log, notify } = useStore();
  const player = usePlayer();
  /* Les questions de la partie sont figées au démarrage : la revanche ne bouge pas pendant qu'on joue. */
  const [indexes, setIndexes] = useState<number[]>(() => (quiz ? (revanche ? prog.wrong[quiz.id] ?? [] : quiz.questions.map((_, k) => k)) : []));
  const [i, setI] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [result, setResult] = useState<{ unlocked: Badge[]; points: number } | null>(null);
  const [isRev, setIsRev] = useState(revanche);
  if (!quiz) return <QuizHome />;

  if (indexes.length === 0) {
    return (
      <div className="solo narrow">
        <header className="solo-top"><a href="#quiz" className="row small"><Glyph.back /> Les quiz</a></header>
        <div className="result">
          <div className="result-medal"><div className="result-laurel"><Laurel /></div></div>
          <h1><Lettrine>Aucune</Lettrine> erreur à rejouer</h1>
          <p className="lead">Toutes vos réponses à « {quiz.title} » sont justes. Tentez un niveau au-dessus.</p>
          <div className="row center"><Button onClick={() => go("quiz", quiz.id)} icon={<Glyph.arrow />}>Rejouer le quiz complet</Button><a className="link" href="#quiz">Toute la banque</a></div>
        </div>
      </div>
    );
  }

  const qi = indexes[i];
  const q = quiz.questions[qi];
  const answered = scores.length > i;
  const total = scores.reduce((a, b) => a + b, 0) + streakBonus(scores);
  const last = i === indexes.length - 1;

  const onDone = (s: number) => {
    setScores((a) => [...a, s]);
    const n = s >= GOOD ? streak + 1 : 0;
    setStreak(n);
    setBestStreak((b) => Math.max(b, n));
  };

  const finish = () => {
    const { run, unlocked } = recordRun({ quiz, indexes, scores, streak: bestStreak, mode: isRev ? "revanche" : "complet" });
    log("participant", `${player.first} a obtenu ${run.good}/${run.total} à ${quiz.title}${isRev ? " (revanche)" : ""}`, "#participant-classement");
    unlocked.forEach((b) => log("participant", `${player.first} a débloqué le badge « ${b.label} »`, "#quiz"));
    notify(unlocked.length ? `Badge débloqué : ${unlocked.map((b) => b.label).join(", ")}` : `${run.good}/${run.total} · ${run.points} points`);
    setResult({ unlocked, points: run.points });
    setI(indexes.length);
  };

  const again = (onlyWrong: boolean) => {
    const wrong = indexes.filter((_, k) => scores[k] < GOOD);
    setIndexes(onlyWrong ? wrong : quiz.questions.map((_, k) => k));
    setIsRev(onlyWrong); setI(0); setScores([]); setStreak(0); setBestStreak(0); setResult(null);
  };

  return (
    <div className="solo">
      <header className="solo-top">
        <a href="#quiz" className="row small"><Glyph.back /> Les quiz</a>
        <div className="solo-progress" aria-label={`Question ${Math.min(i + 1, indexes.length)} sur ${indexes.length}`}>
          {indexes.map((_, k) => <span key={k} className={k < scores.length ? (scores[k] >= GOOD ? "ok" : "ko") : k === i ? "now" : ""} />)}
        </div>
        <div className="q2-hud">
          <AnimatePresence>{streak >= 2 && !result && <motion.span key="s" className="q2-streak" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>Série <b>× {streak}</b></motion.span>}</AnimatePresence>
          <motion.b className="solo-score" key={total} initial={{ scale: 1.3 }} animate={{ scale: 1 }}>{total} pts</motion.b>
        </div>
      </header>
      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div key={i + "-" + indexes.join(".")} className="solo-q" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.6, ease }}>
            <div className="eyebrow">{isRev ? "Revanche · " : ""}{quiz.title} · Jour {quiz.day} · {quiz.level} · {i + 1} / {indexes.length}</div>
            <QuestionPlusView q={q} seed={qi + 7} onDone={onDone} />
            <AnimatePresence>
              {answered && streak >= 3 && (
                <motion.div className="q2-streak-banner" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }}>
                  <span className="L">S</span>érie de {streak} bonnes réponses · +20 points de bonus
                </motion.div>
              )}
            </AnimatePresence>
            {answered && (
              <motion.div className="row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <Button onClick={last ? finish : () => setI(i + 1)} icon={<Glyph.arrow />}>{last ? "Voir mon résultat" : "Question suivante"}</Button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <Result key="r" quiz={quiz} indexes={indexes} scores={scores} streak={bestStreak} points={result.points} unlocked={result.unlocked} revanche={isRev} onAgain={again} />
        )}
      </AnimatePresence>
    </div>
  );
}

function Result({ quiz, indexes, scores, streak, points, unlocked, revanche, onAgain }: { quiz: QuizPlus; indexes: number[]; scores: number[]; streak: number; points: number; unlocked: Badge[]; revanche: boolean; onAgain: (onlyWrong: boolean) => void }) {
  const good = scores.filter((s) => s >= GOOD).length;
  const pct = Math.round((good / scores.length) * 100);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const c = animate(0, pct, { duration: 1.6, delay: 0.4, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setShown(Math.round(v)) });
    return () => c.stop();
  }, [pct]);
  const title = pct === 100 ? "Sans faute" : pct >= 80 ? "Esprit Socrate" : pct >= 55 ? "Fine connaisseuse" : "Belle curiosité";
  const wrong = scores.filter((s) => s < GOOD).length;
  const R = 70, C = 2 * Math.PI * R;
  return (
    <motion.div className="result q2-result" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
      <div className="q2-ring">
        <svg viewBox="0 0 180 180" aria-hidden="true">
          <circle cx="90" cy="90" r={R} className="q2-ring-bg" />
          <motion.circle cx="90" cy="90" r={R} className="q2-ring-fg" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct / 100) }} transition={{ duration: 1.6, delay: 0.4, ease }} />
        </svg>
        <div className="q2-ring-laurel"><Laurel /></div>
        <b>{shown}%</b>
      </div>
      <div className="eyebrow">{revanche ? "Revanche · " : ""}{quiz.title}</div>
      <h1><Lettrine>{title.split(" ")[0]}</Lettrine> {title.split(" ").slice(1).join(" ")}</h1>
      <div className="q2-stats">
        {[[`${good}/${scores.length}`, "bonnes réponses"], [points.toLocaleString("fr-FR"), "points"], [String(streak), "meilleure série"]].map(([v, l], k) => (
          <motion.div key={l} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + k * 0.12, duration: 0.6, ease }}><b>{v}</b><span>{l}</span></motion.div>
        ))}
      </div>
      {unlocked.length > 0 && (
        <motion.div className="q2-unlocked" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
          <div className="eyebrow">Badge{unlocked.length > 1 ? "s" : ""} débloqué{unlocked.length > 1 ? "s" : ""}</div>
          <div className="q2-unlocked-row">
            {unlocked.map((b, k) => (
              <motion.div key={b.id} className="q2-badge on" initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 1.5 + k * 0.2, duration: 0.8, ease }}>
                <BadgeMark badge={b} on size={76} delay={1.6 + k * 0.2} /><b>{b.label}</b><span>{b.desc}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
      <ol className="recap">
        {indexes.map((qi, k) => {
          const q = quiz.questions[qi];
          return (
            <motion.li key={qi} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 + k * 0.06, duration: 0.5 }}>
              <span className={"recap-dot" + (scores[k] >= GOOD ? " ok" : "")}>{scores[k] >= GOOD ? <Glyph.check /> : k + 1}</span>
              <div><b>{qText(q)}</b><span className="muted small">{TYPE_LABEL2[q.type]}</span><Source s={q.source} /></div>
              <em>+{scores[k]}</em>
            </motion.li>
          );
        })}
      </ol>
      <div className="row center">
        {wrong > 0 && <Button onClick={() => onAgain(true)} icon={<Glyph.arrow />}>Rejouer mes erreurs ({wrong})</Button>}
        <Button variant={wrong > 0 ? "ghost" : "solid"} onClick={() => onAgain(false)}>Rejouer tout le quiz</Button>
        <a className="link" href="#participant-classement">Voir le classement</a>
        <a className="link" href="#quiz">Autres quiz</a>
      </div>
    </motion.div>
  );
}

/* ---------- Mode live : l'écran projeté par le formateur ---------- */

const CROWD = ["Camille", "Julie", "Thomas", "Léa", "Hugo", "Sarah", "Inès", "Paul", "Nora", "Adèle", "Victor", "Mila"];
type Phase = "lobby" | "question" | "reveal" | "board" | "end";

export function Live({ id }: { id: string }) {
  const quiz = QUIZ_BANK.find((q) => q.id === id) ?? QUIZ_BANK[0];
  /* La salle en direct ouverte dans le cockpit (#pilote), s'il y en a une : vrai code, vrai QR. */
  const [room] = useState(readHost);
  const toPhones = () => {
    if (room) try { localStorage.setItem("socrate-live-pending", JSON.stringify({ kind: "quiz", quizId: quiz.id })); } catch {}
    go("pilote");
  };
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
    const n = q.type === "choice" || q.type === "image" ? q.options.length : q.type === "truefalse" ? 2 : 0;
    if (!n) return [];
    const good = q.type === "choice" || q.type === "image" ? q.answer : q.type === "truefalse" ? (q.answer ? 0 : 1) : 0;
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
        <span className="live-code">{room ? <>Code <b>{room.code}</b></> : <>Démo <b>simulée</b></>}</span>
      </header>
      <AnimatePresence mode="wait">
        {phase === "lobby" && (
          <motion.section key="lobby" className="live-lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.7, ease }}>
            <div className="lobby-join">
              {room ? <span className="live-qr-arch"><QrCode text={roomUrl(room.code)} size={170} /></span> : <Seal size={190} text="REJOIGNEZ LE QUIZ · SOCRATE INSTITUTE · " />}
              <div>
                <div className="eyebrow">Sur votre téléphone</div>
                {room ? <h1>Scannez<br /><span className="muted">ou code</span> {room.code}</h1> : <h1>Salle simulée<br /><span className="muted">pour la démo</span></h1>}
                <p className="lead">{room ? "La salle du cockpit est ouverte : envoyez ce quiz aux téléphones, ils le reçoivent en notification." : "Ouvrez une salle en direct dans le cockpit : les téléphones la rejoignent par QR code et reçoivent le quiz en notification."}</p>
                <div className="row" style={{ marginTop: 18 }}><Button variant="ghost" onClick={toPhones} icon={<Glyph.arrow />}>{room ? "Jouer sur les téléphones" : "Ouvrir une salle en direct"}</Button></div>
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
              <span>Question {i + 1} / {quiz.questions.length} · {TYPE_LABEL2[q.type]}</span>
              <div className="live-timer"><motion.i animate={{ scaleX: left / 20 }} transition={{ duration: 0.7, ease: "linear" }} /><b>{phase === "question" ? left : "·"}</b></div>
              <span>{answers} réponses</span>
            </div>
            <h1 className="live-question">{q.q}</h1>
            {q.type === "image" && <div className="q2-live-art"><Art id={q.art} /></div>}
            {(q.type === "choice" || q.type === "truefalse" || q.type === "image") && (
              <div className="live-opts">
                {(q.type === "truefalse" ? ["Vrai", "Faux"] : q.options).map((o, k) => {
                  const good = q.type === "truefalse" ? (k === 0) === q.answer : k === q.answer;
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
            {q.type === "timed" && (
              <div className="live-list q2-live-timed">{q.items.map((it, k) => <motion.span key={it.s} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + k * 0.12, duration: 0.6, ease }}>{phase === "reveal" ? <em>{it.answer ? "V" : "F"}</em> : <em>{k + 1}</em>}{it.s}</motion.span>)}</div>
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
