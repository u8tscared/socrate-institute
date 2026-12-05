import { animate, AnimatePresence, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* Mouvement Socrate : une seule courbe (sortie douce, jamais de rebond), des durées longues,
   tout se dessine ou se lève une fois. */

export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_DRAW = [0.65, 0, 0.35, 1] as const;

/* ---------- Toile monogramme ----------
   Motif de fond : un S gravé, une quadrilobe, un losange, en quinconce. Sans police : tout est tracé,
   donc utilisable aussi en background CSS via toileCss(). */
const TILE = 56;
const toileInner = (ink: string, accent: string) => `
<path d="M11 9.5c-1.6-1.6-5.2-1.2-5.4 1.2-.2 2.6 5.6 2.6 5.4 5.6-.2 2.8-4.4 3.2-6.2 1.2" fill="none" stroke="${ink}" stroke-width="0.9" stroke-linecap="round"/>
<path d="M39 33a3 3 0 1 1 3 3 3 3 0 1 1-3 3 3 3 0 1 1-3-3 3 3 0 1 1 3-3z" fill="none" stroke="${ink}" stroke-width="0.8"/>
<path d="M39 34.6l1.4 1.4-1.4 1.4-1.4-1.4z" fill="${accent}"/>
<path d="M36 9l3 3-3 3-3-3z" fill="none" stroke="${ink}" stroke-width="0.7"/>
<path d="M8 36l3 3-3 3-3-3z" fill="none" stroke="${ink}" stroke-width="0.7"/>`;

export function toileCss(ink = "#252525", accent = "#DCBFAA", opacity = 0.09) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}" viewBox="0 0 ${TILE} ${TILE}"><g opacity="${opacity}">${toileInner(ink, accent)}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function Toile({ opacity = 0.07, className, style }: { opacity?: number; className?: string; style?: CSSProperties }) {
  const id = "toile" + useId().replace(/:/g, "");
  return (
    <svg className={"sd-toile " + (className ?? "")} style={style} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse" dangerouslySetInnerHTML={{ __html: toileInner("currentColor", "#DCBFAA") }} />
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
    </svg>
  );
}

/* ---------- Compteurs ---------- */
export function Compteur({ to, duration = 1.8, decimals = 0, suffix = "", prefix = "", className }: { to: number; duration?: number; decimals?: number; suffix?: string; prefix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const txt = useTransform(mv, (v) => prefix + v.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).replace(/\u202f/g, "\u00a0") + suffix);
  useEffect(() => {
    if (!inView) return;
    const c = animate(mv, to, { duration, ease: EASE });
    return () => c.stop();
  }, [inView, to]);
  return <motion.span ref={ref} className={"sd-compteur " + (className ?? "")}>{txt}</motion.span>;
}

/* Anneau de progression à plat : un arc Charcoal sur un rail Clear latte. */
export function Anneau({ value, size = 96, label, children, tone = "ink" }: { value: number; size?: number; label?: string; children?: ReactNode; tone?: "ink" | "latte" }) {
  const r = 42, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="sd-anneau" style={{ width: size, height: size }} role="img" aria-label={label ? `${label} : ${Math.round(v)} %` : undefined}>
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--clatte, #E3D3C5)" strokeWidth="5" />
        <motion.circle cx="50" cy="50" r={r} fill="none" stroke={tone === "ink" ? "var(--ink, #252525)" : "var(--latte, #DCBFAA)"} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} whileInView={{ strokeDashoffset: c * (1 - v / 100) }} viewport={{ once: true }}
          transition={{ duration: 1.6, ease: EASE }} transform="rotate(-90 50 50)" />
        {Array.from({ length: 24 }, (_, k) => (
          <line key={k} x1="50" y1="2" x2="50" y2={k % 6 ? 4 : 6} stroke="currentColor" strokeWidth="0.6" opacity={0.35} transform={`rotate(${k * 15} 50 50)`} />
        ))}
      </svg>
      <div className="sd-anneau-in">{children ?? <Compteur to={v} suffix=" %" />}</div>
    </div>
  );
}

/* Jauge linéaire graduée. */
export function Jauge({ value, max = 100, tone = "ink" }: { value: number; max?: number; tone?: "ink" | "latte" }) {
  const p = Math.max(0, Math.min(1, value / max)) * 100;
  return (
    <div className="sd-jauge">
      <motion.span className={"sd-jauge-f " + tone} initial={{ width: 0 }} whileInView={{ width: p + "%" }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }} />
    </div>
  );
}

/* ---------- Transitions de page signatures ----------
   <ArchReveal k={tab}> : le contenu entre par une arche qui s'ouvre (clip-path en plein cintre).
   <Rideau k={tab} />   : un voile Latte en arche monte et se retire, portant le losange Socrate. */
export function ArchReveal({ k, children, className }: { k: string; children: ReactNode; className?: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={k}
        className={className}
        initial={{ clipPath: "inset(18% 22% 0% 22% round 50vw 50vw 0 0)", opacity: 0, y: 30 }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 0px 0px 0 0)", opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12, transition: { duration: 0.25 } }}
        transition={{ duration: 0.95, ease: EASE }}
        style={{ willChange: "clip-path" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function Rideau({ k }: { k: string }) {
  const [n, setN] = useState(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setN((x) => x + 1);
  }, [k]);
  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.div
          key={n}
          className="sd-rideau"
          initial={{ y: "100%" }}
          animate={{ y: ["100%", "0%", "-105%"] }}
          transition={{ duration: 1.1, times: [0, 0.45, 1], ease: EASE_DRAW }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" width="28" height="28"><path d="M12 3l7 9-7 9-7-9z" fill="none" stroke="currentColor" strokeWidth="1" /></svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* Écriture : une phrase qui apparaît mot à mot. */
export function Ecriture({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <motion.span key={i} aria-hidden="true" style={{ display: "inline-block", whiteSpace: "pre" }}
          initial={{ opacity: 0, y: "0.4em", filter: "blur(4px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true }}
          transition={{ delay: delay + i * 0.06, duration: 0.8, ease: EASE }}>
          {w + " "}
        </motion.span>
      ))}
    </span>
  );
}
