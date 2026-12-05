import { motion } from "motion/react";
import { Lettrine, MaisonMark } from "../components/Brand";
import { STEPS, type Maison } from "../lib/data";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { Arche, Cachet, Compteur, Couronne, Ecriture, Filet, Monogramme, Picto, Toile, monogramOf, type PictoName } from "../design";
import { actorOf, dateFr, quizCurve, ROLES, T0, universOf, useMS } from "./state";

/* Accueil « salon privé » : le chiffre de la Maison, son univers, ce qui attend la responsable aujourd'hui. */

const DOORS: { id: string; t: string; d: string; p: PictoName }[] = [
  { id: "tableau", t: "Tableau de bord", d: "Présence, quiz, satisfaction, retour sur investissement", p: "graphe" },
  { id: "malle", t: "La Malle", d: "Supports, capsules, fiches, certificats", p: "malle" },
  { id: "carte", t: "La carte", d: "Vos boutiques et équipes formées", p: "epingle" },
  { id: "trombinoscope", t: "Le trombinoscope", d: "Niveaux et distinctions", p: "participant" },
  { id: "projet", t: "Un nouveau projet", d: "Un brief guidé, une proposition en trois minutes", p: "plume" },
  { id: "rapport", t: "Bilan de l'année", d: "Le rapport à imprimer", p: "laurier" },
];

export function Salon({ m }: { m: Maison }) {
  const st = useStore();
  const s = useMS(m);
  const me = actorOf(s);
  const u = universOf(m);
  const h = new Date().getHours();
  const hello = h < 5 || h >= 18 ? "Bonsoir" : "Bonjour";
  const confirmed = m.participants.filter((p) => p.status === "confirme").length;
  const pres = m.participants.length ? Math.round((confirmed / m.participants.length) * 100) : 0;
  const quiz = quizCurve(m);
  const next = s.bookings.filter((b) => new Date(b.date).getTime() > T0).sort((a, b) => a.date.localeCompare(b.date))[0];
  const days = next ? Math.max(0, Math.round((new Date(next.date).getTime() - Date.now()) / 86400000)) : null;
  const toSign = m.docs.filter((d) => d.state === "a-signer");
  const waiting = s.projects.filter((p) => (p.status === "attente-n1" && me.role === "formation") || (p.status === "attente-n2" && (me.role === "direction" || me.role === "achats")));
  const pending = s.bookings.filter((b) => b.status === "demande");
  const lastSoc = [...s.msgs].reverse().find((x) => x.from === "socrate");
  const todo = [
    ...toSign.map((d) => ({ t: `Signer « ${d.title} »`, d: d.ref + (d.amount ? " · " + d.amount : ""), go: "documents", p: "emargement" as PictoName })),
    ...waiting.map((p) => ({ t: `Valider « ${p.title} »`, d: `Niveau ${p.status === "attente-n1" ? 1 : 2} · ${p.total.toLocaleString("fr-FR")} € HT`, go: "validations", p: "sceau" as PictoName })),
    ...pending.map((b) => ({ t: `Dates demandées le ${dateFr(b.date, { day: "numeric", month: "long" })}`, d: "En attente de confirmation par Socrate", go: "agenda", p: "agenda" as PictoName })),
    ...(m.participants.length < m.programme.seats ? [{ t: "Compléter la liste des participants", d: `${m.programme.seats - m.participants.length} places libres`, go: "participants", p: "participant" as PictoName }] : []),
  ];
  const since = 2019 + (monogramOf(m.name).charCodeAt(0) % 6);
  return (
    <div className="m3-salon">
      <section className="m3-salon-hero">
        <Toile opacity={0.06} />
        <div className="m3-salon-copy">
          <div className="m3-salon-mark"><MaisonMark maison={m} size="md" /><span>Salon privé</span></div>
          <h1>{hello}, <Lettrine>{me.name.split(" ")[0]}</Lettrine></h1>
          <p className="m3-salon-lead"><Ecriture text={`Bienvenue chez vous. Ici se tient la formation de ${m.name} : ${u.mot}.`} /></p>
          <div className="m3-salon-role"><Picto name="cle" size={18} /> Vous agissez en tant que <b>{ROLES[me.role].label}</b></div>
          <div className="row">
            <button className="btn solid" onClick={() => go("maison", "tableau")}><span>Ouvrir le tableau de bord</span></button>
            <button className="btn ghost" onClick={() => go("maison", "presentation")}><span>Mode comité</span></button>
          </div>
        </div>
        <div className="m3-salon-art">
          <Arche fill="clatte" className="m3-salon-window">
            <Monogramme name={m.name} size={170} tone="line" />
            <span className="m3-salon-univ"><Picto name={u.picto} size={26} draw /> {u.matiere}</span>
          </Arche>
          <div className="m3-salon-seal"><Cachet initials={monogramOf(m.name)} text={`${m.name.toUpperCase()} · PARTENAIRE SOCRATE · `} size={118} date={"depuis " + since} spin /></div>
        </div>
      </section>

      <section className="m3-kpis">
        {[
          { v: <Compteur to={confirmed + 46} />, l: "collaborateurs formés depuis le début", p: "participant" as PictoName },
          { v: <Compteur to={pres} suffix=" %" />, l: "de présence confirmée", p: "emargement" as PictoName },
          { v: <Compteur to={4.7} decimals={1} suffix=" / 5" />, l: "de satisfaction moyenne", p: "etoile" as PictoName },
          { v: <Compteur to={quiz[quiz.length - 1].value - quiz[0].value} prefix="+" suffix=" pts" />, l: "de progression aux quiz", p: "quiz" as PictoName },
          { v: days === null ? <span>—</span> : <Compteur to={days} suffix=" j" />, l: next ? `avant la prochaine session · ${dateFr(next.date, { day: "numeric", month: "long" })}` : "aucune session à venir", p: "sablier" as PictoName },
        ].map((k, i) => (
          <motion.div key={i} className="m3-kpi" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.8 }}>
            <Picto name={k.p} size={26} draw />
            <b>{k.v}</b>
            <span>{k.l}</span>
          </motion.div>
        ))}
      </section>

      <div className="m3-salon-grid">
        <section className="m3-panel">
          <div className="m3-panel-h"><Picto name="plume" size={22} /><h3>À traiter aujourd'hui</h3><span className="m3-panel-a">{todo.length}</span></div>
          {todo.length === 0 ? <p className="muted">Rien ne vous attend. Le salon est en ordre.</p> : (
            <ul className="m3-todo">
              {todo.map((t, i) => (
                <li key={i}><button onClick={() => go("maison", t.go)}><Picto name={t.p} size={24} /><span><b>{t.t}</b><small>{t.d}</small></span><Picto name="fleche" size={18} flat /></button></li>
              ))}
            </ul>
          )}
        </section>
        <section className="m3-panel m3-journey">
          <div className="m3-panel-h"><Picto name="boussole" size={22} /><h3>Le programme en un regard</h3></div>
          <div className="m3-steps">
            {STEPS.map((x, i) => (
              <div key={x} className={"m3-step" + (i < m.step ? " done" : i === m.step ? " now" : "")}>
                <svg viewBox="0 0 40 48" width="34"><path d="M4 46V20a16 16 0 0 1 32 0v26z" /></svg>
                <span>{x}</span>
              </div>
            ))}
          </div>
          <p className="muted small">{m.programme.title} · {m.programme.subtitle} · {m.programme.days} journée{m.programme.days > 1 ? "s" : ""} · {m.programme.city}</p>
        </section>
        <section className="m3-panel m3-letter">
          <div className="m3-panel-h"><Picto name="enveloppe" size={22} /><h3>Le dernier mot de Socrate</h3></div>
          {lastSoc ? <>
            <blockquote>« {lastSoc.text} »</blockquote>
            <small className="muted">{lastSoc.author} · {dateFr(lastSoc.at, { day: "numeric", month: "long" })}</small>
          </> : <p className="muted">Pas encore d'échange.</p>}
          <button className="link" onClick={() => go("maison", "echanges")}>Répondre</button>
        </section>
      </div>

      <Filet kind="grecque" style={{ margin: "56px 0 34px" }} />
      <h2 className="m3-h2"><Lettrine>Les portes du salon</Lettrine></h2>
      <div className="m3-doors">
        {DOORS.map((d, i) => (
          <motion.button key={d.id} className="m3-door" onClick={() => go("maison", d.id)} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.9 }} whileHover={{ y: -8 }}>
            <span className="m3-door-arch"><Picto name={d.p} size={56} draw /></span>
            <b>{d.t}</b>
            <small>{d.d}</small>
          </motion.button>
        ))}
      </div>
      <div className="m3-salon-foot">
        <Couronne size={120}><span className="m3-crown-n"><Compteur to={st.activity.filter((a) => a.text.includes(m.name)).length + 12} /></span></Couronne>
        <p className="muted small">échanges entre {m.name} et Socrate cette année</p>
      </div>
    </div>
  );
}
