import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Lettrine, Wordmark } from "../components/Brand";
import { Bag, Facade, Glyph, Key, Quill } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Modal, Reveal, Tabs, Tag, ease } from "../components/UI";
import { useStore } from "../lib/store";
import { DREAM_HOUSES, FICHES, GLOSSARY, LEVELS, MODULES, type Fiche, type FicheCat, type Module } from "./academy-content";
import "../styles/academy.css";

/* La Socrate Academy : l'espace des stagiaires et jeunes talents du luxe.
   Un CV à la charte qui s'imprime en PDF, des modules courts avec badge, des fiches culture et un glossaire.
   La progression est gardée dans le navigateur (localStorage). */

type Sec = "accueil" | "cv" | "conseils" | "culture" | "glossaire";
interface Exp { id: string; role: string; house: string; place: string; from: string; to: string; detail: string }
interface Edu { id: string; school: string; degree: string; year: string }
interface Lang { id: string; name: string; level: string }
interface CV {
  first: string; last: string; title: string; email: string; phone: string; city: string; link: string; summary: string;
  exps: Exp[]; edu: Edu[]; langs: Lang[]; skills: string; dreams: string[]; why: string;
}
interface AState { cv: CV; badges: Record<string, number>; marks: string[]; read: string[]; words: string[]; exports: number }

const KEY = "socrate-academy-v1";
const uid = () => Math.random().toString(36).slice(2, 8);

const START: AState = {
  cv: {
    first: "Jade", last: "Bonnet", title: "Ingénierie pédagogique · expérience client", email: "jade@exemple.fr", phone: "06 00 00 00 00", city: "Paris", link: "linkedin.com/in/jade-exemple",
    summary: "Formée à la pédagogie et passionnée par la transmission des savoir-faire, je souhaite rejoindre une Maison où le geste de l'artisan se raconte au client.",
    exps: [
      { id: "e1", role: "Stagiaire freelance, conception pédagogique", house: "Socrate Institute", place: "Paris", from: "Sept. 2026", to: "Aujourd'hui", detail: "Conception de fiches mémo et de quiz pour des formations Culture Luxe destinées aux équipes de boutique." },
      { id: "e2", role: "Conseillère de vente saisonnière", house: "Maison Lisière", place: "Paris", from: "Déc. 2025", to: "Janv. 2026", detail: "Accueil de la clientèle internationale, emballage cadeau, suivi des demandes de retouches." },
    ],
    edu: [{ id: "d1", school: "École de management (fictive)", degree: "Master Management du luxe", year: "2027" }],
    langs: [{ id: "l1", name: "Français", level: "Langue maternelle" }, { id: "l2", name: "Anglais", level: "Courant (C1)" }, { id: "l3", name: "Italien", level: "Intermédiaire (B1)" }],
    skills: "Accueil client, Storytelling produit, Conception pédagogique, Suite bureautique",
    dreams: ["Maison Céleste", "Joaillerie Vasseur"],
    why: "Le geste de l'artisan et la transmission.",
  },
  badges: {}, marks: [], read: [], words: [], exports: 0,
};

function useAcademy() {
  const [s, setS] = useState<AState>(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) return { ...START, ...JSON.parse(raw) }; } catch {}
    return START;
  });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, [s]);
  return [s, setS] as const;
}

/* Taux de complétude du CV : ce qu'un recruteur regarde d'abord. */
function cvScore(cv: CV) {
  const checks = [cv.first && cv.last, cv.title, cv.email, cv.city, cv.summary.length > 60, cv.exps.some((e) => e.role && e.house), cv.edu.some((e) => e.school), cv.langs.length >= 2, cv.skills.split(",").filter((x) => x.trim()).length >= 3, cv.dreams.length > 0];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export default function Academy() {
  const [s, setS] = useAcademy();
  const [sec, setSec] = useState<Sec>("accueil");
  const top = useRef<HTMLDivElement>(null);
  const goTo = (x: Sec) => { setSec(x); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return (
    <div className="acad" ref={top}>
      <PageHead eyebrow="Pour les jeunes talents du luxe" title={<Lettrine>Socrate Academy</Lettrine>} />
      <div className="acad-tabs">
        <Tabs<Sec> value={sec} onChange={setSec} layoutId="acad-tab" items={[
          { id: "accueil", label: "Mon parcours" }, { id: "cv", label: "Mon CV" }, { id: "conseils", label: "Conseils" },
          { id: "culture", label: "Fiches culture" }, { id: "glossaire", label: "Glossaire" },
        ]} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={sec} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.55, ease }}>
          {sec === "accueil" && <Home s={s} go={goTo} />}
          {sec === "cv" && <CvBuilder s={s} setS={setS} />}
          {sec === "conseils" && <Modules s={s} setS={setS} />}
          {sec === "culture" && <Culture s={s} setS={setS} />}
          {sec === "glossaire" && <Glossary s={s} setS={setS} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

type Props = { s: AState; setS: (f: (s: AState) => AState) => void };

/* ---------- Accueil : la progression ---------- */

function Home({ s, go }: { s: AState; go: (x: Sec) => void }) {
  const score = cvScore(s.cv);
  const steps: { label: string; detail: string; done: boolean; sec: Sec }[] = [
    { label: "Compléter mon CV", detail: `${score} % rempli`, done: score >= 90, sec: "cv" },
    { label: "Télécharger mon CV en PDF", detail: s.exports ? `Téléchargé ${s.exports} fois` : "Pas encore", done: s.exports > 0, sec: "cv" },
    ...MODULES.map((m) => ({ label: `Badge « ${m.badge} »`, detail: m.title, done: !!s.badges[m.id], sec: "conseils" as Sec })),
    { label: "Lire trois fiches culture", detail: `${Math.min(s.read.length, 3)} sur 3`, done: s.read.length >= 3, sec: "culture" },
    { label: "Apprendre dix mots du glossaire", detail: `${Math.min(s.words.length, 10)} sur 10`, done: s.words.length >= 10, sec: "glossaire" },
  ];
  const done = steps.filter((x) => x.done).length;
  const pct = Math.round((done / steps.length) * 100);
  const next = steps.find((x) => !x.done);
  return (
    <>
      <div className="acad-hero">
        <Reveal className="acad-hero-text">
          <div className="eyebrow">Bonjour Jade</div>
          <h2>Votre entrée dans le luxe, <em>une marche après l'autre.</em></h2>
          <p className="muted">Un CV à la charte, quatre modules courts avec leur badge, des fiches pour comprendre les Maisons et leurs métiers, et le vocabulaire juste.</p>
          <div className="acad-meter" aria-label={`Progression : ${pct} %`}>
            <div className="acad-meter-top"><b>{pct} %</b><span className="muted">{done} étape{done > 1 ? "s" : ""} sur {steps.length}</span></div>
            <div className="acad-bar"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: pct / 100 }} transition={{ duration: 1.4, ease }} /></div>
          </div>
          {next && <Button onClick={() => go(next.sec)} icon={<Glyph.arrow />}>{next.label}</Button>}
          {!next && <Tag tone="ok">Parcours complet. Bravo.</Tag>}
        </Reveal>
        <div className="acad-art"><Stairs done={done} total={steps.length} /></div>
      </div>

      <div className="grid-2 acad-home-grid">
        <Reveal className="card">
          <h3>Votre parcours</h3>
          <ol className="acad-steps">
            {steps.map((x, i) => (
              <li key={x.label} className={x.done ? "done" : ""}>
                <span className="acad-step-n">{x.done ? <Glyph.check /> : i + 1}</span>
                <div><b>{x.label}</b><span className="muted small">{x.detail}</span></div>
                {!x.done && <button type="button" className="link" onClick={() => go(x.sec)}>Ouvrir</button>}
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal className="card" delay={0.1}>
          <h3>Mes badges</h3>
          <p className="muted small">Un badge par module réussi. Ils sont visibles par l'équipe Socrate.</p>
          <div className="acad-badges">
            {MODULES.map((m, i) => <BadgeSeal key={m.id} m={m} n={i + 1} on={!!s.badges[m.id]} />)}
          </div>
          <div className="lbl">Marque-pages</div>
          {s.marks.length === 0 ? <p className="muted small">Aucune fiche gardée pour l'instant.</p> : (
            <ul className="acad-marklist">{s.marks.map((id) => { const f = FICHES.find((x) => x.id === id); return f ? <li key={id}><Glyph.book /><span>{f.title}</span></li> : null; })}</ul>
          )}
        </Reveal>
      </div>
    </>
  );
}

/* Illustration maison : une arche, un escalier dont les marches se teintent à mesure que l'on progresse. */
function Stairs({ done, total }: { done: number; total: number }) {
  const n = total;
  const w = 200 / n;
  return (
    <svg viewBox="0 0 320 300" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Un escalier qui monte vers une arche">
      <motion.path d="M70 270V120a90 90 0 0 1 180 0v150" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1] }} />
      <motion.path d="M84 270V122a76 76 0 0 1 152 0v148" strokeOpacity={0.4} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, delay: 0.2, ease: [0.65, 0, 0.35, 1] }} />
      <path d="M20 270h280" />
      {Array.from({ length: n }, (_, i) => {
        const x = 60 + i * w;
        const h = 16 + i * 14;
        const on = i < done;
        return (
          <motion.rect key={i} x={x} y={270 - h} width={w} height={h} rx={1.5}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 + i * 0.08, ease }}
            fill={on ? "var(--latte)" : "var(--sand)"} />
        );
      })}
      <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.2, ease }}>
        {/* la silhouette se tient sur la dernière marche franchie */}
        {(() => { const i = Math.max(0, Math.min(done, n) - 1); const x = 60 + i * w + w / 2; const y = 270 - (16 + i * 14); return (
          <g transform={`translate(${x} ${y})`}>
            <circle cx={0} cy={-42} r={6} />
            <path d="M0 -36v18M0 -18l-6 18M0 -18l6 18M0 -30l-8 8M0 -30l8 8" />
          </g>); })()}
      </motion.g>
      <motion.path d="M160 52v-14M152 45h16" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 1 }} />
      <motion.circle cx={160} cy={45} r={16} strokeOpacity={0.35} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 1 }} />
    </svg>
  );
}

function BadgeSeal({ m, n, on }: { m: Module; n: number; on: boolean }) {
  const roman = ["I", "II", "III", "IV", "V"][n - 1];
  return (
    <div className={"acad-badge" + (on ? " on" : "")} title={on ? `Badge obtenu : ${m.badge}` : `À obtenir : ${m.title}`}>
      <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth={1.2} aria-hidden="true">
        <circle cx={40} cy={40} r={34} fill={on ? "var(--latte)" : "none"} strokeDasharray={on ? undefined : "2 4"} />
        <circle cx={40} cy={40} r={27} strokeOpacity={0.5} />
        <path d="M24 52c-5-6-5-16 0-22M56 52c5-6 5-16 0-22M22 44c3 0 5 2 5 4M22 36c3 .4 4.6 2.4 4.4 4.8M58 44c-3 0-5 2-5 4M58 36c-3 .4-4.6 2.4-4.4 4.8" />
        <text x={40} y={45} textAnchor="middle" stroke="none" fill="currentColor" fontFamily="DM Sans, Arial" fontSize={14} fontWeight={300}>{roman}</text>
      </svg>
      <b>{m.badge}</b>
      <span className="muted small">{on ? "Obtenu" : m.tag}</span>
    </div>
  );
}

/* ---------- Le constructeur de CV ---------- */

function CvBuilder({ s, setS }: Props) {
  const { log, notify } = useStore();
  const cv = s.cv;
  const set = (patch: Partial<CV>) => setS((x) => ({ ...x, cv: { ...x.cv, ...patch } }));
  const [printing, setPrinting] = useState(false);
  const [custom, setCustom] = useState("");
  const score = cvScore(cv);

  useEffect(() => {
    if (!printing) return;
    const title = document.title;
    document.body.classList.add("acad-printing");
    document.title = `CV ${cv.first} ${cv.last}`.trim();
    const done = () => { document.body.classList.remove("acad-printing"); document.title = title; setPrinting(false); };
    addEventListener("afterprint", done, { once: true });
    const t = setTimeout(() => window.print(), 120);
    return () => { clearTimeout(t); removeEventListener("afterprint", done); document.body.classList.remove("acad-printing"); document.title = title; };
  }, [printing]);

  const download = () => {
    setPrinting(true);
    setS((x) => ({ ...x, exports: x.exports + 1 }));
    log("stagiaire", `${cv.first} ${cv.last} a téléchargé son CV luxe (PDF) depuis la Socrate Academy`, "#stagiaire-academy");
    notify("Choisissez « Enregistrer en PDF » dans la fenêtre d'impression.");
  };

  const editList = <K extends "exps" | "edu" | "langs">(k: K, id: string, patch: Partial<CV[K][number]>) =>
    set({ [k]: (cv[k] as any[]).map((e) => (e.id === id ? { ...e, ...patch } : e)) } as any);
  const drop = (k: "exps" | "edu" | "langs", id: string) => set({ [k]: (cv[k] as any[]).filter((e) => e.id !== id) } as any);
  const toggleDream = (h: string) => set({ dreams: cv.dreams.includes(h) ? cv.dreams.filter((x) => x !== h) : cv.dreams.length >= 3 ? cv.dreams : [...cv.dreams, h] });

  return (
    <div className="acad-cv">
      <div className="acad-form">
        <Reveal className="card">
          <div className="acad-form-head">
            <h3>Identité</h3>
            <span className="acad-score"><svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true"><circle cx={12} cy={12} r={9} fill="none" stroke="var(--clatte)" strokeWidth={3} /><circle cx={12} cy={12} r={9} fill="none" stroke="var(--latte)" strokeWidth={3} pathLength={100} strokeDasharray={`${score} 100`} transform="rotate(-90 12 12)" /></svg>{score} %</span>
          </div>
          <div className="acad-two">
            <Mini label="Prénom" v={cv.first} on={(v) => set({ first: v })} />
            <Mini label="Nom" v={cv.last} on={(v) => set({ last: v })} />
          </div>
          <Mini label="Titre, en une ligne" v={cv.title} on={(v) => set({ title: v })} />
          <div className="acad-two">
            <Mini label="E-mail" v={cv.email} on={(v) => set({ email: v })} type="email" />
            <Mini label="Téléphone" v={cv.phone} on={(v) => set({ phone: v })} />
            <Mini label="Ville" v={cv.city} on={(v) => set({ city: v })} />
            <Mini label="LinkedIn" v={cv.link} on={(v) => set({ link: v })} />
          </div>
          <label className="mini-field">Profil, en trois lignes<textarea rows={3} value={cv.summary} onChange={(e) => set({ summary: e.target.value })} /></label>
        </Reveal>

        <Reveal className="card">
          <div className="acad-form-head"><h3>Expériences</h3><button type="button" className="chip" onClick={() => set({ exps: [...cv.exps, { id: uid(), role: "", house: "", place: "", from: "", to: "", detail: "" }] })}><Glyph.plus />Ajouter</button></div>
          {cv.exps.length === 0 && <p className="muted small">Un stage, un job saisonnier, une mission associative : tout compte.</p>}
          {cv.exps.map((e, i) => (
            <fieldset key={e.id} className="acad-item">
              <legend>Expérience {i + 1}<button type="button" className="link" onClick={() => drop("exps", e.id)}>Retirer</button></legend>
              <Mini label="Poste" v={e.role} on={(v) => editList("exps", e.id, { role: v })} />
              <div className="acad-two">
                <Mini label="Maison ou entreprise" v={e.house} on={(v) => editList("exps", e.id, { house: v })} />
                <Mini label="Lieu" v={e.place} on={(v) => editList("exps", e.id, { place: v })} />
                <Mini label="Début" v={e.from} on={(v) => editList("exps", e.id, { from: v })} />
                <Mini label="Fin" v={e.to} on={(v) => editList("exps", e.id, { to: v })} />
              </div>
              <label className="mini-field">Ce que vous y avez fait<textarea rows={2} value={e.detail} onChange={(ev) => editList("exps", e.id, { detail: ev.target.value })} /></label>
            </fieldset>
          ))}
        </Reveal>

        <Reveal className="card">
          <div className="acad-form-head"><h3>Formation</h3><button type="button" className="chip" onClick={() => set({ edu: [...cv.edu, { id: uid(), school: "", degree: "", year: "" }] })}><Glyph.plus />Ajouter</button></div>
          {cv.edu.map((e) => (
            <div key={e.id} className="acad-row3">
              <Mini label="Diplôme" v={e.degree} on={(v) => editList("edu", e.id, { degree: v })} />
              <Mini label="École" v={e.school} on={(v) => editList("edu", e.id, { school: v })} />
              <Mini label="Année" v={e.year} on={(v) => editList("edu", e.id, { year: v })} />
              <button type="button" className="acad-x" aria-label="Retirer cette formation" onClick={() => drop("edu", e.id)}><Glyph.close /></button>
            </div>
          ))}
        </Reveal>

        <Reveal className="card">
          <div className="acad-form-head"><h3>Langues</h3><button type="button" className="chip" onClick={() => set({ langs: [...cv.langs, { id: uid(), name: "", level: LEVELS[3] }] })}><Glyph.plus />Ajouter</button></div>
          {cv.langs.map((l) => (
            <div key={l.id} className="acad-row3 two">
              <Mini label="Langue" v={l.name} on={(v) => editList("langs", l.id, { name: v })} />
              <label className="mini-field">Niveau<select value={l.level} onChange={(e) => editList("langs", l.id, { level: e.target.value })}>{LEVELS.map((x) => <option key={x}>{x}</option>)}</select></label>
              <button type="button" className="acad-x" aria-label="Retirer cette langue" onClick={() => drop("langs", l.id)}><Glyph.close /></button>
            </div>
          ))}
          <label className="mini-field">Compétences, séparées par des virgules<input value={cv.skills} onChange={(e) => set({ skills: e.target.value })} /></label>
        </Reveal>

        <Reveal className="card">
          <h3>Mes Maisons rêvées</h3>
          <p className="muted small">Trois au plus. Elles apparaissent en pied de CV, avec votre phrase.</p>
          <div className="chips acad-dreams">
            {[...DREAM_HOUSES, ...cv.dreams.filter((d) => !DREAM_HOUSES.includes(d))].map((h) => (
              <button key={h} type="button" className={"chip" + (cv.dreams.includes(h) ? " on" : "")} aria-pressed={cv.dreams.includes(h)} onClick={() => toggleDream(h)}>{h}</button>
            ))}
          </div>
          <form className="acad-add" onSubmit={(e) => { e.preventDefault(); const v = custom.trim(); if (!v) return; if (cv.dreams.length >= 3) { notify("Trois Maisons au plus : retirez-en une d'abord."); return; } set({ dreams: [...cv.dreams.filter((x) => x !== v), v] }); setCustom(""); }}>
            <input placeholder="Une autre Maison" value={custom} onChange={(e) => setCustom(e.target.value)} aria-label="Ajouter une Maison" />
            <button type="submit" className="chip"><Glyph.plus />Ajouter</button>
          </form>
          <Mini label="Pourquoi, en une phrase" v={cv.why} on={(v) => set({ why: v })} />
        </Reveal>
      </div>

      <div className="acad-preview">
        <div className="acad-preview-sticky">
          <div className="acad-preview-bar">
            <span className="eyebrow">Aperçu A4</span>
            <Button onClick={download} icon={<Glyph.arrow />}>Télécharger en PDF</Button>
          </div>
          <motion.div className="acad-sheet-wrap" initial={{ opacity: 0, y: 30, rotate: 0.6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1, ease }}>
            <CvSheet cv={cv} />
          </motion.div>
          <p className="muted small acad-hint">Le PDF reprend exactement cette page. Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF ».</p>
        </div>
      </div>

      {printing && createPortal(<div className="acad-print"><CvSheet cv={cv} /></div>, document.body)}
    </div>
  );
}

function Mini({ label, v, on, type = "text" }: { label: string; v: string; on: (v: string) => void; type?: string }) {
  return <label className="mini-field">{label}<input type={type} value={v} onChange={(e) => on(e.target.value)} /></label>;
}

const LEVEL_DOTS: Record<string, number> = { "Langue maternelle": 5, Bilingue: 5, "Courant (C1)": 4, "Professionnel (B2)": 3, "Intermédiaire (B1)": 2, Notions: 1 };

/* La page A4 : mêmes proportions à l'écran et sur papier (unités relatives au conteneur). */
function CvSheet({ cv }: { cv: CV }) {
  const skills = cv.skills.split(",").map((x) => x.trim()).filter(Boolean);
  return (
    <article className="acad-sheet" aria-label="Aperçu du CV">
      <header className="cvs-head">
        <div>
          <h1 className="cvs-name"><span className="cvs-L">{cv.first.charAt(0)}</span>{cv.first.slice(1)} <b>{cv.last}</b></h1>
          <p className="cvs-title">{cv.title}</p>
        </div>
        <svg className="cvs-arch" viewBox="0 0 60 80" fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true"><path d="M6 78V30a24 24 0 0 1 48 0v48M2 78h56" /><path d="M14 78V31a16 16 0 0 1 32 0v47" strokeOpacity={0.4} /></svg>
      </header>
      <div className="cvs-body">
        <aside className="cvs-side">
          <section>
            <h2>Contact</h2>
            {cv.email && <p>{cv.email}</p>}
            {cv.phone && <p>{cv.phone}</p>}
            {cv.city && <p>{cv.city}</p>}
            {cv.link && <p className="cvs-break">{cv.link}</p>}
          </section>
          {cv.langs.length > 0 && <section>
            <h2>Langues</h2>
            {cv.langs.filter((l) => l.name).map((l) => (
              <div key={l.id} className="cvs-lang"><span>{l.name}</span><i>{Array.from({ length: 5 }, (_, k) => <em key={k} className={k < (LEVEL_DOTS[l.level] ?? 3) ? "on" : ""} />)}</i><small>{l.level}</small></div>
            ))}
          </section>}
          {skills.length > 0 && <section><h2>Compétences</h2><ul>{skills.map((x) => <li key={x}>{x}</li>)}</ul></section>}
        </aside>
        <div className="cvs-main">
          {cv.summary && <section><h2>Profil</h2><p className="cvs-summary">{cv.summary}</p></section>}
          {cv.exps.length > 0 && <section>
            <h2>Expériences</h2>
            {cv.exps.map((e) => (
              <div key={e.id} className="cvs-exp">
                <div className="cvs-exp-top"><b>{e.role || "Poste"}</b><span>{[e.from, e.to].filter(Boolean).join(" – ")}</span></div>
                <div className="cvs-exp-where">{[e.house, e.place].filter(Boolean).join(" · ")}</div>
                {e.detail && <p>{e.detail}</p>}
              </div>
            ))}
          </section>}
          {cv.edu.length > 0 && <section>
            <h2>Formation</h2>
            {cv.edu.map((e) => <div key={e.id} className="cvs-exp"><div className="cvs-exp-top"><b>{e.degree}</b><span>{e.year}</span></div><div className="cvs-exp-where">{e.school}</div></div>)}
          </section>}
        </div>
      </div>
      {cv.dreams.length > 0 && (
        <footer className="cvs-dream">
          <span className="cvs-dream-l">Les Maisons qui m'attirent</span>
          <b>{cv.dreams.join(" · ")}</b>
          {cv.why && <em>« {cv.why} »</em>}
        </footer>
      )}
      <div className="cvs-mark">Mis en page avec la Socrate Academy</div>
    </article>
  );
}

/* ---------- Conseils : modules courts et quiz ---------- */

const ILL: Record<string, (p: any) => ReactNode> = { entretien: Facade, vestiaire: Bag, linkedin: Key, lettre: Quill };

function Modules({ s, setS }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const m = MODULES.find((x) => x.id === open);
  if (m) return <ModuleView m={m} s={s} setS={setS} back={() => setOpen(null)} />;
  return (
    <>
      <p className="muted acad-lead">Quatre modules de cinq minutes. Lisez, répondez aux trois questions : deux bonnes réponses suffisent pour obtenir le badge.</p>
      <div className="acad-mods">
        {MODULES.map((x, i) => { const Ill = ILL[x.id]; const got = !!s.badges[x.id]; return (
          <Reveal key={x.id} delay={i * 0.06}>
            <button type="button" className={"card acad-mod" + (got ? " got" : "")} onClick={() => setOpen(x.id)}>
              <span className="acad-mod-ill"><Ill play={false} /></span>
              <span className="acad-mod-tags"><Tag tone="latte">{x.tag}</Tag><span className="muted small">{x.minutes} min</span></span>
              <b>{x.title}</b>
              <span className="muted small">{x.intro}</span>
              <span className="acad-mod-foot">{got ? <Tag tone="ok">Badge obtenu</Tag> : <span className="link">Commencer</span>}</span>
            </button>
          </Reveal>); })}
      </div>
    </>
  );
}

function ModuleView({ m, s, setS, back }: Props & { m: Module; back: () => void }) {
  const { log, notify } = useStore();
  const [phase, setPhase] = useState<"lire" | "quiz" | "fin">("lire");
  const [q, setQ] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [good, setGood] = useState(0);
  const Ill = ILL[m.id];
  const cur = m.quiz[q];

  const answer = (i: number) => { if (pick !== null) return; setPick(i); if (i === cur.a) setGood((g) => g + 1); };
  const nextQ = () => {
    if (q < m.quiz.length - 1) { setQ(q + 1); setPick(null); return; }
    setPhase("fin");
    if (good >= 2 && !s.badges[m.id]) {
      setS((x) => ({ ...x, badges: { ...x.badges, [m.id]: Date.now() } }));
      log("stagiaire", `${s.cv.first} ${s.cv.last} a obtenu le badge « ${m.badge} » (Socrate Academy, ${good}/3)`, "#stagiaire-academy");
      notify(`Badge obtenu : ${m.badge}.`);
    }
  };
  const restart = () => { setPhase("quiz"); setQ(0); setPick(null); setGood(0); };

  return (
    <div className="acad-module">
      <button type="button" className="link acad-back" onClick={back}><Glyph.back />Tous les modules</button>
      <div className="acad-module-head">
        <div><Tag tone="latte">{m.tag}</Tag><h2>{m.title}</h2><p className="muted">{m.intro}</p></div>
        <span className="acad-module-ill"><Ill /></span>
      </div>
      <AnimatePresence mode="wait">
        {phase === "lire" && (
          <motion.div key="lire" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
            <ol className="acad-lessons">
              {m.lessons.map((l, i) => <Reveal key={l.h} delay={i * 0.05}><li><span className="acad-lesson-n">{i + 1}</span><div><b>{l.h}</b><p className="muted">{l.p}</p></div></li></Reveal>)}
            </ol>
            <div className="row end"><Button onClick={() => setPhase("quiz")} icon={<Glyph.arrow />}>Passer le quiz</Button></div>
          </motion.div>
        )}
        {phase === "quiz" && (
          <motion.div key={"q" + q} className="card acad-quiz" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5, ease }}>
            <div className="acad-quiz-top"><span className="eyebrow">Question {q + 1} sur {m.quiz.length}</span><span className="acad-dots">{m.quiz.map((_, i) => <i key={i} className={i < q ? "done" : i === q ? "now" : ""} />)}</span></div>
            <h3>{cur.q}</h3>
            <div className="acad-opts">
              {cur.options.map((o, i) => {
                const st = pick === null ? "" : i === cur.a ? " right" : i === pick ? " wrong" : " dim";
                return <button key={o} type="button" className={"acad-opt" + st} disabled={pick !== null} onClick={() => answer(i)}><span className="acad-opt-l">{"ABC"[i]}</span>{o}</button>;
              })}
            </div>
            <AnimatePresence>
              {pick !== null && (
                <motion.div className="acad-why" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.5, ease }}>
                  <p><b>{pick === cur.a ? "Juste." : "Pas tout à fait."}</b> {cur.why}</p>
                  <div className="row end"><Button onClick={nextQ} icon={<Glyph.arrow />}>{q < m.quiz.length - 1 ? "Question suivante" : "Voir le résultat"}</Button></div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
        {phase === "fin" && (
          <motion.div key="fin" className="card acad-result" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease }}>
            <BadgeSeal m={m} n={MODULES.indexOf(m) + 1} on={good >= 2 || !!s.badges[m.id]} />
            <h3>{good >= 2 ? "Badge obtenu" : "Encore un essai"}</h3>
            <p className="muted">{good} bonne{good > 1 ? "s" : ""} réponse{good > 1 ? "s" : ""} sur {m.quiz.length}. {good >= 2 ? "Il apparaît sur votre parcours et chez l'équipe Socrate." : "Relisez les points clés, puis retentez : deux bonnes réponses suffisent."}</p>
            <div className="row center">
              <button type="button" className="link" onClick={() => { setPhase("lire"); }}>Relire</button>
              {good < 3 && <Button variant="ghost" onClick={restart}>Recommencer le quiz</Button>}
              <Button onClick={back} icon={<Glyph.arrow />}>Autres modules</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Fiches culture ---------- */

const CATS: (FicheCat | "Toutes" | "Marque-pages")[] = ["Toutes", "Maisons-types", "Métiers d'art", "Codes du service", "Matières", "Marque-pages"];

function Culture({ s, setS }: Props) {
  const { notify } = useStore();
  const [cat, setCat] = useState<(typeof CATS)[number]>("Toutes");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Fiche | null>(null);
  const norm = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const list = FICHES.filter((f) => (cat === "Toutes" ? true : cat === "Marque-pages" ? s.marks.includes(f.id) : f.cat === cat))
    .filter((f) => !q || norm(f.title + " " + f.chapo + " " + f.body.join(" ")).includes(norm(q)));
  const toggleMark = (id: string) => {
    const on = s.marks.includes(id);
    setS((x) => ({ ...x, marks: on ? x.marks.filter((m) => m !== id) : [...x.marks, id] }));
    notify(on ? "Marque-page retiré." : "Fiche gardée dans vos marque-pages.");
  };
  const openFiche = (f: Fiche) => { setOpen(f); if (!s.read.includes(f.id)) setS((x) => ({ ...x, read: [...x.read, f.id] })); };
  return (
    <>
      <p className="muted acad-lead">Des fiches courtes pour comprendre les Maisons, leurs métiers et leurs codes. Rédigées par l'équipe pédagogique Socrate ; les Maisons citées sont des portraits-types.</p>
      <div className="acad-filter">
        <div className="chips">{CATS.map((c) => <button key={c} type="button" className={"chip" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{c}{c === "Marque-pages" && s.marks.length ? ` (${s.marks.length})` : ""}</button>)}</div>
        <input className="acad-search" type="search" placeholder="Rechercher une fiche" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher une fiche" />
      </div>
      {list.length === 0 && <div className="empty"><Glyph.book /><p className="muted">{cat === "Marque-pages" ? "Aucun marque-page. Gardez une fiche avec le signet en haut à droite." : "Aucune fiche ne correspond."}</p></div>}
      <motion.div className="acad-fiches" layout>
        <AnimatePresence>
          {list.map((f) => (
            <motion.article key={f.id} layout className={"card acad-fiche" + (s.read.includes(f.id) ? " read" : "")} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.5, ease }}>
              <div className="acad-fiche-top">
                <span className="eyebrow">Fiche culture · {f.cat}</span>
                <Bookmark on={s.marks.includes(f.id)} onClick={() => toggleMark(f.id)} />
              </div>
              <h3>{f.title}</h3>
              <p className="muted small">{f.chapo}</p>
              <div className="acad-fiche-foot">
                <span className="muted small">{f.minutes} min de lecture{s.read.includes(f.id) ? " · lue" : ""}</span>
                <button type="button" className="link" onClick={() => openFiche(f)}>Lire</button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
      <Modal open={!!open} onClose={() => setOpen(null)} label={open?.title ?? "Fiche"}>
        {open && (
          <div className="acad-read">
            <div className="acad-fiche-top"><span className="eyebrow">Fiche culture · {open.cat}</span><Bookmark on={s.marks.includes(open.id)} onClick={() => toggleMark(open.id)} /></div>
            <h2>{open.title}</h2>
            <p className="acad-chapo">{open.chapo}</p>
            {open.body.map((p, i) => <p key={i}>{p}</p>)}
            <div className="row end"><Button variant="ghost" onClick={() => setOpen(null)}>Fermer</Button></div>
          </div>
        )}
      </Modal>
    </>
  );
}

function Bookmark({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <motion.button type="button" className={"acad-mark" + (on ? " on" : "")} aria-pressed={on} aria-label={on ? "Retirer des marque-pages" : "Garder en marque-page"} onClick={onClick} whileTap={{ scale: 0.9 }}>
      <svg viewBox="0 0 24 24" width={20} height={20} fill={on ? "var(--latte)" : "none"} stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg>
    </motion.button>
  );
}

/* ---------- Glossaire A → Z ---------- */

function Glossary({ s, setS }: Props) {
  const { notify } = useStore();
  const [q, setQ] = useState("");
  const norm = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const sorted = useMemo(() => [...GLOSSARY].sort((a, b) => a.t.localeCompare(b.t, "fr")), []);
  const list = sorted.filter((g) => !q || norm(g.t + " " + g.d).includes(norm(q)));
  const groups = useMemo(() => {
    const m = new Map<string, typeof list>();
    for (const g of list) { const L = norm(g.t)[0].toUpperCase(); m.set(L, [...(m.get(L) ?? []), g]); }
    return [...m.entries()];
  }, [list]);
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const have = new Set(groups.map(([L]) => L));
  const toggle = (t: string) => {
    const on = s.words.includes(t);
    setS((x) => ({ ...x, words: on ? x.words.filter((w) => w !== t) : [...x.words, t] }));
    if (!on && s.words.length + 1 === 10) notify("Dix mots appris : étape validée sur votre parcours.");
  };
  return (
    <>
      <div className="acad-gl-head">
        <p className="muted acad-lead">Le mot juste est le premier signe d'appartenance. Marquez ceux que vous maîtrisez : {s.words.length} appris sur {GLOSSARY.length}.</p>
        <input className="acad-search" type="search" placeholder="Chercher un mot" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Chercher dans le glossaire" />
      </div>
      <nav className="acad-az" aria-label="Lettres">
        {letters.map((L) => <button key={L} type="button" disabled={!have.has(L)} onClick={() => document.getElementById("acad-gl-" + L)?.scrollIntoView({ behavior: "smooth", block: "start" })}>{L}</button>)}
      </nav>
      {groups.length === 0 && <div className="empty"><Glyph.book /><p className="muted">Aucun mot ne correspond à « {q} ».</p></div>}
      <div className="acad-gl">
        {groups.map(([L, items]) => (
          <section key={L} id={"acad-gl-" + L} className="acad-gl-group">
            <span className="acad-gl-L">{L}</span>
            <dl>
              {items.map((g) => { const on = s.words.includes(g.t); return (
                <div key={g.t} className={"acad-gl-item" + (on ? " on" : "")}>
                  <dt>{g.t}</dt>
                  <dd>{g.d}</dd>
                  <button type="button" className={"acad-learn" + (on ? " on" : "")} aria-pressed={on} onClick={() => toggle(g.t)}>{on ? <><Glyph.check />Appris</> : "Je le connais"}</button>
                </div>); })}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
