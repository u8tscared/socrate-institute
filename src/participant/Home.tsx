import { motion } from "motion/react";
import { Lettrine } from "../components/Brand";
import { Chandelier } from "../components/Illus";
import { ease } from "../components/UI";
import { Compteur, Filet, Picto } from "../design";
import { BADGES, myQuizPoints, useProgress } from "../lib/quiz2";
import { allEvents, exportIcs, KIND } from "./Agenda";
import { ME, TRAININGS } from "./data";
import { afterTodos, todos } from "./derive";
import { Presence } from "./legacy";
import { dayKey, streakOf, useAct, useP } from "./state";
import { Panel, Ring, rel, useT } from "./ui";

/* Tableau de bord : la prochaine session, ce qui reste à faire, la progression, la série. */

export default function Home() {
  const st = useP();
  const prog = useProgress();
  const act = useAct();
  const t = useT();
  const list = todos(st, prog);
  const done = list.filter((x) => x.done).length;
  const next = TRAININGS[0];
  const days = Math.ceil((new Date(next.start + "T09:30").getTime() - Date.now()) / 864e5);
  const streak = streakOf(st.visits);
  const hour = new Date().getHours();
  const events = allEvents(st).filter((e) => e.date >= new Date().toISOString().slice(0, 10)).slice(0, 4);
  const last7 = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); return { k: dayKey(d), l: d.toLocaleDateString("fr-FR", { weekday: "narrow" }) }; });
  const badges = BADGES.filter((b) => prog.badges[b.id]).length;
  const phase = Date.now() < new Date(next.start).getTime() ? 0 : Date.now() < new Date(next.end + "T18:00").getTime() ? 1 : 2;

  const addSession = () => {
    exportIcs(allEvents(st).filter((e) => e.kind === "session"), "culture-luxe.ics");
    act({ log: "Camille Martin a ajouté Culture Luxe (21-22 janv.) à son calendrier", href: "#participant-agenda", toast: "Les deux journées sont dans votre calendrier" });
  };

  return (
    <div className="pp-page pp-home">
      <header className="pp-hello">
        <motion.div className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
          {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
        </motion.div>
        <h1 className="pp-h1"><Lettrine>{hour >= 18 ? t("Bonsoir") : t("Bonjour")}</Lettrine> {ME.first}</h1>
        <p className="pp-lead">{list.length - done > 0 ? `Encore ${list.length - done} chose${list.length - done > 1 ? "s" : ""} à préparer avant Culture Luxe. Vous avancez bien.` : "Tout est prêt pour Culture Luxe. Bravo."}</p>
      </header>

      <div className="pp-home-grid">
        <motion.a href="#participant-parcours" className="pp-next" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
          <div className="pp-next-ill"><Chandelier /></div>
          <div className="pp-next-txt">
            <span className="eyebrow">Votre prochaine formation</span>
            <b><span className="L">C</span>ulture Luxe</b>
            <span>{next.dates} · {next.place}</span>
            <span>Avec {next.trainer} · {next.hours} heures</span>
          </div>
          <div className="pp-next-count">
            <span className="L">J</span><Compteur to={Math.max(0, days)} prefix="-" />
          </div>
          <div className="pp-phases" aria-label="Étape du parcours">
            {["Avant", "Pendant", "Après"].map((p, k) => <span key={p} className={k < phase ? "done" : k === phase ? "now" : ""}><i />{p}</span>)}
          </div>
        </motion.a>

        <Panel className="pp-stats" delay={0.1}>
          <Ring value={done / list.length} label={<Compteur to={Math.round((done / list.length) * 100)} suffix=" %" />} sub="préparé" />
          <div className="pp-stat-list">
            <div className="pp-streak">
              <span className="pp-stat-k">{t("Jours d'affilée")}</span>
              <b><Compteur to={streak} /> <small>jour{streak > 1 ? "s" : ""}</small></b>
              <div className="pp-streak-days">{last7.map((d, k) => <motion.i key={d.k} className={st.visits.includes(d.k) ? "on" : ""} title={d.k} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 + k * 0.06, duration: 0.5, ease }}>{d.l}</motion.i>)}</div>
            </div>
            <a href="#participant-quiz" className="pp-mini"><span className="pp-stat-k">Points quiz</span><b><Compteur to={myQuizPoints(prog)} /></b></a>
            <a href="#participant-classement" className="pp-mini"><span className="pp-stat-k">Badges</span><b>{badges}<small>/{BADGES.length}</small></b></a>
          </div>
        </Panel>

        <Panel className="pp-todo" title={t("À faire")} aside={<span className="muted small">{done}/{list.length}</span>} delay={0.15}>
          <ul className="pp-todos">
            {list.map((x, k) => (
              <motion.li key={x.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + k * 0.05, duration: 0.5, ease }}>
                <a href={x.href} className={"pp-todo-row" + (x.done ? " done" : "")}>
                  <span className="pp-check">{x.done && <motion.svg viewBox="0 0 24 24" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}><motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease }} /></motion.svg>}</span>
                  <span className="pp-todo-txt"><b>{x.label}</b><span>{x.detail}</span></span>
                  {x.due && !x.done && <span className="tag wait">{x.due}</span>}
                </a>
              </motion.li>
            ))}
          </ul>
          <div className="pp-after">
            <span className="pp-nav-title">Après la formation</span>
            {afterTodos(st).map((x) => <a key={x.id} href={x.href} className={"pp-after-row" + (x.done ? " done" : "")}><i />{x.label}</a>)}
          </div>
        </Panel>

        <Panel className="pp-upcoming" title={t("Prochaines sessions")} aside={<a href="#participant-agenda" className="link small">{t("Tout voir")}</a>} delay={0.2}>
          <ul className="pp-evs compact">
            {events.map((e) => (
              <li key={e.id} className={"pp-ev " + e.kind}>
                <div className="pp-ev-date"><b>{new Date(e.date + "T12:00").getDate()}</b><span>{new Date(e.date + "T12:00").toLocaleDateString("fr-FR", { month: "short" })}</span></div>
                <div className="pp-ev-txt"><span className="pp-ev-kind"><Picto name={KIND[e.kind].icon} size={14} flat /> {KIND[e.kind].label}{e.start ? " · " + e.start.replace(":", "h") : ""}</span>{e.href ? <a href={e.href}><b>{e.title}</b></a> : <b>{e.title}</b>}</div>
              </li>
            ))}
          </ul>
          <button type="button" className="btn ghost small" onClick={addSession}><span>Ajouter Culture Luxe à mon calendrier</span><Picto name="agenda" size={16} flat /></button>
        </Panel>

        <Panel className="pp-news" title={t("Dernières nouvelles")} aside={<a href="#participant-notifications" className="link small">{t("Tout voir")}</a>} delay={0.25}>
          <ul className="pp-news-list">
            {st.notifs.slice(0, 4).map((n) => (
              <li key={n.id} className={n.read ? "" : "unread"}><a href={n.href ?? "#participant-notifications"}><b>{n.title}</b><span>{n.text}</span><em>{rel(n.at)}</em></a></li>
            ))}
          </ul>
        </Panel>

        <Panel className="pp-presence-w" delay={0.3}>
          <Presence />
        </Panel>
      </div>

      <Filet kind="losange" className="pp-filet" />
      <div className="pp-shortcuts">
        <span className="pp-nav-title">{t("Raccourcis")}</span>
        <div className="pp-shortcut-grid">
          {[
            { href: "#academy", icon: "academy", t: "Socrate Academy", d: "Parcours, fiches et CV luxe" },
            { href: "#digital", icon: "formation", t: "Trainings digitaux", d: "L'élégance à la française, en 10 minutes" },
            { href: "#participant-bibliotheque", icon: "podcast", t: "Les Dialogues de Socrate", d: "Le podcast · 4 épisodes" },
            { href: "#participant-messages", icon: "bulle", t: "Écrire à Pauline", d: "Une question avant la formation ?" },
          ].map((s, k) => (
            <motion.a key={s.href} href={s.href} className="pp-shortcut" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + k * 0.06, duration: 0.7, ease }} whileHover={{ y: -4 }}>
              <Picto name={s.icon as any} size={34} draw /><b>{s.t}</b><span>{s.d}</span>
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  );
}
