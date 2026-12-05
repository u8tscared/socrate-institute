import { AnimatePresence, motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { ease } from "../components/UI";
import { ME } from "./data";
import { useP, type PState } from "./state";

/* ---------- Langue : navigation et titres en français ou en anglais ---------- */
const EN: Record<string, string> = {
  "Accueil": "Home", "Jour J": "Live day", "Mon parcours": "My journey", "Quiz": "Quizzes", "Agenda": "Calendar", "Bibliothèque": "Library",
  "Distinctions": "Distinctions", "Formations et certificats": "Training & certificates", "Évaluations": "Evaluations", "Messagerie": "Messages",
  "Passeport Luxe": "Luxury Passport", "Notifications": "Notifications", "Préférences": "Settings", "Plus": "More", "Certificats": "Certificates",
  "Bonjour": "Hello", "Bonsoir": "Good evening", "À faire": "To do", "Prochaines sessions": "Upcoming sessions", "Ma progression": "My progress",
  "Jours d'affilée": "Day streak", "Votre espace": "Your space", "Raccourcis": "Shortcuts", "Dernières nouvelles": "Latest news",
  "Tout voir": "See all", "Positionnement": "Self-assessment", "Auto-évaluation": "Post-training review", "Apprendre": "Learn", "Mon dossier": "My file", "Échanger": "Connect",
};
export const useT = () => { const { prefs } = useP(); return (s: string) => (prefs.lang === "en" ? EN[s] ?? s : s); };

/* ---------- En-tête de page ---------- */
export function PHead({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children?: ReactNode }) {
  const t = useT();
  return (
    <header className="pp-head">
      <div>
        <motion.div className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.1 }}>{eyebrow}</motion.div>
        <h1 className="pp-h1"><Lettrine>{t(title)}</Lettrine></h1>
        {lead && <p className="pp-lead">{lead}</p>}
      </div>
      {children && <div className="pp-head-actions">{children}</div>}
    </header>
  );
}

export function Panel({ title, aside, children, className = "", delay = 0, dark }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string; delay?: number; dark?: boolean }) {
  return (
    <motion.section className={"pp-panel " + (dark ? "dark " : "") + className} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay, ease }}>
      {(title || aside) && <div className="pp-panel-head">{title && <h2>{title}</h2>}{aside}</div>}
      {children}
    </motion.section>
  );
}

/* ---------- Portrait : photo importée, sinon monogramme ---------- */
export function Portrait({ p, size = 44, ring }: { p?: PState["profile"]; size?: number; ring?: boolean }) {
  const st = useP();
  const prof = p ?? st.profile;
  return (
    <span className={"pp-portrait" + (ring ? " ring" : "")} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {prof.photo ? <img src={prof.photo} alt={`${ME.first} ${ME.last}`} /> : <span className="L" aria-label={`${ME.first} ${ME.last}`}>{ME.first[0]}<i>{ME.last[0]}</i></span>}
    </span>
  );
}

/* ---------- Anneau de progression ---------- */
export function Ring({ value, size = 120, label, sub }: { value: number; size?: number; label: ReactNode; sub?: string }) {
  const R = 44, C = 2 * Math.PI * R;
  return (
    <div className="pp-ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={R} className="bg" />
        <motion.circle cx="50" cy="50" r={R} className="fg" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - Math.max(0, Math.min(1, value))) }} transition={{ duration: 1.6, ease, delay: 0.2 }} transform="rotate(-90 50 50)" />
        {Array.from({ length: 40 }, (_, k) => { const a = (k / 40) * Math.PI * 2; return <line key={k} x1={50 + 48 * Math.cos(a)} y1={50 + 48 * Math.sin(a)} x2={50 + 49.5 * Math.cos(a)} y2={50 + 49.5 * Math.sin(a)} className="tick" />; })}
      </svg>
      <div><b>{label}</b>{sub && <span>{sub}</span>}</div>
    </div>
  );
}

/* ---------- Radar de compétences ---------- */
export interface Series { label: string; values: number[]; kind: "promo" | "avant" | "apres" }
export function Radar({ axes, series, size = 360 }: { axes: string[]; series: Series[]; size?: number }) {
  const n = axes.length, c = 50, R = 34;
  const pt = (i: number, v: number) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [c + (R * v / 5) * Math.cos(a), c + (R * v / 5) * Math.sin(a)]; };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map((x) => x.toFixed(2)).join(",")).join(" ");
  return (
    <svg className="pp-radar" viewBox="-8 -2 116 104" style={{ maxWidth: size }} role="img" aria-label={"Radar de compétences : " + series.map((s) => s.label).join(", ")}>
      {[1, 2, 3, 4, 5].map((l) => <polygon key={l} points={poly(axes.map(() => l))} className={"grid" + (l === 5 ? " outer" : "")} />)}
      {axes.map((a, i) => {
        const [x, y] = pt(i, 5), [lx, ly] = pt(i, 6.25);
        return (
          <g key={a}>
            <line x1={c} y1={c} x2={x} y2={y} className="spoke" />
            <text x={lx} y={ly} textAnchor={Math.abs(lx - c) < 3 ? "middle" : lx > c ? "start" : "end"} dominantBaseline="middle">{a}</text>
          </g>
        );
      })}
      {series.map((s, k) => (
        <motion.g key={s.kind} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.2, delay: 0.2 + k * 0.25, ease }} style={{ transformOrigin: "50px 50px" }}>
          <polygon points={poly(s.values)} className={"area " + s.kind} />
          {s.kind !== "promo" && s.values.map((v, i) => { const [x, y] = pt(i, v); return <circle key={i} cx={x} cy={y} r={1.1} className={"dot " + s.kind} />; })}
        </motion.g>
      ))}
    </svg>
  );
}

/* ---------- Étoiles fines (notes de 1 à 5) ---------- */
export function Stars({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="pp-stars" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((v) => (
        <motion.button key={v} type="button" role="radio" aria-checked={value === v} aria-label={`${v} sur 5`} className={v <= value ? "on" : ""} onClick={() => onChange(v)} whileTap={{ scale: 0.88 }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>
        </motion.button>
      ))}
    </div>
  );
}

export function Chips({ all, value, onToggle, label }: { all: string[]; value: string[]; onToggle: (v: string) => void; label: string }) {
  return (
    <div className="pp-chips" role="group" aria-label={label}>
      {all.map((x) => (
        <button key={x} type="button" className={"pp-chip" + (value.includes(x) ? " on" : "")} aria-pressed={value.includes(x)} onClick={() => onToggle(x)}>
          {value.includes(x) && <Glyph.check />}{x}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="pp-toggle">
      <span><b>{label}</b>{hint && <span className="muted small">{hint}</span>}</span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} className={on ? "on" : ""} onClick={() => onChange(!on)}>
        <motion.i layout transition={{ duration: 0.45, ease }} />
      </button>
    </label>
  );
}

/* ---------- Vue imprimable A4 (attestations, certificats, feuilles d'émargement) ---------- */
export function PrintView({ open, title, onClose, landscape, children }: { open: boolean; title: string; onClose: () => void; landscape?: boolean; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    document.body.classList.add("pp-printing");
    document.body.classList.toggle("pp-land", !!landscape);
    return () => { removeEventListener("keydown", k); document.body.classList.remove("pp-printing", "pp-land"); };
  }, [open, onClose, landscape]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="pp-viewer" role="dialog" aria-modal="true" aria-label={title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          <div className="pp-viewer-bar">
            <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}><Glyph.close /></button>
            <b>{title}</b>
            <button type="button" className="btn latte small" onClick={() => window.print()}><span>Imprimer ou PDF</span><Glyph.upload /></button>
          </div>
          <div className="pp-viewer-scroll">
            <motion.div className={"pp-a4" + (landscape ? " land" : "")} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
              {children}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* Signature manuscrite stylisée (tracé SVG déterministe, à partir du nom) */
export function Scribble({ name, w = 120 }: { name: string; w?: number }) {
  let h = 7; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const r = (k: number) => ((h * (k + 3) * 7919) % 100) / 100;
  let d = "M4 26";
  for (let k = 0; k < 7; k++) d += ` C${10 + k * 14} ${6 + r(k) * 12}, ${16 + k * 14} ${30 + r(k + 1) * 8}, ${22 + k * 14} ${14 + r(k + 2) * 12}`;
  d += " M10 34 C40 30, 80 31, 110 28";
  return <svg viewBox="0 0 120 40" width={w} className="pp-scribble" aria-hidden="true"><path d={d} /></svg>;
}

export const fmtDate = (t: number | string | Date, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) => new Date(t).toLocaleDateString("fr-FR", o);
export const rel = (t: number) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  const d = Math.floor(s / 86400);
  return d === 1 ? "hier" : `il y a ${d} jours`;
};
