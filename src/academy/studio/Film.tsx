import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ease } from "../../components/UI";
import { AcademyEmblem } from "../kit";
import { Ambience } from "./ambience";
import { fmt, lineAt, ROMAN, segDur, type Film, type Lang, type PaulineSeg } from "./model";
import { SHOTS } from "./shots";

/* ==========================================================================
   Le lecteur de leçon narrée : voix off, plans animés calés phrase par phrase,
   sous-titres, point d'étape interactif, emplacements vidéo de Pauline,
   nappe musicale. Anglais par défaut, sous-titré en français.
   ========================================================================== */

type Subs = "fr" | "en" | "off";
type QuizState = null | { phase: "ask" } | { phase: "fb"; pick: number };

const Ico = {
  play: <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none" /></svg>,
  pause: <svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12" /></svg>,
  back: <svg viewBox="0 0 24 24"><path d="M11 7 6 12l5 5M6 12h12" /></svg>,
  fwd: <svg viewBox="0 0 24 24"><path d="m13 7 5 5-5 5M18 12H6" /></svg>,
  full: <svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>,
  list: <svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h9" /></svg>,
  replay: <svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg>,
};

export function FilmPlayer({ film, onDone, compact }: { film: Film; onDone?: () => void; compact?: boolean }) {
  const segs = film.segments;
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [subs, setSubs] = useState<Subs>("fr");
  const [speed, setSpeed] = useState(1);
  const [music, setMusic] = useState(true);
  const [quiz, setQuiz] = useState<QuizState>(null);
  const [ended, setEnded] = useState(false);
  const [chapters, setChapters] = useState(false);
  const [t, setT] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const amb = useRef<Ambience | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const seekTo = useRef(0);
  const clock = useRef({ at: 0, base: 0, i: -1 }); // horloge des séquences sans voix
  const st = useRef({ idx, quiz, playing, lang, speed });
  st.current = { idx, quiz, playing, lang, speed };
  const seg = segs[idx];

  const durs = useMemo(() => segs.map((s) => segDur(film, s, lang)), [lang]);
  const total = durs.reduce((a, b) => a + b, 0);
  const before = durs.slice(0, idx).reduce((a, b) => a + b, 0);

  /* l'élément audio, créé une fois */
  useEffect(() => {
    const a = new Audio(); a.preload = "auto"; audio.current = a;
    amb.current = new Ambience();
    const onEnd = () => {
      const { idx: i, quiz: q } = st.current; const s = segs[i];
      if (s.kind === "quiz" && !q) { setQuiz({ phase: "ask" }); return; }
      go(i + 1);
    };
    a.addEventListener("ended", onEnd);
    return () => { a.pause(); a.removeEventListener("ended", onEnd); amb.current?.close(); };
  }, []);

  /* précharge la séquence suivante */
  useEffect(() => {
    const n = segs[idx + 1];
    if (n && n.kind !== "pauline") { const l = document.createElement("link"); l.rel = "preload"; l.as = "audio"; l.href = "./" + film.audio.segments[n.id][lang].file; document.head.appendChild(l); return () => l.remove(); }
  }, [idx, lang]);

  /* charge la séquence en cours */
  useEffect(() => {
    if (!started) return;
    const a = audio.current!;
    setQuiz(null);
    if (seg.kind === "pauline") { a.pause(); clock.current = { at: performance.now(), base: seekTo.current, i: idx }; setT(seekTo.current); }
    else {
      a.src = "./" + film.audio.segments[seg.id][lang].file;
      a.playbackRate = speed;
      const at = seekTo.current;
      const go0 = () => { a.currentTime = at; a.playbackRate = st.current.speed; if (st.current.playing) a.play().catch(() => setPlaying(false)); };
      if (a.readyState >= 1) go0(); else a.addEventListener("loadedmetadata", go0, { once: true });
    }
    if (music) { amb.current!.chord(idx); if (idx > 0 && seekTo.current === 0) amb.current!.chime(); }
    seekTo.current = 0;
  }, [idx, lang, started]);

  /* lecture et pause */
  useEffect(() => {
    if (!started) return;
    const a = audio.current!;
    if (seg.kind === "pauline") { if (playing) clock.current = { at: performance.now(), base: t, i: idx }; }
    else if (!(seg.kind === "quiz" && quiz?.phase === "ask")) { if (playing) a.play().catch(() => setPlaying(false)); else a.pause(); }
    amb.current!.on(music && playing);
  }, [playing]);
  useEffect(() => { if (audio.current) audio.current.playbackRate = speed; }, [speed]);
  useEffect(() => { if (started) amb.current!.on(music && playing); if (music && started) amb.current!.chord(idx); }, [music]);

  /* l'horloge d'affichage */
  useEffect(() => {
    if (!started) return;
    let raf = 0;
    const tick = () => {
      const s = segs[st.current.idx];
      if (s.kind === "pauline") {
        if (st.current.playing && clock.current.i === st.current.idx) {
          const now = clock.current.base + ((performance.now() - clock.current.at) / 1000) * st.current.speed;
          setT(now);
          if (now >= s.seconds) { go(st.current.idx + 1); }
        }
      } else if (audio.current && !st.current.quiz) setT(audio.current.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started]);

  function go(i: number, at = 0) {
    if (i >= segs.length) { setEnded(true); setPlaying(false); audio.current?.pause(); amb.current?.on(false); onDone?.(); return; }
    seekTo.current = at; setT(at);
    if (i === st.current.idx) { // même séquence : on se contente de déplacer la tête de lecture
      const s = segs[i];
      if (s.kind === "pauline") clock.current = { at: performance.now(), base: at, i };
      else if (audio.current) audio.current.currentTime = at;
      seekTo.current = 0; return;
    }
    setIdx(i);
  }

  function start() {
    setStarted(true); setPlaying(true); setEnded(false);
    // débloque l'audio sur iOS : le premier play() doit venir du geste
    const a = audio.current!; a.src = "./" + film.audio.segments[segs[0].kind === "pauline" ? segs[1].id : segs[0].id][lang].file; a.play().catch(() => {});
    if (music) { amb.current!.chord(0); amb.current!.on(true); }
  }
  function replay() { setEnded(false); setQuiz(null); seekTo.current = 0; if (idx === 0) { audio.current!.currentTime = 0; } setIdx(0); setPlaying(true); setT(0); if (music) amb.current!.on(true); }

  function pick(k: number) {
    if (seg.kind !== "quiz") return;
    const right = k === seg.answer;
    setQuiz({ phase: "fb", pick: k });
    const a = audio.current!; a.src = "./" + film.audio.quiz[right ? "right" : "wrong"][lang].file; a.playbackRate = speed; a.currentTime = 0; a.play().catch(() => {});
    setPlaying(true);
  }

  function seekGlobal(x: number) {
    let acc = 0;
    for (let i = 0; i < segs.length; i++) { if (x < acc + durs[i] || i === segs.length - 1) { go(i, Math.max(0, Math.min(durs[i] - 0.2, x - acc))); setEnded(false); return; } acc += durs[i]; }
  }
  function switchLang(l: Lang) {
    if (l === lang) return;
    const ratio = seg.kind === "pauline" ? 1 : segDur(film, seg, l) / segDur(film, seg, lang);
    seekTo.current = seg.kind === "pauline" ? t : Math.max(0, t * ratio); setLang(l);
  }

  /* clavier */
  useEffect(() => {
    if (!started) return;
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select")) return;
      if (e.key === " ") { e.preventDefault(); setPlaying((p) => !p); }
      if (e.key === "ArrowRight") seekGlobal(before + t + 5);
      if (e.key === "ArrowLeft") seekGlobal(Math.max(0, before + t - 5));
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  });

  const track = seg.kind === "pauline" ? null : film.audio.segments[seg.id][lang];
  const b = track ? (quiz ? 99 : lineAt(track.cues, t)) : 0;
  const Shot = seg.kind !== "pauline" ? SHOTS[seg.scene] : null;
  const subLang: Lang | null = subs === "off" ? null : subs;
  let caption = "";
  if (subLang && seg.kind !== "pauline") {
    if (seg.kind === "quiz" && quiz?.phase === "fb") caption = seg[quiz.pick === seg.answer ? "right" : "wrong"][subLang];
    else if (seg.kind === "quiz" && quiz?.phase === "ask") caption = "";
    else caption = seg.lines[Math.min(b, seg.lines.length - 1)]?.[subLang] ?? "";
  }
  const ui: Lang = subs === "en" ? "en" : "fr";
  const pos = before + Math.min(t, durs[idx]);

  return (
    <div className={"sx-player" + (compact ? " compact" : "")} ref={wrap}>
      <div className="sx-frame">
        {/* le plan */}
        {started && (
          <div className="sx-stage" key={idx + "-" + lang}>
            {Shot ? <Shot b={b === 99 ? (seg.kind === "quiz" ? seg.lines.length : 0) : b} /> : <PaulineSlot seg={seg as PaulineSeg} t={t} lang={ui} />}
          </div>
        )}
        {/* le volet en arche, entre deux chapitres */}
        <AnimatePresence>
          {started && idx > 0 && (
            <motion.div key={"wipe" + idx} className="sx-wipe" initial={{ y: "100%" }} animate={{ y: "-110%" }} exit={{ opacity: 0 }} transition={{ duration: 1.25, ease: [0.7, 0, 0.3, 1] }} />
          )}
        </AnimatePresence>
        {/* le titre de chapitre */}
        {started && !ended && (
          <AnimatePresence mode="wait">
            <motion.div key={"ch" + idx} className="sx-chapter" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, delay: 0.5, ease }}>
              <span className="sx-ch-n">{ROMAN[idx]}</span><span>{seg.chapter[ui]}</span>
            </motion.div>
          </AnimatePresence>
        )}
        {/* les sous-titres */}
        <div className="sx-subs" aria-live="polite">
          <AnimatePresence mode="wait">
            {started && caption && <motion.p key={idx + "-" + b + "-" + subs + (quiz ? "q" : "")} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }}>{caption}</motion.p>}
          </AnimatePresence>
        </div>
        {/* le point d'étape */}
        <AnimatePresence>
          {seg.kind === "quiz" && quiz && (
            <motion.div className="sx-quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
              <p className="sx-quiz-q">{seg.lines[seg.lines.length - 1][ui]}</p>
              <div className="sx-quiz-opts">
                {seg.choices.map((c, k) => {
                  const fb = quiz.phase === "fb"; const ok = k === seg.answer; const mine = fb && quiz.pick === k;
                  return (
                    <motion.button key={k} type="button" disabled={fb} className={"sx-opt" + (fb && ok ? " ok" : "") + (mine && !ok ? " no" : "")} onClick={() => pick(k)}
                      initial={{ opacity: 0, y: 14 }} animate={{ opacity: fb && !ok && !mine ? 0.4 : 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 * k, ease }}>
                      <span className="sx-opt-k">{"ABC"[k]}</span><span>{c[ui]}{ui === "fr" && <small>{c.en}</small>}</span>
                    </motion.button>
                  );
                })}
              </div>
              {quiz.phase === "ask" && <p className="sx-quiz-hint">{ui === "fr" ? "Choisissez une réponse pour continuer" : "Pick an answer to continue"}</p>}
            </motion.div>
          )}
        </AnimatePresence>
        {/* l'affiche, avant lecture */}
        <AnimatePresence>
          {!started && (
            <motion.div className="sx-poster" exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.8, ease }}>
              <div className="sx-poster-art"><AcademyEmblem size={compact ? 64 : 92} /></div>
              <span className="sx-poster-k">{film.kicker.en}</span>
              <h2 className="sx-poster-t">{film.title.en}</h2>
              <p className="sx-poster-fr">{film.title.fr}</p>
              <button type="button" className="sx-big-play" onClick={start} aria-label="Lancer la leçon">{Ico.play}<span>Lancer la leçon · {fmt(total)}</span></button>
              <p className="sx-poster-m">Voix anglaise, sous-titres français · son conseillé</p>
            </motion.div>
          )}
        </AnimatePresence>
        {/* la fin */}
        <AnimatePresence>
          {ended && (
            <motion.div className="sx-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease }}>
              <span className="sx-poster-k">Leçon terminée</span>
              <h2 className="sx-poster-t">{film.title.en}</h2>
              <p className="sx-poster-fr">{film.title.fr}</p>
              <div className="sx-end-a">
                <button type="button" className="sx-pill" onClick={replay}>{Ico.replay}Revoir</button>
                <a className="sx-pill solid" href="#academy-studio-podcast">Écouter le podcast</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* la liste des chapitres */}
        <AnimatePresence>
          {chapters && (
            <motion.div className="sx-chlist" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.45, ease }}>
              <div className="sx-chlist-h"><b>Chapitres</b><button type="button" onClick={() => setChapters(false)} aria-label="Fermer">×</button></div>
              <ol>
                {segs.map((s, i) => (
                  <li key={s.id}><button type="button" className={i === idx ? "on" : ""} onClick={() => { if (!started) start(); go(i); setEnded(false); setPlaying(true); setChapters(false); }}>
                    <span className="sx-ch-n">{ROMAN[i]}</span><span>{s.chapter[ui]}{s.kind === "pauline" && <em>vidéo de Pauline</em>}{s.kind === "quiz" && <em>question</em>}</span><span className="muted">{fmt(durs[i])}</span>
                  </button></li>
                ))}
              </ol>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* les commandes */}
      <div className="sx-bar">
        <div className="sx-track" role="slider" aria-label="Position dans la leçon" aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.round(pos)} tabIndex={0}
          onClick={(e) => { if (!started) return; const r = e.currentTarget.getBoundingClientRect(); seekGlobal(((e.clientX - r.left) / r.width) * total); }}>
          {durs.map((d, i) => {
            const fill = i < idx ? 1 : i > idx ? 0 : Math.min(1, t / d);
            return (
              <span key={i} className={"sx-tseg" + (segs[i].kind === "pauline" ? " pauline" : "")} style={{ flexGrow: d }} title={segs[i].chapter[ui]}>
                <i style={{ transform: `scaleX(${ended ? 1 : fill})` }} />
              </span>
            );
          })}
        </div>
        <div className="sx-ctl">
          <button type="button" className="sx-btn sx-play" onClick={() => (started ? (ended ? replay() : setPlaying((p) => !p)) : start())} aria-label={playing ? "Pause" : "Lecture"}>{playing ? Ico.pause : ended ? Ico.replay : Ico.play}</button>
          <button type="button" className="sx-btn" onClick={() => started && seekGlobal(Math.max(0, pos - 10))} aria-label="Reculer de 10 secondes">{Ico.back}</button>
          <button type="button" className="sx-btn" onClick={() => started && go(idx + 1)} aria-label="Chapitre suivant">{Ico.fwd}</button>
          <span className="sx-time">{fmt(pos)} <span className="muted">/ {fmt(total)}</span></span>
          <span className="sx-sp" />
          <Seg label="Voix" value={lang} items={[["en", "EN"], ["fr", "FR"]]} onChange={(v) => switchLang(v as Lang)} />
          <Seg label="Sous-titres" value={subs} items={[["fr", "FR"], ["en", "EN"], ["off", "—"]]} onChange={(v) => setSubs(v as Subs)} />
          <button type="button" className="sx-chip" onClick={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 0.85 : 1))} aria-label="Vitesse">{speed}×</button>
          <button type="button" className={"sx-chip" + (music ? " on" : "")} onClick={() => setMusic((m) => !m)} aria-pressed={music}>Musique</button>
          <button type="button" className="sx-btn" onClick={() => setChapters((c) => !c)} aria-label="Chapitres">{Ico.list}</button>
          <button type="button" className="sx-btn" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : wrap.current?.requestFullscreen?.())} aria-label="Plein écran">{Ico.full}</button>
        </div>
      </div>
    </div>
  );
}

function Seg({ label, value, items, onChange }: { label: string; value: string; items: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="sx-seg" role="group" aria-label={label}>
      <span className="sx-seg-l">{label}</span>
      {items.map(([v, t]) => <button key={v} type="button" className={value === v ? "on" : ""} aria-pressed={value === v} onClick={() => onChange(v)}>{t}</button>)}
    </div>
  );
}

/* L'emplacement d'une vidéo de Pauline. Sans vidéo, on montre le cadre et le
   texte qu'elle lira, mot à mot, comme un prompteur. */
function PaulineSlot({ seg, t, lang }: { seg: PaulineSeg; t: number; lang: Lang }) {
  if (seg.video) return <video className="sx-video" src={seg.video} autoPlay playsInline />;
  const words = seg.script.fr.split(" ");
  const shown = Math.floor((t / (seg.seconds * 0.92)) * words.length);
  return (
    <div className="sx-pauline">
      <div className="sx-pauline-frame">
        <svg viewBox="0 0 200 260" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 260 V100 A90 90 0 0 1 190 100 V260 Z" fill="var(--clatte)" stroke="none" />
          <motion.path d="M10 260 V100 A90 90 0 0 1 190 100 V260" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1] }} />
          {/* un buste au trait, chignon, col */}
          <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.6, ease }}>
            <path d="M58 260 Q60 200 100 192 Q140 200 142 260" fill="var(--latte)" />
            <path d="M88 178 V194 M112 178 V194 M88 194 L100 210 L112 194" />
            <ellipse cx={100} cy={146} rx={27} ry={34} fill="var(--sand)" />
            <path d="M73 140 Q76 106 102 108 Q128 110 127 144 Q118 120 98 122 Q82 124 73 140 Z" fill="var(--ink)" stroke="none" />
            <circle cx={120} cy={110} r={10} fill="var(--ink)" stroke="none" />
          </motion.g>
          <motion.circle cx={172} cy={36} r={5} fill="#b3472f" stroke="none" animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
        </svg>
        <span className="sx-pauline-name">Pauline</span>
      </div>
      <div className="sx-pauline-r">
        <span className="sx-tag">Vidéo à tourner · {seg.seconds} s au téléphone</span>
        <h3>{seg.chapter[lang]}</h3>
        <p className="sx-prompt">{words.map((w, i) => <span key={i} className={i < shown ? "on" : ""}>{w} </span>)}</p>
        <p className="sx-pauline-en">{seg.script.en}</p>
      </div>
    </div>
  );
}
