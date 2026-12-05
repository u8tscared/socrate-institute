import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { Lettrine, Wordmark } from "../components/Brand";
import { Balance, Column, Glyph, Quill } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Avatar, Button, Field, Modal, Reveal, Tabs, Tag, ease } from "../components/UI";
import {
  BILL_LABEL, CLIENTS, STATE_LABEL, STATE_TONE, clientName, eur, eur2, findClient, frDate, guessName, total,
  type Bill, type Freelancer,
} from "../lib/office";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { TODAY } from "./admin-connect";
import { DemoBilling } from "../billing/demo";
import { A4, Sheet } from "../billing/Paper";
import { DEMO_SETTINGS } from "../billing/model";
import "../billing/billing.css";

/* La gestion du cabinet : devis et factures, contacts des Maisons, trainers et stagiaires. */


/* ---------- La page d'un devis ou d'une facture, à la charte ----------
   Même dessin que les PDF du module de facturation (src/billing/Paper.tsx), en largeur fluide. */
export function BillPaper({ b, to }: { b: Bill; to?: { name: string; group?: string; city?: string } }) {
  const c = CLIENTS.find((x) => x.id === b.client);
  const client = { id: b.client, name: to?.name ?? c?.name ?? b.client, group: to?.group ?? c?.group, city: to?.city ?? c?.city, contacts: [] };
  return (
    <div className="paper bl-fluid">
      <A4><Sheet b={b} client={client} settings={DEMO_SETTINGS} /></A4>
    </div>
  );
}

/* ---------- Facturation : le module complet (src/billing), branché sur l'état de la démo ---------- */
export function Billing() {
  return <DemoBilling />;
}

export function Timeline({ b }: { b: Bill }) {
  const steps = b.kind === "devis"
    ? [{ t: "Créé", d: frDate(b.date), on: true }, { t: "Envoyé à la Maison", d: "par e-mail, avec le lien de signature", on: b.state !== "brouillon" }, { t: "Signé", d: "signature électronique", on: b.state === "signe" }, { t: "Facturé", d: "acompte puis solde", on: false }]
    : [{ t: "Émise", d: frDate(b.date), on: true }, { t: "En comptabilité", d: b.synced ? "transmise" : "à envoyer", on: !!b.synced }, { t: "Relance à J+7", d: "automatique, si impayée", on: b.state === "en-retard" }, { t: "Réglée", d: b.state === "regle" ? "virement reçu" : "échéance " + frDate(b.due), on: b.state === "regle" }];
  return (
    <ol className="tl">
      {steps.map((s, i) => (
        <motion.li key={s.t} className={s.on ? "on" : ""} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1, duration: 0.6, ease }}>
          <i /><div><b>{s.t}</b><span>{s.d}</span></div>
        </motion.li>
      ))}
    </ol>
  );
}

/* ---------- Contacts : coller des e-mails ou déposer un fichier, chacun rangé dans sa Maison ---------- */
const SAMPLE = "camille.martin@maison-verlaine.com\njulie.robert@maison-verlaine.com\nines.morel@celeste-paris.com\njames.hart@hartwell.co.uk\nlucia.ortega@duras.com\nmarie.dubois@lysandre.fr\nantoine.perrin@maison-nouvelle.com";

export function Contacts() {
  const { notify, log } = useStore();
  const [text, setText] = useState("");
  const [added, setAdded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const emails = useMemo(() => Array.from(new Set((text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? []).map((e) => e.toLowerCase()))), [text]);
  const groups = useMemo(() => {
    const m = new Map<string, { title: string; group: string; known: boolean; people: string[] }>();
    for (const e of emails) {
      const c = findClient(e);
      const key = c ? c.id : "new:" + e.split("@")[1];
      const g = m.get(key) ?? { title: c ? c.name : guessName(e).house, group: c ? c.group : "Nouvelle Maison à créer", known: !!c, people: [] };
      g.people.push(e); m.set(key, g);
    }
    return Array.from(m.entries());
  }, [emails]);
  const onFile = async (f?: File) => {
    if (!f) return;
    if (/\.xlsx?$/i.test(f.name)) { notify("Pour la démo, enregistre l'Excel en CSV. La version finale lit l'Excel directement."); return; }
    setText(await f.text()); setAdded(false);
    log("admin", `Fichier « ${f.name} » déposé dans les contacts`, "#admin-contacts");
  };

  return (
    <>
      <PageHead eyebrow="Groupes, Maisons, interlocuteurs" title={<Lettrine>Contacts</Lettrine>}>
        <Button variant="ghost" onClick={() => { setText(SAMPLE); setAdded(false); }} icon={<Glyph.eye />}>Essayer un exemple</Button>
      </PageHead>
      <div className="import">
        <Reveal className="card import-in">
          <h2>Ajouter des personnes</h2>
          <p className="muted">Colle une liste d'adresses, ou dépose un fichier Excel ou CSV. Chacune est rangée dans sa Maison et son groupe grâce au domaine de l'adresse.</p>
          <textarea value={text} onChange={(e) => { setText(e.target.value); setAdded(false); }} placeholder={"prenom.nom@maison.com\n…"} rows={8} aria-label="Adresses e-mail" />
          <div className="drop" onClick={() => fileRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
            <Glyph.upload /><span>Déposer un fichier Excel ou CSV</span>
            <input ref={fileRef} type="file" accept=".csv,.txt,.xlsx,.xls" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          </div>
        </Reveal>
        <div className="import-out">
          <div className="section-head"><h2>{emails.length ? `${emails.length} personnes, ${groups.length} Maisons` : "Le rangement apparaît ici"}</h2></div>
          <LayoutGroup>
            <AnimatePresence>
              {groups.map(([k, g], gi) => (
                <motion.div layout key={k} className={"house-box" + (g.known ? "" : " new")} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease, delay: gi * 0.05 }}>
                  <div className="house-head"><span className="mono-mark">{g.title.replace("Maison ", "").charAt(0)}</span><div><b>{g.title}</b><span>{g.group}</span></div>{!g.known && <Tag tone="latte">À créer</Tag>}</div>
                  <div className="chips">
                    {g.people.map((e, i) => { const n = guessName(e); return (
                      <motion.span layout key={e} className="chip" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + i * 0.05, duration: 0.4, ease }}>
                        <Avatar first={n.first} last={n.last} />{n.first} {n.last}
                      </motion.span>); })}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </LayoutGroup>
          {emails.length > 0 && (
            <div className="row end">
              {added ? <Tag tone="ok">Ajoutés et invités</Tag> : <Button onClick={() => { setAdded(true); log("admin", `${emails.length} contact${emails.length > 1 ? "s" : ""} importé${emails.length > 1 ? "s" : ""}, rangé${emails.length > 1 ? "s" : ""} dans ${groups.length} Maison${groups.length > 1 ? "s" : ""}${groups.some(([, g]) => !g.known) ? " (dont " + groups.filter(([, g]) => !g.known).length + " à créer)" : ""}`, "#admin-contacts"); notify(`${emails.length} personnes ajoutées. Les doublons ont été ignorés.`); }} icon={<Glyph.check />}>Ajouter {emails.length} personnes</Button>}
            </div>
          )}
        </div>
      </div>
      <Reveal className="card" delay={0.1}>
        <div className="section-head"><h2>Groupes et Maisons</h2></div>
        <div className="groups">
          {Array.from(new Set(CLIENTS.map((c) => c.group))).map((g) => (
            <div key={g} className="group"><b>{g}</b>{CLIENTS.filter((c) => c.group === g).map((c) => <span key={c.id}>{c.name}<em>@{c.domains[0]}</em></span>)}</div>
          ))}
        </div>
      </Reveal>
    </>
  );
}

/* ---------- Équipe : trainers et stagiaires freelances ---------- */
const PAPER_TONE = { signe: "ok", recu: "ok", "a-signer": "wait", expire: "dark" } as const;
const PAPER_LABEL = { signe: "Signé", recu: "Reçu", "a-signer": "À signer", expire: "Expiré" };

const BLANK = { first: "", last: "", email: "", city: "Paris", spec: "", rate: "" };

export function Team() {
  const { freelancers, addFreelancer, updateFreelancer, log, notify } = useStore();
  const [role, setRole] = useState<"trainer" | "stagiaire">("trainer");
  const [selId, setSelId] = useState<string | null>(null);
  const sel = freelancers.find((f) => f.id === selId) ?? null;
  const [inv, setInv] = useState<null | typeof BLANK>(null);
  const list = freelancers.filter((f) => f.role === role);
  const missing = (f: Freelancer) => f.papers.filter((p) => p.state === "a-signer" || p.state === "expire").length;
  const toBill = (f: Freelancer) => f.missions.filter((m) => !m.invoiced && m.date <= TODAY).reduce((s, m) => s + m.days * f.rate, 0);
  const space = role === "trainer" ? "formateur" : "stagiaire";

  const invite = () => {
    if (!inv) return;
    const id = "f" + Date.now();
    const t = role === "trainer";
    const f: Freelancer = {
      id, role, first: inv.first.trim(), last: inv.last.trim(), email: inv.email.trim(), city: inv.city.trim() || "Paris",
      spec: inv.spec.trim() || (t ? "Culture Luxe" : "Ingénierie pédagogique"), rate: +inv.rate || (t ? 950 : 160),
      siret: "À renseigner", vat: false, since: "déc. 2026",
      papers: [
        { id: "p1", title: t ? "Contrat de prestation" : "Contrat de prestation freelance", kind: "contrat", state: "a-signer" },
        { id: "p2", title: "Accord de confidentialité", kind: "nda", state: "a-signer" },
        t ? { id: "p3", title: "Charte pédagogique Socrate", kind: "charte", state: "a-signer" } : { id: "p3", title: "Avis de situation SIRENE", kind: "kbis", state: "a-signer" },
      ],
      missions: [],
    };
    addFreelancer(f);
    log("admin", `${f.first} ${f.last} invité·e comme ${t ? "trainer" : "stagiaire"} : contrat, confidentialité et ${t ? "charte" : "SIRENE"} à signer`, "#admin-equipe");
    log(space, `Invitation reçue par ${f.first} ${f.last}`, "#" + space);
    notify(`Invitation envoyée à ${f.first}. Ses documents sont à signer en ligne.`);
    setInv(null);
  };

  const chase = (f: Freelancer, pid: string) => {
    const p = f.papers.find((x) => x.id === pid);
    if (!p) return;
    const update = p.state === "expire";
    updateFreelancer(f.id, { papers: f.papers.map((x) => (x.id === pid ? { ...x, state: "a-signer", date: undefined, until: undefined } : x)) });
    log("admin", `${update ? "Mise à jour demandée" : "Rappel de signature envoyé"} à ${f.first} ${f.last} : ${p.title}`, "#admin-equipe");
    log(f.role === "trainer" ? "formateur" : "stagiaire", `${p.title} : ${update ? "nouvelle version demandée par Socrate" : "rappel de signature"}`, "#" + (f.role === "trainer" ? "formateur" : "stagiaire"));
    notify(update ? "Demande de mise à jour envoyée." : "Rappel de signature envoyé.");
  };

  const ok = !!inv && inv.first.trim() && inv.last.trim() && /@.+\./.test(inv.email);
  return (
    <>
      <PageHead eyebrow="Trainers associés et stagiaires freelances" title={<Lettrine>L'équipe</Lettrine>}>
        <Button variant="ghost" onClick={() => go(space)} icon={<Glyph.eye />}>Voir son espace</Button>
        <Button onClick={() => setInv({ ...BLANK })} icon={<Glyph.plus />}>Inviter</Button>
      </PageHead>
      <div className="fam-tabs"><Tabs layoutId="team-r" value={role} onChange={(v) => { setRole(v); setSelId(null); }} items={[{ id: "trainer", label: "Formateurs" }, { id: "stagiaire", label: "Stagiaires" }]} /></div>
      <div className="team">
        {list.map((f, i) => (
          <Reveal key={f.id} delay={i * 0.06} className="card person">
            <div className="person-top">
              <Avatar first={f.first} last={f.last} />
              <div><b>{f.first} {f.last}</b><span className="muted">{f.spec} · {f.city}</span></div>
              {missing(f) ? <Tag tone="wait">{missing(f)} doc. à régler</Tag> : <Tag tone="ok">Dossier complet</Tag>}
            </div>
            <div className="papers-dots">{f.papers.map((p) => <span key={p.id} className={"pd " + p.state} title={p.title + " · " + PAPER_LABEL[p.state]} />)}</div>
            <div className="person-foot">
              <span><em>{eur(f.rate)}</em> / jour</span>
              <span><em>{f.missions.filter((m) => m.date > TODAY).length}</em> à venir</span>
              <span><em>{eur(toBill(f))}</em> à facturer</span>
            </div>
            <button type="button" className="link" onClick={() => setSelId(f.id)}>Ouvrir le dossier</button>
          </Reveal>
        ))}
      </div>
      <Modal open={!!sel} onClose={() => setSelId(null)} label="Dossier">
        {sel && (
          <div className="dossier">
            <div className="row"><Avatar first={sel.first} last={sel.last} /><div><h2>{sel.first} {sel.last}</h2><span className="muted">{sel.spec} · SIRET {sel.siret} · depuis {sel.since}</span></div></div>
            <div className="lbl">Documents</div>
            <ul className="paper-list">
              {sel.papers.map((p) => (
                <li key={p.id}><Glyph.documents /><div><b>{p.title}</b><span>{p.date ? "Signé le " + frDate(p.date) : p.until ? "Valable jusqu'au " + frDate(p.until) : "En attente"}</span></div><Tag tone={PAPER_TONE[p.state]}>{PAPER_LABEL[p.state]}</Tag>
                  {p.state !== "signe" && p.state !== "recu" && <button type="button" className="link" onClick={() => chase(sel, p.id)}>{p.state === "expire" ? "Demander la mise à jour" : "Relancer"}</button>}</li>
              ))}
            </ul>
            <div className="lbl">Missions</div>
            {sel.missions.length ? (
              <ul className="paper-list">
                {sel.missions.map((m) => (
                  <li key={m.id}><Glyph.sessions /><div><b>{m.title}</b><span>{clientName(m.client)} · {frDate(m.date)} · {m.days} j</span></div><Tag tone={m.invoiced ? "ok" : m.date > TODAY ? "neutral" : "wait"}>{m.invoiced ? "Facturée" : m.date > TODAY ? "À venir" : "À facturer"}</Tag></li>
                ))}
              </ul>
            ) : <p className="muted small">Aucune mission confiée pour l'instant.</p>}
          </div>
        )}
      </Modal>
      <Modal open={!!inv} onClose={() => setInv(null)} label={role === "trainer" ? "Inviter un trainer" : "Inviter un stagiaire"}>
        {inv && (
          <form className="modal-form" onSubmit={(e) => { e.preventDefault(); if (ok) invite(); }}>
            <h2><Lettrine>Inviter</Lettrine> {role === "trainer" ? "un trainer" : "un stagiaire"}</h2>
            <p className="muted">Il ou elle reçoit un lien vers son espace : contrat, confidentialité et {role === "trainer" ? "charte" : "avis SIRENE"} à signer en ligne.</p>
            <div className="two">
              <Field id="inv-f" label="Prénom" value={inv.first} onChange={(v) => setInv({ ...inv, first: v })} autoFocus />
              <Field id="inv-l" label="Nom" value={inv.last} onChange={(v) => setInv({ ...inv, last: v })} />
            </div>
            <Field id="inv-e" label="E-mail" type="email" value={inv.email} onChange={(v) => setInv({ ...inv, email: v })} />
            <Field id="inv-s" label={role === "trainer" ? "Spécialité" : "Mission principale"} value={inv.spec} onChange={(v) => setInv({ ...inv, spec: v })} />
            <div className="two">
              <Field id="inv-c" label="Ville" value={inv.city} onChange={(v) => setInv({ ...inv, city: v })} />
              <Field id="inv-r" label="Tarif journalier (€)" type="number" value={inv.rate} onChange={(v) => setInv({ ...inv, rate: v })} />
            </div>
            <div className="row end"><button type="button" className="link" onClick={() => setInv(null)}>Annuler</button><Button type="submit" disabled={!ok} icon={<Glyph.arrow />}>Envoyer l'invitation</Button></div>
          </form>
        )}
      </Modal>
    </>
  );
}

export const _ills = [Balance, Column, Quill];

/* ---------- Nouvelle Maison : on colle l'adresse du site, le logo arrive tout seul ---------- */
export function NewMaison({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { notify } = useStore();
  const [url, setUrl] = useState("");
  const [ok, setOk] = useState(true);
  const host = (() => { try { return new URL(/^https?:/.test(url) ? url : "https://" + url).hostname.replace(/^www\./, ""); } catch { return ""; } })();
  const valid = /\.[a-z]{2,}$/i.test(host);
  const name = valid ? host.split(".")[0].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "";
  return (
    <Modal open={open} onClose={onClose} label="Nouvelle Maison">
      <form className="modal-form" onSubmit={(e) => { e.preventDefault(); onClose(); notify(`${name} ajoutée. Les adresses @${host} y seront rangées automatiquement.`); }}>
        <h2><Lettrine>Nouvelle</Lettrine> Maison</h2>
        <p className="muted">Collez l'adresse de son site : on récupère son logo, son nom et son domaine e-mail.</p>
        <label className="mini-field">Site de la Maison<input autoFocus value={url} onChange={(e) => { setUrl(e.target.value); setOk(true); }} placeholder="www.maison.com" /></label>
        <AnimatePresence>
          {valid && (
            <motion.div className="site-card" initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
              <motion.span className="site-logo" initial={{ rotate: -8, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.9, ease, delay: 0.15 }}>
                {ok ? <img src={`https://www.google.com/s2/favicons?domain=${host}&sz=256`} alt="" onError={() => setOk(false)} /> : <b>{name.charAt(0)}</b>}
              </motion.span>
              <div><b>{name}</b><span className="muted">Adresses @{host}</span><span className="muted">Groupe : à préciser</span></div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="row end"><button type="button" className="link" onClick={onClose}>Annuler</button><Button type="submit" disabled={!valid} icon={<Glyph.check />}>Ajouter</Button></div>
      </form>
    </Modal>
  );
}
