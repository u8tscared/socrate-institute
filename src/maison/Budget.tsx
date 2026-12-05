import { motion } from "motion/react";
import { useState } from "react";
import type { Maison } from "../lib/data";
import { total } from "../lib/office";
import { useStore } from "../lib/store";
import { Compteur, Picto } from "../design";
import { download, toCsv } from "../screens/maison-lib";
import { MHead, Panel, Btn, printHtml } from "./ui";
import { dateFr, editMS, eur, uid, useMS, type PO } from "./state";

/* Budget formation : consommé, engagé, restant, et les bons de commande que la Maison émet vers Socrate. */

const PO_L: Record<PO["status"], string> = { emis: "Émis", engage: "Engagé", facture: "Facturé" };

export function Budget({ m }: { m: Maison }) {
  const st = useStore();
  const s = useMS(m);
  const [f, setF] = useState({ label: "", amount: "" });
  const [edit, setEdit] = useState(false);
  const sum = (k: PO["status"]) => s.pos.filter((p) => p.status === k).reduce((a, p) => a + p.amount, 0);
  const used = sum("facture"), eng = sum("engage") + sum("emis"), rest = Math.max(0, s.budget - used - eng);
  const bills = st.bills.filter((b) => b.client === m.id);
  const C = 2 * Math.PI * 80;
  const seg = [{ v: used, c: "var(--ink)" }, { v: eng, c: "var(--latte)" }, { v: rest, c: "var(--clatte)" }];
  let acc = 0;
  const add = () => {
    const amount = Number(f.amount.replace(/\s/g, "").replace(",", "."));
    if (!f.label.trim() || !amount) return st.notify("Indiquez un objet et un montant");
    const num = "BC-2027-" + String(10 + s.pos.length).padStart(3, "0");
    editMS(m, (x) => ({ ...x, pos: [{ id: uid("po"), num, at: Date.now(), label: f.label.trim(), amount, status: "emis" }, ...x.pos] }));
    st.log("admin", `${m.name} émet le bon de commande ${num} : ${f.label.trim()} (${eur(amount)} HT)`, "#admin-facturation");
    st.notify(`Bon de commande ${num} émis et transmis à Socrate`);
    setF({ label: "", amount: "" });
  };
  const move = (p: PO, status: PO["status"]) => {
    editMS(m, (x) => ({ ...x, pos: x.pos.map((y) => (y.id === p.id ? { ...y, status } : y)) }));
    st.log("admin", `${m.name} · ${p.num} passe à « ${PO_L[status]} »`, "#admin-facturation");
    st.notify(`${p.num} : ${PO_L[status].toLowerCase()}`);
  };
  const print = (p: PO) => printHtml(p.num, `<div class="box"><div><p style="letter-spacing:.24em;font-size:11px;text-transform:uppercase">${m.name} · bon de commande</p><h1><span class="L">B</span>on de commande ${p.num}</h1>
<p>Émis le ${dateFr(p.at, { day: "numeric", month: "long", year: "numeric" })} à l'attention de Socrate Institute.</p><table><tr><th>Objet</th><th class="r">Montant HT</th></tr><tr><td>${p.label}</td><td class="r">${eur(p.amount)}</td></tr><tr><th>Total TTC</th><th class="r">${eur(p.amount * 1.2)}</th></tr></table>
<p style="margin-top:40px">Bon pour accord, ${m.contact.name}</p><p style="font-size:12px;opacity:.6">Document fictif généré par la démo.</p></div></div>`);
  return (
    <>
      <MHead eyebrow={`Budget formation 2027 · ${m.name}`} title="Budget" picto="bourse">
        <Btn tone="ghost" picto="telecharger" onClick={() => { download(`budget-${m.id}.csv`, toCsv([["N°", "Objet", "Date", "Montant HT", "Statut"], ...s.pos.map((p) => [p.num, p.label, dateFr(p.at), p.amount, PO_L[p.status]])])); st.notify("Bons de commande exportés"); }}>Exporter</Btn>
      </MHead>
      <div className="m3-budget">
        <Panel className="m3-donut-p">
          <svg viewBox="0 0 200 200" className="m3-donut" role="img" aria-label="Répartition du budget">
            {seg.map((x, i) => {
              const len = s.budget ? (Math.min(x.v, s.budget) / s.budget) * C : 0;
              const off = acc; acc += len;
              return <motion.circle key={i} cx="100" cy="100" r="80" fill="none" stroke={x.c} strokeWidth="18" strokeDasharray={`${len} ${C}`} initial={{ strokeDashoffset: -off + len }} animate={{ strokeDashoffset: -off }} transition={{ duration: 1.4, delay: i * 0.2 }} transform="rotate(-90 100 100)" />;
            })}
            <circle cx="100" cy="100" r="66" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
          </svg>
          <div className="m3-donut-in"><small>Restant</small><b><Compteur key={rest} to={rest} suffix=" €" /></b></div>
        </Panel>
        <div className="m3-budget-k">
          <div><i style={{ background: "var(--ink)" }} /><small>Consommé</small><b>{eur(used)}</b></div>
          <div><i style={{ background: "var(--latte)" }} /><small>Engagé</small><b>{eur(eng)}</b></div>
          <div><i style={{ background: "var(--clatte)" }} /><small>Restant</small><b>{eur(rest)}</b></div>
          <div className="m3-budget-tot">
            <small>Enveloppe annuelle</small>
            {edit ? <input className="m3-input" type="number" defaultValue={s.budget} autoFocus onBlur={(e) => { const v = +e.target.value; if (v > 0) { editMS(m, (x) => ({ ...x, budget: v })); st.notify("Enveloppe mise à jour"); } setEdit(false); }} aria-label="Enveloppe annuelle" />
              : <b>{eur(s.budget)} <button className="link" onClick={() => setEdit(true)}>Modifier</button></b>}
          </div>
        </div>
      </div>
      <div className="m3-grid-2">
        <Panel title="Bons de commande" picto="facture">
          <div className="m3-po-new">
            <input className="m3-input" placeholder="Objet (ex. Fitting Ceremony, session de mars)" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} aria-label="Objet du bon de commande" />
            <input className="m3-input" placeholder="Montant HT" inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} aria-label="Montant HT" />
            <Btn picto="plus" onClick={add}>Émettre</Btn>
          </div>
          <ul className="m3-po">
            {s.pos.map((p) => (
              <li key={p.id}>
                <span><b>{p.num}</b><small>{p.label} · {dateFr(p.at)}</small></span>
                <b>{eur(p.amount)}</b>
                <span className={"m3-st " + p.status}>{PO_L[p.status]}</span>
                <span className="m3-po-a">
                  {p.status === "emis" && <button className="link" onClick={() => move(p, "engage")}>Engager</button>}
                  {p.status === "engage" && <button className="link" onClick={() => move(p, "facture")}>Facturé</button>}
                  <button className="link" onClick={() => print(p)}>Imprimer</button>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Pièces de Socrate" picto="enveloppe">
          {bills.length === 0 ? <p className="muted small">Aucune pièce pour l'instant.</p> : (
            <ul className="m3-po">
              {bills.map((b) => <li key={b.id}><span><b>{b.num}</b><small>{b.title}</small></span><b>{eur(total(b))}</b><span className={"m3-st " + (b.state === "regle" ? "facture" : b.state === "brouillon" ? "emis" : "engage")}>{b.state === "regle" ? "Réglée" : b.state === "brouillon" ? "En préparation" : b.state === "a-regler" ? "À régler" : b.state === "signe" ? "Signé" : b.state === "en-retard" ? "En retard" : "Envoyée"}</span></li>)}
            </ul>
          )}
          <p className="muted small"><Picto name="cle" size={14} /> Synchronisé avec la facturation de Socrate.</p>
        </Panel>
      </div>
    </>
  );
}
