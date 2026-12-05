import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Modal, Reveal, ease } from "../components/UI";
import { Picto, type PictoName } from "../design/pictos";
import { clientName, type Bill } from "../lib/office";
import { useStore } from "../lib/store";
import { useBillActions, type BillX } from "../screens/admin-connect";
import { ADMIN_TODAY, addD, diffD, fr, frLong, rng, type Rule, type Training } from "./data";
import { endOf, getAdmin, setAdmin, useAdmin, usePeople } from "./state";

/* Automatisations « quand… alors… » : chaque règle agit vraiment sur les sessions et les factures,
   et laisse une ligne au journal. L'horloge de démo permet de faire passer les jours. */

const PICTO: Record<Rule["key"], PictoName> = { convocation: "enveloppe", brief: "formateur", rappel: "bulle", attestation: "certificat", chaud: "etoile", froid: "sablier", relance: "facture", custom: "plume" };

export function useRunAutomations() {
  const { bills, log, notify, updateBill } = useStore();
  const act = useBillActions();
  const people = usePeople();
  return (clock: string, quiet = false) => {
    const s = getAdmin();
    const out: { rule: string; text: string; href?: string }[] = [];
    const runs: Record<string, number> = {};
    const on = (k: Rule["key"]) => s.rules.find((r) => r.key === k && r.on);
    const trainings: Training[] = s.trainings.map((t) => {
      const ps = people(t);
      const done = { ...t.done };
      let nps = t.nps, quiz = t.quiz;
      const until = diffD(t.start, clock), after = diffD(clock, endOf(t));
      const hit = (r: Rule | undefined, cond: boolean, key: string, text: string) => {
        if (!r || !cond || done[key]) return;
        done[key] = Date.now();
        runs[r.id] = (runs[r.id] ?? 0) + 1;
        out.push({ rule: r.label, text, href: "#admin-session-" + t.id });
      };
      hit(on("convocation"), until >= 0 && until <= 7, "convocation", `${ps.length} convocation${ps.length > 1 ? "s" : ""} et programme envoyés · ${t.title} (${clientName(t.client)}, ${fr(t.start)})`);
      if (done.convocation && !done.programme) done.programme = done.convocation;
      hit(on("brief"), until >= 0 && until <= 3 && !!t.trainerId, "brief", `Brief envoyé au formateur · ${t.title} : ${ps.length} participants, logistique, kit`);
      hit(on("rappel"), until === 1, "rappel", `SMS de rappel envoyé à ${ps.length} participants · ${t.title}, demain ${t.time.split(" ")[0]}`);
      hit(on("attestation"), after >= 0, "attestation", `Attestations générées · ${t.title}`);
      const hot = on("chaud");
      if (hot && after >= 1 && !done.chaud) {
        hit(hot, true, "chaud", `Questionnaire à chaud envoyé · ${t.title} : ${ps.length} participants`);
        const r = rng(t.id + "nps");
        if (!nps.length) nps = ps.map(() => (r() < 0.7 ? 9 + Math.round(r()) : r() < 0.9 ? 8 : 6));
        quiz = (quiz.length ? quiz : ps.map(() => ({ pre: 40 + Math.floor(r() * 25), post: 0 }))).map((q) => (q.post ? q : { ...q, post: Math.min(97, q.pre + 20 + Math.floor(r() * 22)) }));
      }
      hit(on("froid"), after >= 30, "froid", `Questionnaire à froid envoyé · ${t.title} : participants et managers`);
      s.rules.filter((r) => r.key === "custom" && r.on).forEach((r) => {
        const o = r.offset ?? 0;
        hit(r, o < 0 ? until === -o : after === o, "c-" + r.id, `${r.then} · ${t.title}`);
      });
      return { ...t, done, nps, quiz };
    });
    const rel = on("relance");
    if (rel) {
      (bills as BillX[]).forEach((b) => {
        const late = b.state === "en-retard" || (b.state === "a-regler" && b.due && diffD(clock, b.due) > 0);
        if (!late || (b.relance && diffD(clock, b.relance) < 7 && diffD(clock, b.relance) >= 0)) return;
        if (b.state !== "en-retard") updateBill(b.id, { state: "en-retard" } as Partial<Bill>);
        act.remind(b);
        runs[rel.id] = (runs[rel.id] ?? 0) + 1;
        out.push({ rule: rel.label, text: `Relance envoyée à ${clientName(b.client)} pour ${b.num}`, href: "#admin-facturation" });
      });
    }
    setAdmin((x) => ({
      ...x, trainings,
      rules: x.rules.map((r) => (runs[r.id] ? { ...r, runs: r.runs + runs[r.id] } : r)),
      journal: [...out.map((o, i) => ({ id: "j" + Date.now() + i, at: Date.now(), clock, ...o })), ...x.journal].slice(0, 150),
    }));
    out.filter((o) => o.rule !== "Relance facture").slice(0, 6).forEach((o) => log("admin", "Automatisation · " + o.text, o.href));
    if (!quiet) notify(out.length ? `${out.length} action${out.length > 1 ? "s" : ""} automatique${out.length > 1 ? "s" : ""} exécutée${out.length > 1 ? "s" : ""}.` : "Rien à faire à cette date : tout est à jour.");
    return out.length;
  };
}

export function Automations() {
  const { rules, journal, clock } = useAdmin();
  const { log, notify } = useStore();
  const run = useRunAutomations();
  const [nr, setNr] = useState(false);
  const [draft, setDraft] = useState({ label: "Rappel e-learning", dir: "avant", n: 14, then: "envoyer le module e-learning d'avant-session" });
  const advance = (n: number) => { const c = addD(clock, n); setAdmin((s) => ({ ...s, clock: c })); setTimeout(() => run(c), 20); };
  const toggle = (r: Rule) => {
    setAdmin((s) => ({ ...s, rules: s.rules.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)) }));
    log("admin", `Automatisation « ${r.label} » ${r.on ? "désactivée" : "activée"}`, "#admin-automatisations");
    notify(`« ${r.label} » ${r.on ? "en pause" : "activée"}.`);
  };
  return (
    <>
      <PageHead eyebrow="Quand… alors… · elles travaillent pendant que vous formez" title={<Lettrine>Automatisations</Lettrine>}>
        <Button variant="ghost" onClick={() => setNr(true)} icon={<Glyph.plus />}>Nouvelle règle</Button>
        <Button onClick={() => run(clock)} icon={<Glyph.arrow />}>Exécuter maintenant</Button>
      </PageHead>
      <Reveal className="card ad-clock">
        <Picto name="sablier" size={40} draw />
        <div><div className="eyebrow">Horloge de la démo</div><b>{frLong(clock)}</b>{clock !== ADMIN_TODAY && <span className="muted small"> · {diffD(clock, ADMIN_TODAY) > 0 ? "+" : ""}{diffD(clock, ADMIN_TODAY)} j</span>}</div>
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => advance(1)}><span>+1 jour</span></button>
          <button type="button" className="btn ghost" onClick={() => advance(7)}><span>+7 jours</span></button>
          <button type="button" className="btn ghost" onClick={() => advance(30)}><span>+30 jours</span></button>
          {clock !== ADMIN_TODAY && <button type="button" className="link" onClick={() => setAdmin((s) => ({ ...s, clock: ADMIN_TODAY }))}>Revenir au {fr(ADMIN_TODAY, { day: "numeric", month: "long" })}</button>}
        </div>
      </Reveal>
      <div className="ad-auto">
        <div className="ad-rules">
          {rules.map((r, i) => (
            <Reveal key={r.id} delay={i * 0.05} className={"ad-rule" + (r.on ? " on" : "")}>
              <span className="ad-rule-ic"><Picto name={PICTO[r.key]} size={30} /></span>
              <div>
                <b>{r.label}</b>
                <p><em>Quand</em> {r.when}, <em>alors</em> {r.then}.</p>
                <span className="muted small">{r.runs} exécution{r.runs > 1 ? "s" : ""}</span>
              </div>
              <button type="button" className={"switch" + (r.on ? " on" : "")} role="switch" aria-checked={r.on} aria-label={`${r.label} : ${r.on ? "active" : "en pause"}`} onClick={() => toggle(r)}>
                <motion.span className="switch-knob" layout transition={{ duration: 0.4, ease }} />
              </button>
            </Reveal>
          ))}
        </div>
        <Reveal className="card ad-journal" delay={0.1}>
          <div className="section-head"><h2>Journal</h2><span className="muted small">{journal.length} entrée{journal.length > 1 ? "s" : ""}</span></div>
          {journal.length === 0 ? <p className="muted">Rien encore. « Exécuter maintenant » ou faites avancer l'horloge : les convocations partent à J-7, les questionnaires à J+1 et J+30, les factures en retard sont relancées.</p> : (
            <ol>
              <AnimatePresence initial={false}>
                {journal.slice(0, 40).map((j) => (
                  <motion.li key={j.id} layout initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease }}>
                    <time>{fr(j.clock)}</time>
                    <div><b>{j.rule}</b>{j.href ? <a href={j.href}>{j.text}</a> : <span>{j.text}</span>}</div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          )}
        </Reveal>
      </div>
      <Modal open={nr} onClose={() => setNr(false)} label="Nouvelle règle">
        <form className="modal-form ad-form" onSubmit={(e) => {
          e.preventDefault();
          const r: Rule = { id: "r" + Date.now().toString(36), key: "custom", label: draft.label || "Règle", when: draft.dir === "avant" ? `${draft.n} jours avant une session` : `${draft.n} jours après une session`, then: draft.then, on: true, runs: 0, offset: draft.dir === "avant" ? -draft.n : draft.n };
          setAdmin((s) => ({ ...s, rules: [...s.rules, r] }));
          log("admin", `Nouvelle automatisation : ${r.label}`, "#admin-automatisations");
          notify("Règle créée et activée.");
          setNr(false);
        }}>
          <h2><Lettrine>Nouvelle</Lettrine> règle</h2>
          <label className="ad-l">Nom<input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} /></label>
          <div className="ad-sentence">
            <span>Quand il reste</span>
            <input type="number" min={0} max={90} value={draft.n} onChange={(e) => setDraft({ ...draft, n: +e.target.value || 0 })} aria-label="Nombre de jours" />
            <span>jours</span>
            <select value={draft.dir} onChange={(e) => setDraft({ ...draft, dir: e.target.value })} aria-label="Avant ou après"><option value="avant">avant</option><option value="apres">après</option></select>
            <span>une session, alors</span>
          </div>
          <label className="ad-l">Action<select value={draft.then} onChange={(e) => setDraft({ ...draft, then: e.target.value })}>
            {["envoyer le module e-learning d'avant-session", "demander les régimes alimentaires", "envoyer le lien du quiz de positionnement", "prévenir Pauline par e-mail", "envoyer la fiche mémo aux participants", "proposer la session suivante au manager"].map((x) => <option key={x}>{x}</option>)}
          </select></label>
          <div className="row end"><button type="button" className="link" onClick={() => setNr(false)}>Annuler</button><Button type="submit" icon={<Glyph.check />}>Créer</Button></div>
        </form>
      </Modal>
    </>
  );
}

