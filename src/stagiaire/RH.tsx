import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine, Wordmark } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { Button, Reveal, Tag, Tabs, ease } from "../components/UI";
import { Cachet, Picto } from "../design";
import { openDoc } from "../docs";
import { useStore } from "../lib/store";
import { FRAIS_CAT, HR_DOCS, REQ_LABEL, STATUT_LABEL, fullName, type HrDoc, type Member, type ReqKind } from "./data";
import { Block, Portal, SignPad, kb, readFile, usePrintSheet } from "./kit";
import { daysBetween, eur, frShort, todayIso, uid, useMember, type Req } from "./state";

/* Mes documents RH (lire, signer au doigt, télécharger la copie) et mes demandes
   (congés, absence, télétravail, note de frais avec justificatif) avec leur statut. */

export default function RH({ me }: { me: Member }) {
  const [tab, setTab] = useState<"docs" | "demandes">("docs");
  const [m] = useMember(me.id);
  const docs = HR_DOCS.filter((d) => !d.for || d.for.includes(me.statut));
  const pending = m.reqs.filter((r) => r.state === "attente").length;
  return (
    <>
      <PageHead eyebrow={STATUT_LABEL[me.statut]} title={<Lettrine>Documents et demandes</Lettrine>} />
      <div className="st-tabs"><Tabs value={tab} onChange={(v) => setTab(v as "docs" | "demandes")} layoutId="st-rh" items={[{ id: "docs", label: `Mes documents (${docs.filter((d) => !m.signed[d.id]).length} à signer)` }, { id: "demandes", label: `Mes demandes${pending ? ` (${pending} en attente)` : ""}` }]} /></div>
      {tab === "docs" ? <Docs me={me} docs={docs} /> : <Demandes me={me} />}
    </>
  );
}

function Docs({ me, docs }: { me: Member; docs: HrDoc[] }) {
  const { log, notify } = useStore();
  const [m, set] = useMember(me.id);
  const [open, setOpen] = useState<HrDoc | null>(null);
  const [img, setImg] = useState<string | null>(null);
  const [read, setRead] = useState(false);
  const [portal, print] = usePrintSheet();
  const name = fullName(me);
  const sign = () => {
    if (!open || !img) return;
    set((x) => ({ ...x, signed: { ...x.signed, [open.id]: { at: todayIso(), img: img.length < 200_000 ? img : undefined } } }));
    log("stagiaire", `${name} a signé ${open.title.charAt(0).toLowerCase() + open.title.slice(1)}`, "#stagiaire-documents");
    notify(`${open.title} signé. La copie est dans vos documents.`);
    setOpen(null);
  };
  const copy = (d: HrDoc) => {
    const s = m.signed[d.id];
    print(
      <article className="st-paper st-sigdoc">
        <header className="st-paper-top"><Wordmark width={120} /><span className="muted small">Copie signée · {frShort(s?.at ?? todayIso())}</span></header>
        <h1>{d.title}</h1>
        <ol>{d.clauses(me).map((c, i) => <li key={i}>{c}</li>)}</ol>
        <div className="st-sig-foot">
          <div><span className="lbl">Pour Socrate Institute</span><Cachet initials="PP" text="SOCRATE INSTITUTE · SIGNÉ ÉLECTRONIQUEMENT · " size={92} tone="line" /></div>
          <div><span className="lbl">{name}, le {frShort(s?.at ?? todayIso())}</span>{s?.img ? <img src={s.img} alt="Signature" /> : <em>Signé électroniquement</em>}</div>
        </div>
      </article>, `${d.title} - ${name}`);
  };
  return (
    <>
      <div className="st-docs">
        {docs.map((d, i) => {
          const s = m.signed[d.id];
          return (
            <Reveal key={d.id} delay={i * 0.05} className={"st-doc" + (s ? " signed" : "")}>
              <span className="st-doc-ill"><Picto name={d.kind === "contrat" ? "plume" : d.kind === "nda" ? "cle" : d.kind === "reglement" ? "colonne" : d.kind === "charte" ? "oeil" : "epingle"} size={34} /></span>
              <b>{d.title}</b>
              <span className="muted small">{s ? "Signé le " + frShort(s.at) : "À lire et signer"}</span>
              <div className="st-doc-a">
                {s ? <><Tag tone="ok">Signé</Tag><button type="button" className="link small" onClick={() => copy(d)}>Copie PDF</button></> : <Button onClick={() => { setOpen(d); setImg(null); setRead(false); }} icon={<Picto name="plume" size={16} />}>Lire et signer</Button>}
                {d.read && <button type="button" className="link small" onClick={() => openDoc(d.read!)}>Texte complet</button>}
              </div>
            </Reveal>
          );
        })}
      </div>
      <Portal><AnimatePresence>
        {open && (
          <motion.div className="sign-sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div className="st-signpage" role="dialog" aria-label={open.title} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.7, ease }} onClick={(e) => e.stopPropagation()}>
              <div className="st-paper-top"><Wordmark width={110} /><span className="muted small">{open.title}</span></div>
              <h2>{open.title}</h2>
              <ol className="st-clauses">{open.clauses(me).map((c, i) => <li key={i}>{c}</li>)}</ol>
              {open.read && <button type="button" className="link small" onClick={() => openDoc(open.read!)}>Lire le texte complet</button>}
              <label className="st-check"><input type="checkbox" checked={read} onChange={(e) => setRead(e.target.checked)} /><span>J'ai lu et j'accepte ce document.</span></label>
              <div className="lbl">Votre signature</div>
              <SignPad onChange={setImg} />
              <div className="row end">
                <button type="button" className="link" onClick={() => setOpen(null)}>Plus tard</button>
                <Button disabled={!img || !read} onClick={sign} icon={<Picto name="coche" size={16} />}>Signer</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence></Portal>
      {portal}
    </>
  );
}

const workdays = (a: string, b: string) => { let n = 0; for (let d = new Date(a + "T12:00:00"); d <= new Date(b + "T12:00:00"); d.setDate(d.getDate() + 1)) { const w = d.getDay(); if (w && w !== 6) n++; } return n; };

function Demandes({ me }: { me: Member }) {
  const { log, notify, addBill, updateBill } = useStore();
  const [m, set] = useMember(me.id);
  const name = fullName(me);
  const [kind, setKind] = useState<ReqKind>("conge");
  const [from, setFrom] = useState(todayIso());
  const [to, setTo] = useState(todayIso());
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState("");
  const [cat, setCat] = useState(FRAIS_CAT[0]);
  const [file, setFile] = useState<Req["file"]>();
  const [fk, setFk] = useState(0);
  const ok = kind === "frais" ? !!file && parseFloat(amount.replace(",", ".")) > 0 && reason.trim().length > 2 : from && (kind === "absence" || kind === "teletravail" || to >= from) && reason.trim().length > 2;
  const submit = () => {
    if (!ok) return;
    const r: Req = { id: "rq" + uid(), kind, from, to: kind === "conge" ? to : undefined, reason: reason.trim(), at: Date.now(), state: "attente" };
    if (kind === "frais") {
      const v = Math.round(parseFloat(amount.replace(",", ".")) * 100) / 100;
      r.amount = v; r.cat = cat; r.file = file;
      r.billId = addBill({ kind: "facture", num: `NDF-${from.slice(0, 7)}-${me.id.toUpperCase()}-${m.reqs.filter((x) => x.kind === "frais").length + 1}`, client: "Socrate Institute", title: `${name} · Note de frais · ${cat}`, date: todayIso(), due: todayIso(), terms: 0, lines: [{ label: `${cat} · ${reason.trim()} · ${frShort(from)} (justificatif : ${file!.name})`, qty: 1, unit: "forfait", price: v }], state: "a-regler", from: name, review: true });
    }
    set((x) => ({ ...x, reqs: [r, ...x.reqs] }));
    const what = kind === "frais" ? `une note de frais de ${eur(r.amount!)} (${cat.toLowerCase()})` : kind === "conge" ? `des congés du ${frShort(from)} au ${frShort(to)}` : kind === "absence" ? `une absence le ${frShort(from)}` : `du télétravail le ${frShort(from)}`;
    log("stagiaire", `${name} demande ${what}`, kind === "frais" ? "#admin-facturation" : "#stagiaire-documents");
    notify("Demande envoyée à Pauline.");
    setReason(""); setAmount(""); setFile(undefined); setFk(fk + 1);
  };
  const answer = (r: Req, yes: boolean) => {
    const text = yes ? (r.kind === "frais" ? "Remboursée avec le prochain virement." : "C'est noté, merci de m'avoir prévenue.") : "Pas possible à cette date, parlons-en au point hebdo.";
    set((x) => ({ ...x, reqs: x.reqs.map((q) => (q.id === r.id ? { ...q, state: yes ? "validee" : "refusee", answer: text } : q)) }));
    if (r.billId) updateBill(r.billId, { state: yes ? "regle" : "refuse" });
    log("admin", `Pauline a ${yes ? "validé" : "refusé"} la demande de ${name} (${REQ_LABEL[r.kind].toLowerCase()})`, "#stagiaire-documents");
    notify(yes ? "Pauline a validé la demande." : "Pauline a refusé la demande.");
  };
  const cancel = (r: Req) => { set((x) => ({ ...x, reqs: x.reqs.filter((q) => q.id !== r.id) })); if (r.billId) updateBill(r.billId, { state: "refuse" }); notify("Demande retirée."); };
  const taken = m.reqs.filter((r) => r.kind === "conge" && r.state === "validee").reduce((s, r) => s + workdays(r.from, r.to ?? r.from), 0);
  const frais = m.reqs.filter((r) => r.kind === "frais").reduce((s, r) => s + (r.amount ?? 0), 0);

  return (
    <div className="st-req">
      <Block title="Nouvelle demande">
        <div className="chips">{(Object.keys(REQ_LABEL) as ReqKind[]).map((k) => <button key={k} type="button" className={"chip" + (kind === k ? " on" : "")} onClick={() => setKind(k)}>{REQ_LABEL[k]}</button>)}</div>
        {kind === "conge" && me.statut === "stage" && <p className="muted small st-note">Votre convention ne prévoit pas de jours de congés : la demande est examinée par Pauline au cas par cas.</p>}
        <form className="st-form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <div className="st-f2">
            <label className="st-f">{kind === "conge" ? "Du" : kind === "frais" ? "Date de la dépense" : "Le"}<input type="date" value={from} onChange={(e) => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value); }} /></label>
            {kind === "conge" && <label className="st-f">Au<input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>}
            {kind === "frais" && <label className="st-f">Montant TTC<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))} placeholder="0,00" /></label>}
          </div>
          {kind === "frais" && <label className="st-f">Catégorie<select value={cat} onChange={(e) => setCat(e.target.value)}>{FRAIS_CAT.map((c) => <option key={c}>{c}</option>)}</select></label>}
          <label className="st-f">{kind === "frais" ? "Objet de la dépense" : "Motif"}<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={kind === "frais" ? "Ex. Train pour la session de Lyon" : kind === "conge" ? "Ex. Fêtes de fin d'année" : "Ex. Rendez-vous médical"} /></label>
          {(kind === "frais" || kind === "absence") && (
            <label className={"st-drop" + (file ? " on" : "")}>
              <input key={fk} type="file" accept="image/*,.pdf" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setFile(await readFile(f)); notify(`Justificatif « ${f.name} » joint.`); } }} />
              <Picto name={file ? "coche" : "telecharger"} size={22} />
              <span>{file ? <><b>{file.name}</b> · {kb(file.size)}</> : kind === "frais" ? "Importer le justificatif (photo ou PDF), obligatoire" : "Joindre un justificatif (facultatif)"}</span>
            </label>
          )}
          {kind === "conge" && from && to >= from && <p className="muted small">{workdays(from, to)} jour{workdays(from, to) > 1 ? "s" : ""} ouvré{workdays(from, to) > 1 ? "s" : ""}.</p>}
          <div className="row end"><Button type="submit" disabled={!ok} icon={<Picto name="enveloppe" size={18} />}>Envoyer à Pauline</Button></div>
        </form>
      </Block>

      <div className="st-req-side">
        <div className="st-req-k">
          <div><b>{taken}</b><span>jour{taken > 1 ? "s" : ""} de congés validé{taken > 1 ? "s" : ""}</span></div>
          <div><b>{eur(frais)}</b><span>notes de frais</span></div>
        </div>
        <Block title="Suivi de mes demandes">
          {m.reqs.length === 0 && <p className="muted">Aucune demande pour l'instant.</p>}
          <ul className="st-reqs">
            <AnimatePresence initial={false}>
              {m.reqs.map((r) => (
                <motion.li key={r.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }}>
                  <div className="st-reqs-top">
                    <b>{REQ_LABEL[r.kind]}{r.amount ? " · " + eur(r.amount) : ""}</b>
                    <Tag tone={r.state === "validee" ? "ok" : r.state === "refusee" ? "dark" : "wait"}>{r.state === "validee" ? "Validée" : r.state === "refusee" ? "Refusée" : "En attente"}</Tag>
                  </div>
                  <span className="muted small">{r.to ? `Du ${frShort(r.from)} au ${frShort(r.to)}` : frShort(r.from)} · {r.reason}{r.cat ? " · " + r.cat : ""}</span>
                  {r.file && (r.file.url ? <a className="link small" href={r.file.url} download={r.file.name}>{r.file.name}</a> : <span className="muted small">{r.file.name}</span>)}
                  {r.answer && <p className="st-answer"><b>Pauline</b>{r.answer}</p>}
                  {r.state === "attente" && (
                    <div className="st-reqs-a">
                      <button type="button" className="link small" onClick={() => cancel(r)}>Retirer</button>
                      <span className="st-demo">Démo, côté Pauline :</span>
                      <button type="button" className="link small" onClick={() => answer(r, true)}>Valider</button>
                      <button type="button" className="link small" onClick={() => answer(r, false)}>Refuser</button>
                    </div>
                  )}
                  {r.state === "attente" && daysBetween(new Date(r.at).toISOString().slice(0, 10), todayIso()) > 2 && <span className="muted small">Envoyée il y a plus de deux jours : une relance douce dans la messagerie ?</span>}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Block>
      </div>
    </div>
  );
}
