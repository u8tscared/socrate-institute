import { motion } from "motion/react";
import { useId } from "react";

/* Sceaux et monogrammes générés.
   - <Cachet initials="PP" text="SOCRATE INSTITUTE · CERTIFIÉ" /> : cachet de cire festonné, texte circulaire.
   - monogramOf("Maison Aurèle de Vanves") → "AV" ; <Monogramme name="Maison Aurèle" /> compose
     automatiquement le chiffre d'une Maison : cadre, lettres et ornements dérivés de son nom (stable). */

export const hashOf = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};

const STOP = new Set(["maison", "la", "le", "les", "de", "des", "du", "d", "l", "et", "&", "and", "the", "of", "paris", "group", "groupe"]);

export function monogramOf(name: string, max = 2) {
  const words = name
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .split(/[\s'’\-]+/).filter(Boolean);
  const keep = words.filter((w) => !STOP.has(w.toLowerCase()));
  const src = keep.length ? keep : words;
  return src.slice(0, max).map((w) => w[0].toUpperCase()).join("") || "S";
}

/* Bord festonné : n lobes autour d'un cercle de rayon r. */
function scallop(cx: number, cy: number, r: number, n: number, depth: number) {
  let d = "";
  for (let k = 0; k <= n * 2; k++) {
    const a = (k / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = k % 2 === 0 ? r : r + depth;
    const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
    d += (k === 0 ? "M" : k % 2 ? "Q" : " ") + x.toFixed(2) + " " + y.toFixed(2);
  }
  return d + "Z";
}

export function Cachet({ initials = "S", text = "SOCRATE INSTITUTE · KNOWLEDGE IS POWER · ", size = 120, tone = "latte", spin = false, date }: {
  initials?: string; text?: string; size?: number; tone?: "latte" | "ink" | "line"; spin?: boolean; date?: string;
}) {
  const id = useId().replace(/:/g, "");
  const fill = tone === "latte" ? "var(--latte, #DCBFAA)" : tone === "ink" ? "var(--ink, #252525)" : "none";
  const ink = tone === "ink" ? "var(--sand, #F9F8F0)" : "var(--ink, #252525)";
  // répète le texte pour faire le tour complet
  const t = text.length < 34 ? (text + " ").repeat(Math.ceil(34 / (text.length + 1))) : text;
  return (
    <motion.svg
      className="sd-cachet" width={size} height={size} viewBox="0 0 200 200" aria-hidden="true"
      initial={{ scale: 1.25, opacity: 0, rotate: -12 }} whileInView={{ scale: 1, opacity: 1, rotate: 0 }} viewport={{ once: true }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <path d={scallop(100, 100, 90, 28, 6)} fill={fill} stroke={tone === "line" ? "currentColor" : "none"} strokeWidth="1" />
      <circle cx="100" cy="100" r="80" fill="none" stroke={ink} strokeWidth="1" />
      <circle cx="100" cy="100" r="54" fill="none" stroke={ink} strokeWidth="1" />
      <circle cx="100" cy="100" r="50" fill="none" stroke={ink} strokeWidth="0.5" />
      <defs><path id={id} d="M100,100 m-64,0 a64,64 0 1,1 128,0 a64,64 0 1,1 -128,0" /></defs>
      <g className={spin ? "sd-spin" : ""} style={{ transformOrigin: "100px 100px" }}>
        <text fontSize="13.5" letterSpacing="2.6" fill={ink} fontFamily="DM Sans, Arial" fontWeight="500">
          <textPath href={"#" + id} textLength={Math.PI * 2 * 64 - 6} lengthAdjust="spacing">{t.toUpperCase()}</textPath>
        </text>
      </g>
      <text x="100" y={initials.length > 2 ? 112 : 118} textAnchor="middle" fontFamily="Pinyon Script, cursive" fontSize={initials.length > 2 ? 40 : 52} fill={ink}>{initials}</text>
      {date && <text x="100" y="140" textAnchor="middle" fontFamily="DM Sans, Arial" fontSize="8.5" letterSpacing="2" fill={ink}>{date.toUpperCase()}</text>}
    </motion.svg>
  );
}

export type MonoFrame = "arche" | "losange" | "medaillon" | "blason" | "octogone";
const FRAMES: MonoFrame[] = ["arche", "losange", "medaillon", "blason", "octogone"];

const framePath = (f: MonoFrame, i = 0) => {
  const k = i * 6; // décalage du filet intérieur
  switch (f) {
    case "arche": return `M${14 + k} ${132 - k}V${58}A${46 - k} ${46 - k} 0 0 1 ${106 - k} 58V${132 - k}Z`;
    case "losange": return `M60 ${6 + k * 1.3}L${114 - k * 1.3} 70 60 ${134 - k * 1.3} ${6 + k * 1.3} 70Z`;
    case "medaillon": return `M60 ${8 + k}a${52 - k} ${62 - k} 0 1 1 0 ${124 - 2 * k}a${52 - k} ${62 - k} 0 1 1 0-${124 - 2 * k}Z`;
    case "blason": return `M${12 + k} ${14 + k}H${108 - k}V${70}C${108 - k} ${104 - k / 2} ${84} ${124 - k} 60 ${134 - k}C36 ${124 - k} ${12 + k} ${104 - k / 2} ${12 + k} 70Z`;
    case "octogone": { const a = 10 + k, b = 110 - k, t = 10 + k, u = 130 - k, c = 26; return `M${a + c} ${t}H${b - c}L${b} ${t + c}V${u - c}L${b - c} ${u}H${a + c}L${a} ${u - c}V${t + c}Z`; }
  }
};

/* Le chiffre automatique d'une Maison. */
export function Monogramme({ name, size = 120, frame, tone = "line", animate = true }: { name: string; size?: number; frame?: MonoFrame; tone?: "line" | "latte" | "ink"; animate?: boolean }) {
  const letters = monogramOf(name);
  const h = hashOf(name);
  const f = frame ?? FRAMES[h % FRAMES.length];
  const dots = 3 + (h >>> 4) % 3;
  const ink = tone === "ink" ? "var(--sand, #F9F8F0)" : "var(--ink, #252525)";
  const bg = tone === "latte" ? "var(--latte, #DCBFAA)" : tone === "ink" ? "var(--ink, #252525)" : "var(--sand, #F9F8F0)";
  const [a, b] = [letters[0], letters[1]];
  const draw = animate
    ? { initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: { once: true }, transition: { duration: 1.8, ease: [0.65, 0, 0.35, 1] as const } }
    : {};
  return (
    <svg className="sd-mono" width={size} height={(size * 140) / 120} viewBox="0 0 120 140" role="img" aria-label={"Monogramme " + name}>
      <path d={framePath(f, 0)} fill={bg} stroke="none" />
      <motion.path d={framePath(f, 0)} fill="none" stroke={ink} strokeWidth="1" {...draw} />
      <motion.path d={framePath(f, 1)} fill="none" stroke={ink} strokeWidth="0.5" opacity={0.6} {...draw} />
      {b ? (
        <>
          <text x="66" y="92" textAnchor="middle" fontFamily="DM Sans, Arial" fontWeight="300" fontSize="46" letterSpacing="-1" fill="none" stroke={ink} strokeWidth="0.8">{b}</text>
          <text x="52" y="90" textAnchor="middle" fontFamily="Pinyon Script, cursive" fontSize="64" fill={ink}>{a}</text>
        </>
      ) : (
        <text x="60" y="94" textAnchor="middle" fontFamily="Pinyon Script, cursive" fontSize="72" fill={ink}>{a}</text>
      )}
      {Array.from({ length: dots }, (_, k) => {
        const x = 60 + (k - (dots - 1) / 2) * 7;
        return <path key={k} d={`M${x} 112l2 2-2 2-2-2z`} fill={k === (dots - 1) / 2 || (dots % 2 === 0 && k === dots / 2) ? ink : "var(--latte, #DCBFAA)"} />;
      })}
    </svg>
  );
}
