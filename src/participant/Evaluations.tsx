import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ease } from "../components/UI";
import { Picto } from "../design";
import { addDays } from "./Agenda";
import { TRAININGS, type Training } from "./data";
import { useAct, useP } from "./state";
import { PHead, Panel, Stars, fmtDate } from "./ui";

/* Évaluations à chaud (fin de session), à froid (J+30) et recommandation (NPS). Exigences Qualiopi. */

const CHAUD = ["Clarté des contenus", "Qualité de l'animation", "Utilité pour mon poste", "Organisation et accueil"];
const FROID = ["J'ai mis en pratique ce que j'ai appris", "Mes clients ou mon équipe l'ont remarqué", "Je me sens plus à l'aise en situation"];

export default function Evaluations() {
  const st = useP();
  const [open, setOpen] = useState<string | null>("storytelling-froid");
  type Row = { key: string; t: Training; kind: "chaud" | "froid"; due: string; done: boolean; locked?: string };
  const rows: Row[] = [];
  TRAININGS.forEach((t) => {
    const e = st.evals[t.id];
    rows.push({ key: t.id + "-chaud", t, kind: "chaud", due: fmtDate(t.end + "T12:00", { day: "numeric", month: "long" }), done: !!e?.chaud, locked: t.status !== "terminee" ? "s'ouvre le dernier jour de la session (ouverte en démo)" : undefined });
    rows.push({ key: t.id + "-froid", t, kind: "froid", due: fmtDate(addDays(t.end, 30) + "T12:00", { day: "numeric", month: "long" }), done: !!e?.froid, locked: t.status !== "terminee" ? "trente jours après la session (ouverte en démo)" : undefined });
  });
  rows.sort((a, b) => Number(a.done) - Number(b.done) || Number(!!a.locked) - Number(!!b.locked));
  const todo = rows.filter((r) => !r.done && !r.locked).length;
  const nps = Object.values(st.evals).map((e) => e.nps).filter((x): x is number => x != null);

  return (
    <div className="pp-page">
      <PHead eyebrow={todo ? `${todo} évaluation${todo > 1 ? "s" : ""} à faire` : "Tout est à jour"} title="Évaluations" lead="À chaud, le dernier jour ; à froid, trente jours après, pour mesurer ce qui a changé dans votre pratique. Deux minutes à chaque fois." />
      <div className="pp-eval-top">
        <Panel className="pp-eval-why" title="Pourquoi deux évaluations ?">
          <div className="pp-eval-two">
            <div><Picto name="etoile" size={30} /><b>À chaud</b><span>Votre ressenti à la sortie : contenus, animation, accueil.</span></div>
            <div><Picto name="sablier" size={30} /><b>À froid · J+30</b><span>Ce que vous avez réellement appliqué en boutique.</span></div>
          </div>
        </Panel>
        <Panel className="pp-eval-nps" title="Vos recommandations">
          <div className="pp-nps-sum">{nps.map((n, k) => <span key={k} className={n >= 9 ? "pro" : n >= 7 ? "pas" : "det"}>{n}</span>)}</div>
          <span className="muted small">Note sur 10 donnée à chaque formation : « Recommanderiez-vous cette formation à une ou un collègue ? »</span>
        </Panel>
      </div>
      <div className="pp-evals">
        {rows.map((r, k) => (
          <motion.div key={r.key} className={"pp-eval" + (r.done ? " done" : "") + (open === r.key ? " open" : "")} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.05, duration: 0.6, ease }}>
            <button type="button" className="pp-eval-head" aria-expanded={open === r.key} onClick={() => setOpen(open === r.key ? null : r.key)}>
              <span className={"pp-eval-ico " + r.kind}><Picto name={r.kind === "chaud" ? "etoile" : "sablier"} size={22} flat={r.done} /></span>
              <span className="pp-eval-txt"><b>{r.kind === "chaud" ? "À chaud" : "À froid · J+30"} · {r.t.title}</b><span>{r.done ? "Merci, c'est envoyé" : r.locked ? r.locked : `À rendre ${r.kind === "froid" ? "à partir du" : "le"} ${r.due}`}</span></span>
              <span className={"tag " + (r.done ? "ok" : r.locked ? "neutral" : "wait")}>{r.done ? "Envoyée" : r.locked ? "Plus tard" : "À faire"}</span>
            </button>
            <AnimatePresence initial={false}>
              {open === r.key && (
                <motion.div className="pp-eval-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }}>
                  <EvalForm t={r.t} kind={r.kind} onDone={() => setOpen(null)} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function EvalForm({ t, kind, onDone }: { t: Training; kind: "chaud" | "froid"; onDone: () => void }) {
  const st = useP();
  const act = useAct();
  const prev = st.evals[t.id];
  const qs = kind === "chaud" ? CHAUD : FROID;
  const [notes, setNotes] = useState<number[]>(kind === "chaud" ? prev?.chaud?.notes ?? [0, 0, 0, 0] : prev?.froid?.answers ?? [0, 0, 0]);
  const [comment, setComment] = useState((kind === "chaud" ? prev?.chaud?.comment : prev?.froid?.comment) ?? "");
  const [nps, setNps] = useState<number | null>(prev?.nps ?? null);
  const ready = notes.every((n) => n > 0) && (kind === "froid" || nps != null);
  const avg = notes.reduce((a, b) => a + b, 0) / notes.length;
  const submit = () => {
    act({
      change: (p) => ({ ...p, evals: { ...p.evals, [t.id]: { ...p.evals[t.id], ...(kind === "chaud" ? { chaud: { at: Date.now(), notes, comment }, nps: nps ?? undefined } : { froid: { at: Date.now(), answers: notes, comment } }) } } }),
      log: `Évaluation ${kind === "chaud" ? "à chaud" : "à froid (J+30)"} · ${t.title} · Camille Martin : ${avg.toFixed(1).replace(".", ",")}/5${kind === "chaud" && nps != null ? ` · recommandation ${nps}/10` : ""}`,
      href: "#admin-qualiopi", toast: "Merci, votre évaluation est envoyée",
      notif: { title: "Évaluation reçue", text: `${t.title} · ${kind === "chaud" ? "à chaud" : "à froid"}. Merci pour votre retour.`, href: "#participant-evaluations", kind: "info" },
    });
    onDone();
  };
  return (
    <div className="pp-eval-form">
      {qs.map((q, k) => (
        <div key={q} className="pp-eval-q"><span>{q}</span><Stars value={notes[k]} label={q} onChange={(v) => { const n = [...notes]; n[k] = v; setNotes(n); }} /></div>
      ))}
      {kind === "chaud" && (
        <div className="pp-nps">
          <span className="lbl">Recommanderiez-vous cette formation à une ou un collègue ?</span>
          <div className="pp-nps-scale" role="radiogroup" aria-label="Note de recommandation, de 0 à 10">
            {Array.from({ length: 11 }, (_, v) => (
              <motion.button key={v} type="button" role="radio" aria-checked={nps === v} className={(nps === v ? "on " : "") + (v >= 9 ? "pro" : v >= 7 ? "pas" : "det")} onClick={() => setNps(v)} whileTap={{ scale: 0.9 }}>{v}</motion.button>
            ))}
          </div>
          <div className="pp-nps-ends"><span>Pas du tout</span><span>Sans hésiter</span></div>
        </div>
      )}
      <label className="pp-fgroup"><span className="lbl">{kind === "chaud" ? "Un mot pour la formatrice (facultatif)" : "Un exemple concret de ce que vous avez appliqué"}</span><textarea className="pp-textarea" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      <div className="row"><button type="button" className="btn solid small" disabled={!ready} onClick={submit}><span>{(kind === "chaud" ? prev?.chaud : prev?.froid) ? "Mettre à jour" : "Envoyer"}</span><Picto name="coche" size={16} /></button>{!ready && <span className="muted small">Toutes les notes sont nécessaires.</span>}</div>
    </div>
  );
}
