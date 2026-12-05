import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lettrine, Wordmark } from "../components/Brand";
import { Picto } from "../design";
import { Bag, Column, Facade, Hourglass, Laurel, Quill } from "../components/Illus";
import { Art } from "../components/Quiz2Kit";
import { ease } from "../components/UI";
import { qrPath } from "./qr";
import { roomUrl, type PhoneQ, type PublicState } from "./protocol";

/* ---------- QR code maison : un seul chemin SVG, net à toutes les tailles ---------- */
export function QrCode({ text, size = 180, className = "" }: { text: string; size?: number | string; className?: string }) {
  const { d, size: n } = useMemo(() => qrPath(text), [text]);
  return (
    <svg className={"lv-qr " + className} viewBox={`0 0 ${n} ${n}`} width={size} height={size} shapeRendering="crispEdges" role="img" aria-label={"QR code : " + text}>
      <rect width={n} height={n} fill="#F9F8F0" />
      <path d={d} fill="#252525" />
    </svg>
  );
}

/* Le compte à rebours, recalé sur le temps restant envoyé par la formatrice
   (les horloges des téléphones ne sont jamais tout à fait à l'heure). */
export function useLeft(left: number | null, key: unknown) {
  const end = useRef<number | null>(null);
  const [, set] = useState(0);
  useEffect(() => { end.current = left === null ? null : Date.now() + left; }, [left, key]);
  useEffect(() => { const t = setInterval(() => set((x) => x + 1), 250); return () => clearInterval(t); }, []);
  return end.current === null ? null : Math.max(0, end.current - Date.now());
}
export const mmss = (ms: number) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export const SLIDE_ILL: Record<string, (p: any) => any> = { column: Column, facade: Facade, bag: Bag, hourglass: Hourglass, quill: Quill, laurel: Laurel };

/* ---------- Barres de réponses ---------- */
export function Bars({ options, counts, good, show = true, compact }: { options: string[]; counts: number[]; good?: number; show?: boolean; compact?: boolean }) {
  const total = Math.max(1, counts.reduce((a, b) => a + b, 0));
  return (
    <div className={"lv-bars" + (compact ? " compact" : "")}>
      {options.map((o, k) => {
        const pct = Math.round(((counts[k] ?? 0) / total) * 100);
        return (
          <div key={o} className={"lv-bar" + (good === undefined ? "" : k === good ? " good" : " dim")}>
            <span className="lv-bar-k">{"ABCD"[k]}</span>
            <span className="lv-bar-l">{o}</span>
            {show && <b>{pct}%<small> · {counts[k] ?? 0}</small></b>}
            <motion.i initial={false} animate={{ scaleX: show ? pct / 100 : 0 }} transition={{ duration: 0.9, ease }} />
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Nuage de mots : la taille dit la fréquence, le premier passe en Pinyon ---------- */
export function WordCloud({ words }: { words: [string, number][] }) {
  const max = Math.max(1, ...words.map((w) => w[1]));
  // ordre stable mais aéré : le plus cité au centre
  const arranged = useMemo(() => {
    const out: [string, number][] = [];
    [...words].sort((a, b) => b[1] - a[1]).forEach((w, i) => (i % 2 ? out.push(w) : out.unshift(w)));
    return out;
  }, [words]);
  const top = words[0]?.[0];
  if (!words.length) return <p className="lv-empty">Les mots apparaîtront ici à mesure que la salle répond.</p>;
  return (
    <div className="lv-cloud">
      <AnimatePresence>
        {arranged.map(([w, n], i) => (
          <motion.span
            key={w}
            layout
            initial={{ opacity: 0, scale: 0.6, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className={(w === top ? "top " : "") + (i % 3 === 1 ? "soft" : "")}
            style={{ fontSize: `calc(var(--lv-cloud) * ${0.55 + (n / max) * 1.45})` }}
            title={`${n} fois`}
          >
            {w}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Confettis sobres : fines lamelles latte, crème et charbon ---------- */
export function Confetti({ n = 70 }: { n?: number }) {
  const bits = useMemo(() => Array.from({ length: n }, (_, i) => ({
    x: Math.random() * 100, d: 2.8 + Math.random() * 2.6, delay: Math.random() * 1.6, r: Math.random() * 720 - 360,
    w: 4 + Math.random() * 5, h: 10 + Math.random() * 12, c: ["#DCBFAA", "#E3D3C5", "#F9F8F0", "#DCBFAA", "#252525"][i % 5], sway: Math.random() * 60 - 30,
  })), [n]);
  return (
    <div className="lv-confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.i
          key={i}
          style={{ left: b.x + "%", width: b.w, height: b.h, background: b.c }}
          initial={{ y: "-10vh", rotate: 0, x: 0, opacity: 0 }}
          animate={{ y: "110vh", rotate: b.r, x: b.sway, opacity: [0, 1, 1, 0.9] }}
          transition={{ duration: b.d, delay: b.delay, ease: [0.3, 0.1, 0.6, 1] }}
        />
      ))}
    </div>
  );
}

/* ---------- La scène : ce que voit la salle (cockpit, aperçu et mode Projeter) ---------- */
export function Stage({ pub, big, names }: { pub: PublicState; big?: boolean; names: Record<string, string> }) {
  const a = pub.act;
  const left = useLeft(pub.left, pub.seq);
  const url = roomUrl(pub.code);
  return (
    <div className={"lv-stage" + (big ? " big" : "")}>
      <header className="lv-stage-top">
        <Wordmark width={big ? 120 : 92} />
        <span className="lv-stage-title">{pub.training.title} · {pub.training.maison}</span>
        <span className="lv-stage-code">
          {a.kind !== "accueil" && <QrCode text={url} size={big ? 64 : 40} />}
          <span>Code <b>{pub.code}</b></span>
        </span>
      </header>
      <AnimatePresence mode="wait">
        <motion.section key={a.id + (a.kind === "quiz" || a.kind === "sondage" ? a.phase : "")} className="lv-stage-body" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.6, ease }}>
          {a.kind === "accueil" && (
            <div className="lv-welcome">
              <div className="lv-welcome-qr">
                <QrCode text={url} size="100%" />
              </div>
              <div>
                <div className="eyebrow">{a.resume ? "La formation reprend" : "Rejoignez la salle"}</div>
                <h1>{a.resume ? <Lettrine>Bon retour</Lettrine> : <>Scannez, ou tapez le code <b className="lv-code-big">{pub.code}</b></>}</h1>
                <p className="lv-url">{url.replace(/^https?:\/\//, "")}</p>
                <div className="lv-crowd">
                  <AnimatePresence>
                    {pub.here.map((rid) => (
                      <motion.span key={rid} initial={{ opacity: 0, scale: 0.5, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>{names[rid] ?? "Invité"}</motion.span>
                    ))}
                  </AnimatePresence>
                </div>
                <p className="lv-muted">{pub.connected} connecté{pub.connected > 1 ? "s" : ""} · {pub.roster.length} attendus</p>
              </div>
            </div>
          )}

          {a.kind === "emargement" && (
            <div className="lv-block">
              <div className="eyebrow">Émargement · {a.slot}</div>
              <h1>Signez votre présence <span className="lv-muted">sur votre téléphone</span></h1>
              <div className="lv-sign-grid">
                {pub.roster.map((r) => {
                  const ok = pub.tally.got.includes(r.rid);
                  return <motion.span key={r.rid} className={ok ? "ok" : ""} animate={{ scale: ok ? [1, 1.08, 1] : 1 }} transition={{ duration: 0.5 }}>{r.name}{ok && <svg viewBox="0 0 24 24" width="14"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>}</motion.span>;
                })}
              </div>
              <Meter n={pub.tally.n} of={pub.roster.length} label="signatures" />
            </div>
          )}

          {a.kind === "quiz" && (
            <div className="lv-block">
              <div className="lv-quiz-meta">
                <span>{a.title} · question {a.n} / {a.total}</span>
                <div className="lv-timer"><motion.i animate={{ scaleX: a.phase === "question" && left !== null ? left / (a.seconds * 1000) : 0 }} transition={{ duration: 0.25, ease: "linear" }} /><b>{a.phase === "question" && left !== null ? Math.ceil(left / 1000) : "·"}</b></div>
                <span>{pub.tally.n} réponse{pub.tally.n > 1 ? "s" : ""} / {pub.connected}</span>
              </div>
              <h1 className="lv-q">{a.q.q}</h1>
              <div className={"lv-q-body" + (a.q.type === "image" ? " with-art" : "")}>
                {a.q.type === "image" && a.q.art && <div className="lv-art"><Art id={a.q.art} /></div>}
                {a.q.type !== "estimate" && <Bars options={a.q.options} counts={pub.tally.counts ?? []} good={a.phase === "reveal" ? pub.solution?.good : undefined} show={a.phase === "reveal"} />}
                {a.q.type === "estimate" && <EstimateStage q={a.q} values={pub.tally.values ?? []} truth={a.phase === "reveal" ? pub.solution?.answer : undefined} />}
              </div>
              {a.phase === "reveal" && pub.solution?.fact && <motion.p className="lv-fact" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }}>{pub.solution.fact}</motion.p>}
            </div>
          )}

          {a.kind === "sondage" && (
            <div className="lv-block">
              <div className="eyebrow">Sondage {a.phase === "reveal" ? "· résultats" : "en direct"}</div>
              <h1 className="lv-q">{a.question}</h1>
              <Bars options={a.options} counts={pub.tally.counts ?? []} />
              <Meter n={pub.tally.n} of={pub.connected} label="votes" />
            </div>
          )}

          {a.kind === "nuage" && (
            <div className="lv-block">
              <div className="eyebrow">Nuage de mots</div>
              <h1 className="lv-q">{a.prompt}</h1>
              <WordCloud words={pub.tally.words ?? []} />
            </div>
          )}

          {a.kind === "pause" && (
            <div className="lv-pause">
              <div className="lv-pause-ill"><Hourglass /></div>
              <div>
                <div className="eyebrow">Pause · {a.minutes} minutes</div>
                <div className="lv-clock">{left !== null ? mmss(left) : "0:00"}</div>
                <p className="lv-muted">Retour en salle à {a.until}. Vos téléphones vous préviendront.</p>
              </div>
            </div>
          )}

          {a.kind === "diapo" && (() => {
            const Ill = SLIDE_ILL[a.slide.ill] ?? Column;
            return (
              <div className="lv-slide">
                <div className="lv-slide-arch"><Ill /></div>
                <div>
                  <div className="eyebrow">{a.slide.kicker} · {a.index} / {a.total}</div>
                  <h1><Lettrine>{a.slide.title}</Lettrine></h1>
                  <ol>{a.slide.points.map((p, k) => <motion.li key={p} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + k * 0.15, duration: 0.7, ease }}><em>{k + 1}</em>{p}</motion.li>)}</ol>
                </div>
              </div>
            );
          })()}

          {a.kind === "podium" && <Podium board={pub.board} />}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}

function EstimateStage({ q, values, truth }: { q: Extract<PhoneQ, { type: "estimate" }>; values: number[]; truth?: number }) {
  const at = (v: number) => `${Math.max(0, Math.min(100, ((v - q.min) / (q.max - q.min)) * 100))}%`;
  return (
    <div className="lv-est">
      <div className="lv-est-track">
        {values.map((v, k) => <motion.i key={k} initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ left: at(v) }} />)}
        {truth !== undefined && <motion.b initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8, ease }} style={{ left: at(truth) }}><em>{truth.toLocaleString("fr-FR")} {q.unit}</em></motion.b>}
      </div>
      <div className="lv-est-scale"><span>{q.min.toLocaleString("fr-FR")}</span><span>{q.max.toLocaleString("fr-FR")} {q.unit}</span></div>
    </div>
  );
}

function Meter({ n, of, label }: { n: number; of: number; label: string }) {
  return (
    <div className="lv-meter">
      <motion.i initial={false} animate={{ scaleX: of ? Math.min(1, n / of) : 0 }} transition={{ duration: 0.8, ease }} />
      <span>{n} / {of} {label}</span>
    </div>
  );
}

export function Podium({ board }: { board: PublicState["board"] }) {
  const top = [board[1], board[0], board[2]];
  return (
    <div className="lv-podium">
      <Confetti />
      <h1><Lettrine>Podium</Lettrine></h1>
      {!board.length && <p className="lv-muted">Lancez un quiz : le podium se remplit avec les points de la salle.</p>}
      <div className="lv-steps">
        {top.map((e, k) => e && (
          <motion.div key={e.rid} className={"lv-step s" + [2, 1, 3][k]} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: [0.6, 1.2, 0.2][k], duration: 0.9, ease }}>
            {k === 1 && <span className="lv-crown"><Picto name="couronne" size={40} draw /></span>}
            <b>{e.name}</b>
            <span>{e.pts.toLocaleString("fr-FR")} pts</span>
            <div className="lv-step-block"><em>{[2, 1, 3][k]}</em></div>
          </motion.div>
        ))}
      </div>
      {board.length > 3 && (
        <ol className="lv-rest" start={4}>
          {board.slice(3, 8).map((e) => <li key={e.rid}><b>{e.name}</b><span>{e.pts.toLocaleString("fr-FR")}</span></li>)}
        </ol>
      )}
    </div>
  );
}
