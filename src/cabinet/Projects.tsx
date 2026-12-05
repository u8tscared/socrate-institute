import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Modal, Tabs, Tag, ease } from "../components/UI";
import { Anneau } from "../design";
import { BILL_LABEL, STATE_LABEL, STATE_TONE, eur, frDate, type BillState } from "../lib/office";
import { useStore } from "../lib/store";
import { del, ins, upd } from "../lib/supa";
import { KIND_LABEL, PCOLS, PSTATUS, logo, longDate, type Ctx, type Row } from "./core";

/* Le book des projets : un kanban qu'on déplace, une fiche par projet avec son parcours Qualiopi. */
export function Projects({ ctx }: { ctx: Ctx }) {
  const { notify } = useStore();
  const { d, patch, reload } = ctx;
  const [open, setOpen] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [kind, setKind] = useState("tout");
  const [n, setN] = useState({ client_id: "", title: "", kind: "formation" });
  const list = d.projects.filter((p) => kind === "tout" || p.kind === kind);
  const move = async (id: string, status: string) => {
    const p = d.projects.find((x) => x.id === id);
    if (!p || p.status === status) return;
    patch("projects", id, { status });
    if (!(await upd("projects", { id }, { status }))) { notify("Déplacement refusé."); reload(); } else notify(`${p.title} : ${PSTATUS[status].toLowerCase()}.`);
  };
  const add = async () => {
    const r = await ins("projects", { ...n, status: "prospect" });
    if (!r) return notify("Le projet n'a pas pu être créé.");
    setN({ ...n, title: "" }); await reload(); notify("Projet créé dans « Prospect ».");
  };
  const cur = open ? d.projects.find((p) => p.id === open) : null;
  return (
    <>
      <PageHead eyebrow={`${d.projects.length} projets · glissez une carte pour la changer de colonne`} title={<Lettrine>Projets</Lettrine>} />
      <div className="cab-tools">
        <Tabs layoutId="cx-pk" value={kind} onChange={setKind} items={[{ id: "tout", label: "Tout" }, { id: "formation", label: "Formations" }, { id: "conseil", label: "Conseil" }]} />
      </div>
      <div className="cx-kanban">
        {PCOLS.map((s) => {
          const ps = list.filter((p) => p.status === s);
          return (
            <div key={s} className={"cx-kcol" + (over === s ? " over" : "")} onDragOver={(e) => { e.preventDefault(); setOver(s); }} onDragLeave={() => setOver(null)}
              onDrop={(e) => { e.preventDefault(); setOver(null); move(e.dataTransfer.getData("text/plain"), s); }}>
              <div className="kcol-head"><span>{PSTATUS[s]}</span><span>{ps.length}</span></div>
              <AnimatePresence>
                {ps.map((p, i) => { const c = d.clients.find((x) => x.id === p.client_id); const sess = d.sessions.filter((x) => x.project_id === p.id).length; return (
                  <motion.button layout layoutId={"pj-" + p.id} type="button" key={p.id} className="deal cx-deal" draggable onDragStart={(e: any) => e.dataTransfer.setData("text/plain", p.id)} onClick={() => setOpen(p.id)}
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.6, ease }} whileHover={{ y: -4 }}>
                    <span className="deal-house">{c?.website && <img src={logo(c.website)} alt="" />}{c?.name ?? "Sans Maison"}</span>
                    <b>{p.title}</b>
                    <span>{KIND_LABEL[p.kind] ?? p.kind}{sess ? ` · ${sess} session${sess > 1 ? "s" : ""}` : ""}{p.amount_ht ? " · " + eur(Number(p.amount_ht)) : ""}</span>
                  </motion.button>); })}
              </AnimatePresence>
              {ps.length === 0 && <span className="cx-kempty">Déposez ici</span>}
            </div>
          );
        })}
      </div>
      <div className="cx-add cx-gap">
        <select value={n.client_id} onChange={(e) => setN({ ...n, client_id: e.target.value })}><option value="">Maison…</option>{[...d.clients].sort((a, b) => a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <input placeholder="Intitulé du projet" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} />
        <select value={n.kind} onChange={(e) => setN({ ...n, kind: e.target.value })}>{Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <Button disabled={!n.client_id || !n.title.trim()} onClick={add} icon={<Glyph.plus />}>Nouveau projet</Button>
      </div>
      <Modal open={!!cur} onClose={() => setOpen(null)} label="Projet">{cur && <ProjectSheet ctx={ctx} p={cur} move={move} />}</Modal>
    </>
  );
}

export function ProjectSheet({ ctx, p, move }: { ctx: Ctx; p: Row; move: (id: string, s: string) => void }) {
  const { notify } = useStore();
  const { d, reload } = ctx;
  const [t, setT] = useState("fiche");
  const c = d.clients.find((x) => x.id === p.client_id);
  const [f, setF] = useState({ start_date: p.start_date ?? "", end_date: p.end_date ?? "", seats: p.seats ?? "", amount_ht: p.amount_ht ?? "", notes: p.notes ?? "" });
  const sess = d.sessions.filter((s) => s.project_id === p.id).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const bills = d.bills.filter((b) => b.project_id === p.id || (!b.project_id && b.client_id === p.client_id)).sort((a, b) => (b.issued_on ?? "").localeCompare(a.issued_on ?? ""));
  const steps = [...d.qualiopi_steps].sort((a, b) => a.sort - b.sort);
  const checks = d.project_checks.filter((x) => x.project_id === p.id);
  const save = async () => {
    const ok = await upd("projects", { id: p.id }, { start_date: f.start_date || null, end_date: f.end_date || null, seats: f.seats === "" ? null : Number(f.seats), amount_ht: f.amount_ht === "" ? null : Number(f.amount_ht), notes: f.notes });
    if (!ok) return notify("Modification refusée.");
    await reload(); notify("Projet enregistré.");
  };
  const check = async (s: Row) => {
    const on = checks.some((x) => x.step_id === s.id);
    const ok = on ? await del("project_checks", { project_id: p.id, step_id: s.id }) : !!(await ins("project_checks", { project_id: p.id, step_id: s.id, done_by: (d.me?.email ?? "").split("@")[0] }));
    if (!ok) return notify("Modification refusée.");
    await reload();
  };
  const phases = [...new Set(steps.map((s) => s.phase))];
  return (
    <div className="cx-sheet">
      <div className="house-hero">
        <span className="site-logo">{c?.website ? <img src={logo(c.website)} alt="" /> : <b>{c?.name?.charAt(0) ?? "?"}</b>}</span>
        <div><div className="eyebrow">{c?.name} · {KIND_LABEL[p.kind] ?? p.kind}</div><h2>{p.title}</h2></div>
      </div>
      <div className="chips">{Object.entries(PSTATUS).map(([k, v]) => <button key={k} type="button" className={"chip" + (p.status === k ? " on" : "")} onClick={() => move(p.id, k)}>{v}</button>)}</div>
      <div className="cx-tabs-wrap"><Tabs layoutId="cx-ps" value={t} onChange={setT} items={[{ id: "fiche", label: "Fiche" }, { id: "qualiopi", label: `Parcours Qualiopi ${checks.length}/${steps.length}` }, { id: "sessions", label: `Sessions ${sess.length}` }, { id: "pieces", label: `Devis et factures ${bills.length}` }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }} className="house-body">
          {t === "fiche" && (
            <>
              <div className="row3 four">
                <label className="mini-field">Début<input type="date" value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} /></label>
                <label className="mini-field">Fin<input type="date" value={f.end_date} onChange={(e) => setF({ ...f, end_date: e.target.value })} /></label>
                <label className="mini-field">Places<input type="number" value={f.seats} onChange={(e) => setF({ ...f, seats: e.target.value })} /></label>
                <label className="mini-field">Montant HT<input type="number" value={f.amount_ht} onChange={(e) => setF({ ...f, amount_ht: e.target.value })} /></label>
              </div>
              <label className="mini-field">Notes<textarea rows={8} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
              <div className="row end"><Button onClick={save} icon={<Glyph.check />}>Enregistrer</Button></div>
            </>
          )}
          {t === "qualiopi" && (
            <div className="cx-qpath">
              <div className="cx-qpath-ring"><Anneau value={steps.length ? (checks.length / steps.length) * 100 : 0} size={110} label="Parcours Qualiopi" /><p className="muted small">Chaque étape cochée est une preuve prête pour l'audit.</p></div>
              <div>
                {phases.map((ph) => (
                  <div key={ph} className="cx-qphase">
                    <div className="lbl">{ph} · {steps.find((s) => s.phase === ph)?.timing}</div>
                    <ul className="cx-checks">
                      {steps.filter((s) => s.phase === ph).map((s) => { const on = checks.find((x) => x.step_id === s.id); return (
                        <li key={s.id} className={on ? "on" : ""}>
                          <button type="button" className="cx-box" aria-pressed={!!on} onClick={() => check(s)} aria-label={s.step}>
                            <svg viewBox="0 0 20 20" aria-hidden="true"><motion.path d="M5 10.5l3.2 3.2L15 6.5" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.4, ease }} /></svg>
                          </button>
                          <div><b>{s.step}</b><span>Preuve : {s.proof}{on ? ` · fait le ${longDate(on.done_at)}${on.done_by ? " par " + on.done_by : ""}` : ""}</span></div>
                        </li>); })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
          {t === "sessions" && (
            <ul className="paper-list">
              {sess.map((s) => <li key={s.id}><Glyph.sessions /><div><b>{s.topic}</b><span>{longDate(s.starts_at)} · {s.place || "lieu à préciser"}</span></div><span /></li>)}
              {sess.length === 0 && <li><span /><div><b>Aucune session</b><span>Ajoutez-en depuis le calendrier.</span></div></li>}
            </ul>
          )}
          {t === "pieces" && (
            <ul className="paper-list">
              {bills.map((b) => <li key={b.id}><Glyph.documents /><div><b>{BILL_LABEL[b.kind as keyof typeof BILL_LABEL]} {b.num}</b><span>{b.title} · {frDate(b.issued_on)}</span></div><em className="num">{eur(Number(b.total_ht))}</em><Tag tone={STATE_TONE[b.state as BillState]}>{STATE_LABEL[b.state as BillState]}</Tag></li>)}
              {bills.length === 0 && <li><span /><div><b>Aucune pièce</b><span>Les devis et factures de la Maison apparaissent ici.</span></div></li>}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
