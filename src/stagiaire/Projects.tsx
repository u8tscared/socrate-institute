import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { Button, Modal, Tag, Tabs, ease } from "../components/UI";
import { Jauge, Picto } from "../design";
import { CLIENTS, clientName } from "../lib/office";
import { useStore } from "../lib/store";
import { COLS, MILESTONES, fullName, type Card, type Col, type Member } from "./data";
import { Block, Portal, Tick } from "./kit";
import { addDays, csv, daysBetween, download, frShort, todayIso, uid, useMember } from "./state";

/* Mes missions : un kanban personnel (livrables, échéances, lien vers le projet) et le rétroplanning. */

const blank = (): Card => ({ id: "c" + uid(), title: "", client: "socrate", col: "afaire", start: todayIso(), due: addDays(todayIso(), 7), deliverables: [] });

export default function Projects({ me }: { me: Member }) {
  const { log, notify } = useStore();
  const [m, set] = useMember(me.id);
  const [view, setView] = useState<"kanban" | "retro">("kanban");
  const [edit, setEdit] = useState<Card | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<Col | null>(null);
  const name = fullName(me);
  const today = todayIso();

  const move = (c: Card, col: Col) => {
    if (c.col === col) return;
    set((x) => ({ ...x, cards: x.cards.map((k) => (k.id === c.id ? { ...k, col } : k)) }));
    if (col === "relecture") { log("stagiaire", `${name} soumet « ${c.title} » à la relecture de Pauline`, "#stagiaire-missions"); notify("Envoyé en relecture : Pauline est prévenue."); }
    else if (col === "livre") { log("stagiaire", `${name} a livré « ${c.title} » (${clientName(c.client)})`, "#stagiaire-missions"); notify("Mission livrée. Bravo."); }
    else notify(`Déplacée dans « ${COLS.find((x) => x.id === col)!.label} ».`);
  };
  const save = (c: Card) => {
    if (c.title.trim().length < 3) return;
    const exists = m.cards.some((k) => k.id === c.id);
    set((x) => ({ ...x, cards: exists ? x.cards.map((k) => (k.id === c.id ? c : k)) : [c, ...x.cards] }));
    if (!exists) log("stagiaire", `${name} a ouvert une mission : « ${c.title} »`, "#stagiaire-missions");
    notify(exists ? "Mission enregistrée." : "Mission ajoutée à votre tableau.");
    setEdit(null);
  };
  const remove = (c: Card) => { set((x) => ({ ...x, cards: x.cards.filter((k) => k.id !== c.id) })); setEdit(null); notify("Mission retirée."); };
  const toggleDel = (c: Card, id: string) => {
    const deliverables = c.deliverables.map((d) => (d.id === id ? { ...d, done: !d.done } : d));
    set((x) => ({ ...x, cards: x.cards.map((k) => (k.id === c.id ? { ...k, deliverables } : k)) }));
    if (deliverables.every((d) => d.done) && deliverables.length) notify("Tous les livrables sont prêts : envoyez en relecture.");
  };

  return (
    <>
      <PageHead eyebrow="Ce que vous menez, et pour quand" title={<Lettrine>Mes missions</Lettrine>}>
        <Button variant="ghost" onClick={() => setEdit(blank())} icon={<Picto name="plus" size={16} />}>Nouvelle mission</Button>
      </PageHead>
      <div className="st-tabs"><Tabs value={view} onChange={(v) => setView(v as "kanban" | "retro")} layoutId="st-proj" items={[{ id: "kanban", label: "Tableau" }, { id: "retro", label: "Rétroplanning" }]} /></div>

      {view === "kanban" ? (
        <div className="st-kanban" role="list">
          {COLS.map((col) => {
            const list = m.cards.filter((c) => c.col === col.id);
            return (
              <section key={col.id} className={"st-kcol" + (over === col.id ? " over" : "")} aria-label={col.label}
                onDragOver={(e) => { e.preventDefault(); setOver(col.id); }} onDragLeave={() => setOver(null)}
                onDrop={() => { const c = m.cards.find((k) => k.id === drag); if (c) move(c, col.id); setDrag(null); setOver(null); }}>
                <header><b>{col.label}</b><span>{list.length}</span></header>
                <AnimatePresence initial={false}>
                  {list.map((c) => {
                    const done = c.deliverables.filter((d) => d.done).length;
                    const left = daysBetween(today, c.due);
                    const ci = COLS.findIndex((x) => x.id === c.col);
                    return (
                      <motion.article key={c.id} layout layoutId={"card-" + c.id} className="st-kcard" draggable
                        onDragStartCapture={() => setDrag(c.id)} onDragEndCapture={() => setDrag(null)}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.45, ease }}>
                        <button type="button" className="st-kcard-open" onClick={() => setEdit(structuredClone(c))}>
                          <span className="eyebrow">{clientName(c.client)}</span>
                          <b>{c.title}</b>
                        </button>
                        {c.deliverables.length > 0 && <div className="st-kcard-j"><Jauge value={done} max={c.deliverables.length} /><span className="muted small">{done}/{c.deliverables.length} livrables</span></div>}
                        <div className="st-kcard-f">
                          {c.col === "livre" ? <Tag tone="ok">Livré</Tag> : c.col === "relecture" ? <Tag tone="wait">Chez Pauline</Tag> : <Tag tone={left < 0 ? "dark" : left <= 3 ? "latte" : "neutral"}>{left < 0 ? `En retard de ${-left} j` : left === 0 ? "Aujourd'hui" : "Pour le " + frShort(c.due)}</Tag>}
                          <span className="st-kcard-mv">
                            <button type="button" aria-label="Colonne précédente" disabled={ci === 0} onClick={() => move(c, COLS[ci - 1].id)}><Picto name="fleche" size={16} className="flip" /></button>
                            <button type="button" aria-label="Colonne suivante" disabled={ci === COLS.length - 1} onClick={() => move(c, COLS[ci + 1].id)}><Picto name="fleche" size={16} /></button>
                          </span>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
                {list.length === 0 && <p className="st-kempty">Glissez une mission ici</p>}
              </section>
            );
          })}
        </div>
      ) : <Retro cards={m.cards} me={me} onOpen={(c) => setEdit(structuredClone(c))} />}

      <Portal><Modal open={!!edit} onClose={() => setEdit(null)} label="Mission">
        {edit && <CardForm c={edit} onChange={setEdit} onSave={save} onRemove={m.cards.some((k) => k.id === edit.id) ? () => remove(edit) : undefined} onToggle={(id) => { toggleDel(edit, id); setEdit({ ...edit, deliverables: edit.deliverables.map((d) => (d.id === id ? { ...d, done: !d.done } : d)) }); }} />}
      </Modal></Portal>
    </>
  );
}

function CardForm({ c, onChange, onSave, onRemove, onToggle }: { c: Card; onChange: (c: Card) => void; onSave: (c: Card) => void; onRemove?: () => void; onToggle: (id: string) => void }) {
  const [del, setDel] = useState("");
  const set = (p: Partial<Card>) => onChange({ ...c, ...p });
  return (
    <form className="modal-form st-form" onSubmit={(e) => { e.preventDefault(); onSave(c); }}>
      <span className="eyebrow">{onRemove ? "Mission" : "Nouvelle mission"}</span>
      <label className="st-f">Intitulé<input value={c.title} onChange={(e) => set({ title: e.target.value })} placeholder="Ex. Support à la charte d'une Maison" autoFocus /></label>
      <div className="st-f2">
        <label className="st-f">Projet<select value={c.client} onChange={(e) => set({ client: e.target.value })}><option value="socrate">Socrate Institute (interne)</option>{CLIENTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label className="st-f">Colonne<select value={c.col} onChange={(e) => set({ col: e.target.value as Col })}>{COLS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
      </div>
      <div className="st-f2">
        <label className="st-f">Début<input type="date" value={c.start} onChange={(e) => set({ start: e.target.value })} /></label>
        <label className="st-f">Échéance<input type="date" value={c.due} min={c.start} onChange={(e) => set({ due: e.target.value })} /></label>
      </div>
      <div className="lbl">Livrables</div>
      <ul className="st-dels">
        {c.deliverables.map((d) => (
          <li key={d.id}><Tick on={d.done} onClick={() => onToggle(d.id)} label={d.label} size={22} /><span>{d.label}</span><button type="button" className="link small" onClick={() => set({ deliverables: c.deliverables.filter((x) => x.id !== d.id) })}>Retirer</button></li>
        ))}
      </ul>
      <div className="st-add">
        <input value={del} onChange={(e) => setDel(e.target.value)} placeholder="Ajouter un livrable" aria-label="Nouveau livrable" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (del.trim()) { set({ deliverables: [...c.deliverables, { id: uid(), label: del.trim(), done: false }] }); setDel(""); } } }} />
        <button type="button" className="link" disabled={!del.trim()} onClick={() => { set({ deliverables: [...c.deliverables, { id: uid(), label: del.trim(), done: false }] }); setDel(""); }}>Ajouter</button>
      </div>
      <label className="st-f">Note pour Pauline<textarea rows={2} value={c.note ?? ""} onChange={(e) => set({ note: e.target.value })} placeholder="Où en est-on, ce qui bloque…" /></label>
      <div className="row end">
        {c.href && <a className="link" href={c.href}>Voir le projet chez Socrate</a>}
        {onRemove && <button type="button" className="link" onClick={onRemove}>Supprimer</button>}
        <Button type="submit" disabled={c.title.trim().length < 3} icon={<Picto name="coche" size={16} />}>Enregistrer</Button>
      </div>
    </form>
  );
}

/* Le rétroplanning : dix semaines, une barre par mission, les jalons de l'équipe. */
function Retro({ cards, me, onOpen }: { cards: Card[]; me: Member; onOpen: (c: Card) => void }) {
  const { notify } = useStore();
  const t = new Date(todayIso() + "T12:00:00");
  const monday = addDays(todayIso(), -(((t.getDay() + 6) % 7) + 7));
  const N = 70;
  const end = addDays(monday, N);
  const pos = (s: string) => Math.min(100, Math.max(0, (daysBetween(monday, s) / N) * 100));
  const weeks = Array.from({ length: 10 }, (_, k) => addDays(monday, k * 7));
  const rows = [...cards].filter((c) => c.due >= monday && c.start <= end).sort((a, b) => a.start.localeCompare(b.start));
  const marks = MILESTONES.filter((x) => x.date >= monday && x.date <= end);
  const exp = () => {
    download(`Retroplanning - ${fullName(me)}.csv`, csv([["Mission", "Projet", "Début", "Échéance", "Statut", "Livrables faits"], ...cards.map((c) => [c.title, clientName(c.client), c.start, c.due, c.col, `${c.deliverables.filter((d) => d.done).length}/${c.deliverables.length}`]), [], ["Jalon", "", "Date"], ...MILESTONES.map((x) => [x.label, "", x.date])]), "text/csv");
    notify("Rétroplanning exporté (.csv), il s'ouvre dans Excel.");
  };
  return (
    <Block title="Rétroplanning" aside={<button type="button" className="link small" onClick={exp}>Exporter en CSV</button>}>
      <div className="st-retro-scroll">
        <div className="st-retro">
          <div className="st-retro-head"><span />{<div className="st-retro-weeks">{weeks.map((w) => <span key={w}>Sem. du {frShort(w)}</span>)}</div>}</div>
          <div className="st-retro-body">
            <i className="st-retro-today" style={{ left: `calc(200px + (100% - 200px) * ${pos(todayIso()) / 100})` }} aria-hidden="true" />
            {rows.map((c) => (
              <div key={c.id} className="st-retro-row">
                <button type="button" className="st-retro-l" onClick={() => onOpen(c)}><b>{c.title}</b><span className="muted small">{clientName(c.client)}</span></button>
                <div className="st-retro-track">
                  <motion.button type="button" className={"st-bar " + c.col} style={{ left: pos(c.start) + "%", width: Math.max(2, pos(c.due) - pos(c.start)) + "%" }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease }} onClick={() => onOpen(c)} aria-label={`${c.title}, du ${frShort(c.start)} au ${frShort(c.due)}`}>
                    <span>{frShort(c.due)}</span>
                  </motion.button>
                </div>
              </div>
            ))}
            <div className="st-retro-row ms">
              <div className="st-retro-l"><b>Jalons de l'équipe</b><span className="muted small">Sessions, points, fermetures</span></div>
              <div className="st-retro-track">{marks.map((x, i) => <span key={x.date} className="st-ms" style={{ left: pos(x.date) + "%" }} title={`${frShort(x.date)} · ${x.label}`}><i /><em>{i + 1}</em></span>)}</div>
            </div>
          </div>
        </div>
      </div>
      <ol className="st-ms-list">{marks.map((x, i) => <li key={x.date}><span>{i + 1}</span><b>{frShort(x.date)}</b> {x.label}</li>)}</ol>
      <div className="st-legend">{COLS.map((c) => <span key={c.id}><i className={"st-bar-k " + c.id} />{c.label}</span>)}<span><i className="st-ms-k" />Jalon</span></div>
    </Block>
  );
}
