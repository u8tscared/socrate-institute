import { motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ease } from "../components/UI";
import { Pad } from "../screens/Extras";

/* Petites pièces partagées par les rubriques de l'espace équipe. */

/* Case à cocher dessinée : un cercle, une coche qui se trace. */
export function Tick({ on, onClick, label, size = 26 }: { on: boolean; onClick: () => void; label: string; size?: number }) {
  return (
    <button type="button" className={"st-tick" + (on ? " on" : "")} style={{ width: size, height: size }} aria-pressed={on} aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx={12} cy={12} r={10} />
        <motion.path d="M7 12.5l3.2 3.2L17 9" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.5, ease }} />
      </svg>
    </button>
  );
}

/* En-tête de bloc : petit titre, filet, action éventuelle. */
export function Block({ title, aside, children, className = "" }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={"st-block " + className}>
      <header className="st-block-h"><h2>{title}</h2>{aside && <div className="st-block-a">{aside}</div>}</header>
      {children}
    </section>
  );
}

/* Impression d'un fragment seul : rendu dans un portail, la classe sur <body> masque le reste. */
export function usePrintSheet() {
  const [job, setJob] = useState<{ node: ReactNode; title: string } | null>(null);
  useEffect(() => {
    if (!job) return;
    const old = document.title;
    document.body.classList.add("st-printing");
    document.title = job.title;
    let done = false;
    const end = () => { if (done) return; done = true; document.body.classList.remove("st-printing"); document.title = old; setJob(null); };
    addEventListener("afterprint", end, { once: true });
    const t = setTimeout(() => { window.print(); setTimeout(end, 600); }, 200);
    return () => { clearTimeout(t); removeEventListener("afterprint", end); };
  }, [job]);
  const portal = job ? createPortal(<div className="st-print">{job.node}</div>, document.body) : null;
  return [portal, (node: ReactNode, title: string) => setJob({ node, title })] as const;
}

/* Le pad de signature de l'émargement, dont on récupère l'image. */
export function SignPad({ onChange }: { onChange: (img: string | null) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  return (
    <div className="st-pad-wrap">
      <div className="sign-pad st-pad" ref={box} key={k}>
        <Pad onInk={() => { const c = box.current?.querySelector("canvas"); onChange(c ? c.toDataURL("image/png") : "ok"); }} />
        <span className="sign-hint">Signez ici, au doigt ou à la souris</span>
      </div>
      <button type="button" className="link" onClick={() => { setK(k + 1); onChange(null); }}>Effacer</button>
    </div>
  );
}

/* Lecture d'un fichier importé (justificatif) en data URL, plafonnée pour le stockage local. */
export function readFile(f: File): Promise<{ name: string; size: number; url?: string }> {
  return new Promise((res) => {
    if (f.size > 600_000) { res({ name: f.name, size: f.size }); return; }
    const r = new FileReader();
    r.onload = () => res({ name: f.name, size: f.size, url: String(r.result) });
    r.onerror = () => res({ name: f.name, size: f.size });
    r.readAsDataURL(f);
  });
}
export const kb = (n: number) => (n > 1e6 ? (n / 1e6).toFixed(1) + " Mo" : Math.max(1, Math.round(n / 1e3)) + " Ko");

/* Les fenêtres posées au-dessus de tout : rendues dans <body>, hors de la transition en arche
   (son clip-path et son transform piègeraient un position: fixed). */
export function Portal({ children }: { children: ReactNode }) {
  return createPortal(children, document.body);
}
