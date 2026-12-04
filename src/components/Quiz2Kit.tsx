import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Glyph } from "./Illus";
import { QuestionView, Source, TYPE_LABEL } from "./QuizKit";
import { ease } from "./UI";
import type { QuestionPlus } from "../lib/content";
import type { Badge } from "../lib/quiz2";

/* Deux mécaniques de plus pour la banque Culture Luxe :
   le vrai ou faux chronométré (rafale d'affirmations) et l'image à identifier (croquis maison).
   Les cinq mécaniques d'origine restent rendues par QuizKit. */

export const TYPE_LABEL2: Record<QuestionPlus["type"], string> = { ...TYPE_LABEL, timed: "Vrai ou faux chronométré", image: "Image à identifier" };

export function QuestionPlusView({ q, seed, onDone }: { q: QuestionPlus; seed: number; onDone: (score: number) => void }) {
  if (q.type !== "timed" && q.type !== "image") return <QuestionView q={q} seed={seed} onDone={onDone} />;
  return <PlusView q={q} onDone={onDone} />;
}

function PlusView({ q, onDone }: { q: Extract<QuestionPlus, { type: "timed" | "image" }>; onDone: (s: number) => void }) {
  const [done, setDone] = useState<number | null>(null);
  const finish = (s: number) => { setDone(s); onDone(s); };
  return (
    <div className="qv">
      <div className="qv-type">{TYPE_LABEL2[q.type]}</div>
      <h2 className="qv-q">{q.q}</h2>
      {q.type === "image" ? <ImageQ q={q} locked={done !== null} onPick={(k) => finish(k === q.answer ? 100 : 0)} /> : <Timed q={q} onEnd={finish} />}
      <AnimatePresence>
        {done !== null && (
          <motion.div className="qv-fact" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <div className="qv-verdict">
              <span className={"qv-badge" + (done >= 70 ? " ok" : done > 0 ? " mid" : "")}>{done >= 70 ? "Juste" : done > 0 ? "Presque" : "Pas cette fois"}</span>
              <b>+{done} pts</b>
            </div>
            <p>{q.fact}</p>
            <Source s={q.source} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ImageQ({ q, locked, onPick }: { q: Extract<QuestionPlus, { type: "image" }>; locked: boolean; onPick: (k: number) => void }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="q2-image">
      <div className="q2-frame"><Art id={q.art} /></div>
      <div className="answers">
        {q.options.map((a, k) => (
          <motion.button key={a} type="button" disabled={locked}
            className={"answer" + (pick !== null ? (k === q.answer ? " good" : k === pick ? " bad" : " dim") : "")}
            onClick={() => { setPick(k); onPick(k); }} whileHover={!locked ? { x: 6 } : undefined} whileTap={{ scale: 0.98 }}>
            <span className="answer-k">{"ABCD"[k]}</span>{a}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* Rafale : une affirmation à la fois, un temps court, la suivante arrive seule. */
function Timed({ q, onEnd }: { q: Extract<QuestionPlus, { type: "timed" }>; onEnd: (s: number) => void }) {
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<(boolean | null)[]>([]);
  const [left, setLeft] = useState(q.seconds * 10);
  const [flash, setFlash] = useState<boolean | null>(null);
  const ended = picks.length >= q.items.length;
  const sent = useRef(false);

  const answer = (v: boolean | null) => {
    if (ended || flash !== null) return;
    setFlash(v === q.items[i].answer);
    setTimeout(() => {
      setFlash(null);
      setPicks((p) => [...p, v]);
      setI((x) => x + 1);
      setLeft(q.seconds * 10);
    }, 520);
  };

  useEffect(() => {
    if (!started || ended || flash !== null) return;
    if (left <= 0) { answer(null); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 100);
    return () => clearTimeout(t);
  });

  useEffect(() => {
    if (!ended || sent.current) return;
    sent.current = true;
    const good = picks.filter((p, k) => p === q.items[k].answer).length;
    onEnd(Math.round((good / q.items.length) * 100));
  }, [ended]);

  useEffect(() => {
    if (!started || ended) return;
    const k = (e: KeyboardEvent) => { if (e.key === "v" || e.key === "ArrowLeft") answer(true); if (e.key === "f" || e.key === "ArrowRight") answer(false); };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  if (!started) {
    return (
      <div className="q2-timed-intro">
        <div className="q2-timed-meta"><b>{q.items.length}</b><span>affirmations</span><b>{q.seconds} s</b><span>chacune</span></div>
        <button type="button" className="btn solid" onClick={() => setStarted(true)}><span>Lancer le chrono</span><Glyph.arrow /></button>
        <span className="muted small">Au clavier : V ou flèche gauche pour vrai, F ou flèche droite pour faux.</span>
      </div>
    );
  }

  if (ended) {
    return (
      <ol className="q2-timed-recap">
        {q.items.map((it, k) => {
          const ok = picks[k] === it.answer;
          return (
            <motion.li key={k} className={ok ? "ok" : ""} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.06, duration: 0.5, ease }}>
              <span className="recap-dot">{ok ? <Glyph.check /> : k + 1}</span>
              <span>{it.s}</span>
              <em>{it.answer ? "Vrai" : "Faux"}{picks[k] === null ? " · temps écoulé" : ""}</em>
            </motion.li>
          );
        })}
      </ol>
    );
  }

  const it = q.items[i];
  return (
    <div className="q2-timed">
      <div className="q2-timed-top">
        <span>{i + 1} / {q.items.length}</span>
        <div className="q2-clock"><i style={{ transform: `scaleX(${left / (q.seconds * 10)})` }} /></div>
        <b>{Math.ceil(left / 10)} s</b>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={i} className={"q2-statement" + (flash === null ? "" : flash ? " good" : " bad")} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.35, ease }}>
          {it.s}
        </motion.p>
      </AnimatePresence>
      <div className="tf small-tf">
        {[true, false].map((v) => (
          <motion.button key={String(v)} type="button" className="tf-card" disabled={flash !== null} onClick={() => answer(v)} whileTap={{ scale: 0.96 }}>
            <span className="L">{v ? "V" : "F"}</span>{v ? "rai" : "aux"}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Croquis maison : trait fin charbon, un seul aplat latte ---------- */

const draw = (i: number) => ({ initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { pathLength: { delay: 0.1 + i * 0.08, duration: 1.3, ease: [0.65, 0, 0.35, 1] as const }, opacity: { delay: 0.1 + i * 0.08, duration: 0.2 } } });
const P = ({ d, i = 0 }: { d: string; i?: number }) => <motion.path d={d} {...draw(i)} />;
const Fl = ({ d, i = 0 }: { d: string; i?: number }) => <motion.path d={d} fill="var(--latte)" stroke="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.08, duration: 0.9 }} />;

function grid(fn: (x: number, y: number, k: number) => string, cols: number, rows: number, w: number, h: number, x0 = 40, y0 = 20) {
  const out: string[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(fn(x0 + c * w, y0 + r * h, r * cols + c));
  return out;
}

const ARTS: Record<string, { label: string; body: () => ReactNode }> = {
  seau: { label: "Croquis d'un sac", body: () => <>
    <Fl d="M67 116 H133 L131 130 Q100 142 69 130Z" />
    <P d="M60 52 L69 130 Q100 142 131 130 L140 52" /><P d="M60 52 Q100 66 140 52 Q100 40 60 52" i={1} />
    <P d="M64 64 Q100 78 136 64" i={2} /><P d="M96 72 L92 92 M104 72 L108 92" i={3} /><P d="M66 52 C58 8 142 8 134 52" i={4} />
  </> },
  baguette: { label: "Croquis d'un sac", body: () => <>
    <Fl d="M94 98 h12 v10 h-12Z" />
    <P d="M38 82 H162 V122 Q162 128 156 128 H44 Q38 128 38 122Z" /><P d="M38 82 L162 82 L162 100 Q100 112 38 100Z" i={1} />
    <P d="M62 82 C62 46 138 46 138 82" i={2} /><P d="M50 116 H150" i={3} />
  </> },
  minaudiere: { label: "Croquis d'un sac du soir", body: () => <>
    <Fl d="M100 52 a8 8 0 1 1 0.1 0Z" />
    <P d="M48 72 Q48 62 58 62 H142 Q152 62 152 72 V110 Q152 126 136 126 H64 Q48 126 48 110Z" /><P d="M48 84 H152" i={1} />
    <P d="M70 106 L80 96 L90 106 L80 116Z M110 106 L120 96 L130 106 L120 116Z M90 106 L100 96 L110 106 L100 116Z" i={2} /><P d="M60 62 Q100 28 140 62" i={3} />
  </> },
  cabas: { label: "Croquis d'un sac", body: () => <>
    <Fl d="M40 60 L160 60 L157 70 L43 70Z" />
    <P d="M40 60 L60 136 H140 L160 60Z" /><P d="M68 60 C68 12 96 12 96 60" i={1} /><P d="M104 60 C104 12 132 12 132 60" i={2} /><P d="M50 98 H150" i={3} />
  </> },
  malle: { label: "Croquis d'un bagage", body: () => <>
    <Fl d="M94 76 h12 v12 h-12Z" />
    <P d="M28 60 H172 V132 H28Z" /><P d="M28 80 H172" i={1} /><P d="M58 60 V132 M142 60 V132" i={2} />
    <P d="M86 52 Q100 42 114 52" i={3} /><P d="M28 70 L38 60 M172 70 L162 60 M28 122 L38 132 M172 122 L162 132" i={4} />
  </> },
  flacon: { label: "Croquis d'un flacon", body: () => <>
    <Fl d="M82 100 h36 v22 h-36Z" />
    <P d="M70 70 L130 70 L146 86 V128 L130 144 H70 L54 128 V86Z" /><P d="M90 70 V58 H110 V70" i={1} />
    <P d="M78 58 L100 26 L122 58Z M100 26 V58" i={2} /><P d="M62 86 H138 M62 128 H138" i={3} />
  </> },
  alene: { label: "Croquis d'un outil", body: () => <>
    <Fl d="M30 80 C30 64 70 62 100 74 L100 86 C70 98 30 96 30 80Z" />
    <P d="M30 80 C30 64 70 62 100 74 L100 86 C70 98 30 96 30 80Z" /><P d="M100 74 H114 V86 H100" i={1} />
    <P d="M114 80 H170 L178 80" i={2} /><P d="M48 80 H84" i={3} />
  </> },
  carre: { label: "Croquis d'un carré de soie", body: () => <>
    <Fl d="M100 56 L124 80 L100 104 L76 80Z" />
    <P d="M40 20 H160 V140 H40Z" /><P d="M44 24 H156 V136 H44Z" i={1} /><P d="M56 36 H144 V124 H56Z" i={2} />
    <P d="M100 80 m-34 0 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0" i={3} />
    <P d={grid((x) => `M${x} 20 v4 M${x} 136 v4`, 12, 1, 10, 0, 45, 0).join(" ")} i={4} />
  </> },
  chevron: { label: "Croquis d'un motif", body: () => <>
    <Fl d="M40 60 L55 70 L70 60 L85 70 L100 60 L115 70 L130 60 L145 70 L160 60 V72 L145 82 L130 72 L115 82 L100 72 L85 82 L70 72 L55 82 L40 72Z" />
    <P d="M40 20 H160 V140 H40Z" />
    {grid((x, y) => `M${x} ${y} L${x + 15} ${y + 10} L${x + 30} ${y} L${x + 45} ${y + 10} L${x + 60} ${y} L${x + 75} ${y + 10} L${x + 90} ${y} L${x + 105} ${y + 10} L${x + 120} ${y}`, 1, 6, 0, 20, 40, 30).map((d, k) => <P key={k} d={d} i={k + 1} />)}
  </> },
  argyle: { label: "Croquis d'un motif", body: () => <>
    {grid((x, y) => `M${x + 20} ${y} L${x + 40} ${y + 30} L${x + 20} ${y + 60} L${x} ${y + 30}Z`, 3, 2, 40, 60, 40, 20).map((d, k) => (k % 2 ? <Fl key={k} d={d} i={k} /> : <P key={k} d={d} i={k} />))}
    <P d="M40 20 H160 V140 H40Z" />
    <motion.path d="M40 20 L160 140 M40 140 L160 20 M80 20 L160 100 M40 60 L120 140 M120 20 L40 100 M160 60 L80 140" strokeDasharray="3 5" initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ delay: 0.9, duration: 0.8 }} />
  </> },
  escarpin: { label: "Croquis d'un soulier", body: () => <>
    <Fl d="M148 98 L164 96 L160 140 L155 140Z" />
    <P d="M26 124 Q28 110 50 108 L96 102 Q122 78 152 80 L164 84 L164 96" /><P d="M26 124 Q40 132 70 130 Q118 126 150 98" i={1} />
    <P d="M96 102 Q124 94 152 92" i={2} /><P d="M150 98 L164 96 L160 140 L155 140Z" i={3} />
  </> },
};

export function Art({ id, size = "100%" }: { id: string; size?: number | string }) {
  const a = ARTS[id];
  if (!a) return null;
  return (
    <svg viewBox="0 0 200 160" width={size} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={a.label} style={{ display: "block", overflow: "visible" }}>
      {a.body()}
    </svg>
  );
}

/* Médaille de badge : un cercle, une couronne de traits, une lettrine. */
export function BadgeMark({ badge, on, size = 64, delay = 0 }: { badge: Badge; on: boolean; size?: number; delay?: number }) {
  const ticks = Array.from({ length: 24 }, (_, k) => {
    const a = (k / 24) * Math.PI * 2;
    return `M${50 + 40 * Math.cos(a)} ${50 + 40 * Math.sin(a)} L${50 + 45 * Math.cos(a)} ${50 + 45 * Math.sin(a)}`;
  }).join(" ");
  return (
    <span className={"q2-medal" + (on ? " on" : "")} style={{ width: size, height: size }} title={badge.label + " · " + badge.desc}>
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth={1.2} aria-hidden="true">
        {on && <motion.circle cx="50" cy="50" r="34" fill="var(--latte)" stroke="none" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay, duration: 0.8, ease }} />}
        <motion.circle cx="50" cy="50" r="38" initial={{ pathLength: on ? 0 : 1 }} animate={{ pathLength: 1 }} transition={{ delay, duration: 1.1, ease }} strokeDasharray={on ? undefined : "2 4"} />
        {on && <motion.path d={ticks} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.5, duration: 0.6 }} />}
      </svg>
      <b className="L">{badge.letter}</b>
    </span>
  );
}
