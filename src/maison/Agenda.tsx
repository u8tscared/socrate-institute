import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { hashOf, Picto } from "../design";
import { download } from "../screens/maison-lib";
import { MHead, Panel, Btn } from "./ui";
import { dateFr, editMS, uid, useMS, type Booking } from "./state";

/* Réservation de dates : le calendrier des disponibilités de Socrate, mois par mois. */

type Avail = "libre" | "matin" | "apres-midi" | "pris" | "ferme";
const SLOT: Record<Booking["slot"], string> = { journee: "Journée", matin: "Matin", "apres-midi": "Après-midi" };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function availOf(d: Date): Avail {
  const w = d.getDay();
  if (w === 0 || w === 6) return "ferme";
  const h = hashOf(iso(d)) % 10;
  return h < 5 ? "libre" : h < 6 ? "matin" : h < 7 ? "apres-midi" : "pris";
}

export function Agenda({ m }: { m: Maison }) {
  const { notify, log } = useStore();
  const s = useMS(m);
  const [month, setMonth] = useState(0); // 0 = janvier 2027
  const [pick, setPick] = useState<{ date: string; slot: Booking["slot"] }[]>([]);
  const [theme, setTheme] = useState(m.programme.title);
  const first = new Date(2027, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const n = new Date(2027, month + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => new Date(2027, month, i + 1))];
  const mine = (d: string) => s.bookings.find((b) => b.date === d);
  const toggle = (d: Date) => {
    const a = availOf(d), k = iso(d);
    if (a === "ferme" || a === "pris" || mine(k)) return;
    const slot: Booking["slot"] = a === "libre" ? "journee" : a;
    setPick(pick.some((p) => p.date === k) ? pick.filter((p) => p.date !== k) : [...pick, { date: k, slot }].sort((x, y) => x.date.localeCompare(y.date)));
  };
  const request = () => {
    if (!pick.length) return;
    const ids = pick.map(() => uid("bk"));
    editMS(m, (x) => ({ ...x, bookings: [...x.bookings, ...pick.map((p, i) => ({ id: ids[i], date: p.date, slot: p.slot, theme, status: "demande" as const, at: Date.now() }))] }));
    log("admin", `${m.name} demande ${pick.length} date${pick.length > 1 ? "s" : ""} pour « ${theme} » : ${pick.map((p) => dateFr(p.date)).join(", ")}`, "#admin-sessions");
    notify(`${pick.length} date${pick.length > 1 ? "s" : ""} demandée${pick.length > 1 ? "s" : ""} à Socrate`);
    const days = pick.map((p) => dateFr(p.date, { day: "numeric", month: "long" })).join(", ");
    setPick([]);
    // Socrate confirme dans la foulée (démo) : la réponse arrive aussi dans le fil d'échanges.
    setTimeout(() => {
      editMS(m, (x) => ({ ...x, bookings: x.bookings.map((b) => (ids.includes(b.id) ? { ...b, status: "confirme" } : b)), msgs: [...x.msgs, { id: uid("g"), at: Date.now(), from: "socrate", author: "Pauline · Socrate", text: `C'est noté : nous bloquons ${days} pour « ${theme} ». Les convocations partiront trois semaines avant.` }] }));
      notify("Socrate a confirmé vos dates");
    }, 5000);
  };
  const cancel = (b: Booking) => {
    editMS(m, (x) => ({ ...x, bookings: x.bookings.filter((y) => y.id !== b.id) }));
    log("admin", `${m.name} annule sa ${b.status === "demande" ? "demande" : "réservation"} du ${dateFr(b.date)}`, "#admin-sessions");
    notify("Date libérée");
  };
  const ics = () => {
    const ev = s.bookings.filter((b) => b.status === "confirme").map((b) => {
      const d = b.date.replace(/-/g, "");
      const [h1, h2] = b.slot === "matin" ? ["090000", "123000"] : b.slot === "apres-midi" ? ["140000", "173000"] : ["093000", "173000"];
      return `BEGIN:VEVENT\r\nUID:${b.id}@socrate-demo\r\nDTSTAMP:20261205T100000Z\r\nDTSTART:${d}T${h1}\r\nDTEND:${d}T${h2}\r\nSUMMARY:Socrate · ${b.theme}\r\nLOCATION:${m.programme.city}\r\nEND:VEVENT`;
    }).join("\r\n");
    download(`socrate-${m.id}.ics`, `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Socrate Institute//Demo//FR\r\n${ev}\r\nEND:VCALENDAR`, "text/calendar");
    notify("Agenda exporté (.ics)");
  };
  const upcoming = [...s.bookings].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <MHead eyebrow="Disponibilités de Socrate · premier semestre 2027" title="Le calendrier" picto="agenda">
        <Btn tone="ghost" picto="telecharger" onClick={ics}>Ajouter à mon agenda</Btn>
      </MHead>
      <div className="m3-cal-wrap">
        <div className="m3-cal">
          <div className="m3-cal-h">
            <button onClick={() => setMonth(Math.max(0, month - 1))} disabled={month === 0} aria-label="Mois précédent"><Picto name="fleche" size={20} className="flip" /></button>
            <AnimatePresence mode="wait"><motion.h2 key={month} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>{first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</motion.h2></AnimatePresence>
            <button onClick={() => setMonth(Math.min(5, month + 1))} disabled={month === 5} aria-label="Mois suivant"><Picto name="fleche" size={20} /></button>
          </div>
          <div className="m3-cal-g">
            {["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."].map((d) => <span key={d} className="m3-cal-d">{d}</span>)}
            {cells.map((d, i) => {
              if (!d) return <span key={"e" + i} />;
              const a = availOf(d), k = iso(d), b = mine(k), sel = pick.some((p) => p.date === k);
              return (
                <button key={k} className={`m3-day a-${a}${b ? " mine " + b.status : ""}${sel ? " sel" : ""}`} onClick={() => toggle(d)} disabled={a === "ferme"} aria-pressed={sel} aria-label={`${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} : ${b ? (b.status === "confirme" ? "réservé" : "demandé") : a}`}>
                  <b>{d.getDate()}</b>
                  {b ? <small>{b.status === "confirme" ? "Réservé" : "Demandé"}</small> : a === "matin" ? <small>Matin</small> : a === "apres-midi" ? <small>Après-midi</small> : a === "pris" ? <small>Complet</small> : null}
                </button>
              );
            })}
          </div>
          <div className="m3-cal-leg">
            <span><i className="a-libre" />Libre</span><span><i className="a-matin" />Demi-journée</span><span><i className="a-pris" />Complet</span><span><i className="mine" />Vos dates</span><span><i className="sel" />Sélection</span>
          </div>
        </div>
        <div className="m3-cal-side">
          <Panel title="Votre sélection" picto="plume">
            {pick.length === 0 ? <p className="muted small">Touchez les jours libres du calendrier.</p> : (
              <ul className="m3-pick">{pick.map((p) => <li key={p.date}><b>{dateFr(p.date, { weekday: "short", day: "numeric", month: "long" })}</b><span>{SLOT[p.slot]}</span><button className="link" onClick={() => setPick(pick.filter((x) => x.date !== p.date))}>Retirer</button></li>)}</ul>
            )}
            <label className="m3-lbl">Thème<input className="m3-input" value={theme} onChange={(e) => setTheme(e.target.value)} /></label>
            <Btn picto="fleche" disabled={!pick.length} onClick={request}>{pick.length ? `Demander ${pick.length} date${pick.length > 1 ? "s" : ""}` : "Demander des dates"}</Btn>
          </Panel>
          <Panel title="Vos dates" picto="agenda">
            <ul className="m3-pick">{upcoming.map((b) => <li key={b.id}><b>{dateFr(b.date, { weekday: "short", day: "numeric", month: "long" })}</b><span>{b.theme} · {SLOT[b.slot]} · {b.status === "confirme" ? "confirmé" : "en attente"}</span><button className="link" onClick={() => cancel(b)}>Annuler</button></li>)}</ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
