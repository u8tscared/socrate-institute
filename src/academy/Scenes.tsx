import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { ease } from "../components/UI";
import { Ci, D, DRAW, Fl, Stage, Tx, show } from "../screens/Elearning";
import type { ArtId, SceneId } from "./curriculum";

/* ==========================================================================
   Leçons en motion design de l'Academy : mêmes primitives que le module
   « Élégance à la française » (trait charbon qui se dessine, un aplat latte).
   Une scène reçoit un temps b de 0 à 3.
   ========================================================================== */

type S = { b: number };

function SAtelier({ b }: S) {
  const holes = Array.from({ length: 11 }, (_, i) => 176 + i * 28);
  return (
    <Stage label="Un établi de sellier : le cuir pris dans la pince, l'alène perce, deux aiguilles se croisent dans chaque trou">
      <D d="M60 330 H580" on dur={1.6} />
      <D d="M90 330 V380 M550 330 V380" on delay={0.3} />
      <Fl d="M150 196 H500 V262 H150 Z" on delay={0.4} />
      <D d="M150 196 H500 V262 H150 Z" on delay={0.2} w={1.6} />
      <D d="M128 330 L150 180 M172 330 L150 180" on delay={0.5} />
      <D d="M140 186 Q150 150 160 186" on delay={0.7} />
      {holes.map((x, k) => <Ci key={x} cx={x} cy={229} r={2.2} on={b >= 1} delay={0.1 + k * 0.08} />)}
      {holes.slice(0, -1).map((x, k) => (
        <g key={"s" + x}>
          <D d={`M${x} 229 L${x + 28} 223`} on={b >= 2} delay={0.1 + k * 0.12} w={1.6} />
          <D d={`M${x} 229 L${x + 28} 235`} on={b >= 2} delay={0.16 + k * 0.12} w={1.6} />
        </g>
      ))}
      <motion.g initial={{ x: 0 }} animate={{ x: b >= 2 ? 250 : 0, opacity: b >= 1 ? 1 : 0 }} transition={{ duration: 2.6, ease: DRAW }}>
        <D d="M190 150 L176 222 M186 150 h8" on={b >= 1} delay={0.2} />
        <D d="M214 300 L182 238 M210 302 h8" on={b >= 2} delay={0.3} />
      </motion.g>
      <Tx x={320} y={116} on={b >= 3} size={40} script>le point sellier</Tx>
      <D d="M246 128 Q320 140 394 128" on={b >= 3} delay={0.6} />
      <Tx x={320} y={292} on={b >= 3} delay={0.8} size={11} spacing={3} muted>DEUX AIGUILLES · UN SEUL FIL · CHAQUE POINT VERROUILLÉ</Tx>
    </Stage>
  );
}

function SPierre({ b }: S) {
  const cut = b >= 1;
  return (
    <Stage label="Une pierre brute devient une pierre taillée ; la lumière entre, rebondit sur les facettes et ressort vers l'œil">
      <D d="M80 350 H560" on />
      <motion.g animate={{ opacity: cut ? 0 : 1 }} transition={{ duration: 1, ease }}>
        <D d="M260 250 L290 196 L350 186 L392 226 L378 292 L312 314 L268 294 Z" on w={1.6} />
        <D d="M290 196 L312 250 L392 226 M312 250 L312 314 M312 250 L268 294" on delay={0.5} />
      </motion.g>
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: cut ? 1 : 0 }} transition={{ duration: 1.2, ease }}>
        <Fl d="M240 210 L400 210 L320 330 Z" on={cut} delay={0.4} />
        <D d="M262 178 H378 L400 210 H240 Z" on={cut} w={1.6} />
        <D d="M240 210 L320 330 L400 210" on={cut} delay={0.3} w={1.6} />
        <D d="M290 178 L270 210 M350 178 L370 210 M320 178 V210 M270 210 L320 330 M370 210 L320 330 M300 210 L320 330 M340 210 L320 330" on={cut} delay={0.7} />
        <Tx x={418} y={196} on={cut} delay={1.1} size={11} anchor="start" muted spacing={2}>TABLE · COURONNE</Tx>
        <Tx x={372} y={290} on={cut} delay={1.3} size={11} anchor="start" muted spacing={2}>PAVILLON</Tx>
      </motion.g>
      <D d="M300 60 L300 178 L276 268 L366 252 L338 178 L338 60" on={b >= 2} delay={0.2} w={1.8} dur={2.4} />
      <motion.g {...show(b >= 2, 1.8)}>
        <path d="M294 72 L300 60 L306 72" />
        <path d="M332 72 L338 60 L344 72" />
      </motion.g>
      <D d="M318 70 Q338 50 358 70 Q338 90 318 70 Z" on={b >= 3} />
      <Ci cx={338} cy={70} r={6} on={b >= 3} delay={0.3} fill="var(--ink)" />
      {[0, 1, 2, 3, 4, 5].map((k) => <D key={k} d={`M${320 + Math.cos(k) * 4} ${190} l${-30 + k * 12} -34`} on={b >= 3} delay={0.6 + k * 0.06} />)}
      <Tx x={470} y={110} on={b >= 3} delay={0.8} size={38} script>la brillance</Tx>
    </Stage>
  );
}

const TEMPS = ["Accueil", "Découverte", "Présentation", "Essayage", "Objection", "Conclusion", "Suivi"];
function SCeremonie({ b }: S) {
  const pts = TEMPS.map((_, i) => { const a = Math.PI - (i / 6) * Math.PI; return [320 + Math.cos(a) * 230, 320 - Math.sin(a) * 200] as const; });
  const shown = b === 0 ? 2 : b === 1 ? 3 : b === 2 ? 5 : 7;
  return (
    <Stage label="Les sept temps de la cérémonie de vente, posés sur une arche">
      <D d="M60 330 H580" on />
      <D d="M90 320 A230 200 0 0 1 550 320" on dur={2.4} w={1.6} />
      <D d="M120 320 A200 172 0 0 1 520 320" on delay={0.4} dur={2.4} />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <Ci cx={x} cy={y} r={i < shown ? 14 : 6} on delay={0.2 + i * 0.1} fill={i < shown ? "var(--latte)" : undefined} />
          <Ci cx={x} cy={y} r={14} on={i < shown} delay={0.3 + i * 0.1} />
          <Tx x={x} y={y + 4} on={i < shown} delay={0.5} size={12}>{["I", "II", "III", "IV", "V", "VI", "VII"][i]}</Tx>
          <Tx x={x + (x < 320 ? -22 : x > 320 ? 22 : 0)} y={y - (Math.abs(x - 320) < 40 ? 26 : 4)} on={i < shown} delay={0.7} size={13} anchor={x < 300 ? "end" : x > 340 ? "start" : "middle"} muted>{TEMPS[i]}</Tx>
        </g>
      ))}
      <Tx x={320} y={262} on={b >= 3} delay={0.6} size={36} script>une visite</Tx>
      <Tx x={320} y={290} on={b >= 3} delay={1} size={11} spacing={3} muted>PLUTÔT QU'UNE VENTE</Tx>
    </Stage>
  );
}

function SVitrine({ b }: S) {
  return (
    <Stage label="Une vitrine en arche : trois socles, une pièce au sommet, un accent de couleur">
      <D d="M40 350 H600" on />
      <D d="M150 350 V150 A170 140 0 0 1 490 150 V350" on w={1.7} dur={2} />
      <D d="M166 350 V156 A154 126 0 0 1 474 156 V350" on delay={0.3} dur={2} />
      <motion.g {...show(b >= 1)}>
        <D d="M210 350 V300 H280 V350" on={b >= 1} />
        <D d="M290 350 V230 H350 V350" on={b >= 1} delay={0.2} />
        <D d="M360 350 V280 H430 V350" on={b >= 1} delay={0.4} />
      </motion.g>
      <Fl d="M304 230 V196 Q304 186 314 184 H326 Q336 186 336 196 V230 Z" on={b >= 3} />
      <D d="M304 230 V196 Q304 186 314 184 H326 Q336 186 336 196 V230 M312 184 V174 H328 V184 M308 174 Q320 166 332 174" on={b >= 2} />
      <D d="M222 300 V272 H268 V300 M232 272 Q245 254 258 272" on={b >= 2} delay={0.3} />
      <D d="M378 280 H412 V256 H378 Z M378 268 H412" on={b >= 2} delay={0.5} />
      <motion.path d="M245 270 L320 164 L395 254 Z" strokeDasharray="3 6" {...show(b >= 2, 0.9)} />
      {[0, 1, 2].map((k) => <D key={k} d={`M${300 + k * 20} 60 L${310 + k * 5} 150`} on={b >= 3} delay={0.4 + k * 0.1} />)}
      <Tx x={320} y={392} on={b >= 3} delay={0.8} size={11} spacing={3} muted>UN POINT FOCAL · TROIS HAUTEURS · UN ACCENT</Tx>
      <Tx x={540} y={120} on={b >= 3} delay={1} size={32} script>respirer</Tx>
    </Stage>
  );
}

function SPicFin({ b }: S) {
  const curve = "M80 300 C130 300 140 250 180 260 C220 270 230 320 270 300 C310 280 320 150 360 140 C400 130 410 240 450 250 C490 260 520 210 560 170";
  return (
    <Stage label="Une courbe d'émotion au fil d'une visite ; seuls le pic et la fin restent en mémoire">
      <D d="M80 340 H580 M80 340 V80" on />
      <Tx x={584} y={358} on size={11} anchor="end" muted spacing={2}>LA VISITE</Tx>
      <Tx x={92} y={92} on size={11} anchor="start" muted spacing={2}>L'ÉMOTION</Tx>
      <motion.g animate={{ opacity: b >= 3 ? 0.25 : 1 }} transition={{ duration: 1.2, ease }}>
        <D d={curve} on={b >= 1} dur={3} w={1.7} />
      </motion.g>
      <Ci cx={360} cy={140} r={16} on={b >= 2} fill="var(--latte)" />
      <Ci cx={360} cy={140} r={16} on={b >= 2} delay={0.2} />
      <Tx x={360} y={110} on={b >= 2} delay={0.5} size={28} script>le pic</Tx>
      <Ci cx={560} cy={170} r={16} on={b >= 3} fill="var(--latte)" />
      <Ci cx={560} cy={170} r={16} on={b >= 3} delay={0.2} />
      <Tx x={560} y={140} on={b >= 3} delay={0.5} size={28} script>la fin</Tx>
      <motion.path d="M360 156 Q460 260 560 186" strokeDasharray="3 6" {...show(b >= 3, 0.9)} />
    </Stage>
  );
}

function SBoussole({ b }: S) {
  const lab = [["Le client", 320, 74], ["Le produit", 520, 214], ["L'organisation", 320, 362], ["L'image", 120, 214]] as const;
  const rot = [0, 90, 180, 270, 45][Math.min(b + (b >= 3 ? 1 : 0), 4)];
  return (
    <Stage label="Une boussole à quatre directions : le client, le produit, l'image, l'organisation">
      <Ci cx={320} cy={210} r={120} on />
      <Ci cx={320} cy={210} r={104} on delay={0.3} />
      <Fl d="M320 210 m-18 0 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0" on delay={0.8} />
      <D d="M320 90 V110 M320 310 V330 M200 210 H220 M420 210 H440" on delay={0.6} />
      {lab.map(([t, x, y], i) => <Tx key={t} x={x} y={y} on={b >= 1} delay={0.2 + i * 0.15} size={15} anchor={i === 1 ? "start" : i === 3 ? "end" : "middle"}>{t}</Tx>)}
      <motion.g style={{ transformBox: "view-box", originX: "320px", originY: "210px" }} animate={{ rotate: rot }} transition={{ duration: 1.8, ease: DRAW }}>
        <path d="M320 120 L332 210 L320 300 L308 210 Z" fill="var(--sand)" />
        <D d="M320 120 L332 210 L320 300 L308 210 Z" on delay={0.4} w={1.6} />
        <path d="M320 120 L332 210 L308 210 Z" fill="var(--ink)" stroke="none" />
      </motion.g>
      <Tx x={320} y={392} on={b >= 3} delay={0.6} size={30} script>votre place</Tx>
    </Stage>
  );
}

export const SCENES: Record<SceneId, (p: S) => ReactNode> = { atelier: SAtelier, pierre: SPierre, ceremonie: SCeremonie, vitrine: SVitrine, picfin: SPicFin, boussole: SBoussole };

/* Le lecteur d'une leçon animée : quatre temps sous-titrés, pause, rejouer. */
export function MotionPlayer({ scene, caps, title, kicker, onEnd }: { scene: SceneId; caps: string[]; title: string; kicker: string; onEnd?: () => void }) {
  const Scene = SCENES[scene];
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [run, setRun] = useState(0);
  useEffect(() => { setBeat(0); setPlaying(true); }, [run, scene]);
  useEffect(() => {
    if (!playing) return;
    if (beat >= 3) { setPlaying(false); onEnd?.(); return; }
    const t = setTimeout(() => setBeat((x) => x + 1), beat === 0 ? 3400 : 3800);
    return () => clearTimeout(t);
  }, [beat, playing]);
  return (
    <div className="sa-motion">
      <div className="el-screen">
        <div className="el-screen-k"><span>{kicker}</span><span className="el-screen-t">{title}</span></div>
        <div className="el-screen-art" key={run}><Scene b={beat} /></div>
      </div>
      <div className="el-caption" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p key={beat} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.6, ease }}>{caps[beat]}</motion.p>
        </AnimatePresence>
      </div>
      <div className="el-controls">
        <button type="button" className="el-ctl" onClick={() => (beat >= 3 && !playing ? setRun((r) => r + 1) : setPlaying((x) => !x))} aria-label={playing ? "Pause" : beat >= 3 ? "Rejouer" : "Lecture"}>
          {playing ? <svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12" /></svg> : beat >= 3 ? <svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z" /></svg>}
        </button>
        <div className="el-beats">
          {caps.map((_, k) => (
            <button key={k} type="button" className={k <= beat ? "on" : ""} onClick={() => { setBeat(k); setPlaying(false); }} aria-label={`Temps ${k + 1}`}>
              {k === beat && playing && <motion.i key={beat + "-" + run} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: beat === 0 ? 3.4 : 3.8, ease: "linear" }} />}
            </button>
          ))}
        </div>
        <button type="button" className="el-ctl ghost" onClick={() => setRun((r) => r + 1)} aria-label="Rejouer la leçon"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg></button>
      </div>
    </div>
  );
}

/* Bande-annonce de l'Academy : les scènes défilent en boucle (vitrine publique). */
export function SceneLoop({ items }: { items: { scene: SceneId; caps: string[]; title: string }[] }) {
  const [i, setI] = useState(0);
  const [b, setB] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => { if (b < 3) setB(b + 1); else { setB(0); setI((x) => (x + 1) % items.length); } }, b === 3 ? 3400 : 2300);
    return () => clearTimeout(t);
  }, [b, i]);
  const c = items[i];
  const Scene = SCENES[c.scene];
  return (
    <div className="el-trailer">
      <div className="el-trailer-screen">
        <AnimatePresence mode="wait">
          <motion.div key={i} className="el-trailer-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease }}><Scene b={b} /></motion.div>
        </AnimatePresence>
      </div>
      <div className="el-trailer-cap">
        <span className="el-n">{c.title}</span>
        <AnimatePresence mode="wait"><motion.span key={i + "-" + b} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.6, ease }}>{c.caps[b]}</motion.span></AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- Dessins des exercices de reconnaissance (sacs, matières, pierres) ---------- */

export function Art({ id }: { id: ArtId }) {
  const u = useId().replace(/:/g, "");
  const box = (fill: string, extra?: ReactNode) => (<><rect x={30} y={22} width={140} height={116} rx={14} fill={fill} />{extra}<rect x={30} y={22} width={140} height={116} rx={14} fill="none" /></>);
  let body: ReactNode = null;
  switch (id) {
    case "tote": body = <><path d="M48 60 H152 L144 138 H56 Z" fill="var(--latte)" /><path d="M48 60 H152 L144 138 H56 Z M70 60 Q72 22 92 22 Q100 22 100 60 M100 60 Q100 22 110 22 Q128 22 130 60" /></>; break;
    case "bowling": body = <><path d="M36 128 Q30 82 62 70 H138 Q170 82 164 128 Z" fill="var(--latte)" /><path d="M36 128 Q30 82 62 70 H138 Q170 82 164 128 Z M58 74 Q100 62 142 74 M76 70 Q80 40 100 40 Q120 40 124 70 M84 70 Q88 48 100 48 Q112 48 116 70" /><path d="M58 74 h84" strokeDasharray="2 3" /></>; break;
    case "baguette": body = <><path d="M34 74 H166 Q172 74 170 84 L162 120 H38 L30 84 Q28 74 34 74 Z" fill="var(--latte)" /><path d="M34 74 H166 Q172 74 170 84 L162 120 H38 L30 84 Q28 74 34 74 Z M30 84 H170 M92 90 h16 v10 h-16 Z M60 74 Q100 44 140 74" /></>; break;
    case "besace": body = <><path d="M54 78 H146 V136 H54 Z" fill="var(--latte)" /><path d="M54 78 H146 V136 H54 Z M54 80 Q100 120 146 80 M100 104 v8 M54 78 L36 20 M146 78 L164 20" /></>; break;
    case "seau": body = <><path d="M58 56 Q100 66 142 56 L134 136 Q100 144 66 136 Z" fill="var(--latte)" /><ellipse cx={100} cy={56} rx={42} ry={8} /><path d="M58 56 L66 136 Q100 144 134 136 L142 56 M66 62 Q100 78 134 62 M100 70 v14 M96 84 h8 M70 54 Q100 0 130 54" /></>; break;
    case "pochette": body = <><path d="M36 62 H164 V128 H36 Z" fill="var(--latte)" /><path d="M36 62 H164 V128 H36 Z M36 62 L100 104 L164 62 M96 100 h8 v8 h-8 Z" /></>; break;
    case "malle": body = <><path d="M34 56 H166 V138 H34 Z" fill="var(--latte)" /><path d="M34 56 H166 V138 H34 Z M34 76 H166 M34 118 H166 M62 56 V138 M138 56 V138 M92 70 h16 v14 h-16 Z M88 56 Q100 40 112 56 M34 56 l10 10 M166 56 l-10 10 M34 138 l10 -10 M166 138 l-10 -10" /></>; break;
    case "trapeze": body = <><path d="M48 74 H152 L164 138 H36 Z" fill="var(--latte)" /><path d="M48 74 H152 L164 138 H36 Z M44 96 Q100 108 156 96 L152 74 M76 74 Q80 38 100 38 Q120 38 124 74 M92 98 h16 v12 h-16 Z M64 74 V100 M136 74 V100" /></>; break;
    case "grain": body = box("var(--latte)", <g fill="var(--ink)" fillOpacity={0.35} stroke="none">{Array.from({ length: 120 }, (_, i) => <circle key={i} cx={36 + ((i * 37) % 130)} cy={28 + ((i * 53) % 104)} r={1 + (i % 3) * 0.6} />)}</g>); break;
    case "box": body = box("var(--latte)", <g strokeOpacity={0.55}><path d="M50 40 Q100 30 150 60" stroke="var(--sand)" strokeWidth={6} /><path d="M60 54 Q100 46 140 70" stroke="var(--sand)" strokeWidth={2} /></g>); break;
    case "velours": body = box("var(--clatte)", <g strokeOpacity={0.25}>{Array.from({ length: 90 }, (_, i) => <path key={i} d={`M${36 + ((i * 29) % 128)} ${30 + ((i * 41) % 100)} l3 2`} />)}</g>); break;
    case "toile": body = <><defs><pattern id={"t" + u} width={22} height={22} patternUnits="userSpaceOnUse"><circle cx={11} cy={11} r={4} fill="none" stroke="var(--ink)" strokeWidth={1} /><path d="M0 0 l4 4 M22 0 l-4 4 M0 22 l4 -4 M22 22 l-4 -4" stroke="var(--ink)" strokeWidth={1} /></pattern></defs>{box("var(--latte)", <rect x={30} y={22} width={140} height={116} rx={14} fill={`url(#t${u})`} stroke="none" />)}<path d="M30 112 H170" strokeWidth={6} stroke="var(--ink)" strokeOpacity={0.7} /></>; break;
    case "twill": body = <><defs><pattern id={"w" + u} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 4 H8" stroke="var(--ink)" strokeOpacity={0.4} strokeWidth={1.4} /></pattern></defs>{box("var(--latte)", <rect x={30} y={22} width={140} height={116} rx={14} fill={`url(#w${u})`} stroke="none" />)}<path d="M30 132 h140" strokeDasharray="1 3" /></>; break;
    case "mousseline": body = <><rect x={30} y={22} width={140} height={116} rx={14} fill="var(--sand)" /><path d="M30 60 Q70 30 110 60 T190 60 V140 H30 Z" fill="var(--latte)" fillOpacity={0.35} stroke="none" /><path d="M10 80 Q60 50 100 82 T170 84 V140 H10 Z" fill="var(--latte)" fillOpacity={0.35} stroke="none" /><path d="M30 60 Q70 30 110 60 T170 52 M30 80 Q60 54 100 82 T170 84" /><rect x={30} y={22} width={140} height={116} rx={14} fill="none" /></>; break;
    case "brillant": body = <><circle cx={100} cy={80} r={56} fill="var(--latte)" /><circle cx={100} cy={80} r={56} /><path d="M100 24 L100 136 M44 80 H156 M60 40 L140 120 M140 40 L60 120" strokeOpacity={0.5} /><polygon points="100,52 120,60 128,80 120,100 100,108 80,100 72,80 80,60" fill="var(--sand)" /></>; break;
    case "emeraude": body = <><path d="M52 36 H148 L164 52 V108 L148 124 H52 L36 108 V52 Z" fill="var(--latte)" /><path d="M52 36 H148 L164 52 V108 L148 124 H52 L36 108 V52 Z M64 50 H136 L148 62 V98 L136 110 H64 L52 98 V62 Z M78 64 H122 L132 74 V86 L122 96 H78 L68 86 V74 Z" /></>; break;
    case "cabochon": body = <><path d="M40 112 Q40 40 100 40 Q160 40 160 112 Z" fill="var(--latte)" /><path d="M40 112 Q40 40 100 40 Q160 40 160 112 Z M30 112 H170 M70 70 Q84 52 104 54" /></>; break;
    case "perle": body = <><circle cx={100} cy={80} r={50} fill="var(--clatte)" /><circle cx={100} cy={80} r={50} /><path d="M72 58 Q84 44 102 44" strokeWidth={3} stroke="var(--sand)" /><path d="M20 140 Q100 120 180 140" strokeDasharray="1 5" /></>; break;
  }
  return <svg className="sa-art" viewBox="0 0 200 160" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{body}</svg>;
}
