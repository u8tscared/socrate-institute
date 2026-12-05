import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Field, ease } from "../components/UI";
import { Picto, type PictoName } from "../design";
import { download, ics, type IcsEvent } from "./files";
import { uid, useAct, useP, type PState } from "./state";
import { PHead, Panel, fmtDate } from "./ui";

/* Agenda : sessions, échéances, rappels du plan d'action, événements personnels. Export .ics réel. */

export interface AgEvent { id: string; date: string; start?: string; end?: string; title: string; place?: string; kind: "session" | "echeance" | "visio" | "rappel" | "perso" | "podcast"; desc?: string; href?: string }

const SESSION_END = "2027-01-22";
export const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export function allEvents(st: PState): AgEvent[] {
  const fixed: AgEvent[] = [
    { id: "e-froid-story", date: "2026-12-05", title: "Évaluation à froid · Raconter le savoir-faire", kind: "echeance", desc: "Trente jours après la formation du 5 novembre.", href: "#participant-evaluations" },
    { id: "e-cafe", date: "2026-12-10", start: "18:30", end: "19:15", title: "Café d'accueil en visio · Culture Luxe", place: "Classe virtuelle (lien envoyé la veille)", kind: "visio", desc: "Faire connaissance avec le groupe et Pauline avant la formation." },
    { id: "e-podcast", date: "2026-12-17", start: "12:30", end: "13:00", title: "Les Dialogues de Socrate · enregistrement en public", place: "En ligne", kind: "podcast", href: "#participant-bibliotheque" },
    { id: "e-pos", date: "2027-01-14", title: "Date limite · questionnaire de positionnement", kind: "echeance", href: "#participant-parcours-positionnement" },
    { id: "e-j1", date: "2027-01-21", start: "09:30", end: "17:30", title: "Culture Luxe · jour 1", place: "Salon privé, Paris 8e", kind: "session", desc: "L'industrie du luxe, ses Maisons, ses icônes. Tenue de boutique.", href: "#participant-jour" },
    { id: "e-j2", date: "2027-01-22", start: "09:30", end: "17:00", title: "Culture Luxe · jour 2", place: "Salon privé, Paris 8e", kind: "session", desc: "Les sacs icônes, le langage du style, quiz final.", href: "#participant-jour" },
    { id: "e-froid-cl", date: addDays(SESSION_END, 30), title: "Évaluation à froid · Culture Luxe (J+30)", kind: "echeance", href: "#participant-evaluations" },
  ];
  const plan: AgEvent[] = st.plan.filter((p) => p.remind && !p.done).map((p) => ({ id: "plan-" + p.id, date: addDays(SESSION_END, p.horizon), start: "09:00", end: "09:15", title: `Plan d'action J+${p.horizon} · ${p.text}`, kind: "rappel", href: "#participant-parcours" }));
  const perso: AgEvent[] = st.events.map((e) => ({ id: e.id, date: e.date, start: e.time || undefined, end: e.time ? addMin(e.time, 60) : undefined, title: e.title, place: e.place, kind: "perso" }));
  return [...fixed, ...plan, ...perso].sort((a, b) => (a.date + (a.start ?? "")).localeCompare(b.date + (b.start ?? "")));
}
const addMin = (t: string, m: number) => { const [h, mi] = t.split(":").map(Number); const x = h * 60 + mi + m; return `${String(Math.floor(x / 60) % 24).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

export function toIcs(e: AgEvent): IcsEvent {
  const s = new Date(`${e.date}T${e.start ?? "00:00"}:00`), en = new Date(`${e.date}T${e.end ?? e.start ?? "00:00"}:00`);
  return { uid: e.id, start: s, end: en, title: e.title, place: e.place, desc: e.desc, allDay: !e.start, alarmMin: e.kind === "session" ? 60 * 15 : e.start ? 30 : undefined };
}
export const exportIcs = (list: AgEvent[], name: string) => download(name, ics(list.map(toIcs), "Socrate · mon agenda"), "text/calendar;charset=utf-8");

export const KIND: Record<AgEvent["kind"], { label: string; icon: PictoName }> = {
  session: { label: "Session", icon: "formation" }, echeance: { label: "Échéance", icon: "sablier" }, visio: { label: "Visio", icon: "live" },
  rappel: { label: "Rappel", icon: "epingle" }, perso: { label: "Personnel", icon: "plume" }, podcast: { label: "Podcast", icon: "podcast" },
};

const MONTHS = ["2026-12", "2027-01", "2027-02", "2027-03", "2027-04"];
const WD = ["L", "M", "M", "J", "V", "S", "D"];

export default function Agenda() {
  const st = useP();
  const act = useAct();
  const events = useMemo(() => allEvents(st), [st]);
  const [mi, setMi] = useState(() => Math.max(0, MONTHS.indexOf(new Date().toISOString().slice(0, 7))));
  const [sel, setSel] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ title: "", date: "2027-01-20", time: "18:00", place: "" });
  const month = MONTHS[mi];
  const [y, m] = month.split("-").map(Number);
  const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  const today = new Date().toISOString().slice(0, 10);
  const byDay = (d: string) => events.filter((e) => e.date === d);
  const list = sel ? byDay(sel) : events.filter((e) => e.date >= today).slice(0, 8);

  const exportAll = () => {
    exportIcs(events, "socrate-agenda.ics");
    act({ log: `Camille Martin a exporté son agenda Socrate (${events.length} événements, .ics)`, href: "#participant-agenda", toast: `Agenda exporté · ${events.length} événements` });
  };
  const add = () => {
    if (!f.title.trim()) return;
    const e = { id: uid("ev"), date: f.date, time: f.time, title: f.title.trim(), place: f.place.trim() };
    act({ change: (p) => ({ ...p, events: [...p.events, e] }), toast: "Ajouté à votre agenda", notif: { title: "Rappel ajouté", text: `${e.title} · ${fmtDate(e.date + "T12:00", { day: "numeric", month: "long" })}`, href: "#participant-agenda", kind: "rappel" } });
    setAdding(false); setF({ title: "", date: f.date, time: f.time, place: "" });
    const [yy, mm] = e.date.split("-"); const k = MONTHS.indexOf(`${yy}-${mm}`); if (k >= 0) setMi(k); setSel(e.date);
  };
  const remove = (id: string) => act({ change: (p) => ({ ...p, events: p.events.filter((x) => x.id !== id) }), toast: "Événement retiré" });

  return (
    <div className="pp-page">
      <PHead eyebrow="Ce qui vient" title="Agenda" lead="Vos sessions, échéances et rappels, à exporter dans votre calendrier (Apple, Google, Outlook).">
        <button type="button" className="btn ghost small" onClick={() => setAdding((a) => !a)}><span>Ajouter un rappel</span><Picto name="plus" size={16} /></button>
        <button type="button" className="btn solid small" onClick={exportAll}><span>Exporter (.ics)</span><Picto name="telecharger" size={16} /></button>
      </PHead>
      <AnimatePresence>
        {adding && (
          <motion.div className="pp-addev" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease }}>
            <div className="pp-addev-in">
              <Field id="ev-t" label="Intitulé" value={f.title} onChange={(v) => setF({ ...f, title: v })} autoFocus />
              <label className="pp-input"><span>Date</span><input type="date" value={f.date} min="2026-12-01" max="2027-04-30" onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
              <label className="pp-input"><span>Heure</span><input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
              <Field id="ev-p" label="Lieu (facultatif)" value={f.place} onChange={(v) => setF({ ...f, place: v })} />
              <button type="button" className="btn solid small" disabled={!f.title.trim()} onClick={add}><span>Ajouter</span></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="pp-agenda">
        <Panel className="pp-cal" title={<span className="pp-cal-title">{first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</span>} aside={
          <div className="row" style={{ gap: 6 }}>
            <button type="button" className="icon-btn" aria-label="Mois précédent" disabled={mi === 0} onClick={() => { setMi(mi - 1); setSel(null); }}>‹</button>
            <button type="button" className="icon-btn" aria-label="Mois suivant" disabled={mi === MONTHS.length - 1} onClick={() => { setMi(mi + 1); setSel(null); }}>›</button>
          </div>}>
          <div className="pp-cal-grid" role="grid" aria-label="Calendrier">
            {WD.map((d, k) => <span key={k} className="pp-cal-wd">{d}</span>)}
            {Array.from({ length: offset }, (_, k) => <span key={"o" + k} />)}
            {Array.from({ length: days }, (_, k) => {
              const d = `${month}-${String(k + 1).padStart(2, "0")}`;
              const ev = byDay(d);
              return (
                <motion.button key={d} type="button" className={"pp-cal-d" + (d === today ? " today" : "") + (sel === d ? " sel" : "") + (ev.length ? " has" : "") + (ev.some((e) => e.kind === "session") ? " session" : "")}
                  onClick={() => setSel(sel === d ? null : d)} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: k * 0.008, duration: 0.4, ease }} aria-label={`${k + 1}${ev.length ? `, ${ev.length} événement${ev.length > 1 ? "s" : ""}` : ""}`}>
                  {k + 1}
                  {ev.length > 0 && <span className="pp-cal-dots">{ev.slice(0, 3).map((e) => <i key={e.id} className={e.kind} />)}</span>}
                </motion.button>
              );
            })}
          </div>
          <div className="pp-cal-legend">{(["session", "visio", "echeance", "rappel", "perso"] as const).map((k) => <span key={k}><i className={k} />{KIND[k].label}</span>)}</div>
        </Panel>
        <Panel title={sel ? fmtDate(sel + "T12:00", { weekday: "long", day: "numeric", month: "long" }) : "À venir"} aside={sel ? <button className="link small" type="button" onClick={() => setSel(null)}>Tout afficher</button> : null}>
          {list.length === 0 && <p className="muted small">Rien ce jour-là. Un moment pour relire une fiche ?</p>}
          <ul className="pp-evs">
            {list.map((e, k) => (
              <motion.li key={e.id} className={"pp-ev " + e.kind} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.05, duration: 0.5, ease }}>
                <div className="pp-ev-date"><b>{new Date(e.date + "T12:00").getDate()}</b><span>{new Date(e.date + "T12:00").toLocaleDateString("fr-FR", { month: "short" })}</span></div>
                <div className="pp-ev-txt">
                  <span className="pp-ev-kind"><Picto name={KIND[e.kind].icon} size={14} flat /> {KIND[e.kind].label}{e.start ? ` · ${e.start.replace(":", "h")}${e.end ? "–" + e.end.replace(":", "h") : ""}` : " · toute la journée"}</span>
                  {e.href ? <a href={e.href}><b>{e.title}</b></a> : <b>{e.title}</b>}
                  {e.place && <span className="muted small">{e.place}</span>}
                </div>
                <div className="pp-ev-act">
                  <button type="button" className="icon-btn" aria-label={"Exporter " + e.title} title="Exporter (.ics)" onClick={() => { exportIcs([e], `socrate-${e.id}.ics`); act({ log: `Camille Martin a ajouté « ${e.title} » à son calendrier`, href: "#participant-agenda", toast: "Événement exporté (.ics)" }); }}><Picto name="telecharger" size={16} /></button>
                  {e.kind === "perso" && <button type="button" className="icon-btn" aria-label={"Retirer " + e.title} onClick={() => remove(e.id)}>×</button>}
                </div>
              </motion.li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
