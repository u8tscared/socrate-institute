import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { Picto } from "../design";
import pageCss from "./pages.css?inline";
import { PageCtx, SIZE, type Format } from "./parts";
import { markOpened, toggleFav, useDocPrefs } from "./prefs";
import { findDoc } from "./registry";
import { typeLabel, type DocDef } from "./model";
import "./viewer.css";

/* ==========================================================================
   La visionneuse Socrate : pages A4 (portrait, paysage) ou diapositives 16:9,
   miniatures, zoom, clavier, mode lecture, impression / PDF, téléchargement, partage.
   - <DocViewer id onClose onEvent? />   dans un écran React
   - openDoc(id)                          depuis n'importe où (monte sa propre racine)
   ========================================================================== */

if (typeof document !== "undefined" && !document.getElementById("dp-css")) {
  const s = document.createElement("style");
  s.id = "dp-css";
  s.textContent = pageCss;
  document.head.appendChild(s);
}

const EASE = [0.22, 1, 0.36, 1] as const;
export type DocEvent = "open" | "print" | "download" | "share";

export function shareUrl(id: string) {
  return location.origin + location.pathname + location.search + "#documents-" + id;
}

/* Les pages d'un document, chacune avec son contexte (numéro, total, référence). */
export function usePages(doc: DocDef | undefined) {
  return useMemo(() => {
    if (!doc) return [] as ReactElement[];
    const raw = doc.pages();
    return raw.map((p, i) => (
      <PageCtx.Provider key={i} value={{ n: i + 1, total: raw.length, short: doc.short, ref: doc.ref, format: doc.format }}>{p}</PageCtx.Provider>
    ));
  }, [doc]);
}

/* Une page réduite à une largeur donnée (miniatures, cartes de la bibliothèque). */
export function Scaled({ format, width, children }: { format: Format; width: number; children: ReactNode }) {
  const [w, h] = SIZE[format];
  const z = width / w;
  return (
    <div className="dv-scaled" style={{ width, height: h * z }}>
      <div style={{ width: w, height: h, transform: `scale(${z})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
  );
}

const Ico = {
  close: <path d="M6 6l12 12M18 6L6 18" />,
  minus: <path d="M6 12h12" />,
  plus: <path d="M6 12h12M12 6v12" />,
  grid: <path d="M4 4h6v7H4zM14 4h6v7h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
  play: <path d="M8 5l11 7-11 7z" />,
  print: <path d="M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z" />,
  down: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  share: <path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1" />,
  star: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" />,
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  fit: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
};
const I = ({ k }: { k: keyof typeof Ico }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{Ico[k]}</svg>;

function downloadHtml(doc: DocDef, html: string) {
  const [w, h] = SIZE[doc.format];
  const page = doc.format === "a4" ? "210mm 297mm" : doc.format === "a4l" ? "297mm 210mm" : `${w}px ${h}px`;
  const file = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${doc.title} · Socrate Institute</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,200..800&family=Pinyon+Script&display=swap" rel="stylesheet">
<style>${pageCss}
body{margin:0;background:#E7E4DA;display:flex;flex-direction:column;align-items:center;gap:28px;padding:28px 0}
.dp-page{box-shadow:0 18px 50px rgba(37,37,37,.12)} .sd-picto{display:inline-block;vertical-align:middle;flex:none;overflow:visible} .sd-mono{display:block;overflow:visible}
@media print{@page{size:${page};margin:0} body{background:none;padding:0;gap:0;display:block} .dp-page{box-shadow:none;break-after:page;page-break-after:always} .dp-page:last-child{break-after:auto}}
</style></head><body>${html}</body></html>`;
  const blob = new Blob([file], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = doc.title.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") + ".html";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function DocViewer({ id, onClose, onEvent, onNavigate }: { id: string; onClose: () => void; onEvent?: (e: DocEvent, d: DocDef) => void; onNavigate?: (id: string) => void }) {
  const doc = findDoc(id);
  const pages = usePages(doc);
  const prefs = useDocPrefs();
  const [cur, setCur] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [fitMode, setFitMode] = useState<"width" | "page">("width");
  const [thumbs, setThumbs] = useState(() => typeof window !== "undefined" && innerWidth > 900);
  const [reading, setReading] = useState(false);
  const [toast, setToast] = useState("");
  const [box, setBox] = useState({ w: 900, h: 700 });
  const stage = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const fmt = doc?.format ?? "a4";
  const [W, H] = SIZE[fmt];
  const pad = box.w < 600 ? 24 : 64;
  const fitW = (box.w - pad) / W;
  const fitP = Math.min(fitW, (box.h - 48) / H);
  const auto = Math.max(0.2, Math.min(fitMode === "page" ? fitP : fitW, fmt === "slide" ? 1.1 : 1));
  const z = zoom ?? auto;

  useEffect(() => {
    if (!doc) return;
    markOpened(doc.id);
    onEvent?.("open", doc);
    setCur(0); setZoom(null); stage.current?.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc?.id]);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc?.id]);

  // empêche le défilement de la page derrière
  useEffect(() => {
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = o; };
  }, []);

  const say = useCallback((t: string) => { setToast(t); window.setTimeout(() => setToast((x) => (x === t ? "" : x)), 2600); }, []);

  const goTo = useCallback((i: number, smooth = true) => {
    const n = Math.max(0, Math.min(pages.length - 1, i));
    setCur(n);
    if (!reading) refs.current[n]?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }, [pages.length, reading]);

  const onScroll = () => {
    const el = stage.current;
    if (!el) return;
    const mid = el.scrollTop + el.clientHeight * 0.4;
    let best = 0;
    refs.current.forEach((r, i) => { if (r && r.offsetTop <= mid) best = i; });
    if (best !== cur) setCur(best);
  };
  useEffect(() => { thumbRefs.current[cur]?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [cur]);

  const print = useCallback(() => {
    if (!doc) return;
    document.body.classList.add("dv-printing");
    const done = () => { document.body.classList.remove("dv-printing"); removeEventListener("afterprint", done); };
    addEventListener("afterprint", done);
    onEvent?.("print", doc);
    window.setTimeout(() => { window.print(); window.setTimeout(done, 400); }, 60);
  }, [doc, onEvent]);

  const download = () => {
    if (!doc || !printRef.current) return;
    downloadHtml(doc, printRef.current.innerHTML);
    onEvent?.("download", doc);
    say("Document téléchargé · ouvrez-le puis « Imprimer » pour un PDF");
  };
  const share = async () => {
    if (!doc) return;
    const url = shareUrl(doc.id);
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch {
      const t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select();
      try { ok = document.execCommand("copy"); } catch { /* rien */ } t.remove();
    }
    onEvent?.("share", doc);
    say(ok ? "Lien copié : " + url.replace(/^https?:\/\//, "") : url);
  };
  const fav = () => { if (doc) say(toggleFav(doc.id) ? "Ajouté à vos favoris" : "Retiré de vos favoris"); };

  const zoomBy = (d: number) => setZoom(Math.max(0.25, Math.min(2.5, Math.round((z + d) * 100) / 100)));

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") { e.preventDefault(); print(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const next = ["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key);
      if (e.key === "Escape") { e.preventDefault(); if (reading) exitReading(); else onClose(); }
      else if (next) { e.preventDefault(); goTo(cur + 1); }
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); goTo(cur - 1); }
      else if (e.key === "Home") { e.preventDefault(); goTo(0); }
      else if (e.key === "End") { e.preventDefault(); goTo(pages.length - 1); }
      else if (e.key === "+" || e.key === "=") zoomBy(0.1);
      else if (e.key === "-") zoomBy(-0.1);
      else if (e.key === "0") setZoom(null);
      else if (e.key.toLowerCase() === "l" || e.key.toLowerCase() === "f") reading ? exitReading() : enterReading();
      else if (e.key.toLowerCase() === "m") setThumbs((t) => !t);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  const enterReading = () => {
    setReading(true);
    try { void document.documentElement.requestFullscreen?.().catch(() => {}); } catch { /* non disponible */ }
  };
  const exitReading = () => {
    setReading(false);
    try { if (document.fullscreenElement) void document.exitFullscreen(); } catch { /* idem */ }
    window.setTimeout(() => refs.current[cur]?.scrollIntoView({ block: "start" }), 30);
  };
  useEffect(() => {
    const f = () => { if (!document.fullscreenElement && reading) setReading(false); };
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, [reading]);

  if (!doc) {
    return createPortal(
      <div className="dv-root dv-missing" role="dialog" aria-label="Document introuvable">
        <div><Picto name="malle" size={64} /><p>Ce document n'existe pas ou a été déplacé.</p><button type="button" className="dv-btn txt" onClick={onClose}>Revenir</button></div>
      </div>, document.body);
  }

  const favOn = prefs.favs.includes(doc.id);
  const label = fmt === "slide" ? "Diapositive" : "Page";
  return createPortal(
    <motion.div className={"dv-root f-" + fmt} role="dialog" aria-modal="true" aria-label={doc.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <header className="dv-bar">
        <button type="button" className="dv-btn" onClick={onClose} aria-label="Fermer la visionneuse" title="Fermer (Échap)"><I k="close" /></button>
        <div className="dv-title">
          <span className="dv-kind">{typeLabel(doc.type)} · {pages.length} {label.toLowerCase()}s · {doc.updated}</span>
          <b>{doc.title}</b>
        </div>
        <div className="dv-tools">
          <button type="button" className={"dv-btn hide-s" + (thumbs ? " on" : "")} onClick={() => setThumbs(!thumbs)} aria-pressed={thumbs} title="Miniatures (M)" aria-label="Miniatures"><I k="grid" /></button>
          <div className="dv-zoom hide-s" role="group" aria-label="Zoom">
            <button type="button" className="dv-btn" onClick={() => zoomBy(-0.1)} aria-label="Réduire" title="Réduire (−)"><I k="minus" /></button>
            <button type="button" className="dv-pct" onClick={() => { setZoom(null); setFitMode(fitMode === "width" ? "page" : "width"); }} title="Ajuster à la largeur ou à la page (0)">{Math.round(z * 100)} %</button>
            <button type="button" className="dv-btn" onClick={() => zoomBy(0.1)} aria-label="Agrandir" title="Agrandir (+)"><I k="plus" /></button>
          </div>
          <span className="dv-count" aria-live="polite">{label} {cur + 1} / {pages.length}</span>
          <button type="button" className="dv-btn txt" onClick={enterReading} title="Mode lecture (L)"><I k="play" /><span>{fmt === "slide" ? "Présenter" : "Lecture"}</span></button>
          <button type="button" className={"dv-btn" + (favOn ? " on" : "")} onClick={fav} aria-pressed={favOn} aria-label="Favori" title="Favori"><svg viewBox="0 0 24 24" width="18" height="18" fill={favOn ? "#DCBFAA" : "none"} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">{Ico.star}</svg></button>
          <button type="button" className="dv-btn" onClick={share} aria-label="Copier le lien de partage" title="Partager le lien"><I k="share" /></button>
          <button type="button" className="dv-btn" onClick={download} aria-label="Télécharger" title="Télécharger (HTML imprimable)"><I k="down" /></button>
          <button type="button" className="dv-btn txt solid" onClick={print} title="Imprimer ou enregistrer en PDF (Ctrl P)"><I k="print" /><span>PDF</span></button>
        </div>
      </header>

      <div className="dv-main">
        <AnimatePresence initial={false}>
          {thumbs && (
            <motion.aside className="dv-thumbs" aria-label="Miniatures" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
              {pages.map((p, i) => (
                <button key={i} ref={(el) => { thumbRefs.current[i] = el; }} type="button" className={"dv-thumb" + (i === cur ? " on" : "")} onClick={() => { goTo(i); if (innerWidth < 900) setThumbs(false); }} aria-label={`${label} ${i + 1}`} aria-current={i === cur}>
                  <Scaled format={fmt} width={fmt === "slide" ? 168 : fmt === "a4l" ? 160 : 118}>{p}</Scaled>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                </button>
              ))}
            </motion.aside>
          )}
        </AnimatePresence>
        <div className="dv-stage" ref={stage} onScroll={onScroll} tabIndex={-1}>
          {pages.map((p, i) => (
            <motion.div key={i} ref={(el) => { refs.current[i] = el; }} className="dv-sheet" style={{ width: W * z, height: H * z }} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 4) * 0.08, duration: 0.7, ease: EASE }}>
              <div className="dv-sheet-in" style={{ width: W, height: H, transform: `scale(${z})` }}>{p}</div>
            </motion.div>
          ))}
          <p className="dv-end">Fin du document · <button type="button" className="dv-link" onClick={() => goTo(0)}>revenir au début</button></p>
        </div>
        <nav className="dv-nav" aria-label="Pages">
          <button type="button" className="dv-btn" disabled={cur === 0} onClick={() => goTo(cur - 1)} aria-label="Page précédente"><I k="left" /></button>
          <span>{cur + 1} / {pages.length}</span>
          <button type="button" className="dv-btn" disabled={cur === pages.length - 1} onClick={() => goTo(cur + 1)} aria-label="Page suivante"><I k="right" /></button>
          <button type="button" className={"dv-btn show-s" + (thumbs ? " on" : "")} onClick={() => setThumbs(!thumbs)} aria-label="Miniatures"><I k="grid" /></button>
        </nav>
      </div>

      <AnimatePresence>
        {reading && <Reading pages={pages} fmt={fmt} cur={cur} setCur={(n) => setCur(Math.max(0, Math.min(pages.length - 1, n)))} onExit={exitReading} title={doc.title} />}
      </AnimatePresence>

      <AnimatePresence>{toast && <motion.div className="dv-toast" role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.4, ease: EASE }}>{toast}</motion.div>}</AnimatePresence>

      <div className={"dv-print f-" + fmt} ref={printRef} aria-hidden="true">{pages}</div>
    </motion.div>,
    document.body,
  );
}

function Reading({ pages, fmt, cur, setCur, onExit, title }: { pages: ReactElement[]; fmt: Format; cur: number; setCur: (n: number) => void; onExit: () => void; title: string }) {
  const [W, H] = SIZE[fmt];
  const [vp, setVp] = useState({ w: innerWidth, h: innerHeight });
  const [dir, setDir] = useState(1);
  const last = useRef(cur);
  useEffect(() => { setDir(cur >= last.current ? 1 : -1); last.current = cur; }, [cur]);
  useEffect(() => { const r = () => setVp({ w: innerWidth, h: innerHeight }); addEventListener("resize", r); return () => removeEventListener("resize", r); }, []);
  const z = Math.min((vp.w - 40) / W, (vp.h - 90) / H);
  return (
    <motion.div className="dv-reading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} role="dialog" aria-label={"Lecture · " + title}>
      <div className="dv-reading-stage" onClick={(e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); setCur(e.clientX - r.left > r.width / 2 ? cur + 1 : cur - 1); }}>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={cur} className="dv-sheet" style={{ width: W * z, height: H * z }} initial={{ opacity: 0, x: 60 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 * dir }} transition={{ duration: 0.6, ease: EASE }}>
            <div className="dv-sheet-in" style={{ width: W, height: H, transform: `scale(${z})` }}>{pages[cur]}</div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="dv-reading-bar">
        <button type="button" className="dv-btn" onClick={() => setCur(cur - 1)} disabled={cur === 0} aria-label="Précédente"><I k="left" /></button>
        <div className="dv-reading-dots">{pages.map((_, i) => <button key={i} type="button" className={i === cur ? "on" : ""} onClick={() => setCur(i)} aria-label={`Aller à ${i + 1}`} />)}</div>
        <span>{cur + 1} / {pages.length}</span>
        <button type="button" className="dv-btn" onClick={() => setCur(cur + 1)} disabled={cur === pages.length - 1} aria-label="Suivante"><I k="right" /></button>
        <button type="button" className="dv-btn txt" onClick={onExit}><I k="close" /><span>Quitter</span></button>
      </div>
    </motion.div>
  );
}

/* ---------- openDoc(id) : ouvrir la visionneuse depuis n'importe quel écran ---------- */
let host: { el: HTMLDivElement; root: Root } | null = null;
export function openDoc(id: string, onEvent?: (e: DocEvent, d: DocDef) => void) {
  if (!host) {
    const el = document.createElement("div");
    el.className = "dv-host";
    document.body.appendChild(el);
    host = { el, root: createRoot(el) };
  }
  const close = () => host?.root.render(null);
  host.root.render(<DocViewer key={id + Date.now()} id={id} onClose={close} onEvent={onEvent} />);
}
