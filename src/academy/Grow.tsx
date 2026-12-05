import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Seal } from "../components/Brand";
import { CalendarArch, Glyph, Laurel } from "../components/Illus";
import { Avatar, Button, Tag, ease } from "../components/UI";
import { ics } from "../lib/office";
import { useStore } from "../lib/store";
import { CERTS, EVENTS, MENTORS, ONBOARD } from "./content";
import { AcHead, Ring, usePrint } from "./kit";
import { addDays, frDay, iso, nextWorkdays, uid, useAcad, type AState } from "./state";

/* Grandir : le mentorat (prise de rendez-vous), les événements de l'Academy, et les certificats imprimables. */

const hhmm = (t: string) => { const [h, m = "00"] = t.split("h"); return `${h.padStart(2, "0")}:${(m || "00").padEnd(2, "0")}`; };
const plus = (t: string, min: number) => { const [h, m] = hhmm(t).split(":").map(Number); const x = h * 60 + m + min; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

export function Mentorat() {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const days = nextWorkdays(8);
  const [mentor, setMentor] = useState(MENTORS[0].id);
  const [day, setDay] = useState(iso(days[0]));
  const [time, setTime] = useState("");
  const m = MENTORS.find((x) => x.id === mentor)!;
  const [topic, setTopic] = useState(m.topics[0]);
  const [note, setNote] = useState("");
  const taken = (t: string) => s.bookings.some((b) => b.mentor === mentor && b.date === day && b.time === t);
  const pick = (id: string) => { setMentor(id); setTopic(MENTORS.find((x) => x.id === id)!.topics[0]); setTime(""); };
  const book = () => {
    if (!time) return;
    const b = { id: uid(), mentor, date: day, time, topic, note };
    setS((x) => ({ ...x, bookings: [...x.bookings, b].sort((a, c) => (a.date + hhmm(a.time)).localeCompare(c.date + hhmm(c.time))) }));
    log("participant", `Socrate Academy · ${s.cv.first} ${s.cv.last} a réservé un mentorat avec ${m.first} ${m.last} (${topic}, ${frDay(new Date(day + "T12:00"))} à ${time})`, "#academy-mentorat");
    notify(`Rendez-vous confirmé avec ${m.first}.`);
    setTime(""); setNote("");
  };
  const cal = (b: (typeof s.bookings)[number]) => {
    const mm = MENTORS.find((x) => x.id === b.mentor)!;
    ics([{ title: `Mentorat Socrate Academy · ${mm.first} ${mm.last}`, start: `${b.date}T${hhmm(b.time)}:00`, end: `${b.date}T${plus(b.time, 45)}:00`, place: "Visio (lien envoyé la veille)", detail: `${b.topic}${b.note ? " · " + b.note : ""}` }], `mentorat-${b.date}.ics`);
  };
  const cancel = (id: string) => { setS((x) => ({ ...x, bookings: x.bookings.filter((b) => b.id !== id) })); notify("Rendez-vous annulé : le créneau est libéré."); };
  return (
    <div className="ac-mentor">
      <AcHead kicker="Grandir" title="Mentorat">
        Quarante-cinq minutes avec une personne du métier, pour préparer un entretien, relire un CV ou parler d'orientation. Les mentors de la démo sont fictifs.
      </AcHead>
      <div className="ac-mentors">
        {MENTORS.map((x) => (
          <button key={x.id} type="button" className={"ac-mentor-card" + (mentor === x.id ? " on" : "")} onClick={() => pick(x.id)} aria-pressed={mentor === x.id}>
            <Avatar first={x.first} last={x.last} dark={mentor === x.id} />
            <b>{x.first} {x.last}</b><span className="muted small">{x.line}</span>
            <span className="ac-mentor-tags">{x.topics.map((t) => <i key={t}>{t}</i>)}</span>
          </button>
        ))}
      </div>
      <div className="ac-book">
        <div className="card ac-book-form">
          <h3>Réserver avec {m.first}</h3>
          <div className="lbl">Le sujet</div>
          <div className="chips">{m.topics.map((t) => <button key={t} type="button" className={"chip" + (topic === t ? " on" : "")} onClick={() => setTopic(t)}>{t}</button>)}</div>
          <div className="lbl">Le jour</div>
          <div className="ac-days">
            {days.map((d) => (
              <button key={iso(d)} type="button" className={day === iso(d) ? "on" : ""} onClick={() => { setDay(iso(d)); setTime(""); }}>
                <span>{d.toLocaleDateString("fr-FR", { weekday: "short" })}</span><b>{d.getDate()}</b><span>{d.toLocaleDateString("fr-FR", { month: "short" })}</span>
              </button>
            ))}
          </div>
          <div className="lbl">L'heure</div>
          <div className="chips">{m.slots.map((t) => <button key={t} type="button" disabled={taken(t)} className={"chip" + (time === t ? " on" : "")} onClick={() => setTime(t)}>{t}{taken(t) ? " · réservé" : ""}</button>)}</div>
          <label className="mini-field">Un mot pour préparer (facultatif)<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="J'ai un entretien en boutique la semaine prochaine…" /></label>
          <div className="row end"><Button disabled={!time} onClick={book} icon={<Glyph.check />}>Confirmer le rendez-vous</Button></div>
        </div>
        <div className="card ac-book-list">
          <h3>Mes rendez-vous</h3>
          {s.bookings.length === 0 && <p className="muted small">Aucun rendez-vous pour l'instant.</p>}
          <AnimatePresence initial={false}>
            {s.bookings.map((b) => { const mm = MENTORS.find((x) => x.id === b.mentor)!; return (
              <motion.div key={b.id} className="ac-bk" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease }}>
                <div className="ac-bk-date"><b>{new Date(b.date + "T12:00").getDate()}</b><span>{new Date(b.date + "T12:00").toLocaleDateString("fr-FR", { month: "short" })}</span></div>
                <div><b>{mm.first} {mm.last}</b><span className="muted small">{b.time} · {b.topic}</span></div>
                <div className="ac-bk-act"><button type="button" className="link" onClick={() => cal(b)}>Agenda</button><button type="button" className="link" onClick={() => cancel(b.id)}>Annuler</button></div>
              </motion.div>); })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export function Evenements() {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const [idea, setIdea] = useState("");
  const list = EVENTS.map((e) => ({ ...e, date: addDays(new Date(), e.inDays) })).sort((a, b) => a.inDays - b.inDays);
  const toggle = (e: (typeof list)[number]) => {
    const on = s.events.includes(e.id);
    setS((x) => ({ ...x, events: on ? x.events.filter((v) => v !== e.id) : [...x.events, e.id] }));
    if (!on) log("participant", `Socrate Academy · ${s.cv.first} ${s.cv.last} s'est inscrit(e) à « ${e.t} »`, "#academy-evenements");
    notify(on ? "Inscription annulée." : "Inscription confirmée. Ajoutez-la à votre agenda.");
  };
  const cal = (e: (typeof list)[number]) => ics([{ title: e.t, start: `${iso(e.date)}T${hhmm(e.time)}:00`, end: `${iso(e.date)}T${plus(e.time, e.dur)}:00`, place: e.place, detail: e.d }], `academy-${e.id}.ics`);
  const send = () => {
    const v = idea.trim(); if (!v) return;
    setS((x) => ({ ...x, ideas: [v, ...x.ideas] }));
    log("participant", `Socrate Academy · Idée d'événement proposée à l'Academy : « ${v} »`, "#academy-evenements");
    notify("Merci : l'idée est transmise à l'équipe Socrate.");
    setIdea("");
  };
  return (
    <div className="ac-events">
      <AcHead kicker="Grandir" title="Les rendez-vous de l'Academy" aside={<span className="ac-head-ill"><CalendarArch play={false} /></span>}>
        Masterclasses, visites d'ateliers, cafés entre promotions. Inscription en un geste, invitation dans votre agenda.
      </AcHead>
      <div className="ac-evlist">
        {list.map((e, k) => {
          const on = s.events.includes(e.id);
          const left = e.seats - 3 - ((k * 5) % Math.max(1, e.seats - 4)) - (on ? 1 : 0);
          return (
            <motion.article key={e.id} className={"ac-ev" + (on ? " on" : "")} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: k * 0.05, ease }}>
              <div className="ac-ev-date"><span>{e.date.toLocaleDateString("fr-FR", { weekday: "short" })}</span><b>{e.date.getDate()}</b><span>{e.date.toLocaleDateString("fr-FR", { month: "long" })}</span></div>
              <div className="ac-ev-body">
                <span className="eyebrow">{e.kind} · {e.time} · {e.dur} min</span>
                <h3>{e.t}</h3>
                <p className="muted small">{e.d}</p>
                <span className="muted small">{e.place} · {Math.max(0, left)} place{left > 1 ? "s" : ""} restante{left > 1 ? "s" : ""}</span>
              </div>
              <div className="ac-ev-act">
                {on && <button type="button" className="link" onClick={() => cal(e)}>Agenda</button>}
                <Button variant={on ? "ghost" : "solid"} onClick={() => toggle(e)}>{on ? "Inscrit(e)" : "M'inscrire"}</Button>
              </div>
            </motion.article>
          );
        })}
      </div>
      <form className="card ac-idea" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <div><h3>Proposer un rendez-vous</h3><p className="muted small">Un atelier, une visite, un thème : l'équipe lit chaque idée.</p></div>
        <div className="acad-add"><input value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="Une visite d'atelier de gravure…" aria-label="Votre idée" /><button type="submit" className="chip"><Glyph.plus />Envoyer</button></div>
        {s.ideas.length > 0 && <ul className="ac-ideas">{s.ideas.slice(0, 4).map((x, i) => <li key={i}>{x}</li>)}</ul>}
      </form>
    </div>
  );
}

/* ---------- Certificats ---------- */

export function certCriteria(s: AState): Record<string, { t: string; ok: boolean; sec: string }[]> {
  const onbTotal = ONBOARD.reduce((a, b) => a + b.steps.length, 0);
  const bestInt = s.interviews.length ? Math.max(...s.interviews.map((x) => x.avg)) : 0;
  return {
    fondamentaux: [
      { t: `Onboarding à 75 % (${Math.round((s.onboard.length / onbTotal) * 100)} %)`, ok: s.onboard.length / onbTotal >= 0.75, sec: "onboarding" },
      { t: "Quiz de la Bible réussi (4 sur 5)", ok: (s.bibleQuiz ?? 0) >= 4, sec: "bible" },
    ],
    entretien: [
      { t: `Une simulation à 3 sur 4 ou plus (meilleure : ${bestInt || "—"})`, ok: bestInt >= 3, sec: "entretien" },
      { t: "CV téléchargé", ok: s.exports > 0, sec: "cv" },
      { t: "Lettre de motivation exportée", ok: s.letterExports > 0, sec: "lettre" },
    ],
    culture: [
      { t: "Questionnaire de la revue : 4 sur 6", ok: (s.pressQuiz ?? 0) >= 4, sec: "revue" },
      { t: `Trois fiches culture lues (${Math.min(3, s.read.length)}/3)`, ok: s.read.length >= 3, sec: "culture" },
      { t: `Dix mots du glossaire (${Math.min(10, s.words.length)}/10)`, ok: s.words.length >= 10, sec: "glossaire" },
    ],
    charte: [
      { t: "Quiz de la charte sans faute", ok: s.charteQuiz === 4, sec: "charte" },
      { t: "Une diapositive exportée", ok: s.slides > 0, sec: "charte" },
    ],
  };
}

export function Certificats({ go }: { go: (sec: string) => void }) {
  const [s, setS] = useAcad();
  const { log, notify } = useStore();
  const [portal, print] = usePrint("Certificat Socrate Academy", true);
  const crit = certCriteria(s);
  const name = `${s.cv.first} ${s.cv.last}`;
  const deliver = (id: string) => {
    const c = CERTS.find((x) => x.id === id)!;
    const no = `SA-${new Date().getFullYear()}-${Math.random().toString().slice(2, 6)}`;
    setS((x) => ({ ...x, certs: { ...x.certs, [id]: { at: Date.now(), no } } }));
    log("participant", `Socrate Academy · Certificat Socrate Academy délivré à ${name} : « ${c.title} » (n° ${no})`, "#academy-certificats");
    notify(`Certificat « ${c.title} » délivré.`);
  };
  const doPrint = (id: string) => {
    const c = CERTS.find((x) => x.id === id)!; const got = s.certs[id];
    print(<CertSheet title={c.title} line={c.line} name={name} at={got.at} no={got.no} />);
  };
  const n = Object.keys(s.certs).length;
  return (
    <div className="ac-certs">
      <AcHead kicker="Grandir" title="Certificats" aside={<Ring pct={Math.round((n / CERTS.length) * 100)} size={78} label={`${n} certificats sur ${CERTS.length}`} />}>
        Quatre certificats, délivrés quand les étapes sont franchies. Ils s'impriment au format A4 paysage, avec leur numéro de vérification.
      </AcHead>
      <div className="ac-cgrid">
        {CERTS.map((c, k) => {
          const items = crit[c.id]; const ready = items.every((x) => x.ok); const got = s.certs[c.id];
          return (
            <motion.article key={c.id} className={"ac-cert" + (got ? " got" : ready ? " ready" : "")} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: k * 0.06, ease }}>
              <div className="ac-cert-ill"><Laurel play={false} /></div>
              <span className="eyebrow">{got ? `N° ${got.no}` : ready ? "Prêt à délivrer" : "En cours"}</span>
              <h3>{c.title}</h3>
              <p className="muted small">{c.line}</p>
              <ul className="ac-cert-crit">
                {items.map((x) => <li key={x.t} className={x.ok ? "ok" : ""}>{x.ok ? <Glyph.check /> : <span className="ac-dot" />}<span>{x.t}</span>{!x.ok && <button type="button" className="link" onClick={() => go(x.sec)}>Y aller</button>}</li>)}
              </ul>
              <div className="ac-cert-foot">
                {got ? <><Tag tone="ok">Délivré le {new Date(got.at).toLocaleDateString("fr-FR")}</Tag><Button variant="ghost" onClick={() => doPrint(c.id)}>Imprimer</Button></>
                  : <Button disabled={!ready} onClick={() => deliver(c.id)} icon={<Glyph.seal />}>Délivrer</Button>}
              </div>
            </motion.article>
          );
        })}
      </div>
      {portal}
    </div>
  );
}

export function CertSheet({ title, line, name, at, no }: { title: string; line: string; name: string; at: number; no: string }) {
  return (
    <article className="ac-csheet">
      <div className="ac-csheet-frame">
        <div className="ac-csheet-seal"><Seal size={120} text="SOCRATE ACADEMY · KNOWLEDGE IS POWER · " spin={false} /></div>
        <span className="ac-csheet-k">Certificat de la Socrate Academy</span>
        <p className="ac-csheet-to">décerné à</p>
        <h1><span className="L">{name.charAt(0)}</span>{name.slice(1)}</h1>
        <p className="ac-csheet-for">pour avoir validé le parcours</p>
        <h2>{title}</h2>
        <p className="ac-csheet-line">{line}</p>
        <div className="ac-csheet-foot">
          <span>Paris, le {new Date(at).toLocaleDateString("fr-FR", { dateStyle: "long" })}</span>
          <span className="ac-csheet-sign">La direction pédagogique</span>
          <span>N° {no}</span>
        </div>
      </div>
    </article>
  );
}
