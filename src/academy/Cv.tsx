import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Glyph } from "../components/Illus";
import { Button, Reveal, ease } from "../components/UI";
import { useStore } from "../lib/store";
import { DREAM_HOUSES, LEVELS } from "../screens/academy-content";
import { uid, useAcad, type CV } from "./state";

/* Le constructeur de CV de l'Academy : formulaire à gauche, page A4 à la charte à droite, PDF par impression. */

export function cvScore(cv: CV) {
  const checks = [cv.first && cv.last, cv.title, cv.email, cv.city, cv.summary.length > 60, cv.exps.some((e) => e.role && e.house), cv.edu.some((e) => e.school), cv.langs.length >= 2, cv.skills.split(",").filter((x) => x.trim()).length >= 3, cv.dreams.length > 0];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export default function CvBuilder() {
  const [s, setS] = useAcad();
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
    log("participant", `Socrate Academy · ${cv.first} ${cv.last} a téléchargé son CV luxe (PDF)`, "#academy-cv");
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

