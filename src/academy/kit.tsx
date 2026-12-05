import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ease } from "../components/UI";

/* Petites pièces partagées par les rubriques de la Socrate Academy. */

/* En-tête de rubrique : numéro romain, titre à lettrine, chapeau. */
export function AcHead({ n, kicker, title, children, aside }: { n?: string; kicker: string; title: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <header className="ac-head">
      <div>
        <div className="eyebrow">{n ? <span className="ac-head-n">{n}</span> : null}{kicker}</div>
        <h2><span className="L">{title.charAt(0)}</span>{title.slice(1)}</h2>
        {children && <p className="muted ac-head-lead">{children}</p>}
      </div>
      {aside && <div className="ac-head-aside">{aside}</div>}
    </header>
  );
}

/* Impression d'un fragment seul : on rend le fragment dans un portail, puis on lance l'impression.
   La feuille academy.css masque tout le reste du document pendant l'impression. */
export function usePrint(title: string, landscape = false) {
  const [node, setNode] = useState<ReactNode>(null);
  useEffect(() => {
    if (!node) return;
    const old = document.title;
    document.body.classList.add("ac-printing");
    if (landscape) document.body.classList.add("ac-landscape");
    document.title = title;
    let done = false;
    const end = () => {
      if (done) return; done = true;
      document.body.classList.remove("ac-printing", "ac-landscape");
      document.title = old;
      setNode(null);
    };
    addEventListener("afterprint", end, { once: true });
    const t = setTimeout(() => { window.print(); setTimeout(end, 600); }, 150);
    return () => { clearTimeout(t); removeEventListener("afterprint", end); };
  }, [node]);
  const portal = node ? createPortal(<div className={"ac-print" + (landscape ? " land" : "")}>{node}</div>, document.body) : null;
  return [portal, (n: ReactNode) => setNode(n)] as const;
}

/* Case à cocher dessinée : un cercle qui se remplit de latte. */
export function Tick({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" className={"ac-tick" + (on ? " on" : "")} aria-pressed={on} aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx={12} cy={12} r={10} />
        <motion.path d="M7 12.5l3.2 3.2L17 9" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.5, ease }} />
      </svg>
    </button>
  );
}

/* Jauge en anneau. */
export function Ring({ pct, size = 64, label }: { pct: number; size?: number; label?: string }) {
  return (
    <span className="ac-ring" style={{ width: size, height: size }} role="img" aria-label={label ?? `${pct} %`}>
      <svg viewBox="0 0 40 40">
        <circle cx={20} cy={20} r={17} fill="none" stroke="var(--clatte)" strokeWidth={2.4} />
        <motion.circle cx={20} cy={20} r={17} fill="none" stroke="var(--ink)" strokeOpacity={pct ? 1 : 0} strokeWidth={2.4} strokeLinecap="round" pathLength={100}
          transform="rotate(-90 20 20)" initial={{ strokeDasharray: "0 100" }} animate={{ strokeDasharray: `${pct} 100` }} transition={{ duration: 1.2, ease }} />
      </svg>
      <b>{pct}<small>%</small></b>
    </span>
  );
}

/* L'emblème de l'Academy : une arche, un livre ouvert, une couronne de laurier. Trait fin, aplat latte. */
export function AcademyEmblem({ size = 120, play = true }: { size?: number; play?: boolean }) {
  const draw = (d: number) => (play ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 1.8, delay: d, ease: [0.65, 0, 0.35, 1] as const } } : {});
  return (
    <svg className="ac-emblem" width={size} height={size} viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx={60} cy={60} r={56} strokeOpacity={0.25} />
      <motion.path d="M34 98V54a26 26 0 0 1 52 0v44" {...draw(0)} />
      <path d="M40 98V55a20 20 0 0 1 40 0v43" fill="var(--latte)" stroke="none" opacity={0.55} />
      <motion.path d="M60 74c-6-4-13-5-20-5v18c7 0 14 1 20 5 6-4 13-5 20-5V69c-7 0-14 1-20 5Zm0 0v18" {...draw(0.4)} />
      <motion.path d="M26 96c-6-8-7-20-2-30M94 96c6-8 7-20 2-30M23 84c4 0 6 2 6 5M22 74c4 .5 6 3 5.6 6M97 84c-4 0-6 2-6 5M98 74c-4 .5-6 3-5.6 6" {...draw(0.8)} />
      <motion.path d="M60 38v-8M56 34h8" {...draw(1.1)} />
      <path d="M22 98h76" />
    </svg>
  );
}
