import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

/* Le système illustratif Socrate.
   Un trait fin couleur charbon, comme la gravure de la tête de Socrate du logo,
   et un seul aplat latte par dessin. Chaque illustration se dessine quand elle apparaît.
   Pas de photo (qui vieillit), pas d'icône de bibliothèque : tout est dessiné ici. */

const INK = "currentColor";
const LATTE = "var(--latte)";

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (i: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay: 0.15 + i * 0.07, duration: 1.4, ease: [0.65, 0, 0.35, 1] }, opacity: { delay: 0.15 + i * 0.07, duration: 0.2 } },
  }),
};
const fade: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  show: (i: number = 0) => ({ opacity: 1, scale: 1, transition: { delay: 0.5 + i * 0.07, duration: 1.1, ease: [0.22, 1, 0.36, 1] } }),
};

type P = { size?: number | string; className?: string; play?: boolean; stroke?: number };

function Svg({ vb, size = "100%", className, play = true, stroke = 1.4, children, label }: P & { vb: string; children: ReactNode; label?: string }) {
  return (
    <motion.svg
      viewBox={vb}
      width={size}
      className={className}
      fill="none"
      stroke={INK}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial="hidden"
      animate={play ? "show" : "hidden"}
      whileInView={play ? undefined : "show"}
      viewport={{ once: true, amount: 0.3 }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ display: "block", overflow: "visible" }}
    >
      {children}
    </motion.svg>
  );
}

const L = ({ d, i = 0, w }: { d: string; i?: number; w?: number }) => <motion.path d={d} variants={draw} custom={i} strokeWidth={w} />;
const F = ({ d, i = 0 }: { d: string; i?: number }) => <motion.path d={d} variants={fade} custom={i} fill={LATTE} stroke="none" />;
const C = ({ cx, cy, r, i = 0, fill }: { cx: number; cy: number; r: number; i?: number; fill?: boolean }) =>
  fill ? (
    <motion.circle cx={cx} cy={cy} r={r} variants={fade} custom={i} fill={LATTE} stroke="none" />
  ) : (
    <motion.circle cx={cx} cy={cy} r={r} variants={draw} custom={i} />
  );

/* feuille de laurier, placée le long d'un arc */
function leaves(cx: number, cy: number, r: number, from: number, to: number, n: number, side: 1 | -1) {
  const out: string[] = [];
  for (let k = 0; k < n; k++) {
    const a = ((from + ((to - from) * k) / (n - 1)) * Math.PI) / 180;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    const t = a + (side * Math.PI) / 2.6; // orientation de la feuille
    const len = 15 - k * 0.6;
    const ex = x + len * Math.cos(t - side * 0.9);
    const ey = y + len * Math.sin(t - side * 0.9);
    const mx = (x + ex) / 2, my = (y + ey) / 2;
    const nx = -(ey - y) * 0.32, ny = (ex - x) * 0.32;
    out.push(`M${x.toFixed(1)} ${y.toFixed(1)} Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return out;
}

/* ---------- Grandes scènes ---------- */

export function ArchScene(props: P) {
  return (
    <Svg vb="0 0 240 300" {...props} label="Une arche, un lustre et des marches">
      <C cx={120} cy={176} r={46} fill i={0} />
      <L d="M26 300 V124 A94 94 0 0 1 214 124 V300" i={0} w={1.6} />
      <L d="M46 300 V128 A74 74 0 0 1 194 128 V300" i={1} />
      <L d="M112 30 L128 30 L125 46 L115 46 Z" i={2} />
      <L d="M120 46 V86" i={3} />
      <L d="M96 104 Q120 124 144 104" i={4} />
      <L d="M100 96 Q120 112 140 96" i={4} />
      <L d="M98 88 V96 M109 86 V98 M120 84 V100 M131 86 V98 M142 88 V96" i={5} />
      <L d="M104 108 V114 M120 112 V120 M136 108 V114" i={6} />
      <L d="M114 86 Q120 80 126 86" i={5} />
      <L d="M46 262 H194" i={6} />
      <L d="M38 276 H202" i={7} />
      <L d="M30 290 H210" i={8} />
      <L d="M70 262 L60 300 M170 262 L180 300" i={9} />
    </Svg>
  );
}

export function Envelope({ open = false, ...props }: P & { open?: boolean }) {
  return (
    <Svg vb="0 0 260 190" {...props} label="Une enveloppe scellée">
      <L d="M20 40 H240 V176 H20 Z" i={0} w={1.6} />
      <L d="M20 176 L108 104 M240 176 L152 104" i={2} />
      <motion.g
        style={{ originX: "130px", originY: "40px", transformBox: "view-box" }}
        animate={{ rotateX: open ? 180 : 0 }}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
      >
        <L d="M20 40 L130 122 L240 40" i={1} w={1.6} />
      </motion.g>
    </Svg>
  );
}

export function Chandelier(props: P) {
  return (
    <Svg vb="0 0 200 200" {...props} label="Un lustre">
      <C cx={100} cy={128} r={30} fill />
      <L d="M100 10 V60" i={0} />
      <L d="M90 60 H110 L106 72 H94 Z" i={1} />
      <L d="M40 96 Q100 150 160 96" i={2} w={1.6} />
      <L d="M58 86 Q100 124 142 86" i={3} />
      <L d="M100 72 V130" i={3} />
      <L d="M40 96 V80 M58 86 V70 M80 98 V80 M100 102 V82 M120 98 V80 M142 86 V70 M160 96 V80" i={4} />
      <L d="M37 80 Q40 72 43 80 M55 70 Q58 62 61 70 M77 80 Q80 72 83 80 M97 82 Q100 74 103 82 M117 80 Q120 72 123 80 M139 70 Q142 62 145 70 M157 80 Q160 72 163 80" i={5} />
      <L d="M70 116 V128 M100 130 V146 M130 116 V128" i={6} />
      <C cx={70} cy={131} r={3} i={7} />
      <C cx={100} cy={150} r={4} i={7} />
      <C cx={130} cy={131} r={3} i={7} />
    </Svg>
  );
}

export function Column(props: P) {
  return (
    <Svg vb="0 0 120 240" {...props} label="Une colonne">
      <F d="M34 58 H86 V210 H34 Z" />
      <L d="M14 34 H106 V42 H14 Z" i={0} />
      <L d="M20 42 Q20 56 30 56 Q38 56 38 48 Q38 42 31 42" i={1} />
      <L d="M100 42 Q100 56 90 56 Q82 56 82 48 Q82 42 89 42" i={1} />
      <L d="M34 58 V210 M86 58 V210" i={2} w={1.6} />
      <L d="M47 62 V206 M60 62 V206 M73 62 V206" i={3} />
      <L d="M26 210 H94 V218 H26 Z" i={4} />
      <L d="M18 218 H102 V228 H18 Z" i={5} />
    </Svg>
  );
}

export function Laurel(props: P & { children?: ReactNode }) {
  const left = leaves(100, 100, 70, 200, 115, 9, 1);
  const right = leaves(100, 100, 70, -20, 65, 9, -1);
  return (
    <Svg vb="0 0 200 200" {...props} label="Une couronne de laurier">
      <L d="M34 76 A70 70 0 0 0 96 170" i={0} />
      <L d="M166 76 A70 70 0 0 1 104 170" i={0} />
      {left.map((d, k) => <L key={"l" + k} d={d} i={1 + k * 0.6} />)}
      {right.map((d, k) => <L key={"r" + k} d={d} i={1 + k * 0.6} />)}
      <L d="M92 172 Q100 164 108 172 M100 168 L94 184 M100 168 L106 184" i={7} />
      {props.children}
    </Svg>
  );
}

export function Quill(props: P) {
  return (
    <Svg vb="0 0 200 200" {...props} label="Une plume">
      <F d="M60 160 Q90 70 168 22 Q140 96 72 166 Z" />
      <L d="M50 176 Q84 80 170 20" i={0} w={1.6} />
      <L d="M170 20 Q140 96 66 170" i={1} />
      <L d="M84 112 L104 104 M94 96 L116 88 M106 80 L128 72 M118 64 L140 56" i={2} />
      <L d="M50 176 L40 192 M50 176 L46 186" i={3} />
      <L d="M24 192 Q60 180 92 190 T160 186" i={4} />
    </Svg>
  );
}

export function Book(props: P) {
  return (
    <Svg vb="0 0 240 180" {...props} label="Un livre ouvert">
      <F d="M120 46 Q160 30 210 42 V150 Q166 138 120 154 Z" />
      <L d="M20 46 Q70 30 120 50 Q170 30 220 46 V156 Q170 140 120 160 Q70 140 20 156 Z" i={0} w={1.6} />
      <L d="M120 50 V160" i={1} />
      <L d="M38 66 Q68 58 102 70 M38 84 Q68 76 102 88 M38 102 Q68 94 102 106 M38 120 Q62 114 86 120" i={2} />
      <L d="M138 70 Q172 58 202 66 M138 88 Q172 76 202 84 M138 106 Q164 98 190 102" i={3} />
    </Svg>
  );
}

export function Balance(props: P) {
  return (
    <Svg vb="0 0 200 200" {...props} label="Une balance">
      <F d="M28 104 Q48 128 68 104 Z" />
      <L d="M100 26 V170" i={0} w={1.6} />
      <C cx={100} cy={24} r={5} i={0} />
      <L d="M40 52 H160" i={1} />
      <L d="M48 52 L28 104 M48 52 L68 104 M152 52 L132 104 M152 52 L172 104" i={2} />
      <L d="M26 104 Q48 130 70 104 Z M130 104 Q152 130 174 104 Z" i={3} />
      <L d="M70 170 H130 M80 160 H120" i={4} />
    </Svg>
  );
}

export function Key(props: P) {
  return (
    <Svg vb="0 0 220 120" {...props} label="Une clé">
      <C cx={46} cy={60} r={18} fill />
      <C cx={46} cy={60} r={30} i={0} />
      <L d="M46 38 Q60 50 46 60 Q32 70 46 82" i={1} />
      <L d="M76 60 H196" i={2} w={1.6} />
      <L d="M160 60 V82 H172 V70 M184 60 V78 H196 V60" i={3} />
      <L d="M84 54 H96 M84 66 H96" i={4} />
    </Svg>
  );
}

export function Hourglass(props: P) {
  return (
    <Svg vb="0 0 160 220" {...props} label="Un sablier">
      <F d="M56 176 Q80 150 104 176 Z" />
      <F d="M62 64 Q80 82 98 64 Z" />
      <L d="M30 20 H130 M30 200 H130" i={0} w={1.6} />
      <L d="M44 20 V200 M116 20 V200" i={1} />
      <L d="M56 28 Q56 86 80 110 Q104 86 104 28 M56 192 Q56 134 80 110 Q104 134 104 192" i={2} />
      <L d="M80 110 V150" i={3} />
    </Svg>
  );
}

export function CalendarArch(props: P) {
  return (
    <Svg vb="0 0 200 220" {...props} label="Une fenêtre-calendrier">
      <F d="M84 126 H116 V154 H84 Z" />
      <L d="M30 210 V90 A70 70 0 0 1 170 90 V210 Z" i={0} w={1.6} />
      <L d="M30 98 H170" i={1} />
      <L d="M30 126 H170 M30 154 H170 M30 182 H170" i={2} />
      <L d="M58 98 V210 M86 98 V210 M114 98 V210 M142 98 V210" i={3} />
      <L d="M70 54 Q100 34 130 54" i={4} />
    </Svg>
  );
}

export function Facade(props: P) {
  return (
    <Svg vb="0 0 240 200" {...props} label="La façade d'une Maison">
      <F d="M96 190 V140 A24 24 0 0 1 144 140 V190 Z" />
      <L d="M20 60 L40 26 H200 L220 60 Z" i={0} />
      <L d="M20 60 H220 V190 H20 Z" i={1} w={1.6} />
      <L d="M10 190 H230" i={2} />
      <L d="M44 120 V90 A12 12 0 0 1 68 90 V120 Z M172 120 V90 A12 12 0 0 1 196 120 V120 Z M108 112 V90 A12 12 0 0 1 132 90 V112 Z" i={3} />
      <L d="M96 190 V140 A24 24 0 0 1 144 140 V190" i={4} />
      <L d="M44 170 V150 M68 170 V150 M172 170 V150 M196 170 V150 M40 150 H72 M168 150 H200" i={5} />
      <L d="M80 40 H96 M112 40 H128 M144 40 H160" i={6} />
    </Svg>
  );
}

export function Bag(props: P) {
  return (
    <Svg vb="0 0 200 200" {...props} label="Un sac">
      <F d="M44 82 H156 L170 176 H30 Z" />
      <L d="M40 80 H160 L174 180 H26 Z" i={0} w={1.6} />
      <L d="M70 80 Q70 30 100 30 Q130 30 130 80" i={1} />
      <L d="M40 104 H160" i={2} />
      <L d="M92 98 H108 V116 H92 Z" i={3} />
    </Svg>
  );
}

export function Medal(props: P) {
  return (
    <Svg vb="0 0 200 220" {...props} label="Une distinction">
      <F d="M74 20 L100 84 L126 20 Z" />
      <L d="M70 16 L100 88 L130 16" i={0} />
      <C cx={100} cy={136} r={46} i={1} />
      <C cx={100} cy={136} r={36} i={2} />
      <L d="M100 112 L107 128 L124 129 L111 140 L116 157 L100 147 L84 157 L89 140 L76 129 L93 128 Z" i={3} />
    </Svg>
  );
}

/* ---------- Petits pictogrammes (navigation) : même trait, dessinés pour Socrate ---------- */

const G = ({ children, size = 20 }: { children: ReactNode; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const Glyph = {
  programme: () => <G><path d="M5 21V10a7 7 0 0 1 14 0v11M3 21h18M9 21v-6a3 3 0 0 1 6 0v6" /></G>,
  people: () => <G><path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 20c.7-3.4 2.8-5 5.5-5s4.8 1.6 5.5 5M16 5.4a3 3 0 0 1 0 5.4M20.5 20c-.4-2.2-1.5-3.6-3-4.4" /></G>,
  sessions: () => <G><path d="M5 21V11a7 7 0 0 1 14 0v10ZM5 13h14M9.5 13v8M14.5 13v8M5 17h14" /></G>,
  documents: () => <G><path d="M6 3h9l3 3v15H6zM15 3v3h3M9 10h6M9 13h6" /><circle cx="12" cy="17.5" r="1.6" /></G>,
  maisons: () => <G><path d="M3 9l2-4h14l2 4ZM4 9h16v12H4zM2 21h20M10 21v-4a2 2 0 0 1 4 0v4" /></G>,
  pipeline: () => <G><path d="M4 4h4v16H4zM10 4h4v11h-4zM16 4h4v7h-4z" /></G>,
  trainers: () => <G><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c1-4 3.6-6 7-6s6 2 7 6M12 15v6" /></G>,
  mail: () => <G><path d="M3 6h18v13H3zM3 6l9 7 9-7" /></G>,
  quiz: () => <G><path d="M6 3h12M6 21h12M8 3c0 5 4 6 4 9s-4 4-4 9M16 3c0 5-4 6-4 9s4 4 4 9" /></G>,
  laurel: () => <G><path d="M8 20c-3-2-4-6-3-10M16 20c3-2 4-6 3-10M5.5 14c1.5 0 2.5 1 2.5 2M5 10c1.5.2 2.4 1.3 2.3 2.6M18.5 14c-1.5 0-2.5 1-2.5 2M19 10c-1.5.2-2.4 1.3-2.3 2.6" /></G>,
  today: () => <G><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></G>,
  overview: () => <G><path d="M4 20V11M10 20V5M16 20v-7M2 20h20" /></G>,
  plus: () => <G><path d="M12 5v14M5 12h14" /></G>,
  arrow: () => <G><path d="M5 12h14M13 6l6 6-6 6" /></G>,
  back: () => <G><path d="M19 12H5M11 6l-6 6 6 6" /></G>,
  check: () => <G><path d="M5 12.5l4.5 4.5L19 7.5" /></G>,
  close: () => <G><path d="M6 6l12 12M18 6L6 18" /></G>,
  upload: () => <G><path d="M12 16V4M6 10l6-6 6 6M4 20h16" /></G>,
  eye: () => <G><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></G>,
  book: () => <G><path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Zm0 0v14" /></G>,
  seal: () => <G><circle cx="12" cy="10" r="6" /><path d="M9 15l-2 6 5-2 5 2-2-6M9.5 10l1.7 1.7 3.3-3.4" /></G>,
  sign: () => <G><path d="M3 18c3-6 5-8 6-7s-2 5 0 6 4-5 6-4-1 3 1 3 3-2 5-2M3 21h18" /></G>,
};
