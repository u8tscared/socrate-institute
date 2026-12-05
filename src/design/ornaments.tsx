import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

/* Ornements Socrate : filets, frises grecques, coins, cartouches, arches.
   Tous au trait fin, tous dessinés en SVG, tous se tracent une seule fois à l'apparition. */

const drawT = (delay = 0, duration = 1.6) => ({
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: { once: true, amount: 0.4 },
  transition: { pathLength: { delay, duration, ease: [0.65, 0, 0.35, 1] as const }, opacity: { delay, duration: 0.2 } },
});

export type FiletKind = "simple" | "losange" | "grecque" | "laurier" | "perles" | "double";

const MEANDER_TILE = (ink: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 -1 12 12"><path d="M0 10V1H9V7H4V4H6M0 10H12" fill="none" stroke="${ink}" stroke-width="0.8"/></svg>`)}")`;

/* Séparateur animé. <Filet kind="losange" /> : les filets partent du centre et se tracent vers les bords. */
export function Filet({ kind = "losange", width = "100%", delay = 0, className, style }: { kind?: FiletKind; width?: number | string; delay?: number; className?: string; style?: CSSProperties }) {
  const grow = (origin: string, d = 0) => ({
    initial: { scaleX: 0 }, whileInView: { scaleX: 1 }, viewport: { once: true, amount: 0.5 },
    transition: { delay: delay + d, duration: 1.5, ease: [0.65, 0, 0.35, 1] as const }, style: { transformOrigin: origin },
  });
  const center =
    kind === "losange" ? <svg width="18" height="14" viewBox="0 0 18 14"><path d="M9 1l7 6-7 6-7-6z" fill="var(--latte, #DCBFAA)" stroke="currentColor" strokeWidth="0.8" /></svg>
    : kind === "laurier" ? <svg width="44" height="16" viewBox="0 0 44 16" fill="none" stroke="currentColor" strokeWidth="0.8"><path d="M4 8h14M40 8H26" /><path d="M8 8q2-4 6-4-1 4-6 4zM8 8q2 4 6 4-1-4-6-4zM36 8q-2-4-6-4 1 4 6 4zM36 8q-2 4-6 4 1-4 6-4z" fill="var(--latte, #DCBFAA)" /><circle cx="22" cy="8" r="2" fill="currentColor" stroke="none" /></svg>
    : null;
  if (kind === "grecque") {
    return (
      <motion.div className={"sd-filet g " + (className ?? "")} style={{ width, backgroundImage: MEANDER_TILE("rgba(37,37,37,.5)"), ...style }} aria-hidden="true"
        initial={{ clipPath: "inset(0 50% 0 50%)" }} whileInView={{ clipPath: "inset(0 0% 0 0%)" }} viewport={{ once: true }} transition={{ delay, duration: 2, ease: [0.65, 0, 0.35, 1] }} />
    );
  }
  return (
    <div className={"sd-filet k-" + kind + " " + (className ?? "")} style={{ width, ...style }} aria-hidden="true">
      <motion.span className="sd-filet-l" {...grow("right", 0.2)} />
      {center && <motion.span className="sd-filet-c" initial={{ opacity: 0, scale: 0.4 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay, duration: 0.8 }}>{center}</motion.span>}
      <motion.span className="sd-filet-l" {...grow("left", 0.2)} />
    </div>
  );
}

/* Chemin de frise grecque (méandre) sur `n` motifs de 12 unités, hauteur 10 (pour vos propres SVG). */
export function meander(n: number, u = 12) {
  let d = "";
  for (let k = 0; k < n; k++) {
    const x = k * u;
    d += `M${x} 10V1H${x + 9}V7H${x + 4}V4H${x + 6}`;
  }
  return d + `M0 10H${n * u}`;
}

/* Coin ornemental : posé dans les 4 angles d'un conteneur relatif avec <Coins />. */
export function Coin({ size = 38, style, className }: { size?: number; style?: CSSProperties; className?: string }) {
  return (
    <svg className={"sd-coin " + (className ?? "")} style={style} width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden="true">
      <motion.path d="M2 38V14C2 7 7 2 14 2h24" {...drawT(0.1)} />
      <motion.path d="M7 38V17c0-5.5 4.5-10 10-10h21" opacity={0.5} {...drawT(0.3)} />
      <path d="M12 12l3-3 3 3-3 3z" fill="var(--latte, #DCBFAA)" stroke="none" />
    </svg>
  );
}

export function Coins({ size = 34, inset = 10 }: { size?: number; inset?: number }) {
  const b: CSSProperties = { position: "absolute", pointerEvents: "none" };
  return (
    <>
      <Coin size={size} style={{ ...b, top: inset, left: inset }} />
      <Coin size={size} style={{ ...b, top: inset, right: inset, transform: "scaleX(-1)" }} />
      <Coin size={size} style={{ ...b, bottom: inset, left: inset, transform: "scaleY(-1)" }} />
      <Coin size={size} style={{ ...b, bottom: inset, right: inset, transform: "scale(-1,-1)" }} />
    </>
  );
}

/* Cartouche : étiquette encadrée d'un double filet, losanges aux flancs. */
export function Cartouche({ children, tone = "line", className }: { children: ReactNode; tone?: "line" | "latte" | "ink"; className?: string }) {
  return <span className={`sd-cartouche ${tone} ${className ?? ""}`}><span>{children}</span></span>;
}

/* Arche : fenêtre en plein cintre, filet intérieur. Le motif fondateur de Socrate. */
export function Arche({ children, fill = "warm", className, style }: { children?: ReactNode; fill?: "warm" | "latte" | "clatte" | "sand" | "ink" | "none"; className?: string; style?: CSSProperties }) {
  return <div className={`sd-arche f-${fill} ${className ?? ""}`} style={style}>{children}</div>;
}

/* Arcade : rangée d'arches au trait, en frise (façade). */
export function Arcade({ n = 7, height = 60, className }: { n?: number; height?: number; className?: string }) {
  const w = 40;
  const d = Array.from({ length: n }, (_, k) => {
    const x = k * w + 4;
    return `M${x} 58V26a16 16 0 0 1 32 0v32`;
  }).join("");
  return (
    <svg className={"sd-arcade " + (className ?? "")} viewBox={`0 0 ${n * w} 60`} height={height} width="100%" preserveAspectRatio="xMidYMax meet" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <motion.path d={d + `M0 59H${n * w}`} {...drawT(0, 2.6)} />
      {Array.from({ length: n }, (_, k) => <circle key={k} cx={k * w + 20} cy={20} r={2} fill="var(--latte, #DCBFAA)" stroke="none" />)}
    </svg>
  );
}

/* Couronne de laurier ouverte autour d'un contenu (deux rameaux symétriques). */
export function Couronne({ size = 140, children }: { size?: number; children?: ReactNode }) {
  const f = (n: number) => n.toFixed(1);
  const leafAt = (x: number, y: number, ang: number, len: number) => {
    const ex = x + len * Math.cos(ang), ey = y + len * Math.sin(ang);
    const mx = (x + ex) / 2, my = (y + ey) / 2, nx = -(ey - y) * 0.36, ny = (ex - x) * 0.36;
    return `M${f(x)} ${f(y)}Q${f(mx + nx)} ${f(my + ny)} ${f(ex)} ${f(ey)}Q${f(mx - nx)} ${f(my - ny)} ${f(x)} ${f(y)}`;
  };
  const leaves: string[] = [];
  const N = 8;
  for (let k = 0; k < N; k++) {
    const th = ((104 + k * 15) * Math.PI) / 180; // de bas vers haut-gauche
    const x = 50 + 40 * Math.cos(th), y = 52 + 40 * Math.sin(th);
    const tx = -Math.sin(th), ty = Math.cos(th); // tangente vers le haut du rameau
    const base = Math.atan2(ty, tx);
    const len = 11 - k * 0.5;
    for (const side of [-1, 1]) {
      const ang = base + side * 0.62;
      leaves.push(leafAt(x, y, ang, len));
      leaves.push(leafAt(100 - x, y, Math.PI - ang, len));
    }
  }
  const stem = (m: 1 | -1) => {
    const p = (deg: number) => { const t = (deg * Math.PI) / 180; return [50 + m * 40 * Math.cos(t), 52 + 40 * Math.sin(t)]; };
    const [x0, y0] = p(98), [x1, y1] = p(212);
    return `M${f(x0)} ${f(y0)}A40 40 0 0 ${m === 1 ? 1 : 0} ${f(x1)} ${f(y1)}`;
  };
  return (
    <div className="sd-couronne" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.7" aria-hidden="true">
        <motion.path d={stem(1) + stem(-1)} {...drawT(0, 1.6)} />
        {leaves.map((d, i) => <motion.path key={i} d={d} fill={i % 4 === 0 ? "var(--latte, #DCBFAA)" : "var(--sand, #F9F8F0)"} {...drawT(0.3 + Math.floor(i / 4) * 0.1, 0.7)} />)}
        <path d="M45 94q5-3 10 0" />
      </svg>
      {children && <div className="sd-couronne-in">{children}</div>}
    </div>
  );
}
