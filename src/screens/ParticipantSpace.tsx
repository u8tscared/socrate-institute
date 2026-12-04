import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Lettrine, MaisonMark, Seal, Wordmark } from "../components/Brand";
import { Bag, Book, Chandelier, Glyph, Laurel, Medal } from "../components/Illus";
import { DocCover, Modal, Reveal, ease } from "../components/UI";
import { QUIZ, type Doc } from "../lib/data";
import { QUIZZES } from "../lib/content";
import { useStore } from "../lib/store";

/* Espace participant : pensé pour le téléphone, utilisé pendant la journée de formation. */

const TABS = [
  { id: "", label: "Aujourd'hui", icon: "today" },
  { id: "quiz", label: "Quiz", icon: "quiz" },
  { id: "classement", label: "Classement", icon: "laurel" },
  { id: "documents", label: "Documents", icon: "documents" },
] as const;

export default function ParticipantSpace({ tab }: { tab: string }) {
  return (
    <div className="pspace">
      <header className="p-top">
        <a href="#" aria-label="Sommaire de la démo"><Wordmark width={104} /></a>
        <div className="p-me"><span className="p-me-txt"><b>Camille Martin</b><span>Maison Verlaine · Culture Luxe</span></span><span className="avatar dark">CM</span></div>
      </header>
      <nav className="p-tabs" aria-label="Navigation participant">
        {TABS.map((t) => {
          const Icon = Glyph[t.icon];
          const on = tab === t.id;
          return (
            <a key={t.id} href={"#participant" + (t.id ? "-" + t.id : "")} className={"p-tab" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
              {on && <motion.span layoutId="ptab" className="p-tab-pill" transition={{ duration: 0.5, ease }} />}
              <Icon />
              <span>{t.label}</span>
            </a>
          );
        })}
      </nav>
      <main className="p-body">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease }}>
            {tab === "" && <Today />}
            {tab === "quiz" && <Quiz />}
            {tab === "classement" && <Ranking />}
            {tab === "documents" && <Docs />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function Today() {
  const { maison, setStatus } = useStore();
  const m = maison("verlaine");
  const me = m.participants.find((p) => p.id === "p1");
  const present = me?.status !== "absent";
  return (
    <div className="p-stack p-today">
      <div className="p-hello">
        <div className="eyebrow">Jeudi 21 janvier</div>
        <h1 className="p-h1"><Lettrine>Bonjour</Lettrine> Camille</h1>
      </div>
      <div className="p-event">
        <div className="p-event-ill"><Chandelier /></div>
        <div className="p-event-txt">
          <span>Jour 1 sur 2</span>
          <b><span className="L">C</span>ulture Luxe</b>
          <span>9h30 · Salon privé, {m.programme.city}</span>
        </div>
      </div>
      <div className="p-sched">
        {[["9h30", "Accueil et café", "done"], ["10h00", "L'industrie du luxe et ses Maisons", "now"], ["13h00", "Déjeuner", ""], ["14h30", "Les sacs icônes", ""], ["16h30", "Quiz en direct et remise", ""]].map(([t, l, s], i) => (
          <motion.div key={t} className={"p-slot " + s} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.7, ease }}>
            <time>{t}</time><i /><span>{l}</span>{s === "now" && <em>En cours</em>}
          </motion.div>
        ))}
      </div>
      <div className="p-presence">
        <span className="muted">Demain, vendredi 22</span>
        <div className="seg" role="group" aria-label="Ma présence">
          <motion.span className="seg-knob" animate={{ x: present ? "0%" : "100%" }} transition={{ duration: 0.6, ease }} />
          <button type="button" aria-pressed={present} onClick={() => setStatus("verlaine", "p1", "confirme")}>Je serai là</button>
          <button type="button" aria-pressed={!present} onClick={() => setStatus("verlaine", "p1", "absent")}>Empêchée</button>
        </div>
      </div>
      <div className="p-note"><Bag play={false} /><div><b>Bon à savoir</b><span>Tenue de boutique. Apportez une pièce de votre Maison que vous aimez présenter.</span></div></div>
    </div>
  );
}

function Quiz() {
  return (
    <div className="p-stack">
      <div className="p-hello"><div className="eyebrow">Apprendre en jouant</div><h1 className="p-h1"><Lettrine>Vos</Lettrine> quiz</h1></div>
      <a href="#live-fondations-luxe" className="p-live"><span className="p-live-dot" /><div><b>Quiz en direct dans la salle</b><span>Code 4821 · rejoignez la partie de Pauline</span></div><Glyph.arrow /></a>
      <div className="p-quizzes">
        {QUIZZES.map((q) => (
          <a key={q.id} href={"#quiz-" + q.id} className="p-quiz-card"><span className="eyebrow">{q.theme}</span><b>{q.title}</b><span className="muted small">{q.questions.length} questions · 5 mécaniques</span></a>
        ))}
        <a href="#digital" className="p-quiz-card dark"><span className="eyebrow">Micro-formation</span><b>L'élégance à la française : les codes</b><span className="small">5 codes · 10 minutes</span></a>
      </div>
      <div className="section-head"><h2>Question du jour</h2></div>
      <DailyQuestion />
    </div>
  );
}

function DailyQuestion() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [left, setLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [gain, setGain] = useState(0);
  const q = QUIZ[i % QUIZ.length];
  useEffect(() => {
    if (pick !== null) return;
    if (left <= 0) { setPick(-1); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, pick]);
  const answer = (k: number) => {
    if (pick !== null) return;
    setPick(k);
    if (k === q.ok) { const g = 60 + left * 6; setGain(g); setScore((s) => s + g); }
    else setGain(0);
  };
  const next = () => { setI(i + 1); setPick(null); setLeft(20); setGain(0); };
  const R = 26, C = 2 * Math.PI * R;
  return (
    <div className="p-stack p-quiz">
      <div className="quiz-head">
        <div><div className="eyebrow">Quiz en direct · question {(i % QUIZ.length) + 1}/{QUIZ.length}</div><b className="quiz-score">{score.toLocaleString("fr-FR")} pts</b></div>
        <div className="ring">
          <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r={R} className="ring-bg" /><motion.circle cx="32" cy="32" r={R} className="ring-fg" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - left / 20) }} transition={{ duration: 1, ease: "linear" }} /></svg>
          <b aria-label={`${left} secondes`}>{left}</b>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.6, ease }} className="p-stack">
          <h1 className="p-q">{q.q}</h1>
          <div className="answers">
            {q.a.map((a, k) => (
              <motion.button key={a} type="button" disabled={pick !== null} className={"answer" + (pick !== null ? (k === q.ok ? " good" : k === pick ? " bad" : " dim") : "")} onClick={() => answer(k)} whileTap={{ scale: 0.97 }}>
                <span className="answer-k">{"ABCD"[k]}</span>{a}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {pick !== null && (
          <motion.div className="fact" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
            {gain > 0 && <motion.span className="gain" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}>+{gain}</motion.span>}
            <span>{pick === -1 ? "Le temps est écoulé. " : ""}{q.fact}</span>
            <button type="button" className="btn solid small" onClick={next}><span>Question suivante</span></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Ranking() {
  const { maison } = useStore();
  const ps = [...maison("verlaine").participants].filter((p) => (p.score ?? 0) > 0).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const podium = [ps[1], ps[0], ps[2]].filter(Boolean);
  const h = [70, 100, 50];
  return (
    <div className="p-stack p-rank">
      <div className="p-hello"><div className="eyebrow">Classement final · Culture Luxe</div><h1 className="p-h1"><Lettrine>Le</Lettrine> podium</h1></div>
      <div className="podium">
        {podium.map((p, k) => (
          <div key={p.id} className={"pod" + (k === 1 ? " first" : "")}>
            <span className={"avatar" + (k === 1 ? " dark" : "")}>{p.first[0]}{p.last[0]}</span>
            <span className="pod-name">{p.first}</span>
            <motion.i initial={{ height: 0 }} animate={{ height: h[k] * 1.2 }} transition={{ duration: 1.4, delay: 0.3 + k * 0.2, ease }}>{[2, 1, 3][k]}</motion.i>
          </div>
        ))}
      </div>
      <ol className="lb">
        {ps.map((p, k) => (
          <motion.li key={p.id} className={p.id === "p1" ? "me" : ""} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 + k * 0.08, duration: 0.6, ease }}>
            <span>{k + 1}</span><span>{p.first} {p.last[0]}.</span><span>{(p.score ?? 0).toLocaleString("fr-FR")}</span>
          </motion.li>
        ))}
      </ol>
      <motion.div className="distinction" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.4, duration: 0.9, ease }}>
        <div className="distinction-ill"><Medal /></div>
        <div><b>Esprit Socrate</b><span>Camille, meilleure participante du programme. Pauline vous remettra la distinction en fin de journée.</span></div>
      </motion.div>
    </div>
  );
}

function Docs() {
  const { maison } = useStore();
  const m = maison("verlaine");
  const [cert, setCert] = useState(false);
  const docs: Doc[] = [
    { id: "f1", kind: "fiche", title: "Les grandes Maisons", ref: "Fiche mémo · jour 1", date: "", state: "disponible" },
    { id: "f2", kind: "fiche", title: "Les sacs icônes", ref: "Fiche mémo · jour 2", date: "", state: "disponible" },
    { id: "c1", kind: "certificat", title: "Certificat Culture Luxe", ref: "Camille Martin · 2027", date: "", state: "disponible" },
  ];
  return (
    <div className="p-stack p-docs">
      <div className="p-hello"><div className="eyebrow">À garder</div><h1 className="p-h1"><Lettrine>Vos</Lettrine> documents</h1></div>
      <div className="p-covers">
        {docs.map((d) => <DocCover key={d.id} doc={d} maison={m} small onClick={() => d.kind === "certificat" && setCert(true)} />)}
      </div>
      <div className="p-note"><Book play={false} /><div><b>Fiches mémo</b><span>L'essentiel de chaque journée, à relire avant un rendez-vous client.</span></div></div>
      <Modal open={cert} onClose={() => setCert(false)} label="Certificat">
        <div className="certificate">
          <div className="cert-laurel"><Laurel /></div>
          <Wordmark width={110} />
          <div className="eyebrow">Certificat de réussite</div>
          <div className="cert-name"><span className="L">C</span>amille Martin</div>
          <p>a suivi avec distinction le programme <b>Culture Luxe</b>, les 21 et 22 janvier 2027, à Paris.</p>
          <div className="cert-foot">
            <div><span className="cert-sign">Pauline</span><span className="muted">Fondatrice, Socrate Institute</span></div>
            <Seal size={96} spin />
            <div><MaisonMark maison={m} size="sm" /><span className="muted">pour la Maison</span></div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
