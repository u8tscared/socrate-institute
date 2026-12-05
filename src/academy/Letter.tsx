import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Glyph, Quill } from "../components/Illus";
import { Button, Tag, ease } from "../components/UI";
import { useStore } from "../lib/store";
import { DREAM_HOUSES } from "../screens/academy-content";
import { ADMIRE, CLICHES, CLOSINGS, HOOKS, QUALITIES, ROLES, UNIVERS } from "./content";
import { AcHead, usePrint } from "./kit";
import { download, esc, useAcad, wordDoc, type Letter as L } from "./state";

/* La lettre de motivation guidée : cinq temps, un aperçu qui s'écrit en direct, un Word et un PDF à la charte. */

const STEPS = ["La Maison", "L'accroche", "Vous", "La Maison vue par vous", "La conclusion"];
const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : xs.slice(0, -1).join(", ") + " et " + xs[xs.length - 1]);

export function letterParas(l: L) {
  const hook = l.hook < HOOKS.length ? HOOKS[l.hook].text(l.maison, l.univers, l.role) : l.hookText;
  const p2 = `Ce que j'apporterais à vos équipes tient en ${l.qualities.length > 1 ? "quelques mots" : "un mot"} : ${list(l.qualities)}. ${l.proof}`.trim();
  const p3 = `J'admire chez ${l.maison} ${list(l.admire)}.${l.admireText ? " " + l.admireText : ""} C'est dans cet esprit que je souhaite rejoindre la Maison en tant que ${l.role.toLowerCase()}, et y mettre ${l.bring}.`;
  return [hook, p2, p3, CLOSINGS[l.closing]];
}

export default function LetterBuilder() {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const [step, setStep] = useState(0);
  const [portal, print] = usePrint(`Lettre ${s.letter.maison}`);
  const l = s.letter;
  const set = (p: Partial<L>) => setS((x) => ({ ...x, letter: { ...x.letter, ...p } }));
  const toggle = (k: "qualities" | "admire", v: string, max: number) => set({ [k]: l[k].includes(v) ? l[k].filter((x) => x !== v) : l[k].length >= max ? l[k] : [...l[k], v] } as Partial<L>);

  const paras = letterParas(l);
  const all = paras.join(" ");
  const words = all.split(/\s+/).filter(Boolean).length;
  const cliches = CLICHES.filter((c) => all.toLowerCase().includes(c));
  const checks = [
    { ok: all.includes(l.maison), t: "La Maison est nommée" },
    { ok: words >= 150 && words <= 320, t: `Longueur juste (${words} mots, idéal 150 à 320)` },
    { ok: !/^je\b/i.test(paras[0].trim()), t: "La lettre ne commence pas par « Je »" },
    { ok: l.proof.length > 60, t: "Une preuve concrète, vécue" },
    { ok: cliches.length === 0, t: cliches.length ? `À éviter : ${cliches.join(", ")}` : "Pas de formule toute faite" },
  ];
  const score = checks.filter((c) => c.ok).length;
  const name = `${s.cv.first} ${s.cv.last}`;
  const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  const word = () => {
    const html = `<p>${esc(name)}<br>${esc(s.cv.email)}<br>${esc(s.cv.phone)}</p><p style="text-align:right">${esc(l.maison)}<br>À l'attention du service recrutement</p><p style="text-align:right">${esc(l.city)}, le ${date}</p><p><b>Objet : candidature au poste de ${esc(l.role.toLowerCase())}</b></p><p>Madame, Monsieur,</p>${paras.map((p) => `<p>${esc(p)}</p>`).join("")}<p style="margin-top:24pt">${esc(name)}</p>`;
    download(`Lettre ${l.maison} - ${name}.doc`, wordDoc(`Lettre ${l.maison}`, html), "application/msword");
    setS((x) => ({ ...x, letterExports: x.letterExports + 1 }));
    log("participant", `Socrate Academy · ${name} a rédigé une lettre de motivation pour ${l.maison}`, "#academy-lettre");
    notify("Lettre téléchargée au format Word.");
  };
  const pdf = () => {
    print(<LetterSheet l={l} name={name} email={s.cv.email} phone={s.cv.phone} date={date} />);
    setS((x) => ({ ...x, letterExports: x.letterExports + 1 }));
    notify("Choisissez « Enregistrer en PDF » dans la fenêtre d'impression.");
  };

  return (
    <div className="ac-letter">
      <AcHead kicker="Se présenter" title="Lettre de motivation" aside={<span className="ac-head-ill"><Quill play={false} /></span>}>
        Cinq temps guidés, une lettre qui vous ressemble. L'aperçu s'écrit pendant que vous choisissez ; les conseils vérifient l'essentiel.
      </AcHead>
      <div className="ac-steps-nav" role="tablist">
        {STEPS.map((x, k) => (
          <button key={x} type="button" role="tab" aria-selected={step === k} className={step === k ? "on" : k < step ? "done" : ""} onClick={() => setStep(k)}>
            <i>{k + 1}</i><span>{x}</span>
          </button>
        ))}
      </div>
      <div className="ac-letter-grid">
        <div className="card ac-letter-form">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.45, ease }}>
              {step === 0 && (
                <>
                  <h3>À qui écrivez-vous ?</h3>
                  <label className="mini-field">Maison
                    <input list="ac-maisons" value={l.maison} onChange={(e) => set({ maison: e.target.value })} />
                    <datalist id="ac-maisons">{[...new Set([...s.cv.dreams, ...DREAM_HOUSES])].map((h) => <option key={h} value={h} />)}</datalist>
                  </label>
                  <label className="mini-field">Poste<select value={l.role} onChange={(e) => set({ role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
                  <div className="lbl">Univers</div>
                  <div className="chips">{UNIVERS.map((u) => <button key={u} type="button" className={"chip" + (l.univers === u ? " on" : "")} onClick={() => set({ univers: u })}>{u}</button>)}</div>
                  <label className="mini-field">Ville d'où vous écrivez<input value={l.city} onChange={(e) => set({ city: e.target.value })} /></label>
                </>
              )}
              {step === 1 && (
                <>
                  <h3>La première phrase</h3>
                  <p className="muted small">Elle décide si l'on lit la suite. Choisissez un angle, ou écrivez la vôtre.</p>
                  <div className="ac-hooks">
                    {HOOKS.map((h, k) => (
                      <button key={h.label} type="button" className={"ac-hook" + (l.hook === k ? " on" : "")} onClick={() => set({ hook: k })}>
                        <span className="eyebrow">{h.label}</span><span>{h.text(l.maison, l.univers, l.role)}</span>
                      </button>
                    ))}
                    <button type="button" className={"ac-hook" + (l.hook === HOOKS.length ? " on" : "")} onClick={() => set({ hook: HOOKS.length, hookText: l.hookText || HOOKS[0].text(l.maison, l.univers, l.role) })}>
                      <span className="eyebrow">La mienne</span><span>Écrire ma propre accroche</span>
                    </button>
                  </div>
                  {l.hook === HOOKS.length && <label className="mini-field">Votre accroche<textarea rows={3} value={l.hookText} onChange={(e) => set({ hookText: e.target.value })} /></label>}
                </>
              )}
              {step === 2 && (
                <>
                  <h3>Deux qualités, une preuve</h3>
                  <p className="muted small">Choisissez deux ou trois qualités, puis racontez une situation vécue qui les montre.</p>
                  <div className="chips">{QUALITIES.map((q) => <button key={q} type="button" className={"chip" + (l.qualities.includes(q) ? " on" : "")} onClick={() => toggle("qualities", q, 3)}>{q}</button>)}</div>
                  <label className="mini-field">La preuve<textarea rows={4} value={l.proof} onChange={(e) => set({ proof: e.target.value })} /></label>
                </>
              )}
              {step === 3 && (
                <>
                  <h3>Ce que vous admirez chez {l.maison}</h3>
                  <div className="chips">{ADMIRE.map((q) => <button key={q} type="button" className={"chip" + (l.admire.includes(q) ? " on" : "")} onClick={() => toggle("admire", q, 2)}>{q}</button>)}</div>
                  <label className="mini-field">Un détail précis, observé (facultatif)<textarea rows={3} value={l.admireText} placeholder="Lors de ma visite en boutique, j'ai remarqué…" onChange={(e) => set({ admireText: e.target.value })} /></label>
                  <label className="mini-field">Ce que vous mettrez au service de la Maison<input value={l.bring} onChange={(e) => set({ bring: e.target.value })} /></label>
                </>
              )}
              {step === 4 && (
                <>
                  <h3>La formule de politesse</h3>
                  <div className="ac-hooks">{CLOSINGS.map((c, k) => <button key={k} type="button" className={"ac-hook" + (l.closing === k ? " on" : "")} onClick={() => set({ closing: k })}><span>{c}</span></button>)}</div>
                  <div className="ac-checks">
                    <div className="lbl">Relecture · {score} sur {checks.length}</div>
                    {checks.map((c) => <div key={c.t} className={"ac-check" + (c.ok ? " ok" : "")}>{c.ok ? <Glyph.check /> : <Glyph.close />}<span>{c.t}</span></div>)}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="row ac-letter-nav">
            <button type="button" className="link" disabled={step === 0} onClick={() => setStep(step - 1)}>Précédent</button>
            {step < STEPS.length - 1 ? <Button onClick={() => setStep(step + 1)} icon={<Glyph.arrow />}>Suivant</Button> : <Tag tone={score >= 4 ? "ok" : "latte"}>{score >= 4 ? "Prête à partir" : "Encore un effort"}</Tag>}
          </div>
        </div>
        <div className="ac-letter-preview">
          <div className="acad-preview-bar">
            <span className="eyebrow">Aperçu</span>
            <div className="row"><button type="button" className="link" onClick={word}>Word</button><Button onClick={pdf} icon={<Glyph.arrow />}>PDF</Button></div>
          </div>
          <div className="acad-sheet-wrap"><LetterSheet l={l} name={name} email={s.cv.email} phone={s.cv.phone} date={date} /></div>
          {s.letterExports > 0 && <p className="muted small acad-hint">Exportée {s.letterExports} fois.</p>}
        </div>
      </div>
      {portal}
    </div>
  );
}

export function LetterSheet({ l, name, email, phone, date }: { l: L; name: string; email: string; phone: string; date: string }) {
  const paras = letterParas(l);
  return (
    <article className="ac-lsheet" aria-label="Aperçu de la lettre">
      <header><div><b>{name}</b><span>{email}</span><span>{phone}</span></div><svg viewBox="0 0 60 80" fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true"><path d="M6 78V30a24 24 0 0 1 48 0v48M2 78h56" /></svg></header>
      <div className="ac-lsheet-to"><span>{l.maison}</span><span>À l'attention du service recrutement</span><span>{l.city}, le {date}</span></div>
      <p className="ac-lsheet-obj">Objet : candidature au poste de {l.role.toLowerCase()}</p>
      <p>Madame, Monsieur,</p>
      {paras.map((p, k) => <motion.p key={k} layout="position">{p}</motion.p>)}
      <p className="ac-lsheet-sign">{name}</p>
    </article>
  );
}
