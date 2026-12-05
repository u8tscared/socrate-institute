import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ease } from "../components/UI";
import { Arche, Picto, type PictoName } from "../design";
import { GLOSSARY, LIBRARY, TRAININGS, type LibItem } from "./data";
import { download } from "./files";
import { openDoc, suggestDoc } from "../docs";
import { readP, setP, uid, useAct, useP, type Note } from "./state";
import { PHead, fmtDate, rel } from "./ui";

/* Bibliothèque : fiches, vidéos, podcast « Les Dialogues de Socrate », glossaire, favoris, carnet de notes. */

type View = "tout" | "fiche" | "video" | "podcast" | "glossaire" | "favoris" | "carnet";
const VIEWS: [View, string][] = [["tout", "Tout"], ["fiche", "Fiches"], ["video", "Vidéos"], ["podcast", "Podcast"], ["glossaire", "Glossaire"], ["favoris", "Favoris"], ["carnet", "Carnet"]];
const ICON: Record<LibItem["kind"], PictoName> = { fiche: "plume", video: "oeil", podcast: "podcast" };
const KLABEL: Record<LibItem["kind"], string> = { fiche: "Fiche mémo", video: "Vidéo", podcast: "Podcast" };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default function Library() {
  const st = useP();
  const act = useAct();
  const [view, setView] = useState<View>("tout");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<LibItem | null>(null);
  const items = LIBRARY.filter((i) => (view === "tout" || i.kind === view || (view === "favoris" && st.favs.includes(i.id))) && (!q || norm(i.title + i.theme + i.summary).includes(norm(q))));
  const fav = (id: string) => {
    const on = !st.favs.includes(id);
    const it = LIBRARY.find((x) => x.id === id);
    act({ change: (p) => ({ ...p, favs: on ? [...p.favs, id] : p.favs.filter((x) => x !== id) }), toast: on ? "Ajouté aux favoris" : "Retiré des favoris", log: on && it ? `Camille Martin a mis « ${it.title} » en favori` : undefined, href: "#participant-bibliotheque" });
  };

  return (
    <div className="pp-page">
      <PHead eyebrow={`${Object.keys(st.read).length} contenus consultés · ${st.favs.length} favoris`} title="Bibliothèque" lead="Les fiches mémo, les vidéos d'atelier, le podcast de Socrate et le glossaire du luxe. Tout ce que vous ouvrez se retrouve dans votre carnet." />
      <div className="row" style={{ gap: 8, flexWrap: "wrap", marginBottom: 14 }}><button type="button" className="btn small ghost" onClick={() => openDoc("livret-culture-luxe")}><span>Ouvrir mon livret Culture Luxe</span><Picto name="malle" size={16} /></button><a className="link small" href="#documents">Tous les documents</a></div>
      <div className="pp-lib-bar">
        <div className="pp-subtabs scroll" role="tablist">
          {VIEWS.map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? "on" : ""} onClick={() => setView(k)}>
              {view === k && <motion.span layoutId="pp-lib" className="pp-subpill" transition={{ duration: 0.5, ease }} />}<span>{l}{k === "carnet" ? ` · ${st.notes.length}` : k === "favoris" ? ` · ${st.favs.length}` : ""}</span>
            </button>
          ))}
        </div>
        {view !== "carnet" && <label className="pp-search"><Picto name="oeil" size={16} flat /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={view === "glossaire" ? "Chercher un terme…" : "Chercher…"} aria-label="Rechercher" /></label>}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
          {view === "glossaire" ? <Glossary q={q} /> : view === "carnet" ? <Carnet /> : (
            <>
              {view === "tout" && !q && <PodcastHero onOpen={() => setOpen(LIBRARY.find((x) => x.id === "p-04")!)} />}
              {items.length === 0 && <p className="muted">{view === "favoris" ? "Touchez l'étoile d'un contenu pour le retrouver ici." : "Aucun résultat."}</p>}
              <div className="pp-lib-grid">
                {items.map((it, k) => (
                  <motion.article key={it.id} className={"pp-lib-card " + it.kind} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.04, duration: 0.6, ease }}>
                    <button type="button" className="pp-lib-open" onClick={() => setOpen(it)} aria-label={`Ouvrir ${it.title}`}>
                      <Arche fill={it.kind === "podcast" ? "ink" : it.kind === "video" ? "clatte" : "warm"} className="pp-lib-arch"><Picto name={ICON[it.kind]} size={44} /></Arche>
                      <span className="pp-lib-kind">{KLABEL[it.kind]} · {it.minutes} min{it.before ? " · à voir avant la session" : ""}</span>
                      <b>{it.title}</b>
                      <span className="muted small">{it.summary}</span>
                      {st.read[it.id] ? <span className="pp-lib-done"><Picto name="coche" size={12} flat /> {it.kind === "fiche" ? "Lue" : it.kind === "video" ? "Vue" : "Écouté"}</span> : st.pos[it.id] ? <span className="pp-lib-prog"><i style={{ width: `${Math.min(100, (st.pos[it.id] / (it.minutes * 60)) * 100)}%` }} /></span> : null}
                    </button>
                    <button type="button" className={"pp-star" + (st.favs.includes(it.id) ? " on" : "")} aria-pressed={st.favs.includes(it.id)} aria-label="Favori" onClick={() => fav(it.id)}>
                      <svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>
                    </button>
                  </motion.article>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <Reader item={open} onClose={() => setOpen(null)} onFav={fav} />
    </div>
  );
}

function PodcastHero({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.button type="button" className="pp-pod-hero" onClick={onOpen} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
      <div className="pp-pod-wave" aria-hidden="true">{Array.from({ length: 36 }, (_, k) => <motion.i key={k} animate={{ scaleY: [0.3, 0.4 + ((k * 37) % 60) / 100, 0.3] }} transition={{ duration: 1.6 + (k % 5) * 0.2, repeat: Infinity, ease: "easeInOut", delay: k * 0.04 }} />)}</div>
      <div className="pp-pod-txt">
        <span className="eyebrow">Le podcast de Socrate · nouvel épisode</span>
        <b><span className="L">L</span>es Dialogues de Socrate</b>
        <span>Épisode 4 · Clienteling, l'art de se souvenir · 22 min</span>
      </div>
      <span className="pp-pod-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" /></svg></span>
    </motion.button>
  );
}

/* ---------- Lecteur : fiche, vidéo, épisode ---------- */
function Reader({ item, onClose, onFav }: { item: LibItem | null; onClose: () => void; onFav: (id: string) => void }) {
  useEffect(() => {
    if (!item) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [item]);
  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div className="pp-reader-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="pp-reader" role="dialog" aria-modal="true" aria-label={item.title} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.6, ease }} onClick={(e) => e.stopPropagation()}>
            <ReaderBody item={item} onClose={onClose} onFav={onFav} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function ReaderBody({ item, onClose, onFav }: { item: LibItem; onClose: () => void; onFav: (id: string) => void }) {
  const st = useP();
  const act = useAct();
  const [note, setNote] = useState("");
  const done = !!st.read[item.id];
  const markDone = (silent?: boolean) => {
    if (readP().read[item.id]) return;
    act({ change: (p) => ({ ...p, read: { ...p.read, [item.id]: Date.now() } }), log: `Camille Martin a ${item.kind === "fiche" ? "lu la fiche" : item.kind === "video" ? "regardé la vidéo" : "écouté l'épisode"} « ${item.title} »`, href: "#participant-bibliotheque", toast: silent ? undefined : item.kind === "fiche" ? "Fiche marquée comme lue" : item.kind === "video" ? "Vidéo terminée" : "Épisode écouté" });
  };
  const saveNote = () => {
    if (!note.trim()) return;
    const n: Note = { id: uid("n"), at: Date.now(), title: item.title, text: note.trim(), ref: item.id };
    act({ change: (p) => ({ ...p, notes: [n, ...p.notes] }), toast: "Note ajoutée au carnet", log: `Camille Martin a pris une note sur « ${item.title} »`, href: "#participant-bibliotheque" });
    setNote("");
  };
  const mine = st.notes.filter((n) => n.ref === item.id);
  return (
    <>
      <div className="pp-reader-bar">
        <span className="pp-lib-kind">{KLABEL[item.kind]} · {item.theme}</span>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className={"pp-star inline" + (st.favs.includes(item.id) ? " on" : "")} aria-pressed={st.favs.includes(item.id)} aria-label="Favori" onClick={() => onFav(item.id)}><svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg></button>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}>×</button>
        </div>
      </div>
      <h2 className="pp-reader-title">{item.title}</h2>
      <p className="muted small">{item.by} · {item.minutes} min</p>
      {item.kind === "fiche" && (
        <div className="pp-fiche">
          {item.body!.map((p, k) => <motion.p key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + k * 0.12, duration: 0.6, ease }}>{k === 0 ? <><span className="L">{p[0]}</span>{p.slice(1)}</> : p}</motion.p>)}
          <button type="button" className={"btn small " + (done ? "ghost" : "solid")} disabled={done} onClick={() => markDone()}><span>{done ? "Lue · " + fmtDate(st.read[item.id], { day: "numeric", month: "short" }) : "J'ai lu cette fiche"}</span><Picto name="coche" size={16} /></button>
          <button type="button" className="btn small ghost" onClick={() => { markDone(true); openDoc(suggestDoc(item.title + " " + item.theme, "fiche-culture-luxe")); }}><span>Ouvrir la fiche mise en page</span><Picto name="plume" size={16} /></button>
        </div>
      )}
      {item.kind !== "fiche" && <Player item={item} onEnd={() => markDone()} />}
      <div className="pp-reader-notes">
        <span className="lbl">Mes notes</span>
        {mine.map((n) => <div key={n.id} className="pp-note-mini"><span>{n.text}</span><em>{rel(n.at)}</em></div>)}
        <div className="pp-note-add"><textarea className="pp-textarea" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Une idée à garder, une phrase à réutiliser en boutique…" /><button type="button" className="btn solid small" disabled={!note.trim()} onClick={saveNote}><span>Noter</span></button></div>
      </div>
    </>
  );
}

/* Lecteur vidéo / audio. Démo : les vidéos sont des scènes dessinées ; les épisodes sont lus
   par la voix de synthèse du navigateur quand elle existe. La position est gardée. */
function Player({ item, onEnd }: { item: LibItem; onEnd: () => void }) {
  const total = item.minutes * 60;
  const [t, setT] = useState(() => readP().pos[item.id] ?? 0);
  const [play, setPlay] = useState(false);
  const [speed, setSpeed] = useState(1);
  const saved = useRef(t);
  const chapters = item.chapters ?? [];
  const chAt = (k: number) => Math.round((total * k) / chapters.length);
  const cur = Math.min(chapters.length - 1, Math.floor((t / total) * chapters.length));
  const voice = typeof window !== "undefined" && "speechSynthesis" in window && item.kind === "podcast";

  useEffect(() => {
    if (!play) return;
    const iv = setInterval(() => setT((x) => Math.min(total, x + 1 * speed * (item.kind === "video" ? 6 : 1))), 1000);
    return () => clearInterval(iv);
  }, [play, speed]);
  useEffect(() => {
    if (t >= total * 0.9) onEnd();
    if (t >= total) setPlay(false);
    if (Math.abs(t - saved.current) >= 5 || t >= total) { saved.current = t; setP((p) => ({ ...p, pos: { ...p.pos, [item.id]: t } })); }
  }, [t]);
  useEffect(() => {
    if (!voice) return;
    const s = window.speechSynthesis;
    if (play) {
      s.cancel();
      const txt = `${item.theme}. ${item.title}. ${item.by}. ${item.summary} ` + chapters.slice(cur).map((c, k) => `${k === 0 ? "" : "Puis, "}${c}.`).join(" ");
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = "fr-FR"; u.rate = 0.95 * speed;
      const fr = s.getVoices().find((v) => v.lang.startsWith("fr"));
      if (fr) u.voice = fr;
      s.speak(u);
    } else s.cancel();
    return () => s.cancel();
  }, [play, speed]);
  useEffect(() => () => { setP((p) => ({ ...p, pos: { ...p.pos, [item.id]: saved.current } })); }, []);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const seek = (s: number) => setT(Math.max(0, Math.min(total, s)));
  const bars = useMemo(() => Array.from({ length: 64 }, (_, k) => 0.25 + (((k * 7919) % 97) / 97) * 0.75), []);

  return (
    <div className={"pp-player " + item.kind}>
      <div className="pp-screen">
        {item.kind === "video" ? (
          <div className="pp-video">
            <AnimatePresence mode="wait">
              <motion.div key={cur} className="pp-video-scene" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease }}>
                <Picto name={(["ciseaux", "aiguille", "fil", "flacon", "oeil", "diamant"] as PictoName[])[cur % 6]} size={110} draw />
                <span className="pp-video-cap">{chapters[cur]}</span>
              </motion.div>
            </AnimatePresence>
            {!play && <button type="button" className="pp-video-big" aria-label="Lecture" onClick={() => setPlay(true)}><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" /></svg></button>}
          </div>
        ) : (
          <div className="pp-wave">
            {bars.map((h, k) => <motion.i key={k} className={k / bars.length <= t / total ? "on" : ""} style={{ height: `${h * 100}%` }} animate={play ? { scaleY: [1, 0.55 + (k % 3) * 0.2, 1] } : { scaleY: 1 }} transition={{ duration: 0.8 + (k % 4) * 0.15, repeat: play ? Infinity : 0 }} onClick={() => seek((k / bars.length) * total)} />)}
          </div>
        )}
      </div>
      <div className="pp-controls">
        {item.kind === "podcast" && <button type="button" className="icon-btn" aria-label="Reculer de 15 secondes" onClick={() => seek(t - 15)}>−15</button>}
        <button type="button" className="pp-playbtn" aria-label={play ? "Pause" : "Lecture"} onClick={() => setPlay((p) => !p)}>
          {play ? <svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" /></svg>}
        </button>
        {item.kind === "podcast" && <button type="button" className="icon-btn" aria-label="Avancer de 15 secondes" onClick={() => seek(t + 15)}>+15</button>}
        <div className="pp-scrub" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * total); }} role="slider" aria-label="Position" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.round(t)} tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") seek(t + 10); if (e.key === "ArrowLeft") seek(t - 10); }}>
          <i style={{ width: `${(t / total) * 100}%` }} />
        </div>
        <span className="pp-time">{fmt(t)} / {fmt(total)}</span>
        <button type="button" className="pp-speed" onClick={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)} aria-label="Vitesse">{speed}×</button>
      </div>
      <ol className="pp-chapters">{chapters.map((c, k) => <li key={c}><button type="button" className={k === cur ? "on" : ""} onClick={() => seek(chAt(k))}><span>{fmt(chAt(k))}</span>{c}</button></li>)}</ol>
      <p className="muted small">{item.kind === "video" ? "Démonstration : scènes dessinées, lecture accélérée." : voice ? "Démonstration : l'épisode est lu par la voix de synthèse de votre navigateur." : "Démonstration : lecture simulée."}</p>
    </div>
  );
}

function Glossary({ q }: { q: string }) {
  const list = GLOSSARY.filter((g) => !q || norm(g.t + g.d).includes(norm(q)));
  const letters = [...new Set(GLOSSARY.map((g) => norm(g.t[0]).toUpperCase()))];
  return (
    <div className="pp-gloss">
      <nav className="pp-gloss-az" aria-label="Lettres">{letters.map((l) => <a key={l} href={"#participant-bibliotheque"} onClick={(e) => { e.preventDefault(); document.getElementById("gl-" + l)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>{l}</a>)}</nav>
      <dl>
        {list.map((g, k) => {
          const L = norm(g.t[0]).toUpperCase();
          const first = k === 0 || norm(list[k - 1].t[0]).toUpperCase() !== L;
          return (
            <motion.div key={g.t} id={first ? "gl-" + L : undefined} className="pp-gloss-item" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(k * 0.02, 0.5) }}>
              {first && <span className="pp-gloss-l L">{L}</span>}
              <dt>{g.t}</dt><dd>{g.d}</dd>
            </motion.div>
          );
        })}
      </dl>
      {list.length === 0 && <p className="muted">Aucun terme. Écrivez à Pauline : le glossaire s'enrichit des questions du groupe.</p>}
    </div>
  );
}

function Carnet() {
  const st = useP();
  const act = useAct();
  const [edit, setEdit] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const start = (n?: Note) => { setEdit(n ?? { id: "", at: 0, title: "", text: "" }); setTitle(n?.title ?? ""); setText(n?.text ?? ""); };
  const save = () => {
    if (!text.trim()) return;
    if (edit?.id) act({ change: (p) => ({ ...p, notes: p.notes.map((x) => (x.id === edit.id ? { ...x, title: title || "Sans titre", text, at: Date.now() } : x)) }), toast: "Note mise à jour" });
    else act({ change: (p) => ({ ...p, notes: [{ id: uid("n"), at: Date.now(), title: title || "Sans titre", text }, ...p.notes] }), toast: "Note ajoutée", log: "Camille Martin a ajouté une note à son carnet", href: "#participant-bibliotheque" });
    setEdit(null);
  };
  const del = (id: string) => act({ change: (p) => ({ ...p, notes: p.notes.filter((x) => x.id !== id) }), toast: "Note supprimée" });
  const exportMd = () => {
    const ref = (r?: string) => LIBRARY.find((l) => l.id === r)?.title ?? TRAININGS.find((t) => t.id === r)?.title;
    const md = `# Mon carnet · Socrate Institute\n\nCamille Martin · exporté le ${fmtDate(Date.now())}\n\n` + st.notes.map((n) => `## ${n.title}\n\n_${fmtDate(n.at)}${ref(n.ref) ? " · " + ref(n.ref) : ""}_\n\n${n.text}\n`).join("\n");
    download("carnet-socrate.md", md, "text/markdown;charset=utf-8");
    act({ toast: "Carnet exporté (.md)", log: `Camille Martin a exporté son carnet (${st.notes.length} notes)`, href: "#participant-bibliotheque" });
  };
  return (
    <div className="pp-carnet">
      <div className="row"><button type="button" className="btn solid small" onClick={() => start()}><span>Nouvelle note</span><Picto name="plus" size={16} /></button><button type="button" className="btn ghost small" disabled={!st.notes.length} onClick={exportMd}><span>Exporter le carnet</span><Picto name="telecharger" size={16} /></button></div>
      <AnimatePresence>
        {edit && (
          <motion.div className="pp-note-edit" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease }}>
            <input className="pp-note-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre" aria-label="Titre de la note" autoFocus />
            <textarea className="pp-textarea" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Écrivez…" aria-label="Texte de la note" />
            <div className="row"><button type="button" className="btn solid small" disabled={!text.trim()} onClick={save}><span>Enregistrer</span></button><button type="button" className="link small" onClick={() => setEdit(null)}>Annuler</button></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="pp-notes">
        <AnimatePresence initial={false}>
          {st.notes.map((n) => (
            <motion.article key={n.id} layout className="pp-note-card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.45, ease }}>
              <b>{n.title}</b><p>{n.text}</p>
              <div className="pp-note-foot"><em>{fmtDate(n.at, { day: "numeric", month: "short" })}</em><span><button type="button" className="link small" onClick={() => start(n)}>Modifier</button> <button type="button" className="link small" onClick={() => del(n.id)}>Supprimer</button></span></div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
