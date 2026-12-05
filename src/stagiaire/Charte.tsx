import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type React from "react";
import { Glyph } from "../components/Illus";
import { Button, Tag, ease } from "../components/UI";
import { useStore } from "../lib/store";
import { Lettrine } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { CHARTE_QUIZ, CHARTE_RULES, PALETTE } from "./content";
import { fullName, type Member } from "./data";
import { usePrintSheet } from "./kit";
import { download, uid, useMember } from "./state";

/* Copiée de src/academy/Charte.tsx et adaptée à l'espace équipe.
   La charte graphique interactive : nuancier, typographies, règles, et un atelier de diapositives
   qui compose à la charte et exporte en SVG ou en PDF. */

type Layout = "couverture" | "titre" | "chiffre" | "citation" | "trois";
interface Slide { id: string; layout: Layout; title: string; sub: string; body: string; figure: string; accent: "filet" | "arche" | "chiffre" }
const LAYOUTS: { id: Layout; label: string }[] = [
  { id: "couverture", label: "Couverture" }, { id: "titre", label: "Titre et texte" }, { id: "chiffre", label: "Chiffre clé" },
  { id: "citation", label: "Citation" }, { id: "trois", label: "Trois colonnes" },
];
const PRESET: Record<Layout, Omit<Slide, "id" | "layout" | "accent">> = {
  couverture: { title: "Culture Luxe", sub: "Formation des équipes de boutique · Maison Céleste", body: "", figure: "" },
  titre: { title: "Les trois temps de l'accueil", sub: "Module 2", body: "Le regard, avant le mot\nLa découverte, avant l'argument\nL'au revoir, aussi soigné que l'accueil", figure: "" },
  chiffre: { title: "Le temps d'une pièce", sub: "Haute joaillerie", body: "heures de travail à l'atelier pour une pièce unique", figure: "800" },
  citation: { title: "Le luxe, c'est le temps que l'on donne.", sub: "Principe d'atelier", body: "", figure: "" },
  trois: { title: "Ce que le client retient", sub: "Synthèse", body: "Le geste\nLe récit\nL'attention", figure: "" },
};
const INK = "#252525", SAND = "#F9F8F0", WARM = "#F1F0E9", LATTE = "#DCBFAA";

function SlideSvg({ s, id }: { s: Slide; id?: string }) {
  const lines = s.body.split("\n").filter(Boolean);
  const L = s.title.charAt(0), rest = s.title.slice(1);
  const accent = (k: Slide["accent"]) => (s.accent === k ? LATTE : "none");
  const title = (x: number, y: number, size: number, anchor: "start" | "middle" = "start") => (
    <text x={x} y={y} fontFamily="DM Sans, Arial" fontWeight={300} fontSize={size} fill={INK} textAnchor={anchor} letterSpacing={-1}>
      <tspan fontFamily="Pinyon Script, cursive" fontSize={size * 1.35} fontWeight={400}>{L}</tspan>{rest}
    </text>
  );
  return (
    <svg id={id} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" className="stc-slide-svg" role="img" aria-label={s.title}>
      <rect width={1600} height={900} fill={SAND} />
      <text x={80} y={830} fontFamily="DM Sans, Arial" fontSize={20} letterSpacing={6} fill={INK} opacity={0.6}>SOCRATE INSTITUTE</text>
      <text x={1520} y={830} fontFamily="Arial" fontSize={18} fill={INK} opacity={0.5} textAnchor="end">{s.sub}</text>
      {s.layout === "couverture" && <>
        <rect x={1000} y={0} width={600} height={900} fill={WARM} />
        <path d="M1110 780V380a190 190 0 0 1 380 0v400" fill={accent("arche")} stroke={INK} strokeWidth={2} />
        <path d="M1140 780V384a160 160 0 0 1 320 0v396" fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={1.5} />
        <path d="M1060 780h480" stroke={INK} strokeWidth={2} />
        <text x={80} y={300} fontFamily="Arial" fontSize={22} letterSpacing={5} fill={INK} opacity={0.6}>FORMATION</text>
        {title(80, 450, 118)}
        <rect x={80} y={510} width={180} height={4} fill={s.accent === "filet" ? LATTE : INK} />
        <text x={80} y={580} fontFamily="Arial" fontSize={30} fill={INK} opacity={0.75}>{s.sub}</text>
      </>}
      {s.layout === "titre" && <>
        {title(80, 200, 84)}
        <rect x={80} y={240} width={140} height={4} fill={s.accent === "filet" ? LATTE : INK} />
        {lines.slice(0, 7).map((l, k) => <g key={k}><circle cx={96} cy={340 + k * 70 - 10} r={6} fill={INK} /><text x={124} y={340 + k * 70} fontFamily="Arial" fontSize={36} fill={INK}>{l}</text></g>)}
        <path d="M1260 760V470a130 130 0 0 1 260 0v290" fill={accent("arche")} stroke={INK} strokeWidth={2} />
      </>}
      {s.layout === "chiffre" && <>
        {title(80, 180, 64)}
        <text x={80} y={560} fontFamily="DM Sans, Arial" fontWeight={200} fontSize={320} fill={s.accent === "chiffre" ? LATTE : INK} letterSpacing={-12}>{s.figure}</text>
        <text x={90} y={660} fontFamily="Arial" fontSize={36} fill={INK} opacity={0.75}>{lines[0]}</text>
        <rect x={80} y={210} width={120} height={4} fill={s.accent === "filet" ? LATTE : INK} />
        <path d="M1240 760V460a140 140 0 0 1 280 0v300" fill={accent("arche")} stroke={INK} strokeWidth={2} />
      </>}
      {s.layout === "citation" && <>
        <rect x={0} y={0} width={1600} height={900} fill={WARM} />
        <text x={800} y={300} fontFamily="Pinyon Script, cursive" fontSize={220} fill={s.accent === "chiffre" ? LATTE : INK} textAnchor="middle" opacity={0.9}>«</text>
        <text x={800} y={470} fontFamily="DM Sans, Arial" fontWeight={300} fontSize={64} fill={INK} textAnchor="middle" letterSpacing={-1}>{s.title}</text>
        <rect x={740} y={540} width={120} height={4} fill={s.accent === "filet" ? LATTE : INK} />
        <text x={800} y={610} fontFamily="Arial" fontSize={26} letterSpacing={4} fill={INK} textAnchor="middle" opacity={0.6}>{s.sub.toUpperCase()}</text>
      </>}
      {s.layout === "trois" && <>
        {title(80, 180, 72)}
        <rect x={80} y={220} width={120} height={4} fill={s.accent === "filet" ? LATTE : INK} />
        {lines.slice(0, 3).map((l, k) => (
          <g key={k} transform={`translate(${80 + k * 490} 300)`}>
            <path d="M0 440V150a150 150 0 0 1 300 0v290" fill={k === 1 ? accent("arche") : "none"} stroke={INK} strokeWidth={2} />
            <text x={150} y={190} fontFamily="Pinyon Script, cursive" fontSize={90} fill={INK} textAnchor="middle">{["I", "II", "III"][k]}</text>
            <text x={150} y={320} fontFamily="DM Sans, Arial" fontSize={40} fontWeight={300} fill={INK} textAnchor="middle">{l}</text>
          </g>
        ))}
      </>}
    </svg>
  );
}

export default function Charte({ me }: { me: Member }) {
  const [st, setSt] = useMember(me.id);
  const { log, notify } = useStore();
  const [slide, setSlide] = useState<Slide>({ id: uid(), layout: "couverture", accent: "arche", ...PRESET.couverture });
  const [deck, setDeck] = useState<Slide[]>([]);
  const [quiz, setQuiz] = useState<number[] | null>(null);
  const [font, setFont] = useState<"sans" | "arial" | "script">("sans");
  const [portal, printSheet] = usePrintSheet();
  const print = (n: React.ReactNode) => printSheet(n, "Diapositives Socrate");
  const box = useRef<HTMLDivElement>(null);
  const set = (p: Partial<Slide>) => setSlide((x) => ({ ...x, ...p }));
  const lay = (l: Layout) => setSlide((x) => ({ ...x, layout: l, ...PRESET[l] }));
  const lines = slide.body.split("\n").filter(Boolean);
  const checks = [
    { ok: slide.title.length <= 60, t: `Titre court (${slide.title.length}/60)` },
    { ok: lines.length <= 6, t: `Six lignes au plus (${lines.length})` },
    { ok: true, t: "Un seul accent latte" },
    { ok: !/!/.test(slide.title + slide.body), t: "Pas de point d'exclamation" },
  ];

  const svg = () => {
    const el = box.current?.querySelector("svg");
    if (!el) return;
    download(`Diapositive Socrate - ${slide.title.slice(0, 30)}.svg`, '<?xml version="1.0" encoding="UTF-8"?>\n' + el.outerHTML, "image/svg+xml");
    setSt((x) => ({ ...x, slides: x.slides + 1 }));
    log("stagiaire", `${fullName(me)} a composé une diapositive à la charte (« ${slide.title} »)`, "#stagiaire-charte");
    notify("Diapositive exportée en SVG : glissez-la dans PowerPoint.");
  };
  const add = () => { setDeck((d) => [...d, { ...slide, id: uid() }]); notify("Ajoutée au déroulé."); };
  const printDeck = () => {
    const all = deck.length ? deck : [slide];
    print(<div className="stc-deck-print">{all.map((x) => <div key={x.id} className="stc-deck-page"><SlideSvg s={x} /></div>)}</div>);
    setSt((x) => ({ ...x, slides: x.slides + all.length }));
    notify("Choisissez « Enregistrer en PDF », orientation paysage.");
  };
  const css = () => download("socrate-charte.css", `:root {\n${PALETTE.map((p) => `  --socrate-${p.id}: ${p.hex}; /* ${p.name} : ${p.use} */`).join("\n")}\n  --socrate-titre: "DM Sans", Arial, sans-serif;\n  --socrate-texte: Arial, Helvetica, sans-serif;\n  --socrate-lettrine: "Pinyon Script", cursive;\n}\n`, "text/css");
  const submitQuiz = () => {
    if (!quiz) return;
    const good = quiz.filter((a, k) => a === CHARTE_QUIZ[k].a).length;
    setSt((x) => ({ ...x, charteQuiz: Math.max(x.charteQuiz ?? 0, good) }));
    notify(good === CHARTE_QUIZ.length ? "Sans faute : la charte n'a plus de secret." : `${good} sur ${CHARTE_QUIZ.length}.`);
    setQuiz(null);
  };

  return (
    <div className="stc-charte">
      <PageHead eyebrow="Ce qui rend un support immédiatement « Socrate »" title={<Lettrine>Charte et atelier PPT</Lettrine>} />
      <p className="muted st-lead">Touchez une couleur pour copier son code, essayez les typographies, puis composez une diapositive : elle part en SVG ou en PDF, prête à glisser dans PowerPoint.</p>

      <div className="stc-swatches">
        {PALETTE.map((p, k) => (
          <motion.button key={p.id} type="button" className="stc-swatch" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: k * 0.06, ease }}
            onClick={() => { navigator.clipboard?.writeText(p.hex); notify(`${p.name} ${p.hex} copié.`); }}>
            <span className="stc-swatch-c" style={{ background: p.hex }} />
            <b>{p.name}</b><code>{p.hex}</code><span className="muted small">{p.use}</span>
          </motion.button>
        ))}
      </div>

      <div className="stc-typo st-card">
        <div className="chips">
          {([["sans", "DM Sans · titres"], ["arial", "Arial · texte"], ["script", "Pinyon Script · lettrine"]] as const).map(([id, l]) => <button key={id} type="button" className={"chip" + (font === id ? " on" : "")} onClick={() => setFont(id)}>{l}</button>)}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={font} className={"stc-typo-sample " + font} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
            {font === "script" ? "Knowledge" : font === "sans" ? "Knowledge is Power" : "Le texte courant se compose en Arial, sans fioriture, pour être lu sans effort."}
          </motion.p>
        </AnimatePresence>
        <div className="row"><button type="button" className="link" onClick={css}>Télécharger les variables CSS</button></div>
      </div>

      <div className="stc-dodont">
        {CHARTE_RULES.map((r) => <div key={r.t} className={"stc-do" + (r.ok ? " ok" : " no")}>{r.ok ? <Glyph.check /> : <Glyph.close />}<span>{r.t}</span></div>)}
      </div>

      <section className="stc-atelier">
        <div className="stc-atelier-head"><h3>L'atelier de diapositives</h3><Tag tone="latte">{st.slides} exportée{st.slides > 1 ? "s" : ""}</Tag></div>
        <div className="stc-atelier-grid">
          <div className="st-card stc-atelier-form">
            <div className="lbl">Gabarit</div>
            <div className="chips">{LAYOUTS.map((l) => <button key={l.id} type="button" className={"chip" + (slide.layout === l.id ? " on" : "")} onClick={() => lay(l.id)}>{l.label}</button>)}</div>
            <label className="mini-field">{slide.layout === "citation" ? "Citation" : "Titre"}<input value={slide.title} onChange={(e) => set({ title: e.target.value })} /></label>
            <label className="mini-field">{slide.layout === "citation" ? "Source" : "Sous-titre"}<input value={slide.sub} onChange={(e) => set({ sub: e.target.value })} /></label>
            {slide.layout === "chiffre" && <label className="mini-field">Chiffre<input value={slide.figure} onChange={(e) => set({ figure: e.target.value.slice(0, 5) })} /></label>}
            {(slide.layout === "titre" || slide.layout === "trois" || slide.layout === "chiffre") && <label className="mini-field">{slide.layout === "chiffre" ? "Légende" : "Une idée par ligne"}<textarea rows={4} value={slide.body} onChange={(e) => set({ body: e.target.value })} /></label>}
            <div className="lbl">L'accent latte, à un seul endroit</div>
            <div className="chips">{(["filet", "arche", "chiffre"] as const).map((a) => <button key={a} type="button" className={"chip" + (slide.accent === a ? " on" : "")} onClick={() => set({ accent: a })}>{a === "chiffre" ? "Chiffre ou guillemet" : a === "arche" ? "Arche" : "Filet"}</button>)}</div>
            <div className="stc-checks">{checks.map((c) => <div key={c.t} className={"stc-check" + (c.ok ? " ok" : "")}>{c.ok ? <Glyph.check /> : <Glyph.close />}<span>{c.t}</span></div>)}</div>
          </div>
          <div className="stc-atelier-prev">
            <motion.div ref={box} key={slide.layout} className="stc-slide" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }}><SlideSvg s={slide} /></motion.div>
            <div className="row end">
              <button type="button" className="link" onClick={add}>Ajouter au déroulé</button>
              <button type="button" className="link" onClick={svg}>Exporter en SVG</button>
              <Button onClick={printDeck} icon={<Glyph.arrow />}>{deck.length ? `PDF du déroulé (${deck.length})` : "PDF"}</Button>
            </div>
            {deck.length > 0 && (
              <div className="stc-deck">
                {deck.map((d, k) => (
                  <div key={d.id} className="stc-deck-thumb">
                    <button type="button" onClick={() => setSlide({ ...d })} aria-label={`Ouvrir la diapositive ${k + 1}`}><SlideSvg s={d} /></button>
                    <button type="button" className="stc-x" aria-label="Retirer" onClick={() => setDeck(deck.filter((x) => x.id !== d.id))}><Glyph.close /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="st-card stc-bquiz">
        <div className="stc-bquiz-head">
          <div><h3>Le quiz de la charte</h3><p className="muted small">{st.charteQuiz === null ? "Quatre questions. Sans faute, vous êtes prêt·e à préparer un support seul·e." : `Meilleur score : ${st.charteQuiz} sur ${CHARTE_QUIZ.length}.`}</p></div>
          {!quiz && <Button variant="ghost" onClick={() => setQuiz(CHARTE_QUIZ.map(() => -1))}>{st.charteQuiz === null ? "Commencer" : "Repasser"}</Button>}
        </div>
        {quiz && (
          <div className="stc-bquiz-qs">
            {CHARTE_QUIZ.map((q, k) => (
              <fieldset key={k}><legend>{k + 1}. {q.q}</legend>
                <div className="chips">{q.options.map((o, i) => <button key={o} type="button" className={"chip" + (quiz[k] === i ? " on" : "")} onClick={() => setQuiz(quiz.map((v, j) => (j === k ? i : v)))}>{o}</button>)}</div>
              </fieldset>
            ))}
            <div className="row end"><button type="button" className="link" onClick={() => setQuiz(null)}>Annuler</button><Button disabled={quiz.includes(-1)} onClick={submitQuiz} icon={<Glyph.check />}>Valider</Button></div>
          </div>
        )}
      </div>
      {portal}
    </div>
  );
}
