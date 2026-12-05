import { motion } from "motion/react";
import { useState } from "react";
import { Lettrine, Wordmark } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { Button, Reveal, Tag, Tabs, ease } from "../components/UI";
import { Cachet, Filet, Jauge, Picto } from "../design";
import { clientName, ics } from "../lib/office";
import { useStore } from "../lib/store";
import { CRITERIA, MEETINGS, STATUT_LABEL, fullName, type Member } from "./data";
import { Block, usePrintSheet } from "./kit";
import { download, esc, frShort, todayIso, uid, useMember, wordDoc } from "./state";

/* Entretiens de suivi (objectifs, auto-évaluation, retours de Pauline), rapport d'étonnement,
   évaluation de fin de stage (ou bilan annuel pour les salariés). */

type View = "entretiens" | "etonnement" | "fin";
const ETON = [
  { id: "surpris", t: "Ce qui m'a surpris·e", h: "Une habitude de l'équipe, une exigence des Maisons, un outil…" },
  { id: "manque", t: "Ce qui m'a manqué", h: "Une information, un accès, un repère, au bon moment." },
  { id: "changer", t: "Ce que je changerais", h: "Une idée concrète, même petite." },
  { id: "garder", t: "Ce qu'il faut garder", h: "Ce qui fonctionne et qu'il ne faudrait surtout pas perdre." },
];

export default function Suivi({ me }: { me: Member }) {
  const [view, setView] = useState<View>("entretiens");
  const trainee = me.statut === "stage" || me.statut === "alternance" || me.statut === "auto";
  return (
    <>
      <PageHead eyebrow={`Avec ${me.tutor}, votre tutrice`} title={<Lettrine>Entretiens de suivi</Lettrine>} />
      <div className="st-tabs"><Tabs value={view} onChange={(v) => setView(v as View)} layoutId="st-suivi" items={[{ id: "entretiens", label: "Objectifs et entretiens" }, { id: "etonnement", label: "Rapport d'étonnement" }, { id: "fin", label: trainee ? "Évaluation de fin de stage" : "Bilan annuel" }]} /></div>
      {view === "entretiens" && <Entretiens me={me} />}
      {view === "etonnement" && <Etonnement me={me} />}
      {view === "fin" && <Fin me={me} trainee={trainee} />}
    </>
  );
}

function Entretiens({ me }: { me: Member }) {
  const { log, notify } = useStore();
  const [m, set] = useMember(me.id);
  const [nl, setNl] = useState("");
  const name = fullName(me);
  const r = m.review;
  const meets = MEETINGS[me.id] ?? [];
  const next = meets.find((x) => !x.done);
  const setR = (p: Partial<typeof r>) => set((x) => ({ ...x, review: { ...x.review, ...p } }));
  const avg = CRITERIA.filter((c) => r.self[c]).length ? CRITERIA.reduce((s, c) => s + (r.self[c] ?? 0), 0) / CRITERIA.filter((c) => r.self[c]).length : 0;
  const send = () => {
    setR({ selfSent: Date.now() });
    log("stagiaire", `${name} a envoyé son auto-évaluation avant « ${next?.title ?? "l'entretien"} » (moyenne ${avg.toFixed(1).replace(".", ",")}/5)`, "#stagiaire-suivi");
    notify("Auto-évaluation envoyée à Pauline.");
  };
  const prep = () => {
    const html = `<p style="letter-spacing:3pt;font-size:9pt">SOCRATE INSTITUTE · PRÉPARATION D'ENTRETIEN</p><h1>${esc(next?.title ?? "Entretien de suivi")}</h1><p>${esc(name)} · ${esc(STATUT_LABEL[me.statut])} · ${next ? frShort(next.date) : ""}</p>
<h2>Objectifs</h2><table><tr><th>Objectif</th><th>Avancement</th></tr>${r.objectives.map((o) => `<tr><td>${esc(o.label)}</td><td>${o.pct} %</td></tr>`).join("")}</table>
<h2>Auto-évaluation</h2><table><tr><th>Critère</th><th>Note /5</th></tr>${CRITERIA.map((c) => `<tr><td>${c}</td><td>${r.self[c] ?? "–"}</td></tr>`).join("")}</table><p>${esc(r.selfNote)}</p>`;
    download(`Preparation entretien - ${name}.doc`, wordDoc("Préparation d'entretien", html), "application/msword");
    notify("Préparation téléchargée (.doc).");
  };
  return (
    <div className="st-suivi">
      <div className="st-col">
        <Block title="Mes objectifs" aside={<span className="muted small">Faites glisser pour mettre à jour</span>}>
          <ul className="st-objs">
            {r.objectives.map((o) => (
              <li key={o.id}>
                <div className="st-obj-h"><b>{o.label}</b><span>{o.pct} %</span></div>
                <Jauge value={o.pct} />
                <input type="range" min={0} max={100} step={5} value={o.pct} aria-label={`Avancement : ${o.label}`} onChange={(e) => setR({ objectives: r.objectives.map((x) => (x.id === o.id ? { ...x, pct: +e.target.value } : x)) })} onMouseUp={() => o.pct === 100 && notify("Objectif atteint. Pauline le verra à l'entretien.")} />
              </li>
            ))}
          </ul>
          <form className="st-add" onSubmit={(e) => { e.preventDefault(); if (nl.trim().length > 3) { setR({ objectives: [...r.objectives, { id: "ob" + uid(), label: nl.trim(), pct: 0 }] }); setNl(""); notify("Objectif ajouté, à valider avec Pauline."); } }}>
            <input value={nl} onChange={(e) => setNl(e.target.value)} placeholder="Proposer un objectif…" aria-label="Nouvel objectif" />
            <Button type="submit" disabled={nl.trim().length < 4} icon={<Picto name="plus" size={16} />}>Ajouter</Button>
          </form>
        </Block>

        <Block title={next ? `Auto-évaluation · ${next.title}` : "Auto-évaluation"} aside={r.selfSent ? <Tag tone="ok">Envoyée le {frShort(new Date(r.selfSent).toISOString().slice(0, 10))}</Tag> : undefined}>
          <div className="st-crit">
            {CRITERIA.map((c) => (
              <div key={c} className="st-crit-r">
                <span>{c}</span>
                <div className="st-dots" role="radiogroup" aria-label={c}>
                  {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={r.self[c] === n} aria-label={`${n} sur 5`} className={(r.self[c] ?? 0) >= n ? "on" : ""} onClick={() => setR({ self: { ...r.self, [c]: n } })} />)}
                </div>
              </div>
            ))}
          </div>
          <label className="st-f">Ce dont je suis fier·e, ce sur quoi j'ai besoin d'aide<textarea rows={3} value={r.selfNote} onChange={(e) => setR({ selfNote: e.target.value })} /></label>
          <div className="row end">
            <button type="button" className="link small" onClick={prep}>Télécharger ma préparation</button>
            <Button disabled={CRITERIA.some((c) => !r.self[c])} onClick={send} icon={<Picto name="enveloppe" size={18} />}>{r.selfSent ? "Renvoyer à Pauline" : "Envoyer à Pauline"}</Button>
          </div>
        </Block>
      </div>

      <div className="st-col">
        <Block title="Mes entretiens">
          <ol className="st-meets">
            {meets.map((x, i) => (
              <Reveal key={x.id} delay={i * 0.06} className={"st-meet" + (x.done ? " done" : x === next ? " next" : "")}>
                <span className="st-meet-dot" />
                <div>
                  <span className="eyebrow">{frShort(x.date)}{x.done ? " · réalisé" : x === next ? " · prochain" : ""}</span>
                  <b>{x.title}</b>
                  {x.feedback && <div className="st-fb"><span className="lbl">Les retours de Pauline</span><ul>{x.feedback.map((f) => <li key={f}>{f}</li>)}</ul></div>}
                  {x === next && <button type="button" className="link small" onClick={() => { ics([{ title: `Socrate · ${x.title}`, start: `${x.date}T10:00:00`, end: `${x.date}T10:45:00`, place: "Bureau Socrate", detail: "Avec Pauline" }], "entretien-socrate.ics"); notify("Entretien ajouté à votre agenda (.ics)."); }}>Ajouter à mon agenda</button>}
                </div>
              </Reveal>
            ))}
          </ol>
        </Block>
        <div className="st-quote"><Cachet initials="PP" size={70} tone="line" /><p>« On progresse vite quand on ose proposer. Arrivez à l'entretien avec vos réponses, pas seulement vos questions. »</p><span className="muted small">Pauline</span></div>
      </div>
    </div>
  );
}

function Etonnement({ me }: { me: Member }) {
  const { log, notify } = useStore();
  const [m, set] = useMember(me.id);
  const e = m.review.eton;
  const words = Object.values(e).join(" ").split(/\s+/).filter(Boolean).length;
  const ok = ETON.filter((x) => (e[x.id] ?? "").trim().length > 10).length >= 2;
  const name = fullName(me);
  const html = () => `<p style="letter-spacing:3pt;font-size:9pt">SOCRATE INSTITUTE · RAPPORT D'ÉTONNEMENT</p><h1>Rapport d'étonnement</h1><p>${esc(name)} · ${esc(me.role)} · ${frShort(todayIso())}</p>${ETON.map((x) => `<h2>${x.t}</h2><p>${esc(e[x.id] ?? "").replace(/\n/g, "<br>")}</p>`).join("")}`;
  const send = () => {
    set((x) => ({ ...x, review: { ...x.review, etonSent: Date.now() }, onboard: x.onboard.includes("o17") ? x.onboard : [...x.onboard, "o17"] }));
    log("stagiaire", `${name} a remis son rapport d'étonnement (${words} mots)`, "#stagiaire-suivi");
    notify("Rapport remis à Pauline. Merci pour ce regard neuf.");
  };
  return (
    <Block title="Mon rapport d'étonnement" aside={m.review.etonSent ? <Tag tone="ok">Remis le {frShort(new Date(m.review.etonSent).toISOString().slice(0, 10))}</Tag> : <span className="muted small">À J30</span>}>
      <p className="muted st-lead">Votre regard de nouvel arrivant vaut de l'or : il se perd après quelques semaines. Il est lu avec attention, beaucoup d'outils de cette plateforme en sont nés.</p>
      <div className="st-eton">
        {ETON.map((x, i) => (
          <motion.label key={x.id} className="st-eton-i" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: i * 0.06, ease }}>
            <span className="st-eton-n">{["I", "II", "III", "IV"][i]}</span>
            <b>{x.t}</b>
            <textarea rows={4} value={e[x.id] ?? ""} placeholder={x.h} onChange={(ev) => set((s) => ({ ...s, review: { ...s.review, eton: { ...s.review.eton, [x.id]: ev.target.value } } }))} />
          </motion.label>
        ))}
      </div>
      <div className="row end">
        <span className="muted small">{words} mots</span>
        <button type="button" className="link small" disabled={!ok} onClick={() => { download(`Rapport d'etonnement - ${name}.doc`, wordDoc("Rapport d'étonnement", html()), "application/msword"); notify("Rapport téléchargé (.doc)."); }}>Télécharger</button>
        <Button disabled={!ok} onClick={send} icon={<Picto name="enveloppe" size={18} />}>{m.review.etonSent ? "Remettre à nouveau" : "Remettre à Pauline"}</Button>
      </div>
    </Block>
  );
}

function Fin({ me, trainee }: { me: Member; trainee: boolean }) {
  const { log, notify } = useStore();
  const [m, set] = useMember(me.id);
  const [portal, print] = usePrintSheet();
  const f = m.review.final;
  const name = fullName(me);
  const delivered = m.cards.filter((c) => c.col === "livre");
  const setF = (p: Partial<typeof f>) => set((x) => ({ ...x, review: { ...x.review, final: { ...x.review.final, ...p } } }));
  const ok = f.missions.trim().length > 10 && f.skills.trim().length > 10 && f.grade > 0 && f.recommend !== null;
  const title = trainee ? "Évaluation de fin de stage" : "Bilan annuel";
  const sheet = (
    <article className="st-paper st-final">
      <header className="st-paper-top"><Wordmark width={120} /><Cachet initials="S" size={80} tone="line" date={frShort(todayIso())} /></header>
      <span className="eyebrow">{title}</span>
      <h1>{name}</h1>
      <p className="muted">{me.role} · {STATUT_LABEL[me.statut]} · depuis le {frShort(me.since)}{me.until ? ` jusqu'au ${frShort(me.until)}` : ""}</p>
      <Filet kind="double" />
      <h3>Missions réalisées</h3><p>{f.missions}</p>
      <h3>Compétences acquises</h3><p>{f.skills}</p>
      <h3>Objectifs</h3><ul>{m.review.objectives.map((o) => <li key={o.id}>{o.label} · {o.pct} %</li>)}</ul>
      <h3>Appréciation personnelle</h3><p>{f.grade}/5 · {f.recommend ? "Je recommanderais Socrate Institute." : "Je ne recommanderais pas Socrate Institute en l'état."}</p>
      {f.next && <><h3>La suite</h3><p>{f.next}</p></>}
      <div className="st-sig-foot"><div><span className="lbl">Le membre de l'équipe</span><em>{name}</em></div><div><span className="lbl">La tutrice</span><em>Appréciation à compléter par Pauline</em></div></div>
    </article>
  );
  const send = () => {
    set((x) => ({ ...x, review: { ...x.review, finalSent: Date.now() } }));
    log("stagiaire", `${name} a remis son ${title.toLowerCase()} (${f.grade}/5)`, "#stagiaire-suivi");
    notify(`${title} remis à Pauline.`);
  };
  return (
    <div className="st-two">
      <Block title={title} aside={m.review.finalSent ? <Tag tone="ok">Remis</Tag> : undefined}>
        <div className="st-form">
          <label className="st-f">Missions réalisées<textarea rows={4} value={f.missions} onChange={(e) => setF({ missions: e.target.value })} placeholder="Les projets menés, les livrables, les sessions suivies…" /></label>
          {delivered.length > 0 && !f.missions && <button type="button" className="link small st-left" onClick={() => setF({ missions: delivered.map((c) => `${c.title} (${clientName(c.client)}, livré le ${frShort(c.due)})`).join("\n") })}>Reprendre mes {delivered.length} missions livrées</button>}
          <label className="st-f">Compétences acquises<textarea rows={3} value={f.skills} onChange={(e) => setF({ skills: e.target.value })} placeholder="Ce que vous savez faire aujourd'hui, et que vous ne saviez pas faire en arrivant." /></label>
          <div className="st-crit-r"><span>Mon appréciation de {trainee ? "ce stage" : "cette année"}</span><div className="st-dots" role="radiogroup" aria-label="Appréciation">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={f.grade === n} aria-label={`${n} sur 5`} className={f.grade >= n ? "on" : ""} onClick={() => setF({ grade: n })} />)}</div></div>
          <div className="st-crit-r"><span>Recommanderiez-vous Socrate ?</span><div className="chips"><button type="button" className={"chip" + (f.recommend === true ? " on" : "")} onClick={() => setF({ recommend: true })}>Oui</button><button type="button" className={"chip" + (f.recommend === false ? " on" : "")} onClick={() => setF({ recommend: false })}>Non</button></div></div>
          <label className="st-f">La suite (projet, souhait, idée pour Socrate)<textarea rows={2} value={f.next} onChange={(e) => setF({ next: e.target.value })} /></label>
          <div className="row end">
            <button type="button" className="link small" disabled={!ok} onClick={() => print(sheet, `${title} - ${name}`)}>Version PDF</button>
            <Button disabled={!ok} onClick={send} icon={<Picto name="enveloppe" size={18} />}>Remettre à Pauline</Button>
          </div>
        </div>
      </Block>
      <div className="st-paper-wrap">{sheet}</div>
      {portal}
    </div>
  );
}
