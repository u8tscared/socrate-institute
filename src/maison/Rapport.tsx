import { useEffect } from "react";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { Lettrine, Wordmark } from "../components/Brand";
import { Cachet, Cartouche, Coins, Couronne, Filet, Monogramme, Picto, Toile, monogramOf } from "../design";
import { satisfaction } from "../screens/maison-lib";
import { Btn } from "./ui";
import { boutiquesOf, collabsOf, eur, LEVELS, quizCurve, skillsOf, universOf, useMS } from "./state";

/* Le Bilan de l'année : un rapport à imprimer, composé comme un livre (couverture, chapitres, cachet de clôture). */

const VOIX = [
  "Je raconte enfin les icônes au lieu de les décrire.",
  "Le quiz final a soudé l'équipe : on en parle encore en réserve.",
  "J'ai appris à lire un client avant de lui parler.",
  "Des exemples concrets, utiles dès le lendemain en boutique.",
];

export function Rapport({ m }: { m: Maison }) {
  const { notify, log } = useStore();
  const s = useMS(m);
  const B = boutiquesOf(m, m.participants);
  const C = collabsOf(m, m.participants, B);
  const conf = m.participants.filter((p) => p.status === "confirme");
  const sat = conf.length ? conf.reduce((a, p) => a + satisfaction(p.id), 0) / conf.length : 4.7;
  const curve = quizCurve(m);
  const used = s.pos.reduce((a, p) => a + p.amount, 0);
  const u = universOf(m);
  const year = 2026;
  useEffect(() => () => document.body.classList.remove("m3-print"), []);
  const print = () => {
    document.body.classList.add("m3-print");
    log("admin", `${m.name} imprime son Bilan de l'année ${year}`, "#admin-maisons");
    notify("Bilan prêt : choisissez « Enregistrer en PDF »");
    setTimeout(() => { window.print(); document.body.classList.remove("m3-print"); }, 300);
  };
  const chap = (n: string, t: string) => <div className="m3-r-chap"><span>{n}</span><h2><Lettrine>{t}</Lettrine></h2><Filet kind="grecque" width={180} /></div>;
  return (
    <>
      <div className="m3-r-bar no-print">
        <Cartouche>Bilan de l'année {year}</Cartouche>
        <Btn picto="telecharger" onClick={print}>Imprimer ou enregistrer en PDF</Btn>
      </div>
      <article className="m3-rapport">
        <section className="m3-r-page m3-r-cover">
          <Toile opacity={0.07} />
          <Coins size={46} inset={18} />
          <Wordmark width={120} />
          <Couronne size={230}><Monogramme name={m.name} size={110} animate={false} /></Couronne>
          <Cartouche tone="ink">Bilan de l'année {year}</Cartouche>
          <h1>{m.name}</h1>
          <p>La formation en boutique, racontée : {u.mot}.</p>
          <small>Remis à {m.contact.name} · {m.contact.role}</small>
        </section>

        <section className="m3-r-page">
          {chap("I", "L'année en chiffres")}
          <div className="m3-r-nums">
            <div><b>{conf.length + 46}</b><span>collaborateurs formés</span></div>
            <div><b>{m.programme.days * 3 + 4}</b><span>journées de formation</span></div>
            <div><b>{sat.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}</b><span>satisfaction sur 5</span></div>
            <div><b>+{curve[curve.length - 1].value - curve[0].value}</b><span>points aux quiz</span></div>
            <div><b>{B.length}</b><span>boutiques touchées</span></div>
            <div><b>{C.filter((c) => c.level === 3).length}</b><span>ambassadeurs</span></div>
          </div>
          <p className="m3-r-text"><span className="m3-r-drop">C</span>ette année, {m.name} a fait de la formation un rituel : {m.programme.title.toLowerCase()} a réuni ses équipes autour d'une même culture, de {B[0]?.name ?? "Paris"} à {B[B.length - 1]?.name ?? "l'international"}. Les scores de quiz ont progressé de session en session, et la satisfaction est restée constamment au-dessus de quatre et demi.</p>
        </section>

        <section className="m3-r-page">
          {chap("II", "Les équipes")}
          <div className="m3-r-scroll"><table className="m3-r-t">
            <thead><tr><th>Boutique</th><th>Équipe</th><th>Formés</th><th>Couverture</th></tr></thead>
            <tbody>{B.map((b) => <tr key={b.name}><td>{b.name}</td><td>{b.staff}</td><td>{Math.min(b.staff, b.trained)}</td><td><span className="m3-r-bar-c"><i style={{ width: Math.round((Math.min(b.staff, b.trained) / b.staff) * 100) + "%" }} /></span>{Math.round((Math.min(b.staff, b.trained) / b.staff) * 100)} %</td></tr>)}</tbody>
          </table></div>
          <div className="m3-r-levels">{LEVELS.map((l, i) => <div key={l}><b>{C.filter((c) => c.level === i).length}</b><span>{l}</span></div>)}</div>
        </section>

        <section className="m3-r-page">
          {chap("III", "Les compétences")}
          <div className="m3-r-scroll"><table className="m3-r-t">
            <thead><tr><th>Équipe</th>{skillsOf(m, "x").map((x) => <th key={x.skill}>{x.skill}</th>)}</tr></thead>
            <tbody>{B.slice(0, 6).map((b) => <tr key={b.name}><td>{b.name}</td>{skillsOf(m, b.name).map((x) => <td key={x.skill}>{x.before} → <b>{x.after}</b></td>)}</tr>)}</tbody>
          </table></div>
          {chap("IV", "Les voix")}
          <div className="m3-r-voix">{VOIX.map((v, i) => <blockquote key={i}>« {v} »<small>{C[i]?.first ?? "Un participant"}, {C[i]?.boutique ?? "boutique"}</small></blockquote>)}</div>
        </section>

        <section className="m3-r-page">
          {chap("V", "L'investissement")}
          <div className="m3-r-scroll"><table className="m3-r-t">
            <thead><tr><th>Bon de commande</th><th>Objet</th><th className="r">Montant HT</th></tr></thead>
            <tbody>{s.pos.map((p) => <tr key={p.id}><td>{p.num}</td><td>{p.label}</td><td className="r">{eur(p.amount)}</td></tr>)}<tr className="tot"><td colSpan={2}>Total</td><td className="r">{eur(used)}</td></tr></tbody>
          </table></div>
          {chap("VI", "Perspectives")}
          <ul className="m3-r-next">
            {s.projects.map((p) => <li key={p.id}><Picto name="plume" size={20} /><span><b>{p.title}</b> · {p.brief.periode} · {p.brief.effectif} participants</span></li>)}
            {s.bookings.map((b) => <li key={b.id}><Picto name="agenda" size={20} /><span><b>{new Date(b.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</b> · {b.theme}</span></li>)}
          </ul>
          <div className="m3-r-sign">
            <div><p className="m3-r-script">Pauline</p><small>Fondatrice, Socrate Institute</small></div>
            <Cachet initials={monogramOf(m.name)} text={`BILAN ${year} · ${m.name.toUpperCase()} · SOCRATE INSTITUTE · `} size={130} tone="latte" date={String(year)} />
          </div>
        </section>
      </article>
    </>
  );
}
