import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ease } from "../components/UI";
import { Filet, Picto } from "../design";
import { useProgress } from "../lib/quiz2";
import { addDays, exportIcs, type AgEvent } from "./Agenda";
import { AXES, LEVELS, POS_QUIZ, PROMO, type AxisId } from "./data";
import { afterTodos, todos } from "./derive";
import { useMySignatures } from "./legacy";
import { uid, useAct, useP, type Levels, type PlanItem } from "./state";
import { PHead, Panel, Radar, fmtDate, type Series } from "./ui";

/* Parcours : avant / pendant / après, positionnement, auto-évaluation, radar et plan d'action. */

const SUGGEST: Record<30 | 60 | 90, string[]> = {
  30: ["Raconter l'histoire de trois modèles phares", "Faire toucher la matière à chaque présentation", "Relire la fiche « Les mots justes »"],
  60: ["Créer un carnet client pour mes dix meilleurs clients", "Présenter une icône à l'équipe en réunion du matin", "Écouter deux épisodes des Dialogues de Socrate"],
  90: ["Animer un atelier « savoir-faire » en boutique", "Mener un rendez-vous privé en anglais", "Transmettre le cérémonial à un nouvel arrivant"],
};

export default function Journey({ sub }: { sub: string }) {
  if (sub === "positionnement") return <Questionnaire mode="avant" />;
  if (sub === "autoevaluation") return <Questionnaire mode="apres" />;
  return <Overview />;
}

function Overview() {
  const st = useP();
  const prog = useProgress();
  const { signed } = useMySignatures();
  const before = todos(st, prog).filter((x) => x.phase === "avant");
  const after = afterTodos(st);
  const nSigned = signed.filter(Boolean).length;
  const during = [
    { id: "j1", label: "Jour 1 · L'industrie du luxe, ses Maisons", detail: "Jeudi 21 janvier · 9h30", href: "#participant-jour", done: nSigned >= 2 },
    { id: "j2", label: "Jour 2 · Les sacs icônes, le langage du style", detail: "Vendredi 22 janvier · 9h30", href: "#participant-jour", done: nSigned >= 4 },
    { id: "em", label: `Émargement · ${nSigned}/4 demi-journées`, detail: "Une signature par demi-journée", href: "#participant", done: nSigned >= 4 },
    { id: "live", label: "Quiz en direct dans la salle", detail: "Code donné par la formatrice", href: "#live-fondations-luxe", done: !!prog.runs.length },
  ];
  const cols = [
    { k: "Avant", sub: "Préparer", items: before, Ill: "boussole" as const },
    { k: "Pendant", sub: "21 et 22 janvier", items: during, Ill: "live" as const },
    { k: "Après", sub: "Ancrer", items: [...after, { id: "froid", label: "Évaluation à froid (J+30)", detail: fmtDate(addDays("2027-01-22", 30) + "T12:00"), href: "#participant-evaluations", done: !!st.evals["culture-luxe"]?.froid }, { id: "cert", label: "Certificat Culture Luxe", detail: "Disponible après la session", href: "#participant-documents", done: false }] },
  ];
  const pct = (xs: { done: boolean }[]) => xs.filter((x) => x.done).length / xs.length;

  return (
    <div className="pp-page">
      <PHead eyebrow="Culture Luxe · 21 et 22 janvier 2027" title="Mon parcours" lead="Une formation commence avant la salle et continue après. Chaque étape se coche d'elle-même quand vous l'avez faite." />
      <div className="pp-timeline">
        <div className="pp-tl-rail" aria-hidden="true"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: (pct(cols[0].items) + pct(cols[1].items) + pct(cols[2].items)) / 3 }} transition={{ duration: 1.6, ease, delay: 0.3 }} /></div>
        {cols.map((c, ci) => (
          <motion.section key={c.k} className="pp-tl-col" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + ci * 0.12, duration: 0.8, ease }}>
            <div className="pp-tl-head">
              <span className={"pp-tl-node" + (pct(c.items) === 1 ? " done" : pct(c.items) > 0 ? " now" : "")}>{ci + 1}</span>
              <div><b>{c.k}</b><span className="muted small">{c.sub} · {Math.round(pct(c.items) * 100)} %</span></div>
            </div>
            <ul className="pp-tl-items">
              {c.items.map((x) => (
                <li key={x.id}><a href={x.href} className={x.done ? "done" : ""}><i>{x.done && <Picto name="coche" size={12} flat />}</i><span><b>{x.label}</b><em>{x.detail}</em></span></a></li>
              ))}
            </ul>
          </motion.section>
        ))}
      </div>

      <Filet kind="laurier" className="pp-filet" />
      <RadarPanel />
      <Plan />
    </div>
  );
}

export function RadarPanel() {
  const st = useP();
  const vals = (l?: Levels) => AXES.map((a) => l?.[a.id] ?? 0);
  const series: Series[] = [{ label: "Moyenne du groupe", values: AXES.map((a) => PROMO[a.id]), kind: "promo" }];
  if (st.positioning) series.push({ label: "Avant", values: vals(st.positioning.levels), kind: "avant" });
  if (st.selfEval) series.push({ label: "Après", values: vals(st.selfEval.levels), kind: "apres" });
  return (
    <section className="pp-radar-sec">
      <Panel title="Mes compétences" aside={<div className="pp-legend">{series.map((s) => <span key={s.kind} className={s.kind}><i />{s.label}</span>)}</div>}>
        <div className="pp-radar-wrap">
          <Radar axes={AXES.map((a) => a.short)} series={series} />
          <div className="pp-radar-side">
            {!st.positioning ? (
              <div className="pp-radar-cta"><b>Votre radar se dessine avec vos réponses.</b><span className="muted small">Le questionnaire de positionnement prend six minutes. Il n'est pas noté.</span><a href="#participant-parcours-positionnement" className="btn solid small"><span>Me positionner</span><Picto name="fleche" size={16} /></a></div>
            ) : (
              <>
                <table className="pp-delta">
                  <thead><tr><th>Compétence</th><th>Avant</th><th>Après</th><th /></tr></thead>
                  <tbody>{AXES.map((a) => { const b = st.positioning!.levels[a.id] ?? 0, c = st.selfEval?.levels[a.id]; return <tr key={a.id}><td>{a.label}</td><td>{b}</td><td>{c ?? "—"}</td><td>{c != null && c - b !== 0 ? <em className={c > b ? "up" : "down"}>{c > b ? "+" : ""}{c - b}</em> : null}</td></tr>; })}</tbody>
                </table>
                {!st.selfEval ? <a href="#participant-parcours-autoevaluation" className="btn ghost small"><span>Faire mon auto-évaluation</span><Picto name="fleche" size={16} /></a>
                  : <span className="muted small">Progression moyenne : <b>+{(AXES.reduce((s, a) => s + ((st.selfEval!.levels[a.id] ?? 0) - (st.positioning!.levels[a.id] ?? 0)), 0) / AXES.length).toFixed(1)}</b> point par compétence.</span>}
              </>
            )}
          </div>
        </div>
      </Panel>
    </section>
  );
}

function Plan() {
  const st = useP();
  const act = useAct();
  const [draft, setDraft] = useState<Record<number, string>>({});
  const add = (h: 30 | 60 | 90, text: string) => {
    const t = text.trim(); if (!t) return;
    const it: PlanItem = { id: uid("pl"), horizon: h, text: t, done: false, remind: true, at: Date.now() };
    act({ change: (p) => ({ ...p, plan: [...p.plan, it] }), log: `Camille Martin a ajouté à son plan d'action (J+${h}) : « ${t} »`, href: "#participant-parcours", toast: `Ajouté à J+${h} · rappel le ${fmtDate(addDays("2027-01-22", h) + "T12:00", { day: "numeric", month: "long" })}` });
    setDraft({ ...draft, [h]: "" });
  };
  const upd = (id: string, patch: Partial<PlanItem>, msg?: string, logTxt?: string) => act({ change: (p) => ({ ...p, plan: p.plan.map((x) => (x.id === id ? { ...x, ...patch } : x)) }), toast: msg, log: logTxt, href: "#participant-parcours" });
  const del = (id: string) => act({ change: (p) => ({ ...p, plan: p.plan.filter((x) => x.id !== id) }), toast: "Action retirée" });
  const reminders: AgEvent[] = st.plan.filter((p) => p.remind && !p.done).map((p) => ({ id: "plan-" + p.id, date: addDays("2027-01-22", p.horizon), start: "09:00", end: "09:15", title: `Plan d'action J+${p.horizon} · ${p.text}`, kind: "rappel" }));
  return (
    <section className="pp-plan-sec">
      <div className="section-head">
        <div><div className="eyebrow">Après la formation</div><h2>Plan d'action 30 · 60 · 90 jours</h2></div>
        <button type="button" className="btn ghost small" disabled={!reminders.length} onClick={() => { exportIcs(reminders, "plan-action-rappels.ics"); act({ log: `Camille Martin a programmé ${reminders.length} rappels de son plan d'action`, href: "#participant-parcours", toast: `${reminders.length} rappel${reminders.length > 1 ? "s" : ""} exporté${reminders.length > 1 ? "s" : ""} (.ics)` }); }}>
          <span>Rappels dans mon calendrier</span><Picto name="agenda" size={16} flat />
        </button>
      </div>
      <div className="pp-plan">
        {([30, 60, 90] as const).map((h, k) => {
          const items = st.plan.filter((p) => p.horizon === h);
          return (
            <motion.div key={h} className="pp-plan-col" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.1, duration: 0.7, ease }}>
              <div className="pp-plan-h"><span className="L">{h}</span><span>jours<em>rappel le {fmtDate(addDays("2027-01-22", h) + "T12:00", { day: "numeric", month: "short" })}</em></span></div>
              <ul>
                <AnimatePresence initial={false}>
                  {items.map((it) => (
                    <motion.li key={it.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease }} className={it.done ? "done" : ""}>
                      <button type="button" className="pp-check" aria-label={it.done ? "Marquer à faire" : "Marquer comme fait"} onClick={() => upd(it.id, { done: !it.done }, it.done ? "Remis à faire" : "Bravo, une action accomplie", it.done ? undefined : `Camille Martin a accompli une action de son plan (J+${h}) : « ${it.text} »`)}>
                        {it.done && <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
                      </button>
                      <span>{it.text}</span>
                      <button type="button" className={"pp-bellbtn" + (it.remind ? " on" : "")} aria-pressed={it.remind} aria-label="Rappel" title={it.remind ? "Rappel activé" : "Activer le rappel"} onClick={() => upd(it.id, { remind: !it.remind }, it.remind ? "Rappel désactivé" : "Rappel activé")}><Picto name="sablier" size={15} flat={!it.remind} /></button>
                      <button type="button" className="pp-x" aria-label="Retirer" onClick={() => del(it.id)}>×</button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              <form className="pp-plan-add" onSubmit={(e) => { e.preventDefault(); add(h, draft[h] ?? ""); }}>
                <input value={draft[h] ?? ""} onChange={(e) => setDraft({ ...draft, [h]: e.target.value })} placeholder="Une action concrète…" aria-label={`Nouvelle action à ${h} jours`} />
                <button type="submit" className="icon-btn" aria-label="Ajouter"><Picto name="plus" size={16} /></button>
              </form>
              <div className="pp-suggest">{SUGGEST[h].filter((s) => !items.some((i) => i.text === s)).slice(0, 2).map((s) => <button key={s} type="button" onClick={() => add(h, s)}>+ {s}</button>)}</div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Questionnaire de positionnement (avant) et auto-évaluation (après) ---------- */
function Questionnaire({ mode }: { mode: "avant" | "apres" }) {
  const st = useP();
  const act = useAct();
  const prev = mode === "avant" ? st.positioning : st.selfEval;
  const [step, setStep] = useState(0);
  const [levels, setLevels] = useState<Levels>(prev?.levels ?? {});
  const [quiz, setQuiz] = useState<number[]>(st.positioning?.quiz ?? []);
  const [a1, setA1] = useState(st.positioning?.attentes ?? "");
  const [a2, setA2] = useState(mode === "avant" ? st.positioning?.situation ?? "" : st.selfEval?.fierte ?? "");
  const steps = mode === "avant" ? ["Compétences", "Connaissances", "Attentes", "Votre radar"] : ["Compétences", "Ce que je retiens", "Votre radar"];
  const allLevels = AXES.every((a) => levels[a.id]);
  const canNext = step === 0 ? allLevels : mode === "avant" && step === 1 ? quiz.filter((x) => x != null).length === POS_QUIZ.length : true;
  const last = step === steps.length - 1;
  const good = quiz.filter((x, i) => x === POS_QUIZ[i].ok).length;

  const submit = () => {
    if (mode === "avant") {
      act({ change: (p) => ({ ...p, positioning: { at: Date.now(), levels, quiz, attentes: a1, situation: a2 } }),
        log: `Camille Martin a rempli son questionnaire de positionnement · Culture Luxe (connaissances ${good}/${POS_QUIZ.length})`, href: "#admin",
        toast: "Questionnaire envoyé à Pauline", notif: { title: "Positionnement reçu", text: "Pauline adaptera la session à votre groupe. Votre radar est prêt.", href: "#participant-parcours", kind: "info" } });
    } else {
      act({ change: (p) => ({ ...p, selfEval: { at: Date.now(), levels, fierte: a2 } }),
        log: "Camille Martin a fait son auto-évaluation après Culture Luxe", href: "#admin",
        toast: "Auto-évaluation enregistrée", notif: { title: "Votre radar avant / après", text: "Comparez votre positionnement et votre auto-évaluation.", href: "#participant-parcours", kind: "badge" } });
    }
    location.hash = "participant-parcours";
  };
  const series: Series[] = [{ label: "Moyenne du groupe", values: AXES.map((a) => PROMO[a.id]), kind: "promo" }];
  if (mode === "apres" && st.positioning) series.push({ label: "Avant", values: AXES.map((a) => st.positioning!.levels[a.id] ?? 0), kind: "avant" });
  series.push({ label: mode === "avant" ? "Moi aujourd'hui" : "Après", values: AXES.map((a) => levels[a.id] ?? 0), kind: mode === "avant" ? "avant" : "apres" });

  return (
    <div className="pp-page pp-quest">
      <a href="#participant-parcours" className="pp-back"><span aria-hidden="true">←</span> Mon parcours</a>
      <PHead eyebrow={mode === "avant" ? "Avant la formation · non noté · 6 minutes" : "Après la formation · 3 minutes"} title={mode === "avant" ? "Positionnement" : "Auto-évaluation"} lead={mode === "avant" ? "Situez-vous honnêtement : Pauline prépare la session à partir des réponses du groupe." : "Les mêmes compétences qu'avant la formation. Votre radar montrera le chemin parcouru."} />
      <ol className="pp-steps">{steps.map((s, k) => <li key={s} className={k < step ? "done" : k === step ? "now" : ""}><i>{k + 1}</i><span>{s}</span></li>)}</ol>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.5, ease }} className="pp-quest-body">
          {step === 0 && (
            <div className="pp-levels">
              {AXES.map((a) => (
                <div key={a.id} className="pp-level">
                  <div><b>{a.label}</b><span className="muted small">{levels[a.id] ? LEVELS[levels[a.id]! - 1] : "Choisissez un niveau"}</span></div>
                  <div className="pp-level-dots" role="radiogroup" aria-label={a.label}>
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button key={v} type="button" role="radio" aria-checked={levels[a.id] === v} aria-label={`${v} · ${LEVELS[v - 1]}`} className={(levels[a.id] ?? 0) >= v ? "on" : ""} onClick={() => setLevels({ ...levels, [a.id as AxisId]: v })}>{v}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          {step === 1 && mode === "avant" && (
            <div className="pp-pq">
              {POS_QUIZ.map((q, i) => (
                <div key={i} className="pp-pq-item">
                  <b>{i + 1}. {q.q}</b>
                  <div className="pp-pq-opts">{q.a.map((o, k) => <button key={k} type="button" className={quiz[i] === k ? "on" : ""} aria-pressed={quiz[i] === k} onClick={() => { const n = [...quiz]; n[i] = k; setQuiz(n); }}>{o}</button>)}</div>
                </div>
              ))}
              <p className="muted small">Pas de bonne ou de mauvaise réponse à ce stade : ces questions montrent seulement d'où part le groupe.</p>
            </div>
          )}
          {((step === 2 && mode === "avant") || (step === 1 && mode === "apres")) && (
            <div className="pp-open">
              {mode === "avant" && <label><span className="lbl">Qu'attendez-vous de ces deux journées ?</span><textarea className="pp-textarea" rows={3} value={a1} onChange={(e) => setA1(e.target.value)} placeholder="Par exemple : mieux connaître l'histoire des Maisons pour en parler avec assurance." /></label>}
              <label><span className="lbl">{mode === "avant" ? "Une situation client où vous vous êtes sentie démunie" : "Ce dont vous êtes la plus fière après la formation"}</span><textarea className="pp-textarea" rows={4} value={a2} onChange={(e) => setA2(e.target.value)} /></label>
            </div>
          )}
          {last && (
            <div className="pp-quest-radar">
              <Radar axes={AXES.map((a) => a.short)} series={series} size={420} />
              <div className="pp-legend">{series.map((s) => <span key={s.kind} className={s.kind}><i />{s.label}</span>)}</div>
              {mode === "avant" && <p className="muted small">Connaissances : {good}/{POS_QUIZ.length} bonnes réponses. Vos réponses ouvertes seront lues par Pauline uniquement.</p>}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="pp-quest-nav">
        <button type="button" className="btn ghost small" disabled={step === 0} onClick={() => setStep(step - 1)}><span>Précédent</span></button>
        {last ? <button type="button" className="btn solid" onClick={submit}><span>{prev ? "Mettre à jour" : "Envoyer"}</span><Picto name="coche" size={18} /></button>
          : <button type="button" className="btn solid" disabled={!canNext} onClick={() => setStep(step + 1)}><span>Continuer</span><Picto name="fleche" size={18} /></button>}
      </div>
    </div>
  );
}
