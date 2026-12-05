import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { ease } from "../../components/UI";
import { Ci, D, DRAW, Fl, Tx } from "../../screens/Elearning";

/* ==========================================================================
   Les plans des leçons narrées. Toile 16:9 (960 × 540), trait charbon qui se
   dessine, aplats latte et clear latte, jamais de dégradé.
   Chaque plan reçoit b : l'index de la phrase en cours de narration.
   Les animations sont calées phrase par phrase sur la voix.
   ========================================================================== */

export type ShotId = "open" | "experiment" | "curve" | "boutique" | "quiz" | "design" | "recap";
type P = { b: number };

/* Un groupe qui apparaît (et peut repartir) */
function G({ on, delay = 0, children, x = 0, y = 0, s = 1, o = 1, dur = 1.1 }: { on: boolean; delay?: number; children: ReactNode; x?: number; y?: number; s?: number; o?: number; dur?: number }) {
  return (
    <motion.g initial={{ opacity: 0, x, y, scale: s }} animate={{ opacity: on ? o : 0, x, y, scale: s }}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
      transition={{ duration: dur, delay: on ? delay : 0, ease }}>{children}</motion.g>
  );
}

/* Petites capitales espacées, la signature typographique de Socrate */
const Caps = ({ x, y, on, delay = 0, children, size = 12, anchor = "middle" as const }: { x: number; y: number; on: boolean; delay?: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end" }) =>
  <Tx x={x} y={y} on={on} delay={delay} size={size} spacing={size * 0.32} muted anchor={anchor}>{children}</Tx>;

function Count({ to, x, y, on, size = 120, suffix = "" }: { to: number; x: number; y: number; on: boolean; size?: number; suffix?: string }) {
  const v = useMotionValue(0);
  const txt = useTransform(v, (n) => Math.round(n) + suffix);
  useEffect(() => { if (on) { const c = animate(v, to, { duration: 1.8, ease: DRAW }); return () => c.stop(); } v.set(0); }, [on]);
  return (
    <motion.text x={x} y={y} textAnchor="middle" stroke="none" fill="currentColor" fontSize={size} fontWeight={200} letterSpacing={-size * 0.03}
      fontFamily="DM Sans, Arial, sans-serif" initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.6 }}>{txt}</motion.text>
  );
}

export function Canvas({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg className="sx-svg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor"
      strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}>
      {/* un très lent mouvement de caméra, pour que l'image respire */}
      <motion.g initial={{ scale: 1.035 }} animate={{ scale: 1 }} transition={{ duration: 30, ease: "linear" }} style={{ transformOrigin: "480px 270px" }}>
        {children}
      </motion.g>
    </svg>
  );
}

/* Une silhouette debout, pieds au sol (y), qui peut marcher jusqu'à « to » */
function Walker({ x, to, y = 440, on, s = 1, delay = 0, walk = 1.6, fill = "var(--latte)", bag }: { x: number; to?: number; y?: number; on: boolean; s?: number; delay?: number; walk?: number; fill?: string; bag?: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <motion.g initial={{ x }} animate={{ x: to ?? x }} transition={{ duration: walk, ease: [0.45, 0, 0.25, 1] }}>
        <g transform={`scale(${s})`}>
          <Fl d="M-11 -80 L-27 -2 Q0 5 27 -2 L11 -80 Z" on={on} delay={delay + 0.7} color={fill} />
          <Ci cx={0} cy={-138} r={11} on={on} delay={delay} />
          <Ci cx={8} cy={-148} r={5} on={on} delay={delay + 0.2} />
          <D d="M0 -127 V-119" on={on} delay={delay + 0.2} />
          <D d="M-15 -116 Q0 -121 15 -116 L11 -80 Q0 -77 -11 -80 Z" on={on} delay={delay + 0.3} />
          <D d="M-11 -80 L-27 -2 Q0 5 27 -2 L11 -80" on={on} delay={delay + 0.4} />
          <D d="M-15 -114 Q-25 -96 -18 -76 M15 -114 Q25 -96 18 -76" on={on} delay={delay + 0.5} />
          {bag && <D d="M17 -76 h17 v19 h-17 Z M21 -76 Q25 -87 30 -76" on={on} delay={delay + 0.7} />}
        </g>
      </motion.g>
    </g>
  );
}

/* ---------- I. Prologue ---------- */
function Open({ b }: P) {
  const curve = "M120 330 C 200 320, 240 290, 300 300 S 380 230, 430 180 S 520 300, 600 290 S 720 320, 780 300 S 830 250, 850 240";
  return (
    <Canvas label="Une arche de boutique ; puis le prix et le produit sont barrés, il reste le moment ; une courbe et ses deux points : le pic et la fin">
      <D d="M60 440 H900" on dur={2} />
      {/* l'arche d'entrée */}
      <G on={b === 0} dur={0.9}>
        <Fl d="M380 440 V250 A100 100 0 0 1 580 250 V440 Z" on={b === 0} delay={0.5} color="var(--clatte)" />
        <D d="M380 440 V250 A100 100 0 0 1 580 250 V440" on={b === 0} dur={2.2} w={1.8} />
        <D d="M360 440 V246 A120 120 0 0 1 600 246 V440" on={b === 0} delay={0.4} dur={2.4} />
        <Walker x={430} to={480} on={b === 0} delay={1} s={0.9} walk={3} bag />
        <Caps x={480} y={112} on={b === 0} delay={1.4}>REMEMBER</Caps>
      </G>
      {/* trois mots */}
      <G on={b === 1} dur={0.7}>
        <Tx x={480} y={170} on={b === 1} delay={0.1} size={44}>the price</Tx>
        <D d="M380 156 H580" on={b === 1} delay={0.7} dur={0.5} w={2} />
        <Tx x={480} y={250} on={b === 1} delay={0.9} size={44}>the product</Tx>
        <D d="M360 236 H600" on={b === 1} delay={1.5} dur={0.5} w={2} />
        <Tx x={480} y={370} on={b === 1} delay={1.8} size={92} script>the moment</Tx>
      </G>
      {/* la question */}
      <G on={b === 2}>
        <Tx x={480} y={330} on={b === 2} size={220} script>?</Tx>
      </G>
      {/* la courbe et ses deux points */}
      <G on={b >= 3} o={b >= 4 ? 0.12 : 1}>
        <D d={curve} on={b >= 3} dur={2.6} w={1.8} />
        <Ci cx={430} cy={180} r={16} on={b >= 3} delay={1.4} fill="var(--latte)" />
        <Ci cx={430} cy={180} r={16} on={b >= 3} delay={1.4} />
        <Ci cx={850} cy={240} r={16} on={b >= 3} delay={2.2} fill="var(--latte)" />
        <Ci cx={850} cy={240} r={16} on={b >= 3} delay={2.2} />
        <Tx x={430} y={140} on={b === 3} delay={1.6} size={40} script>an instant</Tx>
        <Tx x={830} y={200} on={b === 3} delay={2.4} size={40} script anchor="end">the end</Tx>
      </G>
      {/* le titre */}
      <G on={b >= 4}>
        <Caps x={480} y={232} on={b >= 4} size={14}>BEHAVIOURAL SCIENCE</Caps>
        <Tx x={480} y={312} on={b >= 4} delay={0.2} size={64}>The Peak–End Rule</Tx>
        <D d="M410 344 H550" on={b >= 4} delay={0.6} dur={1} />
        <Tx x={480} y={404} on={b >= 4} delay={0.8} size={46} script>le pic et la fin</Tx>
      </G>
    </Canvas>
  );
}

/* ---------- II. L'expérience de l'eau froide ---------- */
function Experiment({ b }: P) {
  const bowl = b <= 1;
  return (
    <Canvas label="Une main plongée dans une eau à 14 degrés pendant 60 secondes ; deux essais comparés ; 69 % choisissent de refaire le plus long">
      <D d="M60 440 H900" on dur={2} />
      <G on={bowl} dur={0.8}>
        <Tx x={120} y={150} on={bowl} size={70} script anchor="start">1993</Tx>
        <Caps x={124} y={182} on={bowl} delay={0.4} anchor="start">KAHNEMAN ET AL.</Caps>
        {/* la bassine */}
        <Fl d="M330 300 Q480 318 630 300 L604 430 Q480 446 356 430 Z" on={bowl} delay={0.6} color="var(--clatte)" />
        <D d="M320 280 Q480 300 640 280 M320 280 L356 430 Q480 446 604 430 L640 280" on={bowl} dur={2} w={1.8} />
        <D d="M352 304 Q400 296 440 304 T520 304 T610 302" on={bowl} delay={1} />
        {/* l'avant-bras et la main qui descendent */}
        <motion.g initial={{ y: -160 }} animate={{ y: b >= 1 ? 0 : -160 }} transition={{ duration: 1.8, ease: DRAW }}>
          <D d="M470 60 L462 300 M520 60 L512 300 M462 300 Q458 350 476 372 Q492 386 506 368 Q518 348 512 300" on={b >= 1} dur={1.4} w={1.8} />
        </motion.g>
        {/* le thermomètre */}
        <G on={b >= 1} delay={0.6}>
          <D d="M770 140 V330 A22 22 0 1 0 790 330 V140 A10 10 0 0 0 770 140 Z" on={b >= 1} delay={0.6} />
          <motion.rect x={776} width={8} rx={4} fill="var(--latte)" stroke="none" initial={{ y: 330, height: 0 }} animate={{ y: b >= 1 ? 262 : 330, height: b >= 1 ? 70 : 0 }} transition={{ duration: 1.6, delay: 1, ease }} />
          <Ci cx={780} cy={348} r={15} on={b >= 1} delay={0.9} fill="var(--latte)" />
          <Tx x={820} y={272} on={b >= 1} delay={1.4} size={34} anchor="start">14°</Tx>
        </G>
        {/* le chrono de 60 s */}
        <G on={b >= 1} delay={0.8}>
          <circle cx={160} cy={330} r={56} stroke="var(--line-2)" />
          <motion.circle cx={160} cy={330} r={56} strokeWidth={3} initial={{ pathLength: 0 }} animate={{ pathLength: b >= 1 ? 1 : 0 }} transition={{ duration: 4.2, delay: 1, ease: "linear" }} style={{ rotate: -90, transformOrigin: "160px 330px" }} />
          <Tx x={160} y={342} on={b >= 1} delay={1} size={30}>60 s</Tx>
        </G>
      </G>
      {/* les deux essais */}
      <G on={b >= 2}>
        <Caps x={120} y={176} on={b >= 2} anchor="start">TRIAL A</Caps>
        <Fl d="M120 192 H600 V236 H120 Z" on={b >= 2} delay={0.2} color="var(--clatte)" />
        <D d="M120 192 H600 V236 H120 Z" on={b >= 2} delay={0.1} dur={1.2} />
        <Tx x={360} y={221} on={b >= 2} delay={0.6} size={15}>60 s · 14°</Tx>
        <Caps x={120} y={300} on={b >= 2} delay={0.8} anchor="start">TRIAL B</Caps>
        <Fl d="M120 316 H600 V360 H120 Z" on={b >= 2} delay={1} color="var(--clatte)" />
        <D d="M120 316 H600 V360 H120 Z" on={b >= 2} delay={0.9} dur={1.2} />
        <Tx x={360} y={345} on={b >= 2} delay={1.3} size={15}>60 s · 14°</Tx>
        <Fl d="M600 316 H840 V360 H600 Z" on={b >= 2} delay={2.4} color="var(--latte)" />
        <D d="M600 316 H840 V360 H600" on={b >= 2} delay={2} dur={1.4} />
        <Tx x={720} y={345} on={b >= 2} delay={2.6} size={15}>+ 30 s · 15°</Tx>
        {/* longer, and worse */}
        <D d="M120 394 V404 H840 V394" on={b >= 3} dur={1.2} />
        <Caps x={480} y={430} on={b >= 3} delay={0.8}>LONGER · CONTAINS ALL OF TRIAL A</Caps>
      </G>
      {/* 69 % */}
      <G on={b >= 4} x={b >= 4 ? 0 : 0}>
        <rect x={600} y={60} width={300} height={110} rx={20} fill="var(--sand)" stroke="none" opacity={b >= 4 ? 1 : 0} />
        <Count to={69} suffix="%" x={712} y={140} on={b >= 4} size={78} />
        <Tx x={792} y={110} on={b >= 4} delay={0.5} size={13} anchor="start" muted>chose to</Tx>
        <Tx x={792} y={128} on={b >= 4} delay={0.6} size={13} anchor="start" muted>repeat</Tx>
        <Tx x={792} y={146} on={b >= 4} delay={0.7} size={13} anchor="start" muted>trial B</Tx>
      </G>
      <G on={b >= 5}>
        <D d="M760 300 Q770 262 740 236" on={b >= 5} delay={0.3} />
        <D d="M748 252 L740 236 L758 240" on={b >= 5} delay={0.9} dur={0.5} />
        <Tx x={560} y={262} on={b >= 5} size={46} script>it ended better</Tx>
      </G>
    </Canvas>
  );
}

/* ---------- III. La mémoire n'est pas un film ---------- */
function Curve({ b }: P) {
  const path = "M120 400 C 170 380, 200 360, 240 372 S 300 330, 340 344 S 390 300, 420 330 S 470 150, 520 168 S 570 330, 610 340 S 680 300, 720 330 S 790 360, 840 270";
  const frames = Array.from({ length: 16 }, (_, i) => i);
  return (
    <Canvas label="Une expérience vécue comme un film ; la mémoire n'en garde que deux images : le pic et la fin ; 45 minutes deviennent 2 moments">
      {/* les axes */}
      <D d="M120 440 H860" on dur={1.6} />
      <D d="M848 434 L860 440 L848 446" on delay={1.2} dur={0.4} />
      <Caps x={860} y={424} on delay={1.4} anchor="end">TIME</Caps>
      {/* la pellicule qui défile */}
      <G on={b >= 1 && b < 3} dur={0.8}>
        <motion.g initial={{ x: 0 }} animate={{ x: b >= 1 ? -240 : 0 }} transition={{ duration: 12, ease: "linear" }}>
          <D d="M80 60 H1200 M80 124 H1200" on={b >= 1} dur={1.4} />
          {frames.map((i) => (
            <g key={i}>
              <motion.rect x={96 + i * 70} y={70} width={56} height={44} rx={6}
                fill={i === 6 || i === 13 ? "var(--latte)" : "var(--clatte)"} stroke="var(--ink)" strokeWidth={1.2}
                initial={{ opacity: 0 }} animate={{ opacity: b >= 1 ? (b >= 2 && !(i === 6 || i === 13) ? 0.08 : 1) : 0 }} transition={{ duration: 0.8, delay: b >= 2 ? 0.05 * i : 0.04 * i }} />
            </g>
          ))}
        </motion.g>
      </G>
      {/* la courbe vécue */}
      <motion.g animate={{ opacity: b >= 4 ? 0.22 : 1 }} transition={{ duration: 1.4, ease }}>
        <D d={path} on={b >= 1} dur={3.4} w={2} />
      </motion.g>
      {/* deux photographies tombent */}
      <G on={b === 2}>
        <motion.g initial={{ y: -120, rotate: -8, opacity: 0 }} animate={{ y: b >= 2 ? 0 : -120, rotate: -5, opacity: b >= 2 ? 1 : 0 }} transition={{ duration: 1.4, delay: 0.8, ease }} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <rect x={596} y={20} width={116} height={92} rx={8} fill="var(--sand)" stroke="var(--ink)" />
          <rect x={606} y={30} width={96} height={62} rx={4} fill="var(--latte)" stroke="none" />
        </motion.g>
        <motion.g initial={{ y: -120, rotate: 8, opacity: 0 }} animate={{ y: b >= 2 ? 0 : -120, rotate: 6, opacity: b >= 2 ? 1 : 0 }} transition={{ duration: 1.4, delay: 1.3, ease }} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <rect x={782} y={130} width={116} height={92} rx={8} fill="var(--sand)" stroke="var(--ink)" />
          <rect x={792} y={140} width={96} height={62} rx={4} fill="var(--latte)" stroke="none" />
        </motion.g>
      </G>
      {/* le pic et la fin */}
      <G on={b >= 3}>
        <D d="M440 260 C 470 150, 500 160, 520 168 S 560 240, 575 290" on={b >= 3} w={3.2} dur={1.4} />
        <Ci cx={520} cy={168} r={12} on={b >= 3} delay={0.4} fill="var(--ink)" />
        <G on={b >= 3 && b < 5}>
          <Tx x={520} y={100} on={b >= 3} delay={0.8} size={12} spacing={3.5}>THE PEAK</Tx>
          <Tx x={520} y={140} on={b >= 3} delay={1} size={32} script>le pic</Tx>
        </G>
        <D d="M760 340 S 810 320, 840 270" on={b >= 3} delay={1.6} w={3.2} dur={1.2} />
        <Ci cx={840} cy={270} r={12} on={b >= 3} delay={2} fill="var(--ink)" />
        <Tx x={840} y={236} on={b >= 3} delay={2.3} size={12} spacing={3.5}>THE END</Tx>
        <Tx x={840} y={212} on={b >= 3} delay={2.5} size={32} script>la fin</Tx>
      </G>
      {/* négligence de la durée */}
      <G on={b >= 4}>
        <G on={b === 4}>
          <D d="M140 52 V42 H820 V52" on={b === 4} dur={1.4} />
          <Tx x={480} y={30} on={b === 4} delay={0.8} size={12} spacing={4} muted>DURATION NEGLECT</Tx>
        </G>
      </G>
      <G on={b >= 5}>
        <rect x={250} y={30} width={460} height={110} rx={55} fill="var(--ink)" stroke="none" />
        <Tx x={360} y={100} on={b >= 5} delay={0.2} size={36}><tspan fill="var(--sand)">45 min</tspan></Tx>
        <motion.path d="M300 88 H420" stroke="var(--latte)" strokeWidth={2.4} initial={{ pathLength: 0 }} animate={{ pathLength: b >= 5 ? 1 : 0 }} transition={{ duration: 0.6, delay: 0.6 }} />
        <Tx x={430} y={98} on={b >= 5} delay={0.6} size={30}><tspan fill="var(--latte)">→</tspan></Tx>
        <Tx x={560} y={100} on={b >= 5} delay={0.9} size={36}><tspan fill="var(--sand)">2 moments</tspan></Tx>
      </G>
    </Canvas>
  );
}

/* ---------- IV. En boutique ---------- */
const ST = [140, 270, 400, 540, 690, 830];
function Boutique({ b }: P) {
  const pos = b <= 0 ? ST[0] : b === 1 ? ST[2] : b <= 3 ? ST[3] : b === 4 ? ST[4] : ST[5];
  const emo = "M140 330 C 190 320, 230 300, 270 300 S 350 270, 400 250 S 500 120, 540 110 S 600 230, 640 260 S 680 300, 690 330 S 780 380, 830 390";
  return (
    <Canvas label="Une visite en boutique de joaillerie : l'accueil, la conversation, le plateau, l'essayage devant le miroir (le pic), puis le terminal de paiement et un au revoir pressé">
      <g transform="translate(0 -44)">
      <D d="M60 440 H900" on dur={2} />
      {/* les étapes */}
      <G on>
        {/* la porte */}
        <D d="M100 440 V330 A40 40 0 0 1 180 330 V440" on delay={0.3} dur={1.4} />
        <Caps x={140} y={474} on delay={0.6}>WELCOME</Caps>
        {/* la conversation */}
        <G on={b >= 1} delay={0.3}>
          <D d="M238 350 h44 a10 10 0 0 1 10 10 v18 a10 10 0 0 1 -10 10 h-30 l-10 10 v-10 h-4 a10 10 0 0 1 -10 -10 v-18 a10 10 0 0 1 10 -10 Z" on={b >= 1} delay={0.3} />
          <Caps x={270} y={474} on={b >= 1} delay={0.5}>CONVERSATION</Caps>
        </G>
        {/* le plateau de velours */}
        <G on={b >= 1} delay={1.1}>
          <Fl d="M350 380 H450 L440 404 H360 Z" on={b >= 1} delay={1.3} color="var(--clatte)" />
          <D d="M350 380 H450 L440 404 H360 Z M350 404 V440 M450 404 V440" on={b >= 1} delay={1.1} />
          <Ci cx={380} cy={390} r={4} on={b >= 1} delay={1.5} />
          <Ci cx={400} cy={390} r={4} on={b >= 1} delay={1.6} />
          <Ci cx={420} cy={390} r={4} on={b >= 1} delay={1.7} />
          <Caps x={400} y={474} on={b >= 1} delay={1.4}>THE TRAY</Caps>
        </G>
        {/* le miroir */}
        <G on={b >= 2}>
          <Fl d="M580 360 a32 64 0 1 0 64 0 a32 64 0 1 0 -64 0" on={b >= 2} delay={0.6} color="var(--clatte)" />
          <D d="M612 360 m-32 0 a32 64 0 1 0 64 0 a32 64 0 1 0 -64 0 M612 424 V440 M594 440 H630" on={b >= 2} delay={0.2} />
          <Caps x={560} y={474} on={b >= 2} delay={0.5}>THE TRY-ON</Caps>
          {/* l'éclat de la bague */}
          {[0, 1, 2, 3, 4, 5].map((k) => { const a = (k / 6) * Math.PI * 2; return <D key={k} d={`M${566 + Math.cos(a) * 10} ${300 + Math.sin(a) * 10} L${566 + Math.cos(a) * 20} ${300 + Math.sin(a) * 20}`} on={b >= 2} delay={1.6 + k * 0.06} dur={0.5} />; })}
          <Ci cx={566} cy={300} r={5} on={b >= 2} delay={1.4} fill="var(--latte)" />
        </G>
        {/* le terminal et le ticket */}
        <G on={b >= 4}>
          <D d="M672 372 h36 v56 h-36 Z M678 380 h24 v14 h-24 Z M680 404 h4 M690 404 h4 M700 404 h4 M680 414 h4 M690 414 h4 M700 414 h4" on={b >= 4} delay={0.2} />
          <D d="M716 350 v-30 l6 6 l6 -6 l6 6 l6 -6 v30 l-6 -6 l-6 6 l-6 -6 l-6 6 Z" on={b >= 4} delay={0.8} />
          <Caps x={690} y={474} on={b >= 4} delay={0.4}>PAYMENT</Caps>
          <D d="M792 440 V330 A38 38 0 0 1 868 330 V440" on={b >= 4} delay={1.4} dur={1.2} />
          <Caps x={830} y={474} on={b >= 4} delay={1.8}>GOODBYE</Caps>
        </G>
      </G>
      <Walker x={60} to={pos} on s={0.72} delay={0.4} walk={2.2} bag />
      {/* la courbe d'émotion */}
      <G on={b >= 3}>
        <motion.path d={emo} stroke="var(--ink)" strokeWidth={2} initial={{ pathLength: 0 }} animate={{ pathLength: b >= 5 ? 1 : b >= 4 ? 0.82 : 0.5 }} transition={{ duration: 2.4, ease: DRAW }} />
        <Ci cx={540} cy={110} r={18} on={b >= 3} delay={1} fill="var(--latte)" />
        <Ci cx={540} cy={110} r={18} on={b >= 3} delay={1} />
        <Tx x={540} y={76} on={b >= 3} delay={1.3} size={12} spacing={3.5}>THE PEAK</Tx>
      </G>
      <G on={b >= 5}>
        <Ci cx={830} cy={390} r={12} on={b >= 5} delay={1.6} />
        <Tx x={830} y={250} on={b >= 5} delay={2} size={36} script>an ordinary end</Tx>
        <D d="M830 262 V370" on={b >= 5} delay={2.2} dur={0.8} />
      </G>
      </g>
    </Canvas>
  );
}

/* ---------- Le point d'étape ---------- */
function Quiz({ b }: P) {
  return (
    <Canvas label="Une question posée à l'apprenant">
      <D d="M60 440 H900" on dur={2} />
      <Fl d="M400 440 V250 A80 80 0 0 1 560 250 V440 Z" on delay={0.4} color="var(--clatte)" />
      <D d="M400 440 V250 A80 80 0 0 1 560 250 V440" on dur={2} w={1.8} />
      <Tx x={480} y={400} on={b >= 0} delay={0.8} size={200} script>?</Tx>
      <Caps x={480} y={130} on delay={0.6} size={13}>YOUR TURN · À VOUS</Caps>
    </Canvas>
  );
}

/* ---------- V. Créer le pic, protéger la fin ---------- */
const COLS = [170, 480, 790];
function Design({ b }: P) {
  const dim = b >= 5;
  const arch = (cx: number) => `M${cx - 120} 440 V190 A120 120 0 0 1 ${cx + 120} 190 V440`;
  return (
    <Canvas label="Trois arches : un écrin qui s'ouvre (créer le pic), le paiement séparé de l'au revoir (protéger la fin), une carte manuscrite (prolonger la fin)">
      <D d="M30 440 H930" on dur={2} />
      <motion.g animate={{ opacity: dim ? 0.18 : 1 }} transition={{ duration: 1.2, ease }}>
        {COLS.map((cx, i) => <D key={cx} d={arch(cx)} on delay={0.2 + i * 0.25} dur={1.8} />)}
        {/* I. l'écrin */}
        <Fl d={arch(170) + " Z"} on={b >= 1} color="var(--clatte)" />
        <Tx x={170} y={160} on={b >= 1} delay={0.2} size={14} spacing={4}>I</Tx>
        <D d="M120 400 H220 V360 H120 Z" on={b >= 1} delay={0.4} w={1.8} />
        <motion.g initial={{ rotate: 0 }} animate={{ rotate: b >= 1 ? -38 : 0 }} transition={{ duration: 1.6, delay: 1.4, ease }} style={{ transformOrigin: "120px 360px" }}>
          <D d="M120 360 H220 V336 H120 Z" on={b >= 1} delay={0.6} w={1.8} />
        </motion.g>
        <Ci cx={170} cy={352} r={9} on={b >= 1} delay={2.4} fill="var(--latte)" />
        <Ci cx={170} cy={352} r={9} on={b >= 1} delay={2.2} />
        {[0, 1, 2, 3, 4].map((k) => { const a = -Math.PI / 2 + (k - 2) * 0.45; return <D key={k} d={`M${170 + Math.cos(a) * 22} ${346 + Math.sin(a) * 22} L${170 + Math.cos(a) * 40} ${346 + Math.sin(a) * 40}`} on={b >= 1} delay={2.6 + k * 0.08} dur={0.5} />; })}
        <Tx x={170} y={250} on={b >= 1} delay={1} size={13} spacing={3.5}>DESIGN A PEAK</Tx>
        <Tx x={170} y={290} on={b >= 1} delay={1.2} size={32} script>créer le pic</Tx>
        {/* II. l'au revoir à la porte */}
        <Fl d={arch(480) + " Z"} on={b >= 2} color="var(--clatte)" />
        <Tx x={480} y={160} on={b >= 2} delay={0.2} size={14} spacing={4}>II</Tx>
        <Tx x={480} y={250} on={b >= 2} delay={0.6} size={13} spacing={3.5}>PROTECT THE END</Tx>
        <Tx x={480} y={290} on={b >= 2} delay={0.8} size={32} script>protéger la fin</Tx>
        <motion.g initial={{ x: 0, opacity: 0 }} animate={{ x: b >= 3 ? 90 : 0, opacity: b >= 3 ? 0.25 : b >= 2 ? 1 : 0 }} transition={{ duration: 1.6, ease }}>
          <D d="M500 382 h30 v48 h-30 Z M505 389 h20 v12 h-20 Z" on={b >= 2} delay={1.2} />
        </motion.g>
        <G on={b >= 3}>
          <Walker x={440} on={b >= 3} s={0.5} delay={0.4} />
          <Walker x={480} on={b >= 3} s={0.5} delay={0.7} fill="var(--sand)" bag />
          <D d="M450 360 Q465 350 474 362" on={b >= 3} delay={1.6} dur={0.6} />
        </G>
        {/* III. la carte manuscrite */}
        <Fl d={arch(790) + " Z"} on={b >= 4} color="var(--clatte)" />
        <Tx x={790} y={160} on={b >= 4} delay={0.2} size={14} spacing={4}>III</Tx>
        <Tx x={790} y={250} on={b >= 4} delay={0.4} size={13} spacing={3.5}>EXTEND THE END</Tx>
        <Tx x={790} y={290} on={b >= 4} delay={0.6} size={32} script>prolonger la fin</Tx>
        <Fl d="M730 350 H850 V420 H730 Z" on={b >= 4} delay={1} color="var(--sand)" />
        <D d="M730 350 H850 V420 H730 Z M730 350 L790 390 L850 350" on={b >= 4} delay={0.8} />
        <motion.g initial={{ y: 40, opacity: 0 }} animate={{ y: b >= 4 ? 0 : 40, opacity: b >= 4 ? 1 : 0 }} transition={{ duration: 1.4, delay: 1.8, ease }}>
          <rect x={748} y={318} width={84} height={52} rx={4} fill="var(--sand)" stroke="var(--ink)" />
          <text x={790} y={352} textAnchor="middle" stroke="none" fill="var(--ink)" fontSize={26} fontFamily="Pinyon Script, cursive">Merci</text>
        </motion.g>
      </motion.g>
      <G on={dim}>
        <Tx x={480} y={250} on={dim} size={58} script>The visit ends at the door.</Tx>
        <Tx x={480} y={340} on={dim} delay={1.4} size={58} script>The memory does not.</Tx>
      </G>
    </Canvas>
  );
}

/* ---------- VI. À retenir ---------- */
const KEEP = ["We remember the peak and the end", "A peak is designed, never left to chance", "The end belongs to the relationship"];
function Recap({ b }: P) {
  const end = b >= 4;
  return (
    <Canvas label="Les trois choses à retenir, puis le sceau de Socrate : Knowledge is Power">
      <G on={!end} dur={0.8}>
        <Caps x={160} y={120} on={!end} anchor="start" size={13}>TO REMEMBER</Caps>
        <Tx x={160} y={176} on={!end} delay={0.3} size={52} script anchor="start">à retenir</Tx>
        {KEEP.map((k, i) => (
          <g key={k}>
            <Tx x={164} y={262 + i * 82} on={b >= i + 1 && !end} size={14} spacing={4} anchor="start" muted>{["I", "II", "III"][i]}</Tx>
            <Tx x={222} y={266 + i * 82} on={b >= i + 1 && !end} delay={0.15} size={34} anchor="start">{k}</Tx>
            <D d={`M222 ${290 + i * 82} H${222 + k.length * 15}`} on={b >= i + 1 && !end} delay={0.6} dur={1.2} />
          </g>
        ))}
      </G>
      <G on={end}>
        <motion.g animate={{ rotate: end ? 360 : 0 }} transition={{ duration: 60, ease: "linear", repeat: Infinity }} style={{ transformOrigin: "480px 230px" }}>
          <image href="./brand/sceau.png" x={380} y={130} width={200} height={200} />
        </motion.g>
        <Tx x={480} y={398} on={end} delay={0.6} size={50} script>Knowledge is Power</Tx>
        <Caps x={480} y={444} on={end} delay={1} size={13}>SOCRATE ACADEMY</Caps>
      </G>
    </Canvas>
  );
}

export const SHOTS: Record<ShotId, (p: P) => ReactNode> = { open: Open, experiment: Experiment, curve: Curve, boutique: Boutique, quiz: Quiz, design: Design, recap: Recap };
