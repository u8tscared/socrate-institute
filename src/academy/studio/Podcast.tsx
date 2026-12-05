import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ease } from "../../components/UI";
import { fmt, lineAt, type Film } from "./model";

/* Le podcast de la leçon : deux voix, transcription synchronisée, traduction française. */
export function PodcastPlayer({ film }: { film: Film }) {
  const pc = film.podcast, tr = film.audio.podcast;
  const a = useRef<HTMLAudioElement | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [fr, setFr] = useState(true);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    const el = new Audio("./" + tr.file); el.preload = "auto"; a.current = el;
    const end = () => setPlaying(false);
    el.addEventListener("ended", end);
    let raf = 0; const tick = () => { setT(el.currentTime); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    return () => { el.pause(); el.removeEventListener("ended", end); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => { if (a.current) a.current.playbackRate = speed; }, [speed]);
  const toggle = () => { const el = a.current!; if (el.paused) { el.play(); setPlaying(true); } else { el.pause(); setPlaying(false); } };
  const seek = (s: number) => { const el = a.current!; el.currentTime = s; if (el.paused) { el.play(); setPlaying(true); } };
  const cur = t > 0 ? lineAt(tr.cues, t) : -1;
  const who = cur >= 0 ? pc.lines[cur].who : "";
  useEffect(() => {
    const li = list.current?.children[cur] as HTMLElement | undefined;
    if (li && list.current) list.current.scrollTo({ top: li.offsetTop - list.current.offsetTop - 80, behavior: "smooth" });
  }, [cur]);

  return (
    <div className="sx-pod">
      <div className="sx-pod-cover">
        <div className="sx-pod-art">
          <svg viewBox="0 0 300 300" aria-hidden="true">
            <rect width={300} height={300} rx={28} fill="var(--ink)" />
            <path d="M70 300 V140 A80 80 0 0 1 230 140 V300" fill="var(--latte)" />
            <path d="M88 300 V144 A62 62 0 0 1 212 144 V300" fill="none" stroke="var(--ink)" strokeWidth={1.4} />
            <text x={150} y={60} textAnchor="middle" fill="var(--sand)" fontSize={11} letterSpacing={4} fontFamily="DM Sans, Arial">THE SOCRATE SESSIONS</text>
            <text x={150} y={210} textAnchor="middle" fill="var(--ink)" fontSize={44} fontFamily="Pinyon Script, cursive">Episode {pc.episode}</text>
          </svg>
          <div className="sx-pod-eq" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
              <motion.i key={i} animate={playing ? { scaleY: [0.2, 0.4 + ((i * 37) % 60) / 100, 0.25, 0.3 + ((i * 53) % 70) / 100, 0.2] } : { scaleY: 0.12 }}
                transition={playing ? { duration: 1.1 + (i % 5) * 0.17, repeat: Infinity, ease: "easeInOut" } : { duration: 0.5 }} />
            ))}
          </div>
        </div>
        <div className="sx-pod-meta">
          <span className="eyebrow">{pc.show} · Épisode {pc.episode}</span>
          <h2 className="sx-pod-t">{pc.title.en}</h2>
          <p className="sx-poster-fr">{pc.title.fr}</p>
          <div className="sx-pod-hosts">
            {Object.entries(pc.speakers).map(([id, s]) => (
              <div key={id} className={"sx-host" + (who === id && playing ? " on" : "")}>
                <span className="sx-host-a">{s.name[0]}</span>
                <span><b>{s.name}</b><small>{s.role.fr} · voix de synthèse</small></span>
              </div>
            ))}
          </div>
          <div className="sx-pod-ctl">
            <button type="button" className="sx-btn sx-play" onClick={toggle} aria-label={playing ? "Pause" : "Écouter"}>
              {playing ? <svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none" /></svg>}
            </button>
            <div className="sx-pod-track" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * tr.dur); }}>
              <i style={{ transform: `scaleX(${t / tr.dur})` }} />
            </div>
            <span className="sx-time">{fmt(t)} <span className="muted">/ {fmt(tr.dur)}</span></span>
            <button type="button" className="sx-chip" onClick={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}>{speed}×</button>
            <button type="button" className={"sx-chip" + (fr ? " on" : "")} onClick={() => setFr((x) => !x)} aria-pressed={fr}>Traduction FR</button>
          </div>
        </div>
      </div>
      <ol className="sx-transcript" ref={list}>
        {pc.lines.map((l, i) => (
          <motion.li key={i} className={i === cur ? "on" : i < cur ? "past" : ""} onClick={() => seek(tr.cues[i])}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: Math.min(i, 8) * 0.04, ease }}>
            <span className="sx-tr-who">{pc.speakers[l.who].name}</span>
            <span className="sx-tr-txt">{l.en}{fr && <small>{l.fr}</small>}</span>
            <span className="sx-tr-t">{fmt(tr.cues[i])}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
