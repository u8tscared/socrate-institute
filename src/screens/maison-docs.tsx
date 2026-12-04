import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Lettrine, MaisonMark, Seal, Wordmark } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { Button, Field, Modal, ease } from "../components/UI";
import type { Doc, Maison } from "../lib/data";
import { eur2, total } from "../lib/office";
import { useStore } from "../lib/store";
import { BillPaper } from "./Office";
import { billFor, billOrDraft, setM2, stateOf, useM2 } from "./maison-lib";

/* La vue document : une page A4 à la charte, imprimable ou enregistrable en PDF. */

export function Viewer({ open, title, onClose, actions, children }: { open: boolean; title: string; onClose: () => void; actions?: ReactNode; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    document.body.classList.add("m2-printing");
    return () => { removeEventListener("keydown", k); document.body.classList.remove("m2-printing"); };
  }, [open, onClose]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="m2-viewer" role="dialog" aria-modal="true" aria-label={title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          <div className="m2-viewer-bar">
            <button type="button" className="icon-btn" aria-label="Fermer le document" onClick={onClose}><Glyph.close /></button>
            <b>{title}</b>
            <div className="m2-viewer-actions">
              {actions}
              <Button variant="latte" onClick={() => window.print()} icon={<Glyph.upload />}>Imprimer ou PDF</Button>
            </div>
          </div>
          <motion.div className="m2-viewer-page" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* Feuille A4 générique pour les pièces qui ne sont pas des devis ou des factures. */
function Sheet({ m, kind, title, ref_, children }: { m: Maison; kind: string; title: string; ref_: string; children: ReactNode }) {
  return (
    <div className="paper m2-sheet">
      <div className="paper-top">
        <Wordmark width={120} />
        <div className="paper-kind"><b>{kind}</b><span>{ref_}</span></div>
      </div>
      <div className="paper-parties">
        <div><span className="lbl">Organisme</span><b>Socrate Institute</b><span>Paris</span><span>Certifié Qualiopi · actions de formation</span></div>
        <div><span className="lbl">Bénéficiaire</span><b>{m.name}</b><span>{m.group}</span><span>{m.programme.city}</span></div>
      </div>
      <h3 className="paper-title">{title}</h3>
      {children}
      <div className="m2-sheet-foot"><span>pour</span><MaisonMark maison={m} size="sm" /></div>
    </div>
  );
}

function DocBody({ m, d }: { m: Maison; d: Doc }) {
  const { bills } = useStore();
  const s = useM2();
  const state = stateOf(s, bills, m, d);
  const pay = s.paid[m.id + ":" + d.id];
  if (d.kind === "devis" || d.kind === "facture") {
    const b = billOrDraft(bills, m, d);
    return (
      <div className="m2-paper-wrap">
        <BillPaper b={b} to={{ name: m.name, group: m.group, city: m.programme.city }} />
        {(state === "regle" || state === "signe") && (
          <motion.div className="m2-paper-stamp" initial={{ scale: 2, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} transition={{ duration: 0.7, ease }}>
            <Seal size={128} spin={false} text={state === "regle" ? "RÉGLÉ · MERCI · SOCRATE INSTITUTE · " : "SIGNÉ · BON POUR ACCORD · SOCRATE · "} />
          </motion.div>
        )}
        {pay && <p className="m2-paid-line">Réglé par virement le {pay.date} · référence {pay.ref} · {pay.amount}</p>}
      </div>
    );
  }
  const days = m.sessions.length ? m.sessions : [];
  if (d.kind === "convention")
    return (
      <Sheet m={m} kind="Convention" title={d.title} ref_={d.ref}>
        <ol className="m2-articles">
          <li><b>Objet.</b> Socrate Institute réalise pour {m.name} l'action de formation « {m.programme.title} » ({m.programme.subtitle}), au bénéfice de ses collaborateurs.</li>
          <li><b>Durée et effectif.</b> {m.programme.days} journée{m.programme.days > 1 ? "s" : ""} de 7 heures, pour {m.programme.seats} participants au plus, à {m.programme.city}.</li>
          <li><b>Dates.</b> {days.length ? days.map((x) => `${x.weekday.toLowerCase()} ${x.day} ${x.month} 2027, ${x.time}`).join(" ; ") : "fixées d'un commun accord après signature de la proposition"}.</li>
          <li><b>Moyens pédagogiques.</b> Apports en salon privé, études de cas tirées de l'univers de la Maison, quiz interactifs, livret participant.</li>
          <li><b>Suivi et évaluation.</b> Émargement par demi-journée, quiz de positionnement et de fin de parcours, questionnaire de satisfaction, certificat de réalisation.</li>
          <li><b>Prix.</b> Selon la proposition acceptée ; paiement par virement à 30 jours.</li>
          <li><b>Accessibilité.</b> Toute situation de handicap peut être signalée à la référente : la formation est adaptée.</li>
        </ol>
        <div className="m2-signs"><div><span className="lbl">Pour Socrate Institute</span><i>Pauline, fondatrice</i></div><div><span className="lbl">Pour {m.name}</span><i>{m.contact.name}</i></div></div>
      </Sheet>
    );
  return (
    <Sheet m={m} kind={d.kind === "programme" ? "Programme" : d.kind === "certificat" ? "Certificat" : "Fiche"} title={d.title} ref_={d.ref}>
      <p className="m2-sheet-lead">{m.programme.title} · {m.programme.subtitle} · {m.programme.days} journée{m.programme.days > 1 ? "s" : ""} · {m.programme.seats} places · {m.programme.city}</p>
      <div className="m2-prog">
        <div><span className="lbl">Objectifs</span><ul><li>Maîtriser l'histoire et les codes de la Maison et de son secteur</li><li>Raconter les pièces icônes avec justesse et émotion</li><li>Adapter l'accueil à chaque culture de clientèle</li></ul></div>
        <div><span className="lbl">Déroulé</span>
          {days.length ? (
            <ul>{days.map((x) => <li key={x.id}><b>{x.weekday} {x.day} {x.month}</b> · {x.time}<br />{x.topic}</li>)}</ul>
          ) : <p className="muted">Les dates se fixent après la signature de la proposition.</p>}
        </div>
      </div>
      <p className="paper-legal">Prérequis : aucun. Public : équipes de vente et de boutique. Évaluation : quiz et mises en situation. Délai d'accès : trois semaines après signature.</p>
    </Sheet>
  );
}

export function DocViewer({ m, doc, onClose, onSign, onPay }: { m: Maison; doc: Doc | null; onClose: () => void; onSign: (d: Doc) => void; onPay: (d: Doc) => void }) {
  const { bills } = useStore();
  const s = useM2();
  const state = doc ? stateOf(s, bills, m, doc) : "disponible";
  return (
    <Viewer
      open={!!doc}
      title={doc ? `${doc.title} · ${doc.ref}` : ""}
      onClose={onClose}
      actions={doc && (
        <>
          {state === "a-signer" && <Button onClick={() => onSign(doc)} icon={<Glyph.sign />}>Signer</Button>}
          {state === "a-regler" && <Button onClick={() => onPay(doc)} icon={<Glyph.arrow />}>Régler</Button>}
        </>
      )}
    >
      {doc && <DocBody m={m} d={doc} />}
    </Viewer>
  );
}

/* Règlement par virement : coordonnées, références, puis la facture passe à « réglée » des deux côtés. */
const IBAN = "FR76 1234 5678 9012 3456 7890 123"; // fictif
export function PayModal({ m, doc, onClose }: { m: Maison; doc: Doc | null; onClose: () => void }) {
  const { bills, updateBill, log, notify } = useStore();
  const [date, setDate] = useState("");
  const [ref, setRef] = useState("");
  const [payer, setPayer] = useState("");
  const [done, setDone] = useState(false);
  const bill = doc ? billFor(bills, m, doc) : undefined;
  const ttc = bill ? eur2(Math.abs(total(bill)) * 1.2) : doc?.amount ?? "";
  const num = bill?.num ?? doc?.ref.replace(/^.*n°\s*/, "") ?? "";
  useEffect(() => {
    if (!doc) return;
    setDate(new Date().toISOString().slice(0, 10)); setRef(""); setPayer(m.name + " · comptabilité fournisseurs"); setDone(false);
  }, [doc, m.name]);
  const copy = (t: string, what: string) => { navigator.clipboard?.writeText(t.replace(/\s/g, "")).then(() => notify(what + " copié"), () => notify(what + " : " + t)); };
  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doc || !date) return;
    const fr = new Date(date + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    setM2((s) => ({ ...s, paid: { ...s.paid, [m.id + ":" + doc.id]: { at: Date.now(), date: fr, ref: ref.trim() || num, payer, amount: ttc } } }));
    if (bill) updateBill(bill.id, { state: "regle" });
    log("admin", `${m.name} a réglé « ${doc.title} » ${num} (${ttc}${bill ? " TTC" : ""}, virement du ${fr})`, "#admin-facturation");
    notify("Règlement enregistré. Socrate est prévenue.");
    setDone(true);
  };
  return (
    <Modal open={!!doc} onClose={onClose} label="Régler la facture">
      {doc && (done ? (
        <motion.div className="m2-done" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <span className="m2-done-mark"><Glyph.check /></span>
          <h3>Facture {num} réglée</h3>
          <p className="muted">Le virement est noté dans votre espace et dans la facturation de Socrate. La pièce porte désormais la mention « réglé ».</p>
          <div className="row center"><Button onClick={onClose} icon={<Glyph.check />}>Fermer</Button></div>
        </motion.div>
      ) : (
        <form className="modal-form" onSubmit={confirm}>
          <div className="eyebrow">{doc.ref} · {ttc}{bill ? " TTC" : ""}</div>
          <h2><Lettrine>Régler</Lettrine> par virement</h2>
          <p className="muted">Effectuez le virement depuis votre banque avec la référence ci-dessous, puis indiquez-le ici : Socrate rapproche le paiement dès réception.</p>
          <dl className="m2-bank">
            <div><dt>Bénéficiaire</dt><dd>Socrate Institute</dd></div>
            <div><dt>IBAN</dt><dd>{IBAN} <button type="button" className="link" onClick={() => copy(IBAN, "IBAN")}>Copier</button></dd></div>
            <div><dt>BIC</dt><dd>SOCRFRPPXXX</dd></div>
            <div><dt>Référence à indiquer</dt><dd><b>{num}</b> <button type="button" className="link" onClick={() => copy(num, "Référence")}>Copier</button></dd></div>
            <div><dt>Montant</dt><dd><b>{ttc}</b>{bill ? " TTC" : ""}</dd></div>
          </dl>
          <div className="two">
            <Field id="pay-d" label="Date du virement" type="date" value={date} onChange={setDate} />
            <Field id="pay-r" label="Votre référence de virement" value={ref} onChange={setRef} />
          </div>
          <Field id="pay-p" label="Donneur d'ordre" value={payer} onChange={setPayer} />
          <div className="row end"><button type="button" className="link" onClick={onClose}>Plus tard</button><Button type="submit" disabled={!date} icon={<Glyph.check />}>Confirmer le règlement</Button></div>
        </form>
      ))}
    </Modal>
  );
}
