import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { Button, Reveal, Tag, ease } from "../components/UI";
import { Anneau, Cachet, Filet, Picto } from "../design";
import { clientName, ics } from "../lib/office";
import { useStore } from "../lib/store";
import { FREQ_LABEL, HR_DOCS, PRIORITIES, RECURRING, SESSIONS, fullName, type Freq, type Member } from "./data";
import { Block, Tick } from "./kit";
import { daysBetween, frLong, frShort, iso, periodKey, todayIso, uid, useMember } from "./state";

/* L'accueil de la journée : tâches récurrentes qui se réinitialisent, priorités de Pauline,
   sessions où l'on assiste, rappels calculés. */

const hello = () => (new Date().getHours() >= 18 ? "Bonsoir " : "Bonjour ");

export default function Today({ me }: { me: Member }) {
  const { log, notify } = useStore();
  const [m, set] = useMember(me.id);
  const name = fullName(me);
  const today = todayIso();
  const tasks = [...RECURRING.filter((r) => !r.only || r.only.includes(me.statut)), ...m.mine.map((x) => ({ ...x, detail: "Ajoutée par vous", href: undefined }))];
  const isDone = (id: string, f: Freq) => m.checks[id] === periodKey(f);
  const daily = tasks.filter((t) => t.freq === "jour");
  const doneDaily = daily.filter((t) => isDone(t.id, "jour")).length;
  const pct = daily.length ? Math.round((doneDaily / daily.length) * 100) : 0;
  const prios = PRIORITIES[me.id] ?? [];
  const [label, setLabel] = useState("");
  const [freq, setFreq] = useState<Freq>("semaine");

  const toggle = (id: string, f: Freq, lbl: string) => {
    const on = isDone(id, f);
    set((x) => { const c = { ...x.checks }; if (on) delete c[id]; else c[id] = periodKey(f); return { ...x, checks: c }; });
    if (!on) {
      if (f === "jour" && doneDaily + 1 === daily.length) { log("stagiaire", `${name} a bouclé ses tâches du jour`, "#stagiaire"); notify("Toutes les tâches du jour sont faites. Belle journée."); }
      else if (f !== "jour") log("stagiaire", `${name} · ${lbl.toLowerCase()} (${f === "mois" ? "mensuel" : "hebdomadaire"}) : fait`, "#stagiaire");
    }
  };
  const prio = (id: string, text: string) => {
    const k = "prio-" + id; const on = !!m.checks[k];
    set((x) => { const c = { ...x.checks }; if (on) delete c[k]; else c[k] = today; return { ...x, checks: c }; });
    if (!on) { log("stagiaire", `${name} a traité la priorité de Pauline : « ${text} »`, "#stagiaire"); notify("Pauline voit que c'est fait."); }
  };
  const addTask = () => {
    if (label.trim().length < 3) return;
    set((x) => ({ ...x, mine: [...x.mine, { id: "u-" + uid(), label: label.trim(), freq }] }));
    notify(`Tâche ajoutée : elle reviendra ${freq === "jour" ? "chaque jour" : freq === "semaine" ? "chaque semaine" : "chaque mois"}.`);
    setLabel("");
  };
  const removeTask = (id: string) => set((x) => ({ ...x, mine: x.mine.filter((t) => t.id !== id) }));

  /* Sessions où j'assiste */
  const mine = SESSIONS.filter((s) => s.who.includes(me.id) && s.date >= today).slice(0, 3);
  const cal = () => {
    ics(mine.map((s) => { const [a, b] = s.time.match(/\d+h\d*/g) ?? ["9h00", "17h00"]; const t = (h: string) => h.replace("h", ":").padEnd(5, "0"); return { title: `Socrate · ${s.title}`, start: `${s.date}T${t(a)}:00`, end: `${s.date}T${t(b)}:00`, place: s.place, detail: `${clientName(s.client)} · ${s.role}` }; }), "socrate-sessions-equipe.ics");
    notify("Calendrier téléchargé : ouvrez-le pour ajouter les sessions à votre agenda.");
  };

  /* Rappels calculés */
  const now = new Date();
  const toSign = HR_DOCS.filter((d) => (!d.for || d.for.includes(me.statut)) && !m.signed[d.id]);
  const prevMonth = iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7);
  const sentPrev = m.sent.some((s) => s.month === prevMonth);
  const compta = now.getDate() <= 7 ? 7 - now.getDate() : null;
  const dueSoon = m.cards.filter((c) => c.col !== "livre" && daysBetween(today, c.due) <= 3);
  const hoursToday = m.hours[today] ?? 0;
  const reminders: { t: string; d: string; href: string; icon: Parameters<typeof Picto>[0]["name"] }[] = [
    ...(toSign.length ? [{ t: `${toSign.length} document${toSign.length > 1 ? "s" : ""} à signer`, d: toSign.map((x) => x.title).join(", "), href: "#stagiaire-documents", icon: "sceau" as const }] : []),
    ...(!sentPrev ? [{ t: `${me.statut === "auto" ? "Facture" : me.statut === "stage" ? "État de gratification" : "Relevé d'heures"} du mois dernier à envoyer`, d: "Vos heures sont déjà reprises : un clic suffit.", href: "#stagiaire-temps", icon: "facture" as const }] : []),
    ...(compta !== null ? [{ t: compta === 0 ? "Comptabilité du mois : dernier jour" : `Comptabilité du mois : J-${compta}`, d: "Affectations et justificatifs validés avant le 7.", href: "#stagiaire-bible", icon: "bourse" as const }] : []),
    ...dueSoon.map((c) => ({ t: daysBetween(today, c.due) < 0 ? `En retard : ${c.title}` : `Échéance ${daysBetween(today, c.due) === 0 ? "aujourd'hui" : "le " + frShort(c.due)} : ${c.title}`, d: `${c.deliverables.filter((x) => !x.done).length} livrable(s) restant(s)`, href: "#stagiaire-missions", icon: "sablier" as const })),
    ...(!hoursToday ? [{ t: "Heures du jour non saisies", d: "Pensez-y avant de partir.", href: "#stagiaire-temps", icon: "agenda" as const }] : []),
  ];

  const groups: Freq[] = ["jour", "semaine", "mois"];
  return (
    <>
      <PageHead eyebrow={frLong(today) + " · votre journée chez Socrate"} title={<Lettrine>{hello() + me.first}</Lettrine>}>
        {mine.length > 0 && <Button variant="ghost" onClick={cal} icon={<Picto name="agenda" size={18} />}>Mes sessions dans l'agenda</Button>}
      </PageHead>

      <Reveal className="st-hero">
        <Anneau value={pct} size={104} label={`${pct} % des tâches du jour`}><b className="st-hero-n">{doneDaily}<small>/{daily.length}</small></b></Anneau>
        <div className="st-hero-t">
          <span className="eyebrow">Aujourd'hui</span>
          <p>{pct === 100 ? "Tout est fait pour aujourd'hui. La boîte de réception vous remercie." : pct === 0 ? "Votre journée commence : les demandes entrantes d'abord, le projet de fond ensuite." : `Encore ${daily.length - doneDaily} tâche${daily.length - doneDaily > 1 ? "s" : ""} pour boucler la journée.`}</p>
        </div>
        <div className="st-hero-k">
          <div><b>{prios.filter((p) => !m.checks["prio-" + p.id]).length}</b><span>priorités de Pauline</span></div>
          <div><b>{m.cards.filter((c) => c.col === "encours").length}</b><span>missions en cours</span></div>
          <div><b>{mine.length}</b><span>sessions à venir</span></div>
        </div>
      </Reveal>

      <div className="st-today">
        <div className="st-col">
          <Block title="Mes tâches" aside={<span className="muted small">Elles se décochent seules à la période suivante</span>}>
            {groups.map((g) => {
              const list = tasks.filter((t) => t.freq === g);
              if (!list.length) return null;
              const done = list.filter((t) => isDone(t.id, g)).length;
              return (
                <div key={g} className="st-tasks">
                  <div className="st-tasks-h"><span className="lbl">{FREQ_LABEL[g]}</span><span className="muted small">{done}/{list.length}</span></div>
                  <ul>
                    {list.map((t) => {
                      const on = isDone(t.id, g);
                      return (
                        <motion.li key={t.id} layout className={on ? "on" : ""} transition={{ duration: 0.5, ease }}>
                          <Tick on={on} onClick={() => toggle(t.id, g, t.label)} label={t.label} />
                          <div><b>{t.label}</b><span className="muted small">{t.detail}</span></div>
                          {t.href ? <a className="link small" href={t.href}>Ouvrir</a> : t.id.startsWith("u-") ? <button type="button" className="link small" onClick={() => removeTask(t.id)}>Retirer</button> : <span />}
                        </motion.li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            <form className="st-add" onSubmit={(e) => { e.preventDefault(); addTask(); }}>
              <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ajouter une tâche récurrente…" aria-label="Nouvelle tâche récurrente" />
              <select value={freq} onChange={(e) => setFreq(e.target.value as Freq)} aria-label="Fréquence"><option value="jour">Chaque jour</option><option value="semaine">Chaque semaine</option><option value="mois">Chaque mois</option></select>
              <Button type="submit" disabled={label.trim().length < 3} icon={<Picto name="plus" size={16} />}>Ajouter</Button>
            </form>
          </Block>
        </div>

        <div className="st-col">
          <section className="st-prios">
            <div className="st-prios-h">
              <Cachet initials="PP" text="LES PRIORITÉS DE PAULINE · SOCRATE INSTITUTE · " size={74} tone="latte" />
              <div><span className="eyebrow">Les priorités de Pauline</span><h2>Ce qui compte cette semaine</h2></div>
            </div>
            <ul>
              {prios.map((p) => {
                const on = !!m.checks["prio-" + p.id];
                return (
                  <li key={p.id} className={on ? "on" : ""}>
                    <Tick on={on} onClick={() => prio(p.id, p.text)} label={p.text} />
                    <p>{p.text}</p>
                    {p.due && <Tag tone={on ? "ok" : daysBetween(today, p.due) <= 2 ? "latte" : "wait"}>{on ? "Fait" : "Pour le " + frShort(p.due)}</Tag>}
                  </li>
                );
              })}
            </ul>
          </section>

          <Block title="Mes prochaines sessions" aside={<a className="link small" href="#stagiaire-missions">Rétroplanning</a>}>
            {mine.length === 0 && <p className="muted">Aucune session prévue pour vous ces prochaines semaines.</p>}
            <div className="st-sess">
              {mine.map((s, i) => {
                const d = new Date(s.date + "T12:00:00");
                return (
                  <Reveal key={s.id} delay={i * 0.06} className="st-sess-row">
                    <div className="st-date"><b>{d.getDate()}</b><span>{d.toLocaleDateString("fr-FR", { month: "short" })}</span></div>
                    <div><b>{s.title}</b><span className="muted small">{clientName(s.client)} · {s.place} · {s.time}</span><span className="st-role">Votre rôle : {s.role}</span></div>
                    <a className="link small" href={"#admin-session-" + s.id}>La session</a>
                  </Reveal>
                );
              })}
            </div>
          </Block>

          <Block title="Rappels">
            <ul className="st-rem">
              <AnimatePresence initial={false}>
                {reminders.length === 0 && <motion.li key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="muted">Rien à signaler. Tout est à jour.</motion.li>}
                {reminders.map((r) => (
                  <motion.li key={r.t} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
                    <span className="st-rem-i"><Picto name={r.icon} size={22} /></span>
                    <div><b>{r.t}</b><span className="muted small">{r.d}</span></div>
                    <a className="link small" href={r.href}>Voir</a>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </Block>
        </div>
      </div>
      <Filet kind="losange" className="st-filet" />
    </>
  );
}
