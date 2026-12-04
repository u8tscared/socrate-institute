import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Lettrine, MaisonMark, Seal, Wordmark } from "../components/Brand";
import { Book, CalendarArch, Glyph, Quill } from "../components/Illus";
import { QuestionView } from "../components/QuizKit";
import { Button, Tabs, ease } from "../components/UI";
import { CULTURE_LUXE, QUIZZES } from "../lib/content";
import { ics } from "../lib/office";
import { useStore } from "../lib/store";

/* Le parcours Culture Luxe d'un participant, avant la formation : accueil, programme, premier jeu,
   positionnement, carnet, et le rendez-vous. Inspiré du Trainee book. */

const STEPS = ["Bienvenue", "Programme", "Le jeu des sacs", "Mon niveau", "Mon carnet", "Rendez-vous"];
const page = { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 }, transition: { duration: 0.8, ease } };

export default function Parcours() {
  const { maisons, log, notify } = useStore();
  const m = maisons[0];
  const me = m.participants[0];
  const who = me ? `${me.first} ${me.last}` : "Un participant";
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState<number | null>(null);
  const logged = useRef(false);
  useEffect(() => {
    if (step !== STEPS.length - 1 || logged.current) return;
    logged.current = true;
    const lv = level === null ? "" : ` · niveau de départ ${level} %`;
    log("participant", `Parcours Culture Luxe terminé${lv}`, "#participant");
    log("admin", `${who} (${m.name}) a terminé son parcours avant formation${lv}`, "#admin");
    notify("Parcours terminé. Pauline est prévenue.");
  }, [step]);
  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  return (
    <div className="ob parcours">
      <header className="ob-top">
        <a href="#" aria-label="Sommaire"><Wordmark width={110} /></a>
        <div className="ob-progress" aria-label={`Étape ${step + 1} sur ${STEPS.length}`}>
          {STEPS.map((s, i) => <button type="button" key={s} className={"ob-dot" + (i <= step ? " on" : "")} title={s} onClick={() => setStep(i)} />)}
          <motion.span className="ob-line" animate={{ scaleX: step / (STEPS.length - 1) }} transition={{ duration: 1.2, ease }} />
        </div>
        <span className="ob-step">{STEPS[step]} · {step + 1}/{STEPS.length}</span>
      </header>
      <AnimatePresence mode="wait">
        <motion.section key={step} className="ob-page" {...page}>
          {step === 0 && (
            <div className="ob-split">
              <div className="ob-art"><Book /></div>
              <div className="ob-copy">
                <div className="ob-maison"><MaisonMark maison={m} /> <span>×</span> <Wordmark width={96} /></div>
                <div className="eyebrow">Culture Luxe · 21 et 22 janvier</div>
                <h1><Lettrine>Bienvenue</Lettrine> dans le luxe</h1>
                <p className="lead">{CULTURE_LUXE.pitch}</p>
                <p className="muted">En dix minutes : votre programme, un premier jeu, votre niveau de départ et votre carnet. Pauline vous retrouve ensuite en salle.</p>
                <Button onClick={next} icon={<Glyph.arrow />}>Commencer</Button>
              </div>
            </div>
          )}
          {step === 1 && <Programme onNext={next} place={m.sessions[0]?.place ?? "Paris"} />}
          {step === 2 && <Bags onNext={next} />}
          {step === 3 && <Level onNext={(s) => { setLevel(s); next(); }} />}
          {step === 4 && <Notebook onNext={next} />}
          {step === 5 && (
            <div className="ob-split">
              <div className="ob-art seal-art"><Seal size={230} /></div>
              <div className="ob-copy">
                <div className="eyebrow">Tout est prêt</div>
                <h1><Lettrine>À jeudi</Lettrine></h1>
                <p className="lead">Votre place est confirmée, votre carnet est gardé et votre niveau de départ est noté. Vous le comparerez au quiz final.</p>
                <div className="row">
                  <a className="btn solid" href="#participant"><span>Mon espace participant</span><Glyph.arrow /></a>
                  <a className="link" href="#quiz-fondations-luxe">Faire le quiz complet</a>
                </div>
              </div>
            </div>
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}

function Programme({ onNext, place }: { onNext: () => void; place: string }) {
  const { notify } = useStore();
  const [d, setD] = useState("0");
  const day = CULTURE_LUXE.days[+d] ?? CULTURE_LUXE.days[0];
  const add = () => {
    ics([
      { title: "Culture Luxe · jour 1 · Socrate Institute", start: "2027-01-21T09:00:00", end: "2027-01-21T17:30:00", place },
      { title: "Culture Luxe · jour 2 · Socrate Institute", start: "2027-01-22T09:00:00", end: "2027-01-22T17:00:00", place },
    ], "culture-luxe.ics");
    notify("Les deux journées sont prêtes à entrer dans votre calendrier.");
  };
  return (
    <div className="ob-split">
      <div className="ob-art"><CalendarArch /></div>
      <div className="ob-copy wide">
        <div className="eyebrow">Deux journées</div>
        <h1><Lettrine>Le programme</Lettrine></h1>
        <Tabs layoutId="pday" value={d} onChange={setD} items={CULTURE_LUXE.days.map((x, i) => ({ id: String(i), label: "Jour " + (i + 1) }))} />
        <ol className="slots">
          {day.slots.filter((s) => s.title).slice(0, 12).map((s, i) => (
            <motion.li key={d + s.time + i} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04, duration: 0.5, ease }}>
              <time>{s.time}</time><div><b>{s.title}</b>{s.detail && <span>{s.detail}</span>}</div>
            </motion.li>
          ))}
        </ol>
        <div className="row">
          <Button variant="ghost" onClick={add} icon={<Glyph.sessions />}>Ajouter à mon calendrier</Button>
          <Button onClick={onNext} icon={<Glyph.arrow />}>Continuer</Button>
        </div>
      </div>
    </div>
  );
}

/* Le jeu des sacs : le premier exercice du Trainee book, « Guess the bag ». */
const BAGS = [
  { id: "docteur", name: "Sac de docteur", d: "M18 34h64v34H18zM18 34c0-10 8-16 32-16s32 6 32 16M36 18c0-8 28-8 28 0M18 46h64" },
  { id: "hobo", name: "Sac hobo", d: "M14 40c8 24 64 24 72 0-8-6-64-6-72 0ZM20 38c4-26 56-26 60 0" },
  { id: "minaudiere", name: "Minaudière", d: "M24 36h52v22H24zM24 36c2-8 50-8 52 0M50 30v6M46 47h8" },
  { id: "seau", name: "Sac seau", d: "M28 30h44l-6 40H34zM28 30c0 4 44 4 44 0M34 30c0-18 32-18 32 0M44 30l6 6 6-6" },
];
function Bags({ onNext }: { onNext: () => void }) {
  const [order] = useState(() => [...BAGS].sort(() => Math.random() - 0.5).map((b) => b.name));
  const [ans, setAns] = useState<Record<string, string>>({});
  const [cur, setCur] = useState(BAGS[0].id);
  const done = Object.keys(ans).length === BAGS.length;
  const good = BAGS.filter((b) => ans[b.id] === b.name).length;
  return (
    <div className="bags-wrap">
      <div className="eyebrow">Avant d'arriver</div>
      <h1><Lettrine>Le jeu des sacs</Lettrine></h1>
      <p className="muted">Touchez un sac, puis son nom. Pauline reprendra ces silhouettes en salle.</p>
      <div className="bags">
        {BAGS.map((b, i) => {
          const a = ans[b.id];
          const st = done ? (a === b.name ? " ok" : " ko") : "";
          return (
            <motion.button type="button" key={b.id} className={"bag" + (cur === b.id ? " on" : "") + st} onClick={() => setCur(b.id)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.6, ease }} whileHover={{ y: -4 }}>
              <svg viewBox="0 0 100 80" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <motion.path d={b.d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.2 + i * 0.15, ease }} />
              </svg>
              <span>{a ?? "?"}</span>
              {done && a !== b.name && <em>{b.name}</em>}
            </motion.button>
          );
        })}
      </div>
      <div className="names">
        {order.map((n) => (
          <button type="button" key={n} className={"chip" + (Object.values(ans).includes(n) ? " used" : "")} disabled={done} onClick={() => {
            const nx = { ...Object.fromEntries(Object.entries(ans).filter(([, v]) => v !== n)), [cur]: n };
            setAns(nx);
            const free = BAGS.find((b) => !nx[b.id]); if (free) setCur(free.id);
          }}>{n}</button>
        ))}
      </div>
      <div className="row center">
        {done && <span className="score-line">{good} sur {BAGS.length}{good === BAGS.length ? ", un sans-faute." : ", vous verrez les autres jeudi."}</span>}
        <Button disabled={!done} onClick={onNext} icon={<Glyph.arrow />}>Continuer</Button>
      </div>
    </div>
  );
}

function Level({ onNext }: { onNext: (score: number) => void }) {
  const qs = (QUIZZES.find((q) => q.id === "fondations-luxe") ?? QUIZZES[0]).questions.slice(0, 3);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const end = i >= qs.length;
  return (
    <div className="level-wrap">
      <div className="eyebrow">Positionnement · {Math.min(i + 1, qs.length)} sur {qs.length}</div>
      <h1><Lettrine>Mon niveau</Lettrine></h1>
      {!end ? (
        <QuestionView key={i} q={qs[i]} seed={i} onDone={(s) => { setScore((x) => x + s); setTimeout(() => setI((x) => x + 1), 1400); }} />
      ) : (
        <motion.div className="level-end" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease }}>
          <b>{Math.round(score / qs.length)} %</b>
          <span className="muted">Votre point de départ. On le compare au quiz final, le deuxième jour.</span>
          <Button onClick={() => onNext(Math.round(score / qs.length))} icon={<Glyph.arrow />}>Continuer</Button>
        </motion.div>
      )}
    </div>
  );
}

const PROMPTS = ["Le luxe, pour vous, en un mot ?", "Une Maison que vous admirez, et pourquoi ?", "Ce que vous aimeriez savoir faire après ces deux jours ?"];
function Notebook({ onNext }: { onNext: () => void }) {
  const [notes, setNotes] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("socrate-carnet") || "[]"); } catch { return []; } });
  const set = (i: number, v: string) => { const n = [...notes]; n[i] = v; setNotes(n); try { localStorage.setItem("socrate-carnet", JSON.stringify(n)); } catch {} };
  return (
    <div className="ob-split">
      <div className="ob-art"><Quill /></div>
      <div className="ob-copy wide">
        <div className="eyebrow">Prenez toutes les notes que vous voulez</div>
        <h1><Lettrine>Mon carnet</Lettrine></h1>
        {PROMPTS.map((p, i) => (
          <label key={p} className="note"><span>{p}</span><textarea rows={2} value={notes[i] ?? ""} onChange={(e) => set(i, e.target.value)} /></label>
        ))}
        <p className="muted small">Votre carnet vous suit pendant la formation. Pauline ne le lit pas, sauf si vous le partagez.</p>
        <Button onClick={onNext} icon={<Glyph.arrow />}>Terminer</Button>
      </div>
    </div>
  );
}
