import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { Book, Facade, Glyph } from "../components/Illus";
import { Button, Field, Tag, ease } from "../components/UI";
import { go, useRoute } from "../lib/router";
import { useStore } from "../lib/store";
import "../styles/elearning.css";

/* ==========================================================================
   Trainings digitaux finançables CPF · désormais servis par la Socrate Academy (voie Reconversion)
   #digital                   le catalogue en ligne
   #digital-<formation>       la fiche (mentions Qualiopi)
   #digital-elegance-lecteur  le module « Élégance à la française », jouable
   Données de démonstration : organisme, codes et indicateurs fictifs.
   ========================================================================== */

/* ---------- Le catalogue ---------- */

type Course = {
  id: string; title: string; sub: string; pitch: string; hours: number; price: number; format: string; access: string; level: string;
  publics: string; prereq: string; objectives: string[]; program: { t: string; d: string; h: string }[];
  method: string[]; evaluation: string[]; sanction: string; rs: string; indicators: { sat: string; done: string; learners: string };
  playable?: boolean; art: () => ReactNode;
};

export const COURSES: Course[] = [
  {
    id: "elegance", title: "Élégance à la française", sub: "Les codes du savoir-être des grandes Maisons",
    pitch: "Huit chapitres animés pour accueillir, se tenir, parler, présenter et raccompagner comme le font les Maisons françaises. Ce qu'elles attendent de chacun, sans jamais l'écrire.",
    hours: 7, price: 490, format: "100 % en ligne · 8 chapitres animés · quiz entre chaque chapitre", access: "60 jours d'accès, à votre rythme", level: "Tous niveaux",
    publics: "Conseillers et conseillères de vente, hôtes et hôtesses d'accueil, concierges, personnes en reconversion vers le luxe.",
    prereq: "Aucun prérequis. Un ordinateur, une tablette ou un téléphone, une connexion internet.",
    objectives: [
      "Accueillir une clientèle exigeante selon les codes du luxe français",
      "Adopter un maintien et une gestuelle justes en boutique comme en salon",
      "Choisir le vocabulaire adapté à chaque situation",
      "Présenter et remettre une pièce avec cérémonie",
      "Anticiper les attentes sans jamais s'imposer",
    ],
    program: [
      { t: "Le seuil", d: "L'accueil, les trois premiers pas, le premier mot.", h: "50 min" },
      { t: "La retenue", d: "Sobriété, silence choisi, discrétion.", h: "50 min" },
      { t: "Le maintien", d: "L'axe, l'ancrage, le pas en retrait.", h: "50 min" },
      { t: "Le verbe", d: "Les formules de la Maison, celles à oublier.", h: "50 min" },
      { t: "Le geste", d: "Présenter, poser, plier, remettre.", h: "50 min" },
      { t: "L'art de recevoir", d: "La table dressée, l'ordre des couverts.", h: "50 min" },
      { t: "L'attention", d: "Observer, retenir, anticiper.", h: "50 min" },
      { t: "Le dernier geste", d: "Le paquet, la porte, l'au revoir.", h: "50 min" },
      { t: "Évaluation finale", d: "Synthèse des quiz et attestation.", h: "20 min" },
    ],
    method: ["Chapitres en motion design, sous-titrés, que l'on peut mettre en pause et rejouer", "Un quiz après chaque chapitre, avec la réponse commentée", "Un formateur référent joignable par message sous 48 h ouvrées"],
    evaluation: ["Positionnement de départ : trois questions avant le premier chapitre", "Huit quiz formatifs, un par chapitre, réponses commentées", "Évaluation finale : 75 % de bonnes réponses requis, nouvelle tentative possible", "Questionnaire de satisfaction à chaud, puis à froid à 30 jours"],
    sanction: "Attestation de fin de formation nominative, téléchargeable dès la réussite de l'évaluation finale.",
    rs: "RS0000-A (code fictif)", indicators: { sat: "4,8 / 5", done: "92 %", learners: "146" }, playable: true,
    art: () => <MiniFlacon />,
  },
  {
    id: "culture-luxe", title: "Culture Luxe", sub: "Histoire, Maisons, icônes et marchés",
    pitch: "Des ateliers parisiens du XIXe siècle aux groupes mondiaux d'aujourd'hui : comprendre l'univers du luxe pour en parler avec justesse face à une clientèle connaisseuse.",
    hours: 14, price: 890, format: "100 % en ligne · 6 modules · classe virtuelle de clôture", access: "90 jours d'accès, à votre rythme", level: "Initiation",
    publics: "Équipes de vente et de service, fonctions support des Maisons, étudiants et personnes en reconversion.",
    prereq: "Aucun prérequis. Une connexion internet ; la classe virtuelle se suit depuis un navigateur.",
    objectives: ["Situer les grandes étapes de l'histoire du luxe", "Distinguer les métiers et les familles de produits", "Reconnaître les pièces icônes et leurs codes", "Comprendre les marchés et les clientèles du luxe aujourd'hui"],
    program: [
      { t: "Naissance du luxe moderne", d: "Ateliers, fournisseurs de cour, premières Maisons.", h: "2 h 30" },
      { t: "Les métiers", d: "Maroquinerie, joaillerie, horlogerie, parfum, mode.", h: "2 h 30" },
      { t: "Les pièces icônes", d: "Silhouettes, matières, histoires.", h: "2 h 30" },
      { t: "Les marchés", d: "Groupes, indépendants, géographie de la clientèle.", h: "2 h 30" },
      { t: "Le luxe et son époque", d: "Seconde main, savoir-faire, durabilité.", h: "2 h" },
      { t: "Classe virtuelle", d: "Quiz projeté et échanges avec le formateur.", h: "2 h" },
    ],
    method: ["Vidéos animées et fiches mémo illustrées", "Jeux de reconnaissance des pièces icônes", "Classe virtuelle de 2 heures en fin de parcours"],
    evaluation: ["Positionnement de départ", "Quiz à cinq mécaniques à la fin de chaque module", "Évaluation finale en ligne : 70 % requis", "Satisfaction à chaud et à 30 jours"],
    sanction: "Attestation de fin de formation et certificat de réussite.",
    rs: "RS0000-B (code fictif)", indicators: { sat: "4,7 / 5", done: "88 %", learners: "212" },
    art: () => <Facade play={false} />,
  },
  {
    id: "service-client", title: "L'art du service client luxe", sub: "De l'accueil au service après-vente",
    pitch: "La relation client d'une Maison ne s'arrête pas à la vente. Accueil, découverte, conclusion, remise, suivi et réclamation : chaque moment a ses gestes et ses mots.",
    hours: 10, price: 690, format: "100 % en ligne · 5 modules · mises en situation filmées", access: "60 jours d'accès, à votre rythme", level: "Perfectionnement",
    publics: "Conseillers et conseillères de vente, responsables de boutique, équipes du service client.",
    prereq: "Une première expérience de la relation client, en boutique ou à distance.",
    objectives: ["Conduire une vente en six étapes", "Découvrir les attentes par l'écoute et le questionnement", "Traiter une objection ou une réclamation avec tact", "Entretenir la relation après l'achat"],
    program: [
      { t: "L'accueil et la découverte", d: "Questions ouvertes, écoute active, reformulation.", h: "2 h" },
      { t: "Présenter et argumenter", d: "Raconter la pièce plutôt que la décrire.", h: "2 h" },
      { t: "Conclure avec élégance", d: "Les signaux d'achat, la remise, l'encaissement.", h: "2 h" },
      { t: "Les moments délicats", d: "Objection, attente, réclamation, retour.", h: "2 h" },
      { t: "La relation dans le temps", d: "Clienteling, attentions, invitations.", h: "2 h" },
    ],
    method: ["Mises en situation filmées et commentées", "Études de cas en boutique", "Grilles d'observation à remplir sur le téléphone"],
    evaluation: ["Positionnement de départ", "Études de cas notées à la fin de chaque module", "Évaluation finale : 70 % requis", "Satisfaction à chaud et à 30 jours"],
    sanction: "Attestation de fin de formation et certificat de réussite.",
    rs: "RS0000-C (code fictif)", indicators: { sat: "4,8 / 5", done: "90 %", learners: "98" },
    art: () => <MiniTasse />,
  },
  {
    id: "storytelling", title: "Storytelling des Maisons", sub: "Raconter une Maison, une pièce, un savoir-faire",
    pitch: "Une Maison se raconte : un fondateur, un atelier, un geste transmis. Apprendre à construire et à dire ces histoires, à l'oral comme à l'écrit, sans jamais les inventer.",
    hours: 8, price: 590, format: "100 % en ligne · 4 modules · exercice d'écriture accompagné", access: "60 jours d'accès, à votre rythme", level: "Tous niveaux",
    publics: "Équipes de vente, communication, relations presse, formateurs internes.",
    prereq: "Aucun prérequis.",
    objectives: ["Identifier les récits fondateurs d'une Maison", "Construire une histoire en trois temps", "Adapter le récit à la clientèle et au moment", "Écrire une fiche produit qui raconte"],
    program: [
      { t: "Pourquoi raconter", d: "Le récit comme preuve de savoir-faire.", h: "2 h" },
      { t: "Les récits d'une Maison", d: "Fondateur, atelier, matière, pièce icône.", h: "2 h" },
      { t: "Dire une histoire", d: "La voix, le rythme, le silence.", h: "2 h" },
      { t: "Écrire une histoire", d: "Fiche produit, carte, lettre au client.", h: "2 h" },
    ],
    method: ["Vidéos animées et exemples commentés", "Exercice d'écriture corrigé par un formateur", "Bibliothèque de récits à réutiliser"],
    evaluation: ["Positionnement de départ", "Quiz à la fin de chaque module", "Exercice final d'écriture évalué sur grille", "Satisfaction à chaud et à 30 jours"],
    sanction: "Attestation de fin de formation et certificat de réussite.",
    rs: "RS0000-D (code fictif)", indicators: { sat: "4,9 / 5", done: "94 %", learners: "64" },
    art: () => <Book play={false} />,
  },
];

const euro = (n: number) => n.toLocaleString("fr-FR") + " €";

/* ---------- Primitives de motion design ----------
   Tout se dessine au trait charbon, un seul aplat latte par scène.
   Une scène reçoit un « temps » b (0 à 3) : chaque élément apparaît à son temps. */

export const DRAW = [0.65, 0, 0.35, 1] as const;

export function D({ d, on, delay = 0, w, dur = 1.5 }: { d: string; on: boolean; delay?: number; w?: number; dur?: number }) {
  return (
    <motion.path d={d} strokeWidth={w} initial={{ pathLength: 0, opacity: 0 }}
      animate={on ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
      transition={{ pathLength: { duration: dur, delay: on ? delay : 0, ease: DRAW }, opacity: { duration: 0.25, delay: on ? delay : 0 } }} />
  );
}
export function Fl({ d, on, delay = 0, color = "var(--latte)" }: { d: string; on: boolean; delay?: number; color?: string }) {
  return <motion.path d={d} fill={color} stroke="none" initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 1.2, delay: on ? delay : 0, ease }} />;
}
export function Ci({ cx, cy, r, on, delay = 0, fill }: { cx: number; cy: number; r: number; on: boolean; delay?: number; fill?: string }) {
  return fill
    ? <motion.circle cx={cx} cy={cy} r={r} fill={fill} stroke="none" initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 1.1, delay: on ? delay : 0, ease }} />
    : <motion.circle cx={cx} cy={cy} r={r} initial={{ pathLength: 0, opacity: 0 }} animate={on ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ pathLength: { duration: 1.4, delay: on ? delay : 0, ease: DRAW }, opacity: { duration: 0.25, delay: on ? delay : 0 } }} />;
}
export function Tx({ x, y, on, delay = 0, size = 14, script, anchor = "middle", muted, spacing, children }: {
  x: number; y: number; on: boolean; delay?: number; size?: number; script?: boolean; anchor?: "start" | "middle" | "end"; muted?: boolean; spacing?: number; children: ReactNode;
}) {
  return (
    <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: on ? 1 : 0, y: on ? 0 : 10 }} transition={{ duration: 1, delay: on ? delay : 0, ease }}>
      <text x={x} y={y} textAnchor={anchor} stroke="none" fill={muted ? "var(--ink-2)" : "currentColor"} fontSize={size} letterSpacing={spacing}
        fontFamily={script ? "Pinyon Script, cursive" : "DM Sans, Arial, sans-serif"} fontWeight={script ? 400 : 300}>{children}</text>
    </motion.g>
  );
}
export const show = (on: boolean, delay = 0, extra: Record<string, number> = {}) => ({
  initial: { opacity: 0 }, animate: { opacity: on ? 1 : 0, ...extra }, transition: { duration: 1.1, delay: on ? delay : 0, ease },
});

/* Une silhouette debout, pieds au point (x, 340). */
export function Figure({ x, to, on, delay = 0, s = 1, fill, bag, walk = 1.4, children }: {
  x: number; to?: number; on: boolean; delay?: number; s?: number; fill?: boolean; bag?: boolean; walk?: number; children?: ReactNode;
}) {
  return (
    <g transform="translate(0 340)">
      <motion.g initial={{ x }} animate={{ x: to ?? x }} transition={{ duration: walk, ease: [0.45, 0, 0.25, 1] }}>
        <g transform={`scale(${s})`}>
          {fill && <Fl d="M-11 -80 L-26 -2 Q0 4 26 -2 L11 -80 Z" on={on} delay={delay + 0.9} />}
          <Ci cx={0} cy={-138} r={11} on={on} delay={delay} />
          <Ci cx={8} cy={-147} r={5} on={on} delay={delay + 0.2} />
          <D d="M0 -127 V-119" on={on} delay={delay + 0.2} />
          <D d="M-15 -116 Q0 -121 15 -116 L11 -80 Q0 -77 -11 -80 Z" on={on} delay={delay + 0.3} />
          <D d="M-11 -80 L-26 -2 Q0 4 26 -2 L11 -80" on={on} delay={delay + 0.45} />
          <D d="M-15 -114 Q-25 -96 -18 -76 M15 -114 Q25 -96 18 -76" on={on} delay={delay + 0.6} />
          {bag && <D d="M16 -76 h16 v18 h-16 Z M20 -76 Q24 -86 28 -76" on={on} delay={delay + 0.8} />}
          {children}
        </g>
      </motion.g>
    </g>
  );
}

export function Stage({ children, label, slice }: { children: ReactNode; label: string; slice?: boolean }) {
  return (
    <svg className="el-svg" viewBox="0 0 640 400" preserveAspectRatio={slice ? "xMidYMid slice" : "xMidYMid meet"} fill="none" stroke="currentColor"
      strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/* ---------- Les huit scènes ---------- */

type S = { b: number };

function SSeuil({ b }: S) {
  const open = b >= 1;
  return (
    <Stage label="Une arche dont les portes s'ouvrent, une cliente entre, une conseillère l'accueille">
      <D d="M40 340 H600" on dur={1.8} />
      <Fl d="M246 340 V204 A74 74 0 0 1 394 204 V340 Z" on={open} delay={0.3} />
      <Figure x={320} s={0.78} on={open} delay={0.9} bag />
      <motion.g style={{ transformBox: "view-box", originX: "246px", originY: "260px" }} animate={{ scaleX: open ? 0.12 : 1 }} transition={{ duration: 1.6, ease: DRAW }}>
        <path d="M246 340 V204 A74 74 0 0 1 320 130 V340 Z" fill="var(--sand)" stroke="none" />
        <D d="M246 340 V204 A74 74 0 0 1 320 130 V340" on delay={0.5} />
        <D d="M262 236 H304 V322 H262 Z M312 262 V284" on delay={0.9} />
      </motion.g>
      <motion.g style={{ transformBox: "view-box", originX: "394px", originY: "260px" }} animate={{ scaleX: open ? 0.12 : 1 }} transition={{ duration: 1.6, ease: DRAW }}>
        <path d="M320 130 A74 74 0 0 1 394 204 V340 H320 Z" fill="var(--sand)" stroke="none" />
        <D d="M320 130 A74 74 0 0 1 394 204 V340" on delay={0.5} />
        <D d="M336 236 H378 V322 H336 Z M328 262 V284" on delay={0.9} />
      </motion.g>
      <D d="M230 340 V200 A90 90 0 0 1 410 200 V340" on w={1.7} delay={0.1} />
      <D d="M246 340 V204 A74 74 0 0 1 394 204 V340" on delay={0.3} />
      <D d="M206 354 H434 M186 368 H454" on delay={0.7} />
      <Figure x={540} to={b >= 3 ? 470 : 540} on={b >= 2} fill walk={2} />
      <Tx x={320} y={78} on={b >= 3} delay={0.6} size={46} script>Bienvenue</Tx>
      <D d="M262 92 Q320 104 378 92" on={b >= 3} delay={1.1} />
    </Stage>
  );
}

function SFlacon({ b }: S) {
  return (
    <Stage label="Un flacon se remplit ; trois ornements apparaissent, un seul reste">
      <D d="M120 340 H520" on />
      <motion.rect x={272} y={238} width={96} height={100} fill="var(--latte)" stroke="none" style={{ transformBox: "fill-box", originY: 1 }}
        initial={{ scaleY: 0 }} animate={{ scaleY: b >= 1 ? 1 : 0 }} transition={{ duration: 2.2, ease: DRAW }} />
      <D d="M270 336 V232 Q270 212 292 206 H348 Q370 212 370 232 V336 Q370 340 366 340 H274 Q270 340 270 336 Z" on w={1.7} />
      <D d="M304 206 V188 H336 V206" on delay={0.5} />
      <D d="M298 188 V160 Q320 150 342 160 V188 Z" on delay={0.7} />
      <motion.rect x={290} y={272} width={60} height={40} rx={3} fill="var(--sand)" stroke="none" {...show(true, 0.9)} />
      <D d="M290 272 H350 V312 H290 Z" on delay={0.9} />
      <Tx x={320} y={292} on delay={1.3} size={13} spacing={2}>N° 1</Tx>
      <Tx x={320} y={305} on delay={1.4} size={7} spacing={2} muted>PARIS</Tx>
      <motion.g animate={{ opacity: b >= 3 ? 0.1 : 1 }} transition={{ duration: 1.4, ease }}>
        <D d="M150 196 Q170 262 234 276" on={b >= 2} />
        {[[156, 214], [166, 236], [182, 254], [202, 267], [224, 274]].map(([x, y], k) => <Ci key={k} cx={x} cy={y} r={4} on={b >= 2} delay={0.3 + k * 0.08} />)}
      </motion.g>
      <motion.g animate={{ opacity: b >= 3 ? 0.1 : 1 }} transition={{ duration: 1.4, ease }}>
        <Ci cx={440} cy={204} r={6} on={b >= 2} delay={0.4} />
        <D d="M440 210 V230 M432 230 L428 280 M440 230 V284 M448 230 L452 280 M436 230 H444" on={b >= 2} delay={0.6} />
      </motion.g>
      <D d="M320 197 Q300 182 294 196 Q300 208 320 197 Q340 182 346 196 Q340 208 320 197 M320 197 L308 218 M320 197 L332 218" on={b >= 2} delay={0.8} />
      <Tx x={320} y={110} on={b >= 3} delay={0.8} size={34} script>Un détail, jamais deux</Tx>
    </Stage>
  );
}

function SMaintien({ b }: S) {
  return (
    <Stage label="Une silhouette, son axe, ses épaules ; elle se place un pas en retrait de la cliente">
      <D d="M60 340 H580" on />
      <Figure x={300} to={b >= 3 ? 250 : 300} on fill walk={1.8}>
        <motion.line x1={0} y1={-178} x2={0} y2={8} strokeDasharray="2 6" {...show(b >= 1, 0.2)} />
        <D d="M-46 -116 H46 M-46 -120 V-112 M46 -120 V-112" on={b >= 2} delay={0.1} />
        <D d="M-34 -127 H34" on={b >= 2} delay={0.4} />
        <Tx x={0} y={-192} on={b >= 1} delay={0.6} size={30} script>l'axe</Tx>
        <Tx x={-56} y={-124} on={b >= 2} delay={0.8} size={12} anchor="end" muted spacing={1}>menton parallèle au sol</Tx>
        <Tx x={-56} y={-104} on={b >= 2} delay={0.5} size={12} anchor="end" muted spacing={1}>épaules ouvertes</Tx>
      </Figure>
      <Figure x={440} to={b >= 3 ? 420 : 440} on={b >= 3} bag delay={0.2} walk={1.8} />
      <D d="M300 352 Q275 368 250 352" on={b >= 3} delay={1.4} />
      <Tx x={275} y={386} on={b >= 3} delay={1.6} size={12} muted spacing={1}>un pas</Tx>
    </Stage>
  );
}

const VERBE = [
  { y: 172, no: "Pas de souci", w: 94, yes: "Je vous en prie" },
  { y: 232, no: "Ça marche", w: 78, yes: "Avec plaisir" },
  { y: 292, no: "Un produit top", w: 112, yes: "Une pièce d'exception" },
];
function SVerbe({ b }: S) {
  return (
    <Stage label="Une carte : trois formules barrées remplacées par les mots de la Maison">
      <motion.rect x={108} y={60} width={424} height={280} rx={14} fill="var(--latte)" stroke="none" {...show(true, 0.2, { opacity: 0.35 })} />
      <D d="M122 60 H518 Q532 60 532 74 V326 Q532 340 518 340 H122 Q108 340 108 326 V74 Q108 60 122 60 Z" on w={1.6} />
      <Tx x={136} y={110} on delay={0.8} size={11} anchor="start" spacing={3}>LE VOCABULAIRE DE LA MAISON</Tx>
      <D d="M136 124 H300" on delay={1} />
      <D d="M612 52 Q566 104 556 204 Q590 146 620 64 Z M556 204 L544 246 M584 120 L566 150" on delay={0.4} />
      {VERBE.map((v, k) => {
        const on = b >= k + 1;
        return (
          <g key={v.no}>
            <Tx x={136} y={v.y} on={on} size={16} anchor="start" muted>{v.no}</Tx>
            <D d={`M132 ${v.y - 5} H${140 + v.w}`} on={on} delay={0.7} w={1.2} />
            <D d={`M262 ${v.y - 5} H296 M288 ${v.y - 11} L296 ${v.y - 5} L288 ${v.y + 1}`} on={on} delay={1} />
            <Tx x={310} y={v.y + 2} on={on} delay={1.3} size={26} anchor="start" script>{v.yes}</Tx>
          </g>
        );
      })}
    </Stage>
  );
}

function SFoulard({ b }: S) {
  const fold = b >= 1;
  const square = "M240 100 L400 100 L400 260 L240 260 Z";
  const tri = "M240 100 L400 100 L240 260 L240 260 Z";
  return (
    <Stage label="Un foulard se plie, se pose sur un plateau, tendu à deux mains">
      <motion.g {...show(b >= 2)}>
        <D d="M196 70 H444 Q466 70 466 92 V268 Q466 290 444 290 H196 Q174 290 174 268 V92 Q174 70 196 70 Z" on={b >= 2} w={1.6} />
        <D d="M206 84 H434 Q452 84 452 102 V258 Q452 276 434 276 H206 Q188 276 188 258 V102 Q188 84 206 84 Z" on={b >= 2} delay={0.3} />
      </motion.g>
      <motion.g style={{ transformBox: "view-box", originX: "320px", originY: "180px" }} animate={{ scale: b >= 2 ? 0.78 : 1, x: b >= 2 ? 26 : 0, y: b >= 2 ? 20 : 0 }} transition={{ duration: 1.6, ease: DRAW }}>
        <motion.path fill="var(--latte)" stroke="none" initial={{ opacity: 0, d: square }} animate={{ opacity: 1, d: fold ? tri : square }} transition={{ opacity: { duration: 1.2, delay: 0.6 }, d: { duration: 1.6, ease: DRAW } }} />
        <motion.path initial={{ pathLength: 0, d: square }} animate={{ pathLength: 1, d: fold ? tri : square }} strokeWidth={1.6}
          transition={{ pathLength: { duration: 1.6, ease: DRAW }, d: { duration: 1.6, ease: DRAW } }} />
        <motion.g animate={{ opacity: fold ? 0 : 1 }} transition={{ duration: 0.6 }}>
          <D d="M254 114 H386 V246 H254 Z" on delay={0.6} />
          <Ci cx={320} cy={180} r={28} on delay={0.8} />
          <Ci cx={320} cy={180} r={16} on delay={1} />
          <D d="M254 136 Q276 136 276 114 M386 136 Q364 136 364 114 M254 224 Q276 224 276 246 M386 224 Q364 224 364 246" on delay={1.1} />
        </motion.g>
        <D d="M254 112 H372 L254 230 Z" on={fold} delay={1.2} />
        <D d="M296 140 Q284 128 278 140 Q284 150 296 140 Q308 128 314 140 Q308 150 296 140" on={fold} delay={1.5} />
      </motion.g>
      <D d="M96 160 Q138 150 168 158 Q190 164 190 174 Q188 186 168 186 Q138 190 96 184 M96 150 V194" on={b >= 3} />
      <D d="M544 160 Q502 150 472 158 Q450 164 450 174 Q452 186 472 186 Q502 190 544 184 M544 150 V194" on={b >= 3} delay={0.2} />
      <Tx x={320} y={340} on={b >= 3} delay={0.9} size={34} script>à deux mains</Tx>
    </Stage>
  );
}

function STable({ b }: S) {
  return (
    <Stage label="Une table dressée vue du dessus : assiette, couverts, verres et pain">
      <D d="M120 52 H520 V364 H120 Z" on dur={2} />
      <Ci cx={320} cy={220} r={46} on fill="var(--latte)" delay={0.6} />
      <Ci cx={320} cy={220} r={72} on delay={0.2} />
      <Ci cx={320} cy={220} r={58} on delay={0.4} />
      <motion.g initial={{ opacity: 0, x: -36 }} animate={{ opacity: b >= 1 ? 1 : 0, x: b >= 1 ? 0 : -36 }} transition={{ duration: 1.3, ease }}>
        <D d="M188 160 V192 M196 160 V192 M204 160 V192 M188 192 Q196 206 204 192 M196 200 V292" on={b >= 1} />
        <D d="M216 166 V198 M224 166 V198 M232 166 V198 M216 198 Q224 212 232 198 M224 206 V292" on={b >= 1} delay={0.15} />
      </motion.g>
      <motion.g initial={{ opacity: 0, x: 36 }} animate={{ opacity: b >= 1 ? 1 : 0, x: b >= 1 ? 0 : 36 }} transition={{ duration: 1.3, delay: 0.2, ease }}>
        <D d="M414 292 V224 M414 224 V166 Q428 190 422 224 Z" on={b >= 1} />
        <D d="M440 292 V226 M440 224 V160 Q454 186 448 224 Z" on={b >= 1} delay={0.15} />
        <D d="M468 196 V292" on={b >= 1} delay={0.3} />
        <Ci cx={468} cy={182} r={10} on={b >= 1} delay={0.3} />
      </motion.g>
      <Ci cx={430} cy={102} r={17} on={b >= 2} />
      <Ci cx={430} cy={102} r={12} on={b >= 2} delay={0.2} />
      <Ci cx={468} cy={118} r={13} on={b >= 2} delay={0.3} />
      <Ci cx={198} cy={104} r={21} on={b >= 2} delay={0.4} />
      <D d="M184 110 L212 98" on={b >= 2} delay={0.8} />
      <D d="M180 318 Q192 330 204 318 M197 316 L204 318 L203 325" on={b >= 3} />
      <D d="M476 318 Q464 330 452 318 M459 316 L452 318 L453 325" on={b >= 3} delay={0.2} />
      <Tx x={196} y={348} on={b >= 3} delay={0.5} size={11} muted>1</Tx>
      <Tx x={224} y={348} on={b >= 3} delay={0.7} size={11} muted>2</Tx>
      <Tx x={468} y={348} on={b >= 3} delay={0.5} size={11} muted>1</Tx>
      <Tx x={440} y={348} on={b >= 3} delay={0.7} size={11} muted>2</Tx>
      <Tx x={414} y={348} on={b >= 3} delay={0.9} size={11} muted>3</Tx>
    </Stage>
  );
}

function STasse({ b }: S) {
  return (
    <Stage label="Une tasse fumante et la carte d'une cliente fidèle">
      <D d="M60 340 H580" on />
      <motion.ellipse cx={300} cy={300} rx={116} ry={20} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.5, ease: DRAW }} />
      <motion.ellipse cx={300} cy={300} rx={70} ry={11} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, delay: 0.3, ease: DRAW }} />
      <path d="M228 210 Q230 290 300 296 Q370 290 372 210 Z" fill="var(--sand)" stroke="none" />
      <D d="M228 210 Q230 290 300 296 Q370 290 372 210" on w={1.6} delay={0.4} />
      <D d="M372 228 Q410 226 406 252 Q402 276 362 272" on delay={0.8} />
      <motion.ellipse cx={300} cy={210} rx={72} ry={12} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, delay: 0.6, ease: DRAW }} />
      <motion.ellipse cx={300} cy={212} rx={62} ry={7} fill="var(--latte)" stroke="none" {...show(true, 1.1)} />
      <motion.g animate={b >= 1 ? { y: [0, -7, 0] } : { y: 0 }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
        <D d="M278 186 Q266 166 280 146 Q294 126 280 106" on={b >= 1} dur={2} />
        <D d="M302 180 Q290 158 304 136 Q318 114 304 92" on={b >= 1} delay={0.3} dur={2} />
        <D d="M326 186 Q314 166 328 146 Q342 126 328 106" on={b >= 1} delay={0.6} dur={2} />
      </motion.g>
      <motion.g style={{ transformBox: "view-box", originX: "524px", originY: "190px" }} initial={{ opacity: 0, y: 24, rotate: 0 }}
        animate={{ opacity: b >= 2 ? 1 : 0, y: b >= 2 ? 0 : 24, rotate: b >= 2 ? -4 : 0 }} transition={{ duration: 1.2, ease }}>
        <rect x={432} y={120} width={184} height={136} rx={10} fill="var(--sand)" />
        <text x={450} y={152} stroke="none" fill="currentColor" fontSize={22} fontFamily="Pinyon Script, cursive">Madame Delaunay</text>
        <text x={450} y={180} stroke="none" fill="var(--ink-2)" fontSize={12} fontFamily="DM Sans, Arial">thé vert, sans sucre</text>
        <text x={450} y={200} stroke="none" fill="var(--ink-2)" fontSize={12} fontFamily="DM Sans, Arial">aime le salon côté jardin</text>
        <Tx x={450} y={226} on={b >= 3} size={12} anchor="start">12 mars · anniversaire</Tx>
        <D d="M450 232 H580" on={b >= 3} delay={0.4} />
      </motion.g>
      <motion.path d="M432 206 Q404 168 380 196" strokeDasharray="2 6" {...show(b >= 3, 0.8)} />
    </Stage>
  );
}

function SSortie({ b }: S) {
  return (
    <Stage label="Un paquet noué d'un ruban ; la conseillère raccompagne la cliente jusqu'à la porte">
      <D d="M40 340 H600" on />
      <motion.g animate={{ opacity: b >= 2 ? 0 : 1, y: b >= 2 ? 16 : 0 }} transition={{ duration: 1, ease }}>
        <Fl d="M252 212 H348 L358 338 H242 Z" on delay={0.8} />
        <D d="M250 210 H350 L360 340 H240 Z" on w={1.6} />
        <D d="M278 210 Q278 174 300 174 Q322 174 322 210" on delay={0.5} />
        <D d="M300 222 Q284 208 278 220 Q284 232 300 222 Q316 208 322 220 Q316 232 300 222 M300 222 L290 244 M300 222 L310 244" on={b >= 1} />
        <D d="M246 262 H354" on={b >= 1} delay={0.3} />
      </motion.g>
      <Fl d="M486 340 V214 A54 54 0 0 1 594 214 V340 Z" on={b >= 1} delay={0.6} color="var(--clatte)" />
      <D d="M470 340 V210 A70 70 0 0 1 610 210 V340" on={b >= 1} w={1.6} />
      <D d="M486 340 V214 A54 54 0 0 1 594 214 V340" on={b >= 1} delay={0.3} />
      <Figure x={150} to={b >= 2 ? 430 : 150} on={b >= 2} walk={3} fill />
      <Figure x={100} to={b >= 2 ? 370 : 100} on={b >= 2} walk={3.2} bag delay={0.2} />
      <Tx x={300} y={110} on={b >= 3} size={44} script>À très bientôt</Tx>
      <D d="M224 126 Q300 140 376 126" on={b >= 3} delay={0.6} />
    </Stage>
  );
}

/* ---------- Le module : chapitres et quiz ---------- */

type Chapter = { n: string; t: string; quote: string; caps: string[]; keep: string[]; Scene: (p: S) => ReactNode; quiz: { q: string; opts: string[]; a: number; why: string } };

export const CH: Chapter[] = [
  {
    n: "01", t: "Le seuil", quote: "Accueillir, c'est ouvrir une porte.", Scene: SSeuil,
    caps: ["Avant le premier mot, il y a le seuil.", "La porte s'ouvre : la cliente entre chez la Maison, et chez vous.", "Se lever, faire trois pas vers elle, sourire avec les yeux.", "« Bonjour Madame, bienvenue. » Puis laisser respirer."],
    keep: ["L'accueil passe avant toute autre tâche", "Trois pas vers la cliente, jamais derrière le comptoir", "Un bonjour, puis un silence pour la laisser découvrir"],
    quiz: { q: "Une cliente entre alors que vous rangez une vitrine. Que faites-vous ?", opts: ["Je termine mon rangement, puis je vais vers elle", "Je m'interromps et je vais l'accueillir", "Je lui fais un signe de la main depuis la vitrine"], a: 1, why: "L'accueil prime sur toute autre tâche : on s'interrompt, on fait quelques pas vers elle, puis on la salue." },
  },
  {
    n: "02", t: "La retenue", quote: "L'élégance ne s'impose pas : elle se devine.", Scene: SFlacon,
    caps: ["Un flacon : une forme pure, rien de plus.", "Ce qu'il contient compte plus que ce qu'il montre.", "Trop d'ornements, et l'essentiel disparaît.", "Un détail, jamais deux. L'excellence se murmure."],
    keep: ["Ne jamais commenter le prix ni le statut", "Un silence vaut mieux qu'un superlatif", "Un seul détail dans la tenue, jamais deux"],
    quiz: { q: "Quelle attitude illustre le mieux la retenue ?", opts: ["Souligner que c'est la pièce la plus chère de la collection", "Laisser un silence après avoir présenté la pièce", "Citer les personnalités qui la portent"], a: 1, why: "Le silence laisse la cliente regarder et ressentir. Le prix et les célébrités n'ajoutent rien à la pièce." },
  },
  {
    n: "03", t: "Le maintien", quote: "Le corps parle avant les mots.", Scene: SMaintien,
    caps: ["Le corps parle avant les mots.", "Droit sans raideur : un axe, de la tête aux talons.", "Épaules ouvertes, menton parallèle au sol, mains calmes.", "Toujours un pas en retrait : la cliente mène, vous accompagnez."],
    keep: ["Un axe droit, sans raideur", "Deux appuis, aucun balancement", "Un pas en retrait de la cliente"],
    quiz: { q: "Où vous placez-vous pendant que la cliente découvre la boutique ?", opts: ["Un pas en retrait, à portée de regard", "Juste devant elle, pour la guider", "Derrière le comptoir, pour ne pas la gêner"], a: 0, why: "Un pas en retrait : assez près pour répondre d'un regard, assez loin pour la laisser libre." },
  },
  {
    n: "04", t: "Le verbe", quote: "Le mot juste vaut tous les superlatifs.", Scene: SVerbe,
    caps: ["Le mot juste vaut tous les superlatifs.", "« Pas de souci » devient « Je vous en prie ».", "« Ça marche » devient « Avec plaisir ».", "« Un produit top » devient « Une pièce d'exception »."],
    keep: ["Le vouvoiement, toujours", "Des formules complètes, jamais familières", "Nommer la pièce, la matière, l'atelier"],
    quiz: { q: "Une cliente vous remercie. Que répondez-vous ?", opts: ["Pas de souci", "Je vous en prie", "Ça marche"], a: 1, why: "« Je vous en prie » est la formule de la Maison. « Pas de souci » suggère qu'il aurait pu y en avoir un." },
  },
  {
    n: "05", t: "Le geste", quote: "Précis, posé, jamais pressé.", Scene: SFoulard,
    caps: ["Une pièce se présente comme on présente une œuvre.", "Chaque pli est un rituel : la cliente le regarde.", "Elle se pose sur un plateau, jamais à même le comptoir.", "Elle se tend à deux mains, le regard sur la cliente."],
    keep: ["Plier lentement, devant la cliente", "Un plateau ou un écrin, jamais le comptoir nu", "Deux mains pour présenter et remettre"],
    quiz: { q: "Comment présenter un foulard à une cliente ?", opts: ["Déplié d'un geste vif sur le comptoir", "Plié, sur un plateau, tendu à deux mains", "Dans son emballage, pour le protéger"], a: 1, why: "Le plateau protège et met en scène ; les deux mains disent le respect de la pièce et de la cliente." },
  },
  {
    n: "06", t: "L'art de recevoir", quote: "Recevoir, c'est d'abord dresser.", Scene: STable,
    caps: ["Recevoir, c'est d'abord dresser.", "Fourchettes à gauche, couteaux et cuillères à droite, lame vers l'assiette.", "Les verres à droite, le pain à gauche : chacun sait où tendre la main.", "Les couverts se prennent de l'extérieur vers l'intérieur, plat après plat."],
    keep: ["Fourchettes à gauche, couteaux à droite", "Les verres à droite, le pain à gauche", "De l'extérieur vers l'intérieur"],
    quiz: { q: "Au dîner d'une Maison, quel couvert prenez-vous en premier ?", opts: ["Le plus proche de l'assiette", "Le plus à l'extérieur", "Celui qui semble convenir, peu importe sa place"], a: 1, why: "La table est dressée dans l'ordre du service : on commence par l'extérieur et l'on se rapproche de l'assiette." },
  },
  {
    n: "07", t: "L'attention", quote: "Anticiper, sans jamais s'imposer.", Scene: STasse,
    caps: ["Anticiper, sans jamais s'imposer.", "Proposer avant qu'on ne demande : une tasse, un siège, un instant.", "Retenir une préférence, c'est retenir la personne.", "La prochaine fois, le thé est prêt. Sans un mot."],
    keep: ["Observer ce que la cliente porte, regarde, touche", "Noter une préférence, une date", "S'effacer quand elle veut être seule"],
    quiz: { q: "Une cliente fidèle revient. Vous savez qu'elle aime le thé vert. Que faites-vous ?", opts: ["Je lui demande ce qu'elle souhaite boire, comme à tout le monde", "Je lui propose un thé vert, comme la dernière fois", "Je ne propose rien, pour ne pas la retenir"], a: 1, why: "Se souvenir, c'est lui dire qu'elle compte. On propose, elle reste libre de choisir autre chose." },
  },
  {
    n: "08", t: "Le dernier geste", quote: "La dernière impression est celle qui reste.", Scene: SSortie,
    caps: ["La dernière impression est celle qui reste.", "Le paquet est soigné, le ruban noué sans hâte.", "On raccompagne jusqu'à la porte, jamais jusqu'au comptoir.", "« À très bientôt, Madame. » La Maison continue avec elle."],
    keep: ["Le paquet, soigné jusqu'au ruban", "Raccompagner jusqu'à la porte", "Un au revoir qui appelle un retour"],
    quiz: { q: "Comment se termine une vente ?", opts: ["Je tends le paquet par-dessus le comptoir", "J'accompagne la cliente jusqu'à la porte", "Je la salue en servant déjà la personne suivante"], a: 1, why: "On contourne le comptoir et l'on raccompagne : la cliente part avec le souvenir d'une attention entière." },
  },
];
const PASS = 6;

type Prog = { ch: number; phase: "scene" | "quiz" | "fin"; max: number; answers: Record<number, number>; retake?: boolean; name: string; doneAt?: number; ref?: string };
export const ELEGANCE_KEY = "socrate-elearning-elegance";
const KEY = ELEGANCE_KEY;
const fresh = (name = ""): Prog => ({ ch: 0, phase: "scene", max: 0, answers: {}, name });
function load(): Prog {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "null");
    if (p && typeof p.ch === "number" && p.answers) return p;
  } catch { /* stockage indisponible */ }
  return fresh();
}
const scoreOf = (a: Record<number, number>) => CH.reduce((n, c, k) => n + (a[k] === c.quiz.a ? 1 : 0), 0);

/* ---------- Petites illustrations du catalogue ---------- */

function MiniFlacon() {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M62 116 H138 V184 H62 Z" fill="var(--latte)" stroke="none" />
      <path d="M60 182 V114 Q60 96 80 92 H120 Q140 96 140 114 V182 Q140 186 136 186 H64 Q60 186 60 182 Z" />
      <path d="M88 92 V76 H112 V92 M82 76 V52 Q100 44 118 52 V76 Z M80 130 H120 V160 H80 Z" />
      <path d="M100 84 Q84 72 80 84 Q84 94 100 84 Q116 72 120 84 Q116 94 100 84" />
    </svg>
  );
}
function MiniTasse() {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx={100} cy={170} rx={76} ry={13} />
      <path d="M48 112 Q50 164 100 168 Q150 164 152 112 Z" fill="var(--latte)" stroke="none" />
      <path d="M48 112 Q50 164 100 168 Q150 164 152 112 M152 124 Q178 124 176 142 Q172 160 146 156" />
      <ellipse cx={100} cy={112} rx={52} ry={9} fill="var(--sand)" />
      <path d="M86 96 Q78 82 88 70 Q98 58 88 44 M112 96 Q104 82 114 70 Q124 58 114 44" />
    </svg>
  );
}

/* ---------- Écrans ---------- */

/* #digital n'est plus un catalogue à part : les trainings digitaux finançables par le CPF
   forment la voie « Reconversion » de la Socrate Academy. Les anciennes adresses y mènent. */
export default function Elearning() {
  const { tab } = useRoute();
  useEffect(() => {
    location.replace(tab === "elegance-lecteur" ? "#academy-elegance" : "#academy-reconversion");
  }, [tab]);
  return null;
}

/* Anciennes vues du catalogue, gardées pour référence (fiche Qualiopi d'un training digital). */
export { Catalogue as LegacyCatalogue, Fiche as LegacyFiche };

function CpfBadge({ dark }: { dark?: boolean }) {
  return <span className={"el-cpf" + (dark ? " dark" : "")}><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" /><path d="M5.3 8.2l1.8 1.8 3.6-3.8" /></svg>Éligible CPF</span>;
}

function Top({ right }: { right?: ReactNode }) {
  return (
    <header className="el-top">
      <a href="#" aria-label="Retour au sommaire"><Wordmark width={112} /></a>
      <nav className="el-top-nav">{right}</nav>
    </header>
  );
}

/* La bande-annonce : les scènes du module défilent en boucle. */
export function Trailer() {
  const [i, setI] = useState(0);
  const [b, setB] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => {
      if (b < 3) setB(b + 1);
      else { setB(0); setI((x) => (x + 1) % CH.length); }
    }, b === 3 ? 3600 : 2300);
    return () => clearTimeout(t);
  }, [b, i]);
  const c = CH[i];
  return (
    <div className="el-trailer">
      <div className="el-trailer-screen">
        <AnimatePresence mode="wait">
          <motion.div key={i} className="el-trailer-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease }}>
            <c.Scene b={b} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="el-trailer-cap">
        <span className="el-n">Chapitre {c.n}</span>
        <AnimatePresence mode="wait"><motion.span key={i + "-" + b} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.6, ease }}>{c.caps[b]}</motion.span></AnimatePresence>
      </div>
    </div>
  );
}

function Catalogue() {
  const [p] = useState(load);
  const answered = Object.keys(p.answers).length;
  const status = p.doneAt ? "Module terminé · attestation disponible" : answered || p.ch ? `En cours · chapitre ${p.ch + 1} sur ${CH.length}` : "";
  return (
    <div className="el">
      <Top right={<><span className="muted small el-hide-s">Formations à distance · 2026-2027</span><a className="link" href="#fonctionnalites">Toutes les fonctionnalités</a></>} />
      <section className="el-hero">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease }}>
          <div className="eyebrow">Trainings digitaux · finançables par le CPF</div>
          <h1><Lettrine>Se</Lettrine> former en ligne, à la manière des Maisons</h1>
          <p className="lead">Quatre formations à distance, conçues comme nos journées en salon : des chapitres animés, des quiz commentés, une attestation à la fin. Chacune est éligible au Compte personnel de formation.</p>
          <div className="row">
            <Button onClick={() => go("digital", "elegance-lecteur")} icon={<Glyph.arrow />}>{status ? "Reprendre l'élégance à la française" : "Essayer le premier module"}</Button>
            <a className="link" href="#digital-elegance">Voir la fiche</a>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.2, ease }}><Trailer /></motion.div>
      </section>

      <section className="el-steps" aria-label="S'inscrire avec le CPF">
        {[
          ["I", "Choisissez votre formation", "Programme, objectifs, durée, tarif et modalités d'évaluation sont sur chaque fiche."],
          ["II", "Inscrivez-vous sur Mon Compte Formation", "L'inscription et le paiement se font sur le service public moncompteformation.gouv.fr, avec votre identité numérique."],
          ["III", "Commencez sous 11 jours ouvrés", "Vos accès arrivent par e-mail une fois l'inscription validée. Vous avancez à votre rythme."],
        ].map(([n, t, d], k) => (
          <motion.div key={n} className="el-step" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: k * 0.1, ease }}>
            <span className="el-roman">{n}</span><b>{t}</b><span className="muted">{d}</span>
          </motion.div>
        ))}
      </section>

      <section className="el-cat">
        <div className="el-cat-head">
          <h2>Le catalogue</h2>
          <span className="muted small">Tarifs nets de taxe · organisme exonéré de TVA (art. 261-4-4° du CGI)</span>
        </div>
        <div className="el-grid">
          {COURSES.map((c, k) => (
            <motion.a key={c.id} href={"#digital-" + c.id} className="el-card" initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: k * 0.08, ease }} whileHover={{ y: -6 }}>
              <span className="el-card-art"><c.art /></span>
              <span className="el-card-tags"><CpfBadge />{c.playable && <span className="el-demo">Module à essayer</span>}</span>
              <b className="el-card-t">{c.title}</b>
              <span className="muted small">{c.sub}</span>
              <span className="el-card-meta"><span>{c.hours} h · en ligne</span><span>{euro(c.price)}</span></span>
              {c.playable && status && <span className="el-card-status">{status}</span>}
              <span className="fx-go">Voir la fiche <Glyph.arrow /></span>
            </motion.a>
          ))}
        </div>
      </section>

      <footer className="hub-foot">
        <span className="muted">Démo · organisme, codes de certification et indicateurs fictifs. Aucune inscription réelle n'est transmise.</span>
        <a className="link" href="#">Retour au sommaire</a>
      </footer>
    </div>
  );
}

function ficheText(c: Course) {
  const L = (s: string) => s + "\n";
  let t = L(`SOCRATE INSTITUTE · FICHE PROGRAMME`) + L(`${c.title.toUpperCase()}`) + L(c.sub) + L("");
  t += L(`Durée : ${c.hours} heures · ${c.access}`) + L(`Format : ${c.format}`) + L(`Tarif : ${euro(c.price)} net de taxe`) + L(`Niveau : ${c.level}`);
  t += L(`Éligible CPF · certification : ${c.rs}`) + L("Inscription : sur Mon Compte Formation (moncompteformation.gouv.fr). Délai d'accès : 11 jours ouvrés après validation.") + L("");
  t += L("PUBLIC") + L(c.publics) + L("") + L("PRÉREQUIS") + L(c.prereq) + L("");
  t += L("OBJECTIFS PÉDAGOGIQUES") + c.objectives.map((o, k) => L(`${k + 1}. ${o}`)).join("") + L("");
  t += L("PROGRAMME") + c.program.map((m, k) => L(`${String(k + 1).padStart(2, "0")} · ${m.t} (${m.h}) : ${m.d}`)).join("") + L("");
  t += L("MODALITÉS PÉDAGOGIQUES") + c.method.map((m) => L("- " + m)).join("") + L("");
  t += L("MODALITÉS D'ÉVALUATION") + c.evaluation.map((m) => L("- " + m)).join("") + L("");
  t += L("SANCTION") + L(c.sanction) + L("");
  t += L("ACCESSIBILITÉ") + L("Formation accessible aux personnes en situation de handicap. Sous-titres, transcriptions, contrastes renforcés, navigation au clavier. Référente handicap : Claire Valmont, referent.handicap@socrate.example. Un entretien préalable permet d'adapter le parcours.") + L("");
  t += L(`INDICATEURS 2026 (démo) : satisfaction ${c.indicators.sat} · taux d'achèvement ${c.indicators.done} · ${c.indicators.learners} apprenants`) + L("");
  t += L("Document de démonstration · données fictives · mis à jour en décembre 2026.");
  return t;
}

function Fiche({ c }: { c: Course }) {
  const { notify, log } = useStore();
  const [p] = useState(load);
  const started = c.playable && (Object.keys(p.answers).length > 0 || p.ch > 0);
  const download = () => {
    const blob = new Blob([ficheText(c)], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `socrate-fiche-${c.id}.txt`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    log("participant", `Fiche programme « ${c.title} » téléchargée`, "#digital-" + c.id);
    notify("Fiche programme téléchargée");
  };
  const facts: [string, string][] = [
    ["Durée", `${c.hours} heures`], ["Format", "100 % en ligne"], ["Accès", c.access], ["Niveau", c.level], ["Tarif", euro(c.price) + " net"], ["Certification", c.rs],
  ];
  return (
    <div className="el">
      <Top right={<a className="link" href="#digital">Le catalogue</a>} />
      <div className="el-fiche">
        <div className="el-fiche-main">
          <motion.header className="el-fiche-head" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }}>
            <span className="el-fiche-art"><c.art /></span>
            <div>
              <div className="row el-fiche-tags"><CpfBadge /><span className="eyebrow">Formation à distance</span></div>
              <h1><Lettrine>{c.title}</Lettrine></h1>
              <p className="el-sub">{c.sub}</p>
            </div>
          </motion.header>
          <p className="lead">{c.pitch}</p>
          <div className="el-mcta">
            <b>{euro(c.price)}</b><span className="muted small">{c.hours} h · en ligne</span>
            {c.playable ? <Button onClick={() => go("digital", "elegance-lecteur")} icon={<Glyph.arrow />}>{started ? "Reprendre le module" : "Commencer le module"}</Button>
              : <Button variant="ghost" onClick={download} icon={<Glyph.documents />}>Télécharger la fiche</Button>}
          </div>

          <Section n="01" t="Objectifs pédagogiques">
            <ol className="el-obj">{c.objectives.map((o) => <li key={o}>{o}</li>)}</ol>
            <p className="muted small">À l'issue de la formation, vous serez capable de les mettre en œuvre en situation réelle.</p>
          </Section>
          <Section n="02" t="Programme">
            <ol className="el-prog">
              {c.program.map((m, k) => (
                <li key={m.t}><span className="el-n">{String(k + 1).padStart(2, "0")}</span><div><b>{m.t}</b><span className="muted">{m.d}</span></div><span className="el-h">{m.h}</span></li>
              ))}
            </ol>
          </Section>
          <Section n="03" t="Public et prérequis">
            <dl className="el-dl"><dt>Public</dt><dd>{c.publics}</dd><dt>Prérequis</dt><dd>{c.prereq}</dd><dt>Délai d'accès</dt><dd>11 jours ouvrés après la validation de votre inscription sur Mon Compte Formation.</dd></dl>
          </Section>
          <Section n="04" t="Modalités pédagogiques">
            <ul className="el-list">{c.method.map((m) => <li key={m}>{m}</li>)}</ul>
          </Section>
          <Section n="05" t="Modalités d'évaluation">
            <ul className="el-list">{c.evaluation.map((m) => <li key={m}>{m}</li>)}</ul>
            <p className="muted small">{c.sanction}</p>
          </Section>
          <Section n="06" t="Accessibilité">
            <p>Formation accessible aux personnes en situation de handicap : sous-titres et transcriptions de chaque chapitre, contrastes renforcés, navigation complète au clavier, durée d'accès prolongée sur demande.</p>
            <p className="muted">Référente handicap : Claire Valmont · referent.handicap@socrate.example. Un entretien préalable, confidentiel, permet d'adapter le parcours ou d'orienter vers un partenaire spécialisé.</p>
          </Section>
          <Section n="07" t="Indicateurs de résultat">
            <div className="el-kpis">
              <div><b>{c.indicators.sat}</b><span className="muted small">satisfaction</span></div>
              <div><b>{c.indicators.done}</b><span className="muted small">taux d'achèvement</span></div>
              <div><b>{c.indicators.learners}</b><span className="muted small">apprenants en 2026</span></div>
            </div>
            <p className="muted small">Chiffres de démonstration. Fiche mise à jour en décembre 2026.</p>
          </Section>
        </div>

        <aside className="el-aside">
          <motion.div className="el-buy" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease }}>
            <div className="el-price"><b>{euro(c.price)}</b><span className="muted small">net de taxe</span></div>
            <dl className="el-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <div className="el-cpf-note">
              <CpfBadge />
              <p className="small">L'inscription réelle se fait sur <b>Mon Compte Formation</b>, le service public du CPF, avec votre identité numérique. Le solde de vos droits y est indiqué ; un reste à charge éventuel s'y règle.</p>
              <p className="muted small">Recherchez « {c.title} · Socrate Institute ».</p>
            </div>
            {c.playable && <Button onClick={() => go("digital", "elegance-lecteur")} icon={<Glyph.arrow />}>{p.doneAt ? "Revoir le module" : started ? `Reprendre · chapitre ${p.ch + 1}` : "Commencer le module"}</Button>}
            <Button variant="ghost" onClick={download} icon={<Glyph.documents />}>Télécharger la fiche</Button>
            {!c.playable && <p className="muted small">Le module de démonstration est <a className="link" href="#digital-elegance">Élégance à la française</a>.</p>}
          </motion.div>
        </aside>
      </div>
    </div>
  );
}

function Section({ n, t, children }: { n: string; t: string; children: ReactNode }) {
  return (
    <motion.section className="el-sec" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, ease }}>
      <div className="el-sec-h"><span className="el-n">{n}</span><h2>{t}</h2></div>
      <div className="el-sec-b">{children}</div>
    </motion.section>
  );
}

/* ---------- Le lecteur ---------- */

export function Lecteur({ back = "#academy-parcours", backLabel = "Mon parcours", onDone }: { back?: string; backLabel?: string; onDone?: (score: number, name: string) => void } = {}) {
  const { log, notify } = useStore();
  const [p, setP] = useState<Prog>(load);
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [run, setRun] = useState(0);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignoré */ } }, [p]);
  useEffect(() => { setBeat(0); setPlaying(true); }, [p.ch, p.phase, run]);
  useEffect(() => {
    if (!playing || p.phase !== "scene") return;
    if (beat >= 3) { setPlaying(false); return; }
    const t = setTimeout(() => setBeat((x) => x + 1), beat === 0 ? 3600 : 3800);
    return () => clearTimeout(t);
  }, [beat, playing, p.phase]);

  const c = CH[p.ch];
  const answered = Object.keys(p.answers).length;
  const score = scoreOf(p.answers);
  const set = (patch: Partial<Prog>) => setP((x) => ({ ...x, ...patch }));
  const openCh = (k: number) => set({ ch: k, phase: "scene", retake: false });
  const toQuiz = () => set({ phase: "quiz" });
  const next = () => {
    if (p.ch >= CH.length - 1) { set({ phase: "fin", retake: false }); return; }
    const k = p.ch + 1;
    set({ ch: k, phase: p.retake ? "quiz" : "scene", max: Math.max(p.max, k) });
  };
  const prev = () => {
    if (p.phase === "quiz" && !p.retake) set({ phase: "scene" });
    else if (p.phase === "fin") set({ ch: CH.length - 1, phase: "quiz" });
    else if (p.ch > 0) set({ ch: p.ch - 1, phase: p.retake ? "quiz" : "scene" });
  };
  const answer = (i: number) => setP((x) => (x.answers[x.ch] !== undefined ? x : { ...x, answers: { ...x.answers, [x.ch]: i } }));
  const retake = () => set({ answers: {}, ch: 0, phase: "quiz", retake: true, doneAt: undefined });
  const restart = () => { if (confirm("Recommencer le module depuis le premier chapitre ? Votre progression sera effacée.")) setP(fresh(p.name)); };
  const certify = () => {
    const name = p.name.trim();
    const ref = "SI-EL-" + Date.now().toString(36).toUpperCase().slice(-6);
    setP((x) => ({ ...x, name, doneAt: Date.now(), ref }));
    log("participant", `Socrate Academy · ${name} a terminé le module animé Élégance à la française (${score}/${CH.length})`, "#academy-elegance");
    onDone?.(score, name);
    notify("Attestation prête · " + name);
  };

  const pct = Math.round((answered / CH.length) * 100);
  return (
    <div className="el el-player">
      <header className="el-ptop">
        <a href={back} className="el-back" aria-label={"Retour : " + backLabel}><Glyph.back /><span>{backLabel}</span></a>
        <div className="el-ptitle"><span className="eyebrow">Élégance à la française</span><b>{p.phase === "fin" ? "Évaluation finale" : `Chapitre ${c.n} · ${c.t}`}</b></div>
        <div className="el-pbar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progression du module">
          {CH.map((_, k) => <span key={k} className={p.answers[k] !== undefined ? "done" : k === p.ch && p.phase !== "fin" ? "on" : ""} />)}
          <em>{pct} %</em>
        </div>
      </header>

      <div className="el-pbody">
        <nav className="el-toc" aria-label="Chapitres">
          <div className="eyebrow el-hide-s">Sommaire</div>
          <ol>
            {CH.map((x, k) => {
              const locked = k > p.max;
              const on = k === p.ch && p.phase !== "fin";
              return (
                <li key={x.n}>
                  <button type="button" disabled={locked} className={(on ? "on " : "") + (p.answers[k] !== undefined ? "done" : "")} onClick={() => openCh(k)} aria-current={on ? "step" : undefined}>
                    <span className="el-dot">{p.answers[k] !== undefined ? <Glyph.check /> : x.n}</span><span className="el-toc-t">{x.t}</span>
                  </button>
                </li>
              );
            })}
            <li>
              <button type="button" disabled={answered < CH.length} className={p.phase === "fin" ? "on" : ""} onClick={() => set({ phase: "fin", retake: false })}>
                <span className="el-dot"><Glyph.seal /></span><span className="el-toc-t">Attestation</span>
              </button>
            </li>
          </ol>
          <button type="button" className="el-restart el-hide-s" onClick={restart}>Recommencer le module</button>
        </nav>

        <main className="el-pmain">
          <AnimatePresence mode="wait">
            {p.phase === "scene" && (
              <motion.section key={"s" + p.ch} className="el-scene" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.7, ease }}>
                <div className="el-screen">
                  <div className="el-screen-k"><span>Chapitre {c.n}</span><span className="el-screen-t">{c.t}</span></div>
                  <div className="el-screen-art" key={p.ch + "-" + run}><c.Scene b={beat} /></div>
                </div>
                <div className="el-caption" aria-live="polite">
                  <AnimatePresence mode="wait">
                    <motion.p key={beat} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.6, ease }}>{c.caps[beat]}</motion.p>
                  </AnimatePresence>
                </div>
                <div className="el-controls">
                  <button type="button" className="el-ctl" onClick={() => (beat >= 3 && !playing ? setRun((r) => r + 1) : setPlaying((x) => !x))} aria-label={playing ? "Pause" : beat >= 3 ? "Rejouer" : "Lecture"}>
                    {playing ? <svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12" /></svg> : beat >= 3 ? <svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z" /></svg>}
                  </button>
                  <div className="el-beats">
                    {c.caps.map((_, k) => (
                      <button key={k} type="button" className={k <= beat ? "on" : ""} onClick={() => { setBeat(k); setPlaying(false); }} aria-label={`Temps ${k + 1}`}>
                        {k === beat && playing && <motion.i key={beat + "-" + run} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: beat === 0 ? 3.6 : 3.8, ease: "linear" }} />}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="el-ctl ghost" onClick={() => setRun((r) => r + 1)} aria-label="Rejouer le chapitre"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg></button>
                </div>
                <AnimatePresence>
                  {beat >= 3 && (
                    <motion.div className="el-keep" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, delay: 0.4, ease }}>
                      <div className="eyebrow">À retenir</div>
                      <p className="el-quote">« {c.quote} »</p>
                      <ul>{c.keep.map((k, i) => <li key={k}><span className="el-roman">{["I", "II", "III"][i]}</span>{k}</li>)}</ul>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="el-nav">
                  <Button variant="ghost" onClick={prev} disabled={p.ch === 0} icon={<Glyph.back />}>Chapitre précédent</Button>
                  <Button variant={beat >= 3 ? "solid" : "ghost"} onClick={toQuiz} icon={<Glyph.arrow />}>Vérifier mes acquis</Button>
                </div>
              </motion.section>
            )}

            {p.phase === "quiz" && (
              <motion.section key={"q" + p.ch} className="el-quiz" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.7, ease }}>
                <div className="eyebrow">{p.retake ? "Nouvelle tentative" : "Quiz"} · chapitre {c.n} sur 0{CH.length}</div>
                <h2>{c.quiz.q}</h2>
                <div className="el-opts" role="radiogroup" aria-label={c.quiz.q}>
                  {c.quiz.opts.map((o, i) => {
                    const picked = p.answers[p.ch];
                    const done = picked !== undefined;
                    const cls = !done ? "" : i === c.quiz.a ? " good" : i === picked ? " bad" : " dim";
                    return (
                      <motion.button key={o} type="button" role="radio" aria-checked={picked === i} disabled={done} className={"el-opt" + cls} onClick={() => answer(i)}
                        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 + i * 0.08, ease }}>
                        <span className="el-letter">{"ABC"[i]}</span><span>{o}</span>
                        {done && i === c.quiz.a && <Glyph.check />}
                      </motion.button>
                    );
                  })}
                </div>
                <AnimatePresence>
                  {p.answers[p.ch] !== undefined && (
                    <motion.div className="el-why" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
                      <b>{p.answers[p.ch] === c.quiz.a ? "Juste." : "Pas tout à fait."}</b> {c.quiz.why}
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="el-nav">
                  <Button variant="ghost" onClick={prev} disabled={p.retake && p.ch === 0} icon={<Glyph.back />}>{p.retake ? "Question précédente" : "Revoir le chapitre"}</Button>
                  <Button onClick={next} disabled={p.answers[p.ch] === undefined} icon={<Glyph.arrow />}>{p.ch >= CH.length - 1 ? "Évaluation finale" : p.retake ? "Question suivante" : "Chapitre suivant"}</Button>
                </div>
              </motion.section>
            )}

            {p.phase === "fin" && (
              <motion.section key="fin" className="el-fin" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease }}>
                {!p.doneAt ? (
                  <Final p={p} score={score} answered={answered} onName={(name) => set({ name })} onCertify={certify} onRetake={retake} onOpen={openCh} />
                ) : (
                  <Attestation p={p} score={score} onRestart={restart} />
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function Final({ p, score, answered, onName, onCertify, onRetake, onOpen }: {
  p: Prog; score: number; answered: number; onName: (s: string) => void; onCertify: () => void; onRetake: () => void; onOpen: (k: number) => void;
}) {
  const ok = score >= PASS;
  const R = 54, C = 2 * Math.PI * R;
  if (answered < CH.length) {
    const k = CH.findIndex((_, i) => p.answers[i] === undefined);
    return (
      <div className="el-final">
        <h2><Lettrine>Encore</Lettrine> quelques chapitres</h2>
        <p className="lead">L'évaluation finale s'ouvre quand les huit quiz sont faits. Il vous en reste {CH.length - answered}.</p>
        <Button onClick={() => onOpen(k)} icon={<Glyph.arrow />}>Reprendre au chapitre {CH[k].n}</Button>
      </div>
    );
  }
  return (
    <div className="el-final">
      <div className="el-score">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r={R} className="el-ring-bg" />
          <motion.circle cx="60" cy="60" r={R} className="el-ring" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - score / CH.length) }} transition={{ duration: 1.6, ease }} />
        </svg>
        <div><b>{score}</b><span>/ {CH.length}</span></div>
      </div>
      <div className="eyebrow">Évaluation finale · seuil de réussite {PASS} / {CH.length}</div>
      <h2>{ok ? <><Lettrine>Félicitations</Lettrine>, le module est validé</> : <><Lettrine>Presque</Lettrine> : encore un effort</>}</h2>
      <ol className="el-recap">
        {CH.map((x, k) => (
          <li key={x.n} className={p.answers[k] === x.quiz.a ? "good" : "bad"}><span className="el-n">{x.n}</span>{x.t}<span>{p.answers[k] === x.quiz.a ? "juste" : "à revoir"}</span></li>
        ))}
      </ol>
      {ok ? (
        <div className="el-name">
          <p className="muted">Votre attestation de fin de formation est établie au nom saisi ci-dessous, tel qu'il figure sur votre pièce d'identité.</p>
          <Field id="el-name" label="Prénom et nom" value={p.name} onChange={onName} autoFocus />
          <Button onClick={onCertify} disabled={p.name.trim().length < 3} icon={<Glyph.seal />}>Obtenir mon attestation</Button>
        </div>
      ) : (
        <div className="row">
          <p className="muted">Il faut {PASS} bonnes réponses sur {CH.length}. Revoyez les chapitres marqués « à revoir », puis repassez les quiz.</p>
          <Button onClick={onRetake} icon={<Glyph.arrow />}>Repasser les quiz</Button>
        </div>
      )}
    </div>
  );
}

function Attestation({ p, score, onRestart }: { p: Prog; score: number; onRestart: () => void }) {
  const date = new Date(p.doneAt || Date.now()).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="el-att">
      <div className="el-att-actions">
        <div>
          <div className="eyebrow">Module terminé</div>
          <h2><Lettrine>Votre</Lettrine> attestation</h2>
          <p className="muted">Pour l'enregistrer en PDF, choisissez « Enregistrer au format PDF » dans la fenêtre d'impression.</p>
        </div>
        <div className="row">
          <Button onClick={() => window.print()} icon={<Glyph.documents />}>Télécharger l'attestation</Button>
          <button type="button" className="link" onClick={onRestart}>Recommencer le module</button>
        </div>
      </div>
      <motion.article className="el-cert" initial={{ opacity: 0, y: 30, rotate: -0.6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1.2, ease }}>
        <div className="el-cert-in">
          <div className="el-cert-top"><Wordmark width={132} /><span>Réf. {p.ref}</span></div>
          <div className="el-cert-kind">Attestation de fin de formation</div>
          <p className="el-cert-small">Socrate Institute atteste que</p>
          <div className="el-cert-name">{p.name}</div>
          <p className="el-cert-text">a suivi avec succès la formation à distance <b>« Élégance à la française »</b>, les codes du savoir-être des grandes Maisons, d'une durée de 7 heures, et validé l'évaluation finale des acquis avec <b>{score} bonnes réponses sur {CH.length}</b>.</p>
          <ul className="el-cert-obj">{COURSES[0].objectives.slice(0, 4).map((o) => <li key={o}>{o}</li>)}</ul>
          <div className="el-cert-foot">
            <div><span>Fait à Paris, le {date}</span><span className="el-cert-sign">Pauline</span><span>Direction pédagogique</span></div>
            <Seal size={104} spin={false} text="SOCRATE INSTITUTE · ATTESTATION · " />
          </div>
          <p className="el-cert-legal">Formation éligible au CPF · certification {COURSES[0].rs} · document de démonstration, organisme et références fictifs.</p>
        </div>
      </motion.article>
    </div>
  );
}
