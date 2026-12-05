import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Modal, Reveal, Tabs, Tag, ease } from "../components/UI";
import { Anneau, Cartouche, Compteur } from "../design";
import { useStore } from "../lib/store";
import { ins, upd } from "../lib/supa";
import { QCRIT, QORDER, QSTATE, csv, download, longDate, type Ctx, type Row } from "./core";

/* Qualiopi : les indicateurs réels, le statut de chaque preuve, le processus et son suivi par projet. */
export function Qualiopi({ ctx }: { ctx: Ctx }) {
  const { notify } = useStore();
  const { d, patch, reload } = ctx;
  const [t, setT] = useState("preuves");
  const [f, setF] = useState("tout");
  const [open, setOpen] = useState<string | null>(null);
  const [n, setN] = useState({ criterion: "1", title: "" });
  const items = d.qualiopi_items;
  const ready = items.filter((x) => x.state === "pret").length;
  const crits = [...new Set(items.map((x) => x.criterion as number))].sort((a, b) => a - b);
  const steps = [...d.qualiopi_steps].sort((a, b) => a.sort - b.sort);
  const owner = (id?: string) => d.team_members.find((m) => m.id === id);
  const cur = open ? items.find((x) => x.id === open) : null;
  const setItem = async (x: Row, v: Row) => {
    const vv = { ...v, updated_at: new Date().toISOString() };
    patch("qualiopi_items", x.id, vv);
    if (!(await upd("qualiopi_items", { id: x.id }, vv))) { notify("Modification refusée."); reload(); }
  };
  const add = async () => {
    const c = Number(n.criterion);
    const r = await ins("qualiopi_items", { criterion: c, title: n.title, state: "a-faire", sort: items.filter((x) => x.criterion === c).length + 1 });
    if (!r) return notify("La preuve n'a pas pu être ajoutée.");
    setN({ ...n, title: "" }); await reload(); notify("Preuve ajoutée.");
  };
  const exportCsv = () => download("qualiopi-preuves.csv", csv([["Critère", "Intitulé", "Preuve", "Statut", "Responsable", "Note", "Mise à jour"], ...[...items].sort((a, b) => a.criterion - b.criterion || a.sort - b.sort).map((x) => [x.criterion, QCRIT[x.criterion] ?? "", x.title, QSTATE[x.state]?.label, owner(x.owner_id)?.first ?? "", x.note ?? "", x.updated_at?.slice(0, 10)])]));
  const projects = d.projects.filter((p) => !["perdu", "prospect"].includes(p.status));
  return (
    <>
      <PageHead eyebrow={`${items.length} preuves · ${steps.length} étapes de processus`} title={<Lettrine>Qualiopi</Lettrine>}>
        <Button variant="ghost" onClick={exportCsv} icon={<Glyph.upload />}>Exporter le dossier</Button>
      </PageHead>
      <div className="cx-qtop">
        <Reveal className="card cx-qscore">
          <Anneau value={items.length ? (ready / items.length) * 100 : 0} size={150} label="Preuves prêtes" />
          <div>
            <Cartouche tone="latte">Prêt pour l'audit</Cartouche>
            <p className="cx-qbig"><Compteur to={ready} /> <span>preuves prêtes sur {items.length}</span></p>
            <div className="cx-qstates">{QORDER.map((s) => { const k = items.filter((x) => x.state === s).length; return <button key={s} type="button" className={"chip" + (f === s ? " on" : "")} onClick={() => setF(f === s ? "tout" : s)}>{QSTATE[s].label} · {k}</button>; })}</div>
          </div>
        </Reveal>
        <Reveal className="card cx-qcrit" delay={0.08}>
          <div className="lbl">Indicateurs par critère</div>
          {crits.map((c, i) => { const l = items.filter((x) => x.criterion === c); const r = l.filter((x) => x.state === "pret").length; return (
            <a key={c} href={"#q-c" + c} className="cx-qc-row" onClick={() => setT("preuves")}>
              <span className="cx-qc-n">{c === 0 ? "—" : c}</span><span>{QCRIT[c] ?? "Critère " + c}</span>
              <span className="cx-qc-bar">{l.map((x) => <i key={x.id} className={"q-" + x.state} />)}</span>
              <motion.em initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.05 }}>{r}/{l.length}</motion.em>
            </a>); })}
        </Reveal>
      </div>
      <div className="cx-tabs-wrap"><Tabs layoutId="cx-qt" value={t} onChange={setT} items={[{ id: "preuves", label: "Dossier et preuves" }, { id: "processus", label: "Processus" }, { id: "projets", label: "Suivi par projet" }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }} className="cx-pane">
          {t === "preuves" && (
            <>
              {crits.map((c) => { const l = items.filter((x) => x.criterion === c && (f === "tout" || x.state === f)).sort((a, b) => a.sort - b.sort); if (!l.length) return null; return (
                <div key={c} id={"q-c" + c} className="cx-qblock">
                  <div className="cx-qblock-head"><span className="cx-qc-n big">{c === 0 ? "—" : c}</span><h3>{QCRIT[c] ?? "Critère " + c}</h3></div>
                  <ul className="cx-proofs">
                    {l.map((x) => (
                      <li key={x.id}>
                        <button type="button" onClick={() => setOpen(x.id)}>
                          <i className={"q-dot q-" + x.state} />
                          <div><b>{x.title}</b><span>{[owner(x.owner_id)?.first, x.note].filter(Boolean).join(" · ") || "Sans responsable"}</span></div>
                          <Tag tone={QSTATE[x.state]?.tone}>{QSTATE[x.state]?.label}</Tag>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>); })}
              <div className="cx-add">
                <select value={n.criterion} onChange={(e) => setN({ ...n, criterion: e.target.value })}>{Object.entries(QCRIT).map(([k, v]) => <option key={k} value={k}>{k === "0" ? "Général" : "Critère " + k} · {v}</option>)}</select>
                <input placeholder="Nouvelle preuve" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} />
                <Button disabled={!n.title.trim()} onClick={add} icon={<Glyph.plus />}>Ajouter</Button>
              </div>
            </>
          )}
          {t === "processus" && (
            <ol className="cx-process">
              {steps.map((s, i) => (
                <motion.li key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.04, duration: 0.6, ease }}>
                  <span className="cx-process-n">{String(i + 1).padStart(2, "0")}</span>
                  <div><span className="eyebrow">{s.phase} · {s.timing}</span><b>{s.step}</b><span className="muted small">Preuve : {s.proof}</span></div>
                </motion.li>
              ))}
            </ol>
          )}
          {t === "projets" && (
            <div className="cx-qprojects">
              {projects.map((p) => { const k = d.project_checks.filter((x) => x.project_id === p.id).length; const c = d.clients.find((x) => x.id === p.client_id); return (
                <div key={p.id} className="cx-qp">
                  <div><b>{p.title}</b><span className="muted small">{c?.name}</span></div>
                  <span className="cx-qc-bar wide">{steps.map((s) => <i key={s.id} className={d.project_checks.some((x) => x.project_id === p.id && x.step_id === s.id) ? "q-pret" : "q-a-verifier"} title={s.step} />)}</span>
                  <em>{k}/{steps.length}</em>
                </div>); })}
              <p className="muted small">Cochez les étapes dans la fiche de chaque projet (onglet Projets).</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <Modal open={!!cur} onClose={() => setOpen(null)} label="Preuve Qualiopi">
        {cur && (
          <div className="cx-proof">
            <div className="eyebrow">{cur.criterion === 0 ? "Pièces générales" : "Critère " + cur.criterion + " · " + QCRIT[cur.criterion]}</div>
            <h2>{cur.title}</h2>
            <div className="lbl">Statut</div>
            <div className="chips">{QORDER.map((s) => <button key={s} type="button" className={"chip" + (cur.state === s ? " on" : "")} onClick={() => setItem(cur, { state: s })}>{QSTATE[s].label}</button>)}</div>
            <div className="lbl">Responsable</div>
            <div className="chips">{d.team_members.filter((m) => m.status === "active").map((m) => <button key={m.id} type="button" className={"chip" + (cur.owner_id === m.id ? " on" : "")} onClick={() => setItem(cur, { owner_id: cur.owner_id === m.id ? null : m.id })}>{m.first}</button>)}</div>
            <NoteField key={cur.id} value={cur.note ?? ""} onSave={(note) => { setItem(cur, { note }); notify("Note enregistrée."); }} />
            <p className="muted small">Mise à jour : {longDate(cur.updated_at)}</p>
          </div>
        )}
      </Modal>
    </>
  );
}

function NoteField({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(value);
  return (
    <>
      <label className="mini-field">Note<textarea rows={3} value={v} onChange={(e) => setV(e.target.value)} placeholder="Où est la pièce, ce qui manque…" /></label>
      <div className="row end"><Button disabled={v === value} onClick={() => onSave(v)} icon={<Glyph.check />}>Enregistrer</Button></div>
    </>
  );
}
