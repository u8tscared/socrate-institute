import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Lettrine, Wordmark } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { Button, Reveal, Tag, ease } from "../components/UI";
import { Compteur, Picto } from "../design";
import { STATE_LABEL, STATE_TONE, type Line } from "../lib/office";
import { useStore } from "../lib/store";
import { STATUT_LABEL, fullName, type Member } from "./data";
import { Block, usePrintSheet } from "./kit";
import { csv, download, eur, frShort, iso, monthLabel, todayIso, useMember, type Sent } from "./state";

/* Feuille de temps → facture mensuelle (auto-entrepreneur), état de gratification (stage)
   ou relevé d'heures (salariés, alternants), envoyé à Socrate. */

const TRANSPORT = 88.8; // abonnement mensuel fictif, pris en charge à 50 %

function monthDays(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  const out: string[] = [];
  for (let d = new Date(y, m - 1, 1); d.getMonth() === m - 1; d.setDate(d.getDate() + 1)) out.push(iso(d));
  return out;
}
const kindOf = (me: Member): Sent["kind"] => (me.statut === "auto" ? "facture" : me.statut === "stage" ? "gratification" : "releve");
const KIND_T: Record<Sent["kind"], string> = { facture: "Facture", gratification: "État de gratification", releve: "Relevé d'heures" };

export function linesFor(me: Member, hours: number, ym: string): { lines: Line[]; sub: number; total: number } {
  if (me.statut === "auto") {
    const sub = Math.round(hours * me.rate * 100) / 100;
    const total = Math.round((sub / 0.9) * 100) / 100;
    return { sub, total, lines: [
      { label: `Forfait horaire · missions de ${monthLabel(ym).toLowerCase()}`, qty: hours, unit: "heure", price: me.rate },
      { label: "Prise en charge des cotisations (10 %)", qty: 1, unit: "forfait", price: Math.round((total - sub) * 100) / 100 },
    ] };
  }
  if (me.statut === "stage") {
    const sub = Math.round(hours * me.rate * 100) / 100;
    const tr = TRANSPORT / 2;
    return { sub, total: sub + tr, lines: [
      { label: `Gratification · heures de présence de ${monthLabel(ym).toLowerCase()}`, qty: hours, unit: "heure", price: me.rate },
      { label: "Abonnement transport, prise en charge à 50 %", qty: 1, unit: "mois", price: tr },
    ] };
  }
  return { sub: 0, total: 0, lines: [{ label: `Heures réalisées en ${monthLabel(ym).toLowerCase()}`, qty: hours, unit: "heure", price: 0 }] };
}

export default function Temps({ me }: { me: Member }) {
  const { log, notify, addBill, bills } = useStore();
  const [m, set] = useMember(me.id);
  const [portal, print] = usePrintSheet();
  const name = fullName(me);
  const now = new Date();
  const months = [-2, -1, 0].map((k) => iso(new Date(now.getFullYear(), now.getMonth() + k, 1)).slice(0, 7));
  const [ym, setYm] = useState(months[1]);
  const days = useMemo(() => monthDays(ym), [ym]);
  const work = days.filter((d) => { const w = new Date(d + "T12:00:00").getDay(); return w !== 0 && w !== 6; });
  const today = todayIso();
  const total = work.reduce((s, d) => s + (m.hours[d] ?? 0), 0);
  const weeks = useMemo(() => {
    const out: string[][] = [];
    work.forEach((d) => { const w = new Date(d + "T12:00:00").getDay(); if (w === 1 || !out.length) out.push([]); out[out.length - 1].push(d); });
    return out;
  }, [work]);
  const setH = (d: string, v: number) => set((x) => ({ ...x, hours: { ...x.hours, [d]: Math.max(0, Math.min(12, v)) } }));
  const fill = () => {
    const per = Math.round((me.hoursWeek / 5) * 2) / 2;
    set((x) => { const h = { ...x.hours }; work.filter((d) => d <= today && !h[d]).forEach((d) => (h[d] = per)); return { ...x, hours: h }; });
    notify(`Jours ouvrés passés remplis à ${String(per).replace(".", ",")} h.`);
  };
  const exportCsv = () => {
    const rows: (string | number)[][] = [["Date", "Jour", "Heures"]];
    weeks.forEach((w, k) => { w.forEach((d) => rows.push([d, new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long" }), String(m.hours[d] ?? 0).replace(".", ",")])); rows.push([`Semaine ${k + 1}`, "Total", String(w.reduce((s, d) => s + (m.hours[d] ?? 0), 0)).replace(".", ",")]); });
    rows.push([], ["Total du mois", "", String(total).replace(".", ",")]);
    download(`Feuille de temps - ${name} - ${monthLabel(ym)}.csv`, csv(rows), "text/csv");
    notify("Feuille de temps exportée (.csv).");
  };

  /* La pièce du mois */
  const kind = kindOf(me);
  const already = m.sent.find((s) => s.month === ym);
  const seq = m.sent.filter((s) => s.kind === "facture").length + 3;
  const num = already?.num ?? (kind === "facture" ? `${me.last.slice(0, 3).toUpperCase()}-${ym.slice(0, 4)}-${String(seq).padStart(3, "0")}` : kind === "gratification" ? `GRAT-${ym}-${me.id.toUpperCase()}` : `REL-${ym}-${me.id.toUpperCase()}`);
  const { lines, sub, total: amount } = linesFor(me, total, ym);
  const bill = already?.billId ? bills.find((b) => b.id === already.billId) : undefined;
  const doc = <InvoiceDoc me={me} num={num} ym={ym} date={already ? iso(new Date(already.at)) : today} lines={lines} sub={sub} total={amount} hours={total} />;
  const send = () => {
    let billId: string | undefined;
    if (kind !== "releve") {
      billId = addBill({ kind: "facture", num, client: "Socrate Institute", title: `${name} · ${KIND_T[kind]} · ${monthLabel(ym)}`, date: today, due: today, terms: 0, lines, state: "a-regler", from: name, review: true, notes: kind === "facture" ? "TVA non applicable, article 293 B du CGI. Règlement à réception." : "Gratification de stage, exonérée dans la limite du plafond légal." });
    }
    set((x) => ({ ...x, sent: [{ id: "s" + Date.now(), month: ym, num, amount, hours: total, kind, billId, at: Date.now() }, ...x.sent] }));
    log("stagiaire", `${name} a envoyé ${kind === "facture" ? "sa facture" : kind === "gratification" ? "son état de gratification" : "son relevé d'heures"} de ${monthLabel(ym).toLowerCase()} · ${String(total).replace(".", ",")} h${amount ? " · " + eur(amount) : ""}`, kind === "releve" ? "#stagiaire-temps" : "#admin-facturation");
    notify(kind === "releve" ? "Relevé envoyé : il part avec la paie du mois." : "Envoyé à Socrate. Pauline la valide, le virement suit.");
  };

  return (
    <>
      <PageHead eyebrow={STATUT_LABEL[me.statut]} title={<Lettrine>Temps et facture</Lettrine>}>
        <Button variant="ghost" onClick={exportCsv} icon={<Picto name="telecharger" size={18} />}>Exporter en CSV</Button>
      </PageHead>
      <div className="chips st-months">{months.map((x) => <button key={x} type="button" className={"chip" + (ym === x ? " on" : "")} onClick={() => setYm(x)}>{monthLabel(x)}{m.sent.some((s) => s.month === x) ? " · envoyé" : ""}</button>)}</div>

      <div className="st-temps">
        <Block title={<>Feuille de temps <span className="muted">· {monthLabel(ym)}</span></>} aside={<button type="button" className="link small" onClick={fill} disabled={!!already}>Remplir les jours ouvrés</button>}>
          <div className="st-sheet-k">
            <div><span className="lbl">Total du mois</span><b><Compteur key={ym + total} to={total} decimals={total % 1 ? 1 : 0} suffix=" h" duration={0.8} /></b></div>
            <div><span className="lbl">Contrat</span><b>{me.hoursWeek} h / sem.</b></div>
            <div><span className="lbl">Jours saisis</span><b>{work.filter((d) => m.hours[d]).length}/{work.length}</b></div>
          </div>
          <div className="st-week-h"><span>Sem.</span>{["Lun", "Mar", "Mer", "Jeu", "Ven"].map((x) => <span key={x}>{x}</span>)}<span>Total</span></div>
          {weeks.map((w, k) => {
            const first = new Date(w[0] + "T12:00:00").getDay();
            const wt = w.reduce((s, d) => s + (m.hours[d] ?? 0), 0);
            return (
              <motion.div key={w[0]} className="st-week" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: k * 0.05, ease }}>
                <span className="st-week-n">{k + 1}</span>
                {Array.from({ length: first - 1 }, (_, i) => <span key={"e" + i} className="st-day off" />)}
                {w.map((d) => (
                  <label key={d} className={"st-day" + (d === today ? " today" : "") + (d > today ? " future" : "")}>
                    <span>{new Date(d + "T12:00:00").getDate()}</span>
                    <input type="number" inputMode="decimal" min={0} max={12} step={0.5} value={m.hours[d] ?? ""} placeholder="–" disabled={!!already} onChange={(e) => setH(d, parseFloat(e.target.value) || 0)} aria-label={`Heures du ${frShort(d)}`} />
                  </label>
                ))}
                {Array.from({ length: Math.max(0, 5 - (first - 1) - w.length) }, (_, i) => <span key={"f" + i} className="st-day off" />)}
                <b className={"st-week-t" + (wt > me.hoursWeek ? " over" : "")}>{String(wt).replace(".", ",")} h</b>
              </motion.div>
            );
          })}
          {already && <p className="muted small st-note">Ce mois est envoyé : la feuille est verrouillée. Une correction se demande à Pauline dans la messagerie.</p>}
        </Block>

        <div className="st-inv-side">
          <Reveal className="st-inv-card">
            <span className="eyebrow">{KIND_T[kind]} de {monthLabel(ym).toLowerCase()}</span>
            <div className="st-inv-sum">
              <b>{kind === "releve" ? `${String(total).replace(".", ",")} h` : eur(amount)}</b>
              <span className="muted small">{kind === "facture" ? `${String(total).replace(".", ",")} h × ${eur(me.rate)}, cotisations absorbées (10 %)` : kind === "gratification" ? `${String(total).replace(".", ",")} h × ${eur(me.rate)} + transport à 50 %` : "Transmis pour la paie, aucun montant à saisir."}</span>
            </div>
            {already ? (
              <div className="row"><Tag tone="ok">Envoyé le {frShort(iso(new Date(already.at)))}</Tag>{bill && <Tag tone={STATE_TONE[bill.state]}>{STATE_LABEL[bill.state]}</Tag>}</div>
            ) : <p className="muted small">{total ? "Vérifiez l'aperçu, puis envoyez : la pièce arrive dans la facturation de Socrate." : "Saisissez vos heures pour préparer la pièce."}</p>}
            <div className="row end">
              <button type="button" className="link" disabled={!total} onClick={() => print(doc, `${KIND_T[kind]} ${num}`)}>Télécharger en PDF</button>
              {!already && <Button disabled={!total} onClick={send} icon={<Picto name="enveloppe" size={18} />}>Envoyer à Socrate</Button>}
            </div>
          </Reveal>
          <div className="st-paper-wrap">{doc}</div>
          {m.sent.length > 0 && (
            <Block title="Historique">
              <ul className="st-hist">
                {m.sent.map((s) => { const b = s.billId ? bills.find((x) => x.id === s.billId) : undefined; return (
                  <li key={s.id}><div><b>{KIND_T[s.kind]} · {monthLabel(s.month)}</b><span className="muted small">{s.num} · {String(s.hours).replace(".", ",")} h{s.amount ? " · " + eur(s.amount) : ""}</span></div>{b ? <Tag tone={STATE_TONE[b.state]}>{STATE_LABEL[b.state]}</Tag> : <Tag tone="ok">Transmis</Tag>}</li>
                ); })}
              </ul>
            </Block>
          )}
        </div>
      </div>
      {portal}
    </>
  );
}

/* La pièce au modèle Socrate : émetteur, destinataire, objet, tableau quantité / description / prix / total. */
export function InvoiceDoc({ me, num, ym, date, lines, sub, total, hours }: { me: Member; num: string; ym: string; date: string; lines: Line[]; sub: number; total: number; hours: number }) {
  const kind = kindOf(me);
  return (
    <article className="st-paper">
      <header className="st-paper-top">
        <div className="st-paper-from">
          <b>{fullName(me)}{kind === "facture" ? ", EI" : ""}</b>
          {kind === "facture" && <span>SIRET {me.siret}</span>}
          {kind !== "facture" && <span>{STATUT_LABEL[me.statut]}</span>}
          <span>{me.city}</span><span>{me.email}</span>
        </div>
        <div className="st-paper-kind"><b>{KIND_T[kind]}</b><span>N° {num}</span><span>{frShort(date)}</span></div>
      </header>
      <div className="st-paper-to"><span className="lbl">Destinataire</span><Wordmark width={96} /><span>Socrate Institute · Paris</span><span>À l'attention de Pauline, fondatrice</span></div>
      <p className="st-paper-obj"><b>Objet :</b> {KIND_T[kind]} {monthLabel(ym).toLowerCase()}</p>
      <div className="st-scroll">
        <table className="st-paper-t">
          <thead><tr><th>Quantité</th><th>Description</th><th>Prix unit.</th><th>Total</th></tr></thead>
          <tbody>{lines.map((l) => <tr key={l.label}><td>{String(l.qty).replace(".", ",")}{l.unit === "heure" ? " h" : ""}</td><td>{l.label}</td><td>{kind === "releve" ? "—" : eur(l.price)}</td><td>{kind === "releve" ? "—" : eur(l.qty * l.price)}</td></tr>)}</tbody>
        </table>
      </div>
      {kind === "releve" ? (
        <div className="st-paper-tot"><div className="big"><span>Heures du mois</span><b>{String(hours).replace(".", ",")} h</b></div></div>
      ) : (
        <div className="st-paper-tot">
          <div><span>Sous-total</span><b>{eur(kind === "facture" ? sub : sub)}</b></div>
          <div className="big"><span>{kind === "facture" ? "Total, cotisations absorbées" : "Net à verser"}</span><b>{eur(total)}</b></div>
        </div>
      )}
      <footer className="st-paper-legal">
        {kind === "facture" && <><p>TVA non applicable, article 293 B du Code général des impôts.</p><p>Mode de règlement : virement, coordonnées bancaires communiquées à l'administration de Socrate. Conditions de règlement : à réception de facture.</p><p>En cas de retard : pénalités au taux légal et indemnité forfaitaire de 40 € pour frais de recouvrement.</p></>}
        {kind === "gratification" && <p>Gratification de stage versée selon la convention, exonérée de cotisations dans la limite du plafond légal. Remboursement de 50 % de l'abonnement de transport sur justificatif.</p>}
        {kind === "releve" && <p>Relevé transmis pour l'établissement de la paie. Les heures au-delà du contrat sont validées par Pauline.</p>}
      </footer>
    </article>
  );
}
