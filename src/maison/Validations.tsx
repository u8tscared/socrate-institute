import { motion } from "motion/react";
import { useState } from "react";
import type { Maison } from "../lib/data";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { Cachet, Picto, monogramOf } from "../design";
import { printHtml, MHead, Panel, Btn } from "./ui";
import { quoteHtml, quoteOf } from "./devis";
import { actorOf, dateFr, domainOf, editMS, eur, ROLES, uid, useMS, type Project, type RoleId } from "./state";

/* Multi-responsables : chacun son rôle, et toute proposition passe deux niveaux de validation avant de partir chez Socrate. */

const STAGES = ["Rédigée", "Niveau 1", "Niveau 2", "Chez Socrate"];
const stageOf = (p: Project) => (p.status === "attente-n1" ? 1 : p.status === "attente-n2" ? 2 : p.status === "refuse" ? -1 : 3);

export function Validations({ m }: { m: Maison }) {
  const st = useStore();
  const s = useMS(m);
  const me = actorOf(s);
  const [comment, setComment] = useState<Record<string, string>>({});
  const [np, setNp] = useState({ name: "", role: "lecture" as RoleId });
  const canN1 = me.role === "formation";
  const canN2 = me.role === "direction" || me.role === "achats";

  const decide = (p: Project, ok: boolean) => {
    const level = p.status === "attente-n1" ? 1 : 2;
    const c = comment[p.id]?.trim() || (ok ? "Validé." : "À revoir.");
    const final = ok && level === 2;
    editMS(m, (x) => ({
      ...x,
      projects: x.projects.map((y) => y.id !== p.id ? y : { ...y, status: !ok ? "refuse" : level === 1 ? "attente-n2" : "transmis", approvals: [...y.approvals, { level: level as 1 | 2, by: me.name, at: Date.now(), ok, comment: c }] }),
      msgs: final ? [...x.msgs, { id: uid("g"), at: Date.now() + 1000, from: "socrate", author: "Pauline · Socrate", text: `Nous avons bien reçu « ${p.title} », validé par ${me.name}. La proposition définitive vous parvient sous 48 heures.` }] : x.msgs,
    }));
    if (final) {
      const q = quoteOf(p.brief);
      st.addBill({ kind: "devis", num: "D-2027-" + String(100 + Math.floor(Math.random() * 800)), client: m.id, title: p.title, date: new Date().toISOString().slice(0, 10), state: "brouillon", lines: q.lines, notes: `Demande ${p.ref} validée par ${m.name} (deux niveaux).` });
      st.log("admin", `${m.name} a validé « ${p.title} » à deux niveaux : un devis brouillon de ${eur(q.ht)} HT est prêt en facturation`, "#admin-facturation");
      st.notify("Validé au niveau 2 : la demande part chez Socrate");
    } else {
      st.log("admin", `${m.name} · ${me.name} a ${ok ? "validé au niveau 1" : "refusé"} « ${p.title} »`, "#admin-maisons");
      st.notify(ok ? "Validé au niveau 1. La direction prend le relais." : "Demande renvoyée à son auteur");
    }
    setComment({ ...comment, [p.id]: "" });
  };
  const addPerson = () => {
    if (!np.name.trim()) return;
    const email = np.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".") + "@" + domainOf(m);
    editMS(m, (x) => ({ ...x, people: [...x.people, { id: uid("u"), name: np.name.trim(), email, role: np.role }] }));
    st.log("admin", `${m.name} a ajouté ${np.name} (${ROLES[np.role].label}) à son espace`, "#admin-maisons");
    st.notify(`${np.name} est invité·e dans l'espace`);
    setNp({ name: "", role: "lecture" });
  };
  return (
    <>
      <MHead eyebrow={`${s.people.length} responsables · ${s.projects.filter((p) => p.status.startsWith("attente")).length} en attente`} title="Validations" picto="sceau">
        <Btn tone="ghost" picto="plume" onClick={() => go("maison", "projet")}>Nouvelle demande</Btn>
      </MHead>
      <Panel title="Qui agit ?" picto="cle" className="m3-actors">
        <p className="muted small">Pour la démonstration, changez de responsable : chaque rôle voit les actions qui lui reviennent.</p>
        <div className="m3-people">
          {s.people.map((p) => (
            <div key={p.id} className={"m3-person" + (p.id === s.actor ? " on" : "")}>
              <button className="m3-person-b" onClick={() => { editMS(m, (x) => ({ ...x, actor: p.id })); st.notify(`Vous agissez en tant que ${p.name}`); }}>
                <span className="m3-pres-a">{p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                <span><b>{p.name}</b><small>{p.email}</small></span>
              </button>
              <select value={p.role} aria-label={"Rôle de " + p.name} onChange={(e) => { editMS(m, (x) => ({ ...x, people: x.people.map((y) => (y.id === p.id ? { ...y, role: e.target.value as RoleId } : y)) })); st.notify(`${p.name} : ${ROLES[e.target.value as RoleId].label}`); }}>
                {(Object.keys(ROLES) as RoleId[]).map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}
              </select>
            </div>
          ))}
        </div>
        <div className="m3-add-person">
          <input placeholder="Prénom Nom" value={np.name} onChange={(e) => setNp({ ...np, name: e.target.value })} aria-label="Nom du responsable" />
          <select value={np.role} onChange={(e) => setNp({ ...np, role: e.target.value as RoleId })} aria-label="Rôle">{(Object.keys(ROLES) as RoleId[]).map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}</select>
          <Btn picto="plus" onClick={addPerson}>Inviter</Btn>
        </div>
        <div className="m3-roles">{(Object.keys(ROLES) as RoleId[]).map((r) => <div key={r}><b>{ROLES[r].label}</b><small>{ROLES[r].can}</small></div>)}</div>
      </Panel>

      <div className="m3-projects">
        {s.projects.length === 0 && <p className="muted">Aucune demande. <button className="link" onClick={() => go("maison", "projet")}>Rédiger un brief</button></p>}
        {s.projects.map((p) => {
          const k = stageOf(p);
          const can = (p.status === "attente-n1" && canN1) || (p.status === "attente-n2" && canN2);
          return (
            <Panel key={p.id} className={"m3-proj " + p.status}>
              <div className="m3-proj-h">
                <div><small className="muted">{p.ref} · rédigée par {p.author} le {dateFr(p.at, { day: "numeric", month: "long" })}</small><h3>{p.title}</h3><small>{p.brief.public} · {p.brief.effectif} participants · {p.brief.format} · {p.brief.periode}</small></div>
                <b className="m3-proj-amt">{eur(p.total)} <small>HT</small></b>
              </div>
              <div className="m3-stages">
                {STAGES.map((x, i) => (
                  <div key={x} className={"m3-stage" + (k === -1 && i > 0 ? " ko" : i < k || (k === 3 && i === 3) ? " done" : i === k ? " now" : "")}>
                    <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }}>{(i < k || k === 3) ? <Picto name="coche" size={14} flat /> : null}</motion.i>
                    <span>{x}</span>
                  </div>
                ))}
              </div>
              {p.approvals.length > 0 && <ul className="m3-appr">{p.approvals.map((a, i) => <li key={i}><Picto name={a.ok ? "sceau" : "plume"} size={18} /><span><b>Niveau {a.level} · {a.ok ? "validé" : "refusé"}</b> par {a.by} · {dateFr(a.at)}<small>« {a.comment} »</small></span></li>)}</ul>}
              {p.status === "transmis" && <div className="m3-proj-done"><Cachet initials={monogramOf(m.name)} text="VALIDÉ · DEUX NIVEAUX · TRANSMIS À SOCRATE · " size={84} tone="latte" /><span>Transmis à Socrate. Le devis définitif arrive dans vos Documents.</span></div>}
              {p.status.startsWith("attente") && (
                can ? (
                  <div className="m3-decide">
                    <input placeholder="Un commentaire pour la suite (facultatif)" value={comment[p.id] ?? ""} onChange={(e) => setComment({ ...comment, [p.id]: e.target.value })} aria-label="Commentaire" />
                    <Btn tone="ghost" onClick={() => decide(p, false)}>Refuser</Btn>
                    <Btn picto="sceau" onClick={() => decide(p, true)}>Valider au niveau {p.status === "attente-n1" ? 1 : 2}</Btn>
                  </div>
                ) : <p className="muted small">En attente de {p.status === "attente-n1" ? "la responsable formation (niveau 1)" : "la direction retail ou des achats (niveau 2)"}. Changez de responsable ci-dessus pour valider.</p>
              )}
              <div className="row"><button className="link" onClick={() => printHtml(p.title, quoteHtml(m, p.title, p.ref, p.brief))}>Imprimer la proposition</button></div>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
