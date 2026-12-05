import { motion } from "motion/react";

/* Pictogrammes Socrate : grille 32 × 32, trait Charcoal 1,25, un seul aplat Latte par pictogramme.
   Chaque pictogramme se dessine (pathLength) quand `draw` est vrai. Pas d'icône de bibliothèque. */

export type PictoDef = { l: string[]; f?: string[]; c?: [number, number, number, boolean?][] };

/* feuille fine, d'un point vers un angle (degrés) */
const leaf = (x: number, y: number, deg: number, len = 6) => {
  const a = (deg * Math.PI) / 180;
  const ex = x + len * Math.cos(a), ey = y + len * Math.sin(a);
  const mx = (x + ex) / 2, my = (y + ey) / 2;
  const nx = -(ey - y) * 0.34, ny = (ex - x) * 0.34;
  const f = (n: number) => n.toFixed(1);
  return `M${f(x)} ${f(y)}Q${f(mx + nx)} ${f(my + ny)} ${f(ex)} ${f(ey)}Q${f(mx - nx)} ${f(my - ny)} ${f(x)} ${f(y)}`;
};

export const PICTOS = {
  formation: { l: ["M4 9c4-2 8-2 12 1 4-3 8-3 12-1v16c-4-2-8-2-12 1-4-3-8-3-12-1z", "M16 10v16", "M7 14h5M7 17.5h5M20 14h5"], f: ["M4 9c4-2 8-2 12 1v16c-4-3-8-3-12-1z"] },
  quiz: { l: ["M8 28V13a8 8 0 0 1 16 0v15z", "M13.3 13a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.8v1.2"], c: [[16, 22.4, 0.9, true]], f: ["M10 28v-4h12v4z"] },
  emargement: { l: ["M4 27h17", "M5 23c1.6-2.8 2.8.6 4.4-.9s1.8-2.4 3.6-.6 2.6 0 3.6-.4", "M27.5 4C21 5 16.6 10 14.6 18.4l2 .9c5.2-3 9-8.4 10.9-15.3z", "M14.6 18.4 12.8 22"], f: ["M27.5 4C21 5 16.6 10 14.6 18.4l2 .9c5.2-3 9-8.4 10.9-15.3z"] },
  certificat: { l: ["M4 6h24v15H4z", "M8 10.5h16M8 14h11M8 17.5h7", "M20.2 24.6 19 29l3-1.6 3 1.6-1.2-4.4"], c: [[22, 21.5, 3.6]], f: ["M22 17.9a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 1 1 0-7.2z"] },
  facture: { l: ["M8 4h12l5 5v19l-2.5-1.5L20 28l-2.5-1.5L15 28l-2.5-1.5L10 28 8 26.5z", "M20 4v5h5", "M12 14h9M12 18h9M12 22h5"], f: ["M20 4v5h5z"] },
  maison: { l: ["M5 28V12L16 5l11 7v16", "M3 28h26", "M13 28v-6a3 3 0 0 1 6 0v6", "M9 15h3M20 15h3"], f: ["M13 28v-6a3 3 0 0 1 6 0v6z"] },
  participant: { l: ["M16 15.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z", "M7 27c1-6 5-9 9-9s8 3 9 9"], f: ["M16 15.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z"] },
  formateur: { l: ["M3 5h12v9H3z", "M9 14v6M6 20h6", "M22 15a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", "M15 27c1-5 4-8 7-8s6 3 7 8", "M15 9.5 19 13"], f: ["M3 5h12v9H3z"] },
  agenda: { l: ["M5 9h22v18H5z", "M11 5v6M21 5v6", "M5 14h22"], f: ["M18 18h4v4h-4z"] },
  live: { l: ["M10.3 10.3a8 8 0 0 0 0 11.4", "M21.7 10.3a8 8 0 0 1 0 11.4", "M6.1 6.1a14 14 0 0 0 0 19.8", "M25.9 6.1a14 14 0 0 1 0 19.8"], c: [[16, 16, 3, true]] },
  academy: { l: ["M4 11 16 4l12 7z", "M7 13v11M12.5 13v11M19.5 13v11M25 13v11", "M4 26h24M3 28h26"], f: ["M4 11 16 4l12 7z"] },
  podcast: { l: ["M12 6a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0z", "M8 13a8 8 0 0 0 16 0", "M16 21v6M11 27h10"], f: ["M12 6a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0z"] },
  cadeau: { l: ["M5 13h22v5H5z", "M7 18v10h18V18", "M16 13v15", "M16 13c-1.6-4.6-7.4-5.8-7-2.4.4 3 7 2.4 7 2.4s6.6.6 7-2.4c.4-3.4-5.4-2.2-7 2.4z"], f: ["M5 13h22v5H5z"] },
  malle: { l: ["M4 12h24v15H4z", "M4 12c0-3 2-5 5-5h14c3 0 5 2 5 5", "M4 18h24", "M10 12v15M22 12v15", "M13 4.5h6v2.5"], f: ["M14 16h4v5h-4z"] },
  flacon: { l: ["M14.5 8v3h3V8", "M8 11h16v14a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z", "M12 17h8v5h-8z"], f: ["M13 4h6v4h-6z"] },
  ciseaux: { l: ["M11.6 21.4 24 4", "M20.4 21.4 8 4"], c: [[9, 24, 3.5], [23, 24, 3.5], [16, 14.2, 0.9, true]], f: ["M9 20.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7z"] },
  fil: { l: ["M9 5h14v3H9zM9 24h14v3H9z", "M11 8v16M21 8v16", "M21 15c4 0 6 3 4.5 6s-.5 6 3.5 6.5", "M11 11.5h10M11 14.5h10M11 17.5h10M11 20.5h10"], f: ["M11 10h10v12H11z"] },
  aiguille: { l: ["M5 27 24.5 7.5", "M23 6a2.1 2.1 0 0 1 3 3", "M24 7.8 25.2 6.6", "M25 9c-5 1-4 6-9 7s-6 4-8 7"], f: ["M23 6a2.1 2.1 0 0 1 3 3l-1.5 1.5-3-3z"] },
  diamant: { l: ["M8 6h16l5 7-13 15L3 13z", "M3 13h26", "M12 6l-3 7 7 15 7-15-3-7", "M16 6v7"], f: ["M12 6h8l3 7H9z"] },
  colonne: { l: ["M7 5h18", "M9 5c0 2.5 2 3.5 3 3.5h8c1 0 3-1 3-3.5", "M11 8.5v16M21 8.5v16M14.3 8.5v16M17.7 8.5v16", "M6 28h20"], f: ["M9 24.5h14v2H9z"] },
  laurier: { l: ["M7 28C11 22 15 14 25 4", leaf(9.5, 24.4, 160), leaf(9.5, 24.4, 260), leaf(12.6, 19.6, 165), leaf(12.6, 19.6, 265), leaf(16.2, 14.8, 172), leaf(16.2, 14.8, 272), leaf(20.4, 9.8, 178), leaf(20.4, 9.8, 278)], f: [leaf(25, 4, 200, 5)] },
  sceau: { l: ["M16 5a9 9 0 1 1 0 18 9 9 0 0 1 0-18z", "M12 22l-2 7 6-2.4 6 2.4-2-7"], c: [[16, 14, 5.4, true]] },
  plume: { l: ["M26 4C17 5 10 12 8 24", "M26 4c-1 8-7 15-16 17", "M8 24 5 28", "M12 17h6M15 12h6"], f: ["M26 4c-1 8-7 15-16 17 2-8 8-15 16-17z"] },
  cle: { l: ["M10.5 15a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z", "M14.5 17 27 4.5M23 8.5l3 3M20 11.5l2 2"], c: [[10.5, 20.5, 1.8, true]] },
  sablier: { l: ["M8 4h16M8 28h16", "M10 4c0 6 6 7 6 12s-6 6-6 12M22 4c0 6-6 7-6 12s6 6 6 12"], f: ["M11.5 26c1-3 4.5-4.6 4.5-6s3.5 3 4.5 6z"] },
  enveloppe: { l: ["M4 8h24v17H4z", "M4 8l12 9 12-9", "M4 25l9-8M28 25l-9-8"], c: [[16, 21, 2.4, true]] },
  epingle: { l: ["M16 29s-8-8.5-8-15a8 8 0 0 1 16 0c0 6.5-8 15-8 15z"], c: [[16, 14, 3, true]] },
  bourse: { l: ["M11 6h10l-2.5 4h-5z", "M13.5 10C7 13 5 18 6 23c.6 3 3 5 10 5s9.4-2 10-5c1-5-1-10-7.5-13", "M13 18h6M13 21.5h6M17.5 15.5c-1-1-4-.6-4 2.3v4.6c0 2.9 3 3.3 4 2.3"], f: ["M11 6h10l-2.5 4h-5z"] },
  graphe: { l: ["M4 28h24", "M7 28V19M13 28V14M19 28v-8M25 28V8", "M6 15l7-5 6 4 7-8"], f: ["M23 28V8h4v20z"] },
  couronne: { l: ["M5 24 3.5 10l7 6L16 6l5.5 10 7-6L27 24z", "M5 27.5h22"], c: [[16, 6, 1.2, true]], f: ["M5 21h22l-.5 3H5.5z"] },
  oeil: { l: ["M3 16s5-9 13-9 13 9 13 9-5 9-13 9S3 16 3 16z"], c: [[16, 16, 4.5], [16, 16, 2, true]] },
  comite: { l: ["M6 18h20", "M8 18v8M24 18v8", "M9 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM23 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", "M5 17c.5-2 2-3 4-3M27 17c-.5-2-2-3-4-3M12.5 16.5c.6-2 2-3 3.5-3s2.9 1 3.5 3"], f: ["M6 18h20v2H6z"] },
  boussole: { l: ["M16 3a13 13 0 1 1 0 26 13 13 0 0 1 0-26z", "M16 6v2M16 24v2M6 16h2M24 16h2"], f: ["M16 9l3 7-3 7-3-7z"] },
  fleche: { l: ["M5 16h21M20 10l6 6-6 6"] },
  coche: { l: ["M6 16.5l6 6L26 9"] },
  plus: { l: ["M16 6v20M6 16h20"] },
  telecharger: { l: ["M16 5v15M10 14l6 6 6-6", "M6 27h20"] },
  bulle: { l: ["M5 7h22v14H14l-6 5v-5H5z", "M10 12.5h12M10 16h8"], f: ["M8 21h6l-6 5z"] },
  etoile: { l: ["M16 4l3.4 8.2L28 13l-6.6 5.6L23.4 27 16 22.4 8.6 27l2-8.4L4 13l8.6-.8z"], f: ["M16 4l3.4 8.2L28 13l-6.6 5.6L16 16z"] },
} satisfies Record<string, PictoDef>;

export type PictoName = keyof typeof PICTOS;
export const PICTO_NAMES = Object.keys(PICTOS) as PictoName[];

export const PICTO_LABELS: Record<PictoName, string> = {
  formation: "Formation", quiz: "Quiz", emargement: "Émargement", certificat: "Certificat", facture: "Facture", maison: "Maison",
  participant: "Participant", formateur: "Formateur", agenda: "Agenda", live: "Live", academy: "Academy", podcast: "Podcast",
  cadeau: "Cadeau", malle: "Malle", flacon: "Flacon", ciseaux: "Ciseaux", fil: "Fil", aiguille: "Aiguille", diamant: "Diamant",
  colonne: "Colonne", laurier: "Laurier", sceau: "Sceau", plume: "Plume", cle: "Clé", sablier: "Sablier", enveloppe: "Enveloppe",
  epingle: "Épingle", bourse: "Bourse", graphe: "Graphe", couronne: "Couronne", oeil: "Regard", comite: "Comité", boussole: "Boussole",
  fleche: "Flèche", coche: "Coche", plus: "Ajouter", telecharger: "Télécharger", bulle: "Échange", etoile: "Étoile",
};

/* <Picto name="malle" size={28} draw /> : `draw` le fait se dessiner à l'apparition. `flat` retire l'aplat. */
export function Picto({ name, size = 24, draw = false, flat = false, stroke = 1.25, label, className }: {
  name: PictoName; size?: number; draw?: boolean; flat?: boolean; stroke?: number; label?: string; className?: string;
}) {
  const d = PICTOS[name] as PictoDef;
  const t = (i: number) => ({ pathLength: { delay: 0.1 + i * 0.08, duration: 1.1, ease: [0.65, 0, 0.35, 1] as const }, opacity: { delay: 0.1 + i * 0.08, duration: 0.2 } });
  const anim = draw ? { initial: { pathLength: 0, opacity: 0 }, whileInView: { pathLength: 1, opacity: 1 }, viewport: { once: true } } : {};
  return (
    <svg
      viewBox="0 0 32 32" width={size} height={size} className={"sd-picto " + (className ?? "")}
      fill="none" stroke="currentColor" strokeWidth={Math.min(2.2, Math.max(0.34, (stroke * 32) / size))}
      strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
    >
      {!flat && d.f?.map((p, i) => (
        <motion.path key={"f" + i} d={p} fill="var(--latte, #DCBFAA)" stroke="none" {...(draw ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true }, transition: { delay: 0.6, duration: 0.8 } } : {})} />
      ))}
      {d.l.map((p, i) => <motion.path key={i} d={p} {...anim} transition={t(i)} />)}
      {d.c?.map(([cx, cy, r, fill], i) => fill
        ? (!flat ? <circle key={"c" + i} cx={cx} cy={cy} r={r} fill="var(--latte, #DCBFAA)" stroke={r < 1.5 ? "currentColor" : "none"} /> : <circle key={"c" + i} cx={cx} cy={cy} r={r} />)
        : <motion.circle key={"c" + i} cx={cx} cy={cy} r={r} {...anim} transition={t(d.l.length + i)} />)}
    </svg>
  );
}
