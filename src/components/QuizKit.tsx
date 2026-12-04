import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Glyph } from "./Illus";
import { ease } from "./UI";
import type { Question } from "../lib/content";

/* Les cinq mécaniques de quiz Socrate : choix, vrai/faux, remise en ordre, association, estimation.
   Chaque question rend un score sur 100 et révèle sa source. */

export const TYPE_LABEL: Record<Question["type"], string> = {
  choice: "Choix",
  truefalse: "Vrai ou faux",
  order: "Remettre en ordre",
  match: "Associer",
  estimate: "Estimer",
};

/* Les libellés « Hermès (1837) » trahiraient la réponse : on cache la parenthèse tant que ce n'est pas validé. */
export const bare = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, "");

function shuffle<T>(a: T[], seed: number): T[] {
  const r = [...a];
  let s = seed * 9301 + 49297;
  for (let i = r.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  if (r.every((x, i) => x === a[i]) && r.length > 1) [r[0], r[1]] = [r[1], r[0]];
  return r;
}

export function QuestionView({ q, seed, onDone }: { q: Question; seed: number; onDone: (score: number) => void }) {
  const [done, setDone] = useState<number | null>(null);
  const finish = (s: number) => { setDone(s); onDone(s); };
  return (
    <div className="qv">
      <div className="qv-type">{TYPE_LABEL[q.type]}</div>
      <h2 className="qv-q">{q.q}</h2>
      {q.type === "choice" && <Choice q={q} locked={done !== null} onPick={(k) => finish(k === q.answer ? 100 : 0)} />}
      {q.type === "truefalse" && <TrueFalse q={q} locked={done !== null} onPick={(v) => finish(v === q.answer ? 100 : 0)} />}
      {q.type === "order" && <Order q={q} seed={seed} locked={done !== null} onCheck={finish} />}
      {q.type === "match" && <Match q={q} seed={seed} locked={done !== null} onCheck={finish} />}
      {q.type === "estimate" && <Estimate q={q} locked={done !== null} onCheck={finish} />}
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

export function Source({ s }: { s: { label: string; url?: string } }) {
  return (
    <div className="qv-source">
      <span>Source</span>
      {s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="link">{s.label}</a> : <em>{s.label}</em>}
    </div>
  );
}

function Choice({ q, locked, onPick }: { q: Extract<Question, { type: "choice" }>; locked: boolean; onPick: (k: number) => void }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="answers">
      {q.options.map((a, k) => (
        <motion.button key={a} type="button" disabled={locked}
          className={"answer" + (pick !== null ? (k === q.answer ? " good" : k === pick ? " bad" : " dim") : "")}
          onClick={() => { setPick(k); onPick(k); }} whileHover={!locked ? { x: 6 } : undefined} whileTap={{ scale: 0.98 }}>
          <span className="answer-k">{"ABCD"[k]}</span>{a}
        </motion.button>
      ))}
    </div>
  );
}

function TrueFalse({ q, locked, onPick }: { q: Extract<Question, { type: "truefalse" }>; locked: boolean; onPick: (v: boolean) => void }) {
  const [pick, setPick] = useState<boolean | null>(null);
  return (
    <div className="tf">
      {[true, false].map((v) => (
        <motion.button key={String(v)} type="button" disabled={locked}
          className={"tf-card" + (pick !== null ? (v === q.answer ? " good" : v === pick ? " bad" : " dim") : "")}
          onClick={() => { setPick(v); onPick(v); }} whileHover={!locked ? { y: -6 } : undefined} whileTap={{ scale: 0.97 }}>
          <span className="L">{v ? "V" : "F"}</span>{v ? "rai" : "aux"}
        </motion.button>
      ))}
    </div>
  );
}

function Order({ q, seed, locked, onCheck }: { q: Extract<Question, { type: "order" }>; seed: number; locked: boolean; onCheck: (s: number) => void }) {
  const pool = useMemo(() => shuffle(q.items, seed), [q, seed]);
  const [placed, setPlaced] = useState<string[]>([]);
  const toggle = (it: string) => { if (locked) return; setPlaced((p) => (p.includes(it) ? p.filter((x) => x !== it) : [...p, it])); };
  const check = () => onCheck(Math.round((placed.filter((x, i) => q.items[i] === x).length / q.items.length) * 100));
  return (
    <div className="order">
      <ol className="order-slots">
        {q.items.map((_, i) => {
          const it = placed[i];
          const right = locked && it === q.items[i];
          return (
            <li key={i} className={"slot" + (it ? " full" : "") + (locked ? (right ? " good" : " bad") : "")}>
              <span className="slot-n">{i + 1}</span>
              <AnimatePresence mode="popLayout">
                {it && <motion.button layoutId={"o-" + it} key={it} type="button" className="chip-o" onClick={() => toggle(it)} transition={{ duration: 0.5, ease }}>{locked ? it : bare(it)}</motion.button>}
              </AnimatePresence>
              {locked && !right && <span className="slot-fix">{q.items[i]}</span>}
            </li>
          );
        })}
      </ol>
      {!locked && (
        <div className="order-pool">
          {pool.filter((x) => !placed.includes(x)).map((it) => (
            <motion.button layoutId={"o-" + it} key={it} type="button" className="chip-o" onClick={() => toggle(it)} transition={{ duration: 0.5, ease }} whileHover={{ y: -3 }}>{bare(it)}</motion.button>
          ))}
          {placed.length === q.items.length && (
            <motion.button type="button" className="btn solid" onClick={check} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}><span>Valider l'ordre</span><Glyph.check /></motion.button>
          )}
          {placed.length < q.items.length && <span className="muted small">Touchez les éléments dans l'ordre, de la première place à la dernière.</span>}
        </div>
      )}
    </div>
  );
}

function Match({ q, seed, locked, onCheck }: { q: Extract<Question, { type: "match" }>; seed: number; locked: boolean; onCheck: (s: number) => void }) {
  const rights = useMemo(() => shuffle(q.pairs.map((p) => p[1]), seed + 3), [q, seed]);
  const [sel, setSel] = useState<number | null>(null);
  const [links, setLinks] = useState<Record<number, string>>({});
  const pickRight = (r: string) => {
    if (locked || sel === null) return;
    setLinks((l) => {
      const n = { ...l };
      for (const k in n) if (n[k] === r) delete n[k];
      n[sel] = r;
      return n;
    });
    const nextFree = q.pairs.findIndex((_, i) => i !== sel && !links[i]);
    setSel(nextFree >= 0 ? nextFree : null);
  };
  const numOf = (r: string) => { const k = Object.keys(links).find((k) => links[+k] === r); return k === undefined ? null : +k + 1; };
  const all = Object.keys(links).length === q.pairs.length;
  const check = () => onCheck(Math.round((q.pairs.filter((p, i) => links[i] === p[1]).length / q.pairs.length) * 100));
  return (
    <div className="match">
      <div className="match-col">
        {q.pairs.map((p, i) => (
          <button key={p[0]} type="button" disabled={locked}
            className={"m-item left" + (sel === i ? " sel" : "") + (links[i] ? " linked" : "") + (locked ? (links[i] === p[1] ? " good" : " bad") : "")}
            onClick={() => setSel(i)}>
            <span className="m-n">{i + 1}</span>{p[0]}
            {locked && links[i] !== p[1] && <em>{p[1]}</em>}
          </button>
        ))}
      </div>
      <div className="match-col">
        {rights.map((r) => {
          const n = numOf(r);
          return (
            <motion.button key={r} type="button" disabled={locked || sel === null} layout
              className={"m-item right" + (n ? " linked" : "") + (sel !== null && !locked ? " ready" : "")} onClick={() => pickRight(r)}>
              {n && <motion.span className="m-n" initial={{ scale: 0 }} animate={{ scale: 1 }}>{n}</motion.span>}{r}
            </motion.button>
          );
        })}
      </div>
      {!locked && (
        <div className="match-foot">
          {all ? <Button2 onClick={check}>Valider les associations</Button2> : <span className="muted small">{sel === null ? "Choisissez un élément à gauche." : `Associez « ${q.pairs[sel][0]} » à droite.`}</span>}
        </div>
      )}
    </div>
  );
}

const Button2 = ({ onClick, children }: { onClick: () => void; children: string }) => (
  <motion.button type="button" className="btn solid" onClick={onClick} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}><span>{children}</span><Glyph.check /></motion.button>
);

function Estimate({ q, locked, onCheck }: { q: Extract<Question, { type: "estimate" }>; locked: boolean; onCheck: (s: number) => void }) {
  const mid = Math.round((q.min + q.max) / 2 / q.step) * q.step;
  const [v, setV] = useState(mid);
  const pct = (x: number) => ((x - q.min) / (q.max - q.min)) * 100;
  const fmt = (x: number) => (q.unit ? x.toLocaleString("fr-FR") + " " + q.unit : String(x));
  const check = () => {
    const err = Math.abs(v - q.answer) / ((q.max - q.min) * 0.25);
    onCheck(Math.max(0, Math.round((1 - err) * 100)));
  };
  return (
    <div className="estimate">
      <motion.div className="est-value" key={v} initial={{ y: -6, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.25 }}>{fmt(v)}</motion.div>
      <div className="est-track">
        <input type="range" min={q.min} max={q.max} step={q.step} value={v} disabled={locked} onChange={(e) => setV(+e.target.value)} aria-label="Votre estimation" />
        {locked && (
          <motion.span className="est-answer" style={{ left: pct(q.answer) + "%" }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.6, ease }}>
            <b>{fmt(q.answer)}</b>
          </motion.span>
        )}
      </div>
      <div className="est-scale"><span>{fmt(q.min)}</span><span>{fmt(q.max)}</span></div>
      {!locked && <Button2 onClick={check}>Valider mon estimation</Button2>}
    </div>
  );
}
