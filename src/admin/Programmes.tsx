import { AnimatePresence, Reorder, motion, useDragControls } from "motion/react";
import { useEffect, useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Tag, ease } from "../components/UI";
import { Picto, type PictoName } from "../design/pictos";
import { clientName } from "../lib/office";
import { useStore } from "../lib/store";
import { KIND_LABEL, MOD_LIBRARY, hm, parseHm, type ModKind, type Module, type Programme } from "./data";
import { DocProgramme } from "./print";
import { phase, setAdmin, useAdmin } from "./state";
import { showPrint } from "./ui";

/* Ingénierie pédagogique : composer un programme module par module, au glisser-déposer,
   avec l'horaire recalculé en direct et une fiche programme imprimable. */

const KIND_PICTO: Record<ModKind, PictoName> = { accueil: "flacon", apport: "formation", atelier: "comite", quiz: "quiz", pause: "sablier", repas: "cadeau", visite: "maison", bilan: "laurier" };
const nid = () => "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

function Row({ m, from, to, onChange, onRemove, onMove, days }: { m: Module; from: string; to: string; onChange: (p: Partial<Module>) => void; onRemove: () => void; onMove: (d: number) => void; days: number }) {
  const ctl = useDragControls();
  const [open, setOpen] = useState(false);
  return (
    <Reorder.Item value={m} dragListener={false} dragControls={ctl} className={"ad-mod k-" + m.kind} transition={{ duration: 0.4, ease }} whileDrag={{ scale: 1.02, boxShadow: "0 18px 40px rgba(37,37,37,.12)" }}>
      <button type="button" className="ad-grip" onPointerDown={(e) => ctl.start(e)} aria-label={`Déplacer « ${m.title} »`}><svg viewBox="0 0 12 20" width="10" height="18" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="4" r="1.3" /><circle cx="9" cy="4" r="1.3" /><circle cx="3" cy="10" r="1.3" /><circle cx="9" cy="10" r="1.3" /><circle cx="3" cy="16" r="1.3" /><circle cx="9" cy="16" r="1.3" /></g></svg></button>
      <time>{from}<span>{to}</span></time>
      <span className="ad-mod-ic"><Picto name={KIND_PICTO[m.kind]} size={24} /></span>
      <div className="ad-mod-main">
        <input value={m.title} onChange={(e) => onChange({ title: e.target.value })} aria-label="Titre du module" />
        <AnimatePresence initial={false}>{open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }} className="ad-mod-more">
            <textarea value={m.detail} onChange={(e) => onChange({ detail: e.target.value })} aria-label="Détail" rows={2} />
            <div className="row">
              <select value={m.kind} onChange={(e) => onChange({ kind: e.target.value as ModKind })} aria-label="Type">{Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              {days > 1 && <select value="" onChange={(e) => e.target.value && onMove(+e.target.value)} aria-label="Déplacer vers un autre jour"><option value="">Déplacer vers…</option>{Array.from({ length: days }, (_, d) => <option key={d} value={d}>Jour {d + 1}</option>)}</select>}
              <button type="button" className="link" onClick={onRemove}>Retirer</button>
            </div>
          </motion.div>
        )}</AnimatePresence>
        {!open && <span className="muted small">{m.detail}</span>}
      </div>
      <label className="ad-min"><input type="number" min={5} max={240} step={5} value={m.minutes} onChange={(e) => onChange({ minutes: Math.max(5, +e.target.value || 5) })} aria-label="Durée en minutes" /><span>min</span></label>
      <button type="button" className="icon-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Détails"><Glyph.plus /></button>
    </Reorder.Item>
  );
}

export function Programmes() {
  const { programmes, trainings, trainers, clock } = useAdmin();
  const { log, notify } = useStore();
  const [pid, setPid] = useState(() => { try { const x = localStorage.getItem("socrate-admin-prog"); if (x) { localStorage.removeItem("socrate-admin-prog"); return x; } } catch {} return "prog-culture-luxe"; });
  const p = programmes.find((x) => x.id === pid) ?? programmes[0];
  const [day, setDay] = useState(0);
  useEffect(() => setDay(0), [pid]);
  const d = Math.min(day, p.days.length - 1);
  const save = (f: (p: Programme) => Programme) => setAdmin((s) => ({ ...s, programmes: s.programmes.map((x) => (x.id === p.id ? { ...f(x), updated: Date.now() } : x)) }));
  const setList = (list: Module[]) => save((x) => ({ ...x, days: x.days.map((l, k) => (k === d ? list : l)) }));
  let t = parseHm(p.start);
  const rows = p.days[d].map((m) => { const a = t; t += m.minutes; return { m, from: hm(a), to: hm(t) }; });
  const end = hm(t);
  const effective = p.days.reduce((s, l) => s + l.filter((m) => m.kind !== "repas" && m.kind !== "pause").reduce((x, m) => x + m.minutes, 0), 0);
  const mix = Object.keys(KIND_LABEL).map((k) => ({ k: k as ModKind, v: p.days.flat().filter((m) => m.kind === k).reduce((s, m) => s + m.minutes, 0) })).filter((x) => x.v);
  const mixTotal = mix.reduce((s, x) => s + x.v, 0);
  const users = trainings.filter((x) => x.programmeId === p.id && phase(x, clock) !== "passee");
  const late = t > 18 * 60;
  return (
    <>
      <PageHead eyebrow="Ingénierie pédagogique" title={<Lettrine>Programmes</Lettrine>}>
        <Button variant="ghost" onClick={() => { showPrint(`Fiche programme · ${p.title}`, <DocProgramme p={p} trainers={trainers} />); log("admin", `Fiche programme imprimée : ${p.title}`, "#admin-programmes"); }} icon={<Glyph.documents />}>Fiche programme PDF</Button>
        <Button onClick={() => { save((x) => ({ ...x, days: [...x.days, [{ id: nid(), title: "Café d'accueil", minutes: 30, kind: "accueil", detail: "Accueil." }]] })); setDay(p.days.length); notify("Journée ajoutée."); }} icon={<Glyph.plus />}>Ajouter une journée</Button>
      </PageHead>
      <div className="ad-prog-top">
        <label className="ad-l">Programme<select value={p.id} onChange={(e) => setPid(e.target.value)}>{programmes.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
        <label className="ad-l">Début<input value={p.start} onChange={(e) => save((x) => ({ ...x, start: e.target.value }))} /></label>
        <div className="ad-prog-stats"><span><b>{p.days.length}</b> j</span><span><b>{Math.round(effective / 60 * 10) / 10}</b> h effectives</span><span className={late ? "late" : ""}>fin à <b>{end}</b></span></div>
      </div>
      <div className="ad-mix" aria-label="Répartition pédagogique">{mix.map((x) => <motion.i key={x.k} layout className={"k-" + x.k} style={{ flexGrow: x.v }} title={`${KIND_LABEL[x.k]} : ${Math.round((x.v / mixTotal) * 100)} %`} transition={{ duration: 0.6, ease }}><span>{KIND_LABEL[x.k]} {Math.round((x.v / mixTotal) * 100)} %</span></motion.i>)}</div>
      <div className="ad-prog">
        <div>
          <div className="ad-filter ad-scrollx">
            <div className="ad-seg">{p.days.map((_, k) => <button key={k} type="button" className={k === d ? "on" : ""} onClick={() => setDay(k)}>Jour {k + 1}</button>)}</div>
            {p.days.length > 1 && <button type="button" className="link" onClick={() => { save((x) => ({ ...x, days: x.days.filter((_, k) => k !== d) })); setDay(0); notify(`Jour ${d + 1} retiré.`); }}>Retirer ce jour</button>}
          </div>
          <Reorder.Group axis="y" values={p.days[d]} onReorder={setList} className="ad-mods">
            {rows.map(({ m, from, to }) => (
              <Row key={m.id} m={m} from={from} to={to} days={p.days.length}
                onChange={(patch) => setList(p.days[d].map((x) => (x.id === m.id ? { ...x, ...patch } : x)))}
                onRemove={() => setList(p.days[d].filter((x) => x.id !== m.id))}
                onMove={(k) => { if (k === d) return; save((x) => ({ ...x, days: x.days.map((l, j) => (j === d ? l.filter((y) => y.id !== m.id) : j === k ? [...l, m] : l)) })); notify(`« ${m.title} » déplacé au jour ${k + 1}.`); }} />
            ))}
          </Reorder.Group>
          {late && <p className="ad-warn">La journée finit après 18h00 : raccourcissez un module ou déplacez-le.</p>}
        </div>
        <aside className="ad-lib">
          <div className="lbl">Bibliothèque de modules</div>
          <p className="muted small">Touchez pour ajouter à la fin du jour {d + 1}, puis glissez par la poignée.</p>
          {MOD_LIBRARY.map((m) => (
            <button key={m.title} type="button" className="ad-lib-item" onClick={() => { setList([...p.days[d], { ...m, id: nid() }]); notify(`« ${m.title} » ajouté.`); }}>
              <Picto name={KIND_PICTO[m.kind]} size={22} /><span><b>{m.title}</b><em>{KIND_LABEL[m.kind]} · {m.minutes} min</em></span><Glyph.plus />
            </button>
          ))}
          {users.length > 0 && <div className="ad-lib-users"><div className="lbl">Utilisé par</div>{users.map((x) => <a key={x.id} href={"#admin-session-" + x.id} className="link">{x.title} · {clientName(x.client)}</a>)}<Tag tone="latte">Mise à jour en direct dans les fiches</Tag></div>}
        </aside>
      </div>
    </>
  );
}
