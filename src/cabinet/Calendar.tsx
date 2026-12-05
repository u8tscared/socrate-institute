import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Reveal, Tabs, ease } from "../components/UI";
import { ics } from "../lib/office";
import { useStore } from "../lib/store";
import { SUPA_URL, ins } from "../lib/supa";
import { MONTHS, logo, type Ctx, type Row } from "./core";

/* Calendrier : un mois en arcades, l'agenda, l'export .ics et l'abonnement Outlook. */
const parisISO = (day: string, hm: string) => {
  const guess = new Date(`${day}T${hm}:00Z`);
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(guess).map((x) => [x.type, x.value]));
  const asParis = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return new Date(guess.getTime() - (asParis - guess.getTime())).toISOString();
};
const parisLocal = (iso: string) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
};
const parisDay = (iso: string) => parisLocal(iso).slice(0, 10);
const parisTime = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });

export function Calendar({ ctx }: { ctx: Ctx }) {
  const { notify } = useStore();
  const { d, reload } = ctx;
  const [view, setView] = useState("mois");
  const [cursor, setCursor] = useState(() => { const x = new Date(); return new Date(x.getFullYear(), x.getMonth(), 1); });
  const [f, setF] = useState({ project: "", day: "", from: "09:30", to: "17:30", place: "", topic: "" });
  const feed = d.calendar_feeds[0]?.token;
  const url = feed ? `${SUPA_URL}/functions/v1/calendrier?t=${feed}` : "";
  const now = Date.now();
  const rows = [...d.sessions].sort((a, b) => +new Date(a.starts_at) - +new Date(b.starts_at));
  const next = rows.filter((s) => +new Date(s.ends_at) >= now);
  const past = rows.filter((s) => +new Date(s.ends_at) < now).reverse();
  const proj = (id: string) => d.projects.find((p) => p.id === id);
  const house = (id: string) => d.clients.find((c) => c.id === proj(id)?.client_id);
  const plan = d.team_planning;
  const add = async () => {
    if (f.to <= f.from) return notify("L'heure de fin doit suivre l'heure de début.");
    const r = await ins("sessions", { project_id: f.project, starts_at: parisISO(f.day, f.from), ends_at: parisISO(f.day, f.to), place: f.place, topic: f.topic || proj(f.project)?.title });
    if (!r) return notify("L'ajout n'a pas pu être enregistré.");
    setF({ ...f, day: "", topic: "" }); await reload(); notify("Session ajoutée. Elle apparaît dans Outlook à la prochaine synchronisation.");
  };
  const exportIcs = () => { ics(next.map((s) => ({ title: `${s.topic ?? "Session"} · ${house(s.project_id)?.name ?? ""}`, start: parisLocal(s.starts_at), end: parisLocal(s.ends_at), place: s.place ?? "" })), "socrate-sessions.ics"); notify(`${next.length} sessions exportées.`); };

  /* La grille du mois : semaines du lundi au dimanche. */
  const y = cursor.getFullYear(), mo = cursor.getMonth();
  const first = (new Date(y, mo, 1).getDay() + 6) % 7;
  const nDays = new Date(y, mo + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + nDays) / 7) * 7 }, (_, i) => i - first + 1);
  const key = (day: number) => `${y}-${String(mo + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const todayKey = parisDay(new Date().toISOString());

  const Row1 = ({ s, i }: { s: Row; i: number }) => { const dt = new Date(s.starts_at); const c = house(s.project_id); return (
    <Reveal delay={Math.min(i, 8) * 0.04} className="agenda-row">
      <div className="agenda-date"><b>{dt.getDate()}</b><span>{dt.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" })}</span></div>
      <div><b>{s.topic}</b><span className="muted">{c?.name} · {s.place}</span></div>
      <span className="muted">{parisTime(s.starts_at)} – {parisTime(s.ends_at)}</span>
      <span className="site-logo tiny">{c?.website ? <img src={logo(c.website)} alt="" /> : <b>{c?.name?.charAt(0)}</b>}</span>
    </Reveal>); };
  return (
    <>
      <PageHead eyebrow={`${next.length} à venir · ${past.length} passées`} title={<Lettrine>Calendrier</Lettrine>}>
        <Button variant="ghost" onClick={exportIcs} icon={<Glyph.sessions />}>Exporter (.ics)</Button>
      </PageHead>
      <Reveal className="banner cal-sub">
        <Glyph.sessions />
        <div><b>Toutes les formations dans Outlook</b><span>Dans Outlook : Ajouter un calendrier, puis « S'abonner à partir du web », et collez ce lien. Il se met à jour tout seul.</span></div>
        <button type="button" className="link" disabled={!url} onClick={() => { navigator.clipboard?.writeText(url); notify("Lien copié."); }}>Copier le lien</button>
      </Reveal>
      <div className="cab-tools"><Tabs layoutId="cx-cv" value={view} onChange={setView} items={[{ id: "mois", label: "Mois" }, { id: "agenda", label: "Agenda" }]} /></div>
      <div className="grid-2 cal-grid">
        <div>
          <AnimatePresence mode="wait">
            {view === "mois" ? (
              <motion.div key={"m" + y + mo} className="cx-month-cal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }}>
                <div className="cx-mc-head">
                  <button type="button" className="cx-mc-nav" onClick={() => setCursor(new Date(y, mo - 1, 1))} aria-label="Mois précédent"><Glyph.back /></button>
                  <h2>{MONTHS[mo]} {y}</h2>
                  <button type="button" className="cx-mc-nav" onClick={() => setCursor(new Date(y, mo + 1, 1))} aria-label="Mois suivant"><Glyph.arrow /></button>
                </div>
                <div className="cx-mc-grid">
                  {["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <span key={i} className="cx-mc-dow">{x}</span>)}
                  {cells.map((day, i) => {
                    if (day < 1 || day > nDays) return <span key={i} className="cx-mc-cell off" />;
                    const k = key(day);
                    const ss = rows.filter((s) => parisDay(s.starts_at) === k);
                    const pp = plan.filter((p) => p.starts_on <= k && (p.ends_on ?? p.starts_on) >= k);
                    return (
                      <div key={i} className={"cx-mc-cell" + (k === todayKey ? " today" : "") + (ss.length ? " has" : "")}>
                        <b>{day}</b>
                        {ss.map((s) => <span key={s.id} className="cx-mc-ev" title={`${s.topic} · ${house(s.project_id)?.name ?? ""}`}>{house(s.project_id)?.name ?? s.topic}</span>)}
                        {pp.slice(0, 2).map((p) => <span key={p.id} className="cx-mc-plan" title={p.label}>{d.team_members.find((m) => m.id === p.member_id)?.first ?? ""} · {p.label}</span>)}
                      </div>
                    );
                  })}
                </div>
                <p className="muted small cx-legend"><i className="ev" /> session de formation <i className="pl" /> rétroplanning de l'équipe</p>
              </motion.div>
            ) : (
              <motion.div key="agenda" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }}>
                <div className="lbl">À venir</div>
                <div className="agenda">{next.length ? next.map((s, i) => <Row1 key={s.id} s={s} i={i} />) : <p className="muted">Aucune session planifiée.</p>}</div>
                <div className="lbl">Passées</div>
                <div className="agenda past-list">{past.map((s, i) => <Row1 key={s.id} s={s} i={i} />)}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Reveal className="card cal-form" delay={0.1}>
          <h2>Ajouter une session</h2>
          <label className="mini-field">Projet<select value={f.project} onChange={(e) => setF({ ...f, project: e.target.value })}><option value="">Choisir…</option>{d.projects.map((p) => <option key={p.id} value={p.id}>{d.clients.find((c) => c.id === p.client_id)?.name} · {p.title}</option>)}</select></label>
          <label className="mini-field">Intitulé<input value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} placeholder="Culture Luxe, jour 1" /></label>
          <div className="row3">
            <label className="mini-field">Jour<input type="date" value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })} /></label>
            <label className="mini-field">Début<input type="time" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></label>
            <label className="mini-field">Fin<input type="time" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
          </div>
          <label className="mini-field">Lieu<input value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} /></label>
          <Button disabled={!f.project || !f.day} onClick={add} icon={<Glyph.plus />}>Ajouter</Button>
        </Reveal>
      </div>
    </>
  );
}
