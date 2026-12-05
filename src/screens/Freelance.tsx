import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Lettrine, Wordmark } from "../components/Brand";
import { Book, Glyph, Quill } from "../components/Illus";
import { PageHead, Shell } from "../components/Shell";
import { Button, Reveal, Tag, ease } from "../components/UI";
import { clientName, eur2, frDate, ics, STATE_LABEL, STATE_TONE, type Bill, type Freelancer, type Line, type Mission } from "../lib/office";
import { useStore } from "../lib/store";
import { Pad } from "./Extras";
import AcademySpace from "./Academy";
import "../styles/f-freelance.css";
import { openDoc } from "../docs";

/* L'espace d'un trainer ou d'un stagiaire freelance : missions, documents à signer, factures qui se font seules.
   La personne affichée vient de l'état partagé : quand Socrate invite quelqu'un, il apparaît ici. */

const TODAY = new Date().toLocaleDateString("sv-SE");
const DUE = "2027-01-03";
type Answer = "accepte" | "decline";
type M = Mission & { answer?: Answer };

export default function FreelanceSpace({ role, tab }: { role: "trainer" | "stagiaire"; tab: string }) {
  const { freelancers } = useStore();
  const pool = freelancers.filter((f) => f.role === role);
  const KEY = "socrate-voir-" + role;
  const [who, setWho] = useState<string>(() => { try { return localStorage.getItem(KEY) || (role === "trainer" ? "pl" : "jb"); } catch { return role === "trainer" ? "pl" : "jb"; } });
  useEffect(() => { try { localStorage.setItem(KEY, who); } catch {} }, [who]);
  const me = pool.find((f) => f.id === who) ?? pool[0];
  const space = role === "trainer" ? "formateur" : "stagiaire";
  if (!me) return <div className="solo narrow"><p className="muted">Aucun {role === "trainer" ? "formateur" : "stagiaire"} n'est encore invité. <a className="link" href="#admin-equipe">Inviter depuis l'espace Socrate</a></p></div>;
  const todo = me.papers.filter((p) => p.state === "a-signer").length;
  return (
    <Shell
      space={space}
      tab={tab}
      user={{ first: me.first, last: me.last, line: role === "trainer" ? "Trainer associé" : "Stagiaire freelance" }}
      nav={[
        { id: "", label: "Mes missions", icon: "sessions" },
        { id: "documents", label: "Mes documents", icon: "documents", badge: todo || undefined },
        { id: "factures", label: "Mes factures", icon: "sign" },
        ...(role === "stagiaire" ? [{ id: "academy", label: "Academy", icon: "book" as const }] : [{ id: "kit", label: "Le kit", icon: "book" as const }]),
      ]}
      top={pool.length > 1 ? (
        <div className="maison-switch">
          <label htmlFor="fsw">Voir comme…</label>
          <select id="fsw" value={me.id} onChange={(e) => setWho(e.target.value)}>
            {pool.map((f) => <option key={f.id} value={f.id}>{f.first} {f.last}</option>)}
          </select>
        </div>
      ) : undefined}
    >
      {tab === "" && <Missions key={me.id} me={me} />}
      {tab === "documents" && <Papers key={me.id} me={me} />}
      {tab === "factures" && <Invoices key={me.id} me={me} />}
      {tab === "academy" && <Academy />}
      {tab === "kit" && <Kit />}
    </Shell>
  );
}

const when = (m: Mission) => { const [h1, h2] = m.time.match(/\d+h\d*/g) ?? ["9h00", "17h00"]; const t = (h: string) => h.replace("h", ":").padEnd(5, "0"); return { start: `${m.date}T${t(h1)}:00`, end: `${m.date}T${t(h2)}:00` }; };
const dayOf = (m: Mission) => new Date(m.date + "T12:00:00");
const hello = () => (new Date().getHours() >= 18 ? "Bonsoir " : "Bonjour ");

function Missions({ me }: { me: Freelancer }) {
  const { notify, log, updateFreelancer } = useStore();
  const all = me.missions as M[];
  const next = all.filter((m) => m.date > TODAY);
  const past = all.filter((m) => m.date <= TODAY);
  const name = `${me.first} ${me.last}`;
  const docs = `#${me.role === "trainer" ? "formateur" : "stagiaire"}-documents`;
  const answer = (m: M, a: Answer) => {
    updateFreelancer(me.id, { missions: all.map((x) => (x.id === m.id ? { ...x, answer: a } : x)) as Mission[] });
    log("admin", `${name} a ${a === "accepte" ? "accepté" : "décliné"} la mission « ${m.title} » (${frDate(m.date)})`, "#admin-equipe");
    notify(a === "accepte" ? "Mission acceptée. Pauline est prévenue." : "Mission déclinée. Pauline cherche un relais.");
  };
  const confirmed = next.filter((m) => m.answer !== "decline");
  const pending = me.papers.filter((p) => p.state === "a-signer").length;
  return (
    <>
      <PageHead eyebrow={me.role === "trainer" ? "Vos sessions pour Socrate" : "Vos missions chez Socrate"} title={<Lettrine>{hello() + me.first}</Lettrine>}>
        {confirmed.length > 0 && <Button variant="ghost" onClick={() => { ics(confirmed.map((m) => ({ title: `Socrate · ${m.title}`, place: m.place, ...when(m), detail: clientName(m.client) })), "socrate-missions.ics"); notify("Fichier calendrier téléchargé : ouvrez-le pour l'ajouter à Outlook, Google ou Apple."); }} icon={<Glyph.sessions />}>Ajouter à mon calendrier</Button>}
      </PageHead>
      {pending > 0 && (
        <Reveal className="banner"><Glyph.sign /><div><b>Avant votre prochaine mission</b><span>{pending === 1 ? "Un document vous attend." : `${pending} documents vous attendent.`} Deux minutes, tout se signe ici.</span></div><a className="link" href={docs}>Signer</a></Reveal>
      )}
      <div className="lbl">À venir</div>
      <div className="agenda">
        {next.length === 0 && <p className="muted">Pas de mission planifiée pour l'instant.</p>}
        {next.map((m, i) => (
          <Reveal key={m.id} delay={i * 0.06} className={"agenda-row fl-row" + (m.answer === "decline" ? " past" : "")}>
            <div className="agenda-date"><b>{dayOf(m).getDate()}</b><span>{dayOf(m).toLocaleDateString("fr-FR", { month: "short" })}</span></div>
            <div><b>{m.title}</b><span className="muted">{clientName(m.client)} · {m.place} · {m.time}</span></div>
            <Tag tone="latte">{m.days} j</Tag>
            <div className="fl-answer">
              {m.answer === "accepte" && <Tag tone="ok">Acceptée</Tag>}
              {m.answer === "decline" && <Tag tone="neutral">Déclinée</Tag>}
              {!m.answer && <>
                <button type="button" className="link" onClick={() => answer(m, "decline")}>Décliner</button>
                <Button onClick={() => answer(m, "accepte")} icon={<Glyph.check />}>Accepter</Button>
              </>}
            </div>
          </Reveal>
        ))}
      </div>
      <div className="lbl">Passées</div>
      <div className="agenda">
        {past.length === 0 && <p className="muted">Votre première mission est à venir.</p>}
        {past.map((m, i) => (
          <Reveal key={m.id} delay={i * 0.06} className="agenda-row fl-row past">
            <div className="agenda-date"><b>{dayOf(m).getDate()}</b><span>{dayOf(m).toLocaleDateString("fr-FR", { month: "short" })}</span></div>
            <div><b>{m.title}</b><span className="muted">{clientName(m.client)}</span></div>
            <span className="muted">{m.days} j</span>
            <div className="fl-answer">{m.invoiced ? <Tag tone="ok">Facturée</Tag> : <a className="link" href={`#${me.role === "trainer" ? "formateur" : "stagiaire"}-factures`}>À facturer</a>}</div>
          </Reveal>
        ))}
      </div>
    </>
  );
}

function Papers({ me }: { me: Freelancer }) {
  const { notify, log, updateFreelancer } = useStore();
  const papers = me.papers;
  const [signing, setSigning] = useState<string | null>(null);
  const [ink, setInk] = useState(false);
  const doc = papers.find((p) => p.id === signing);
  const name = `${me.first} ${me.last}`;
  const sign = () => {
    if (!doc) return;
    updateFreelancer(me.id, { papers: papers.map((x) => (x.id === doc.id ? { ...x, state: "signe", date: TODAY } : x)) });
    log("admin", `${name} a signé ${doc.title}`, "#admin-equipe");
    setSigning(null);
    notify(`${doc.title} signé. Une copie part dans votre boîte mail.`);
  };
  return (
    <>
      <PageHead eyebrow="Signés en ligne, rangés pour vous" title={<Lettrine>Mes documents</Lettrine>} />
      <div className="paper-grid">
        {papers.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.05} className={"card paper-card " + p.state}>
            <span className="paper-ill">{p.kind === "contrat" ? <Quill play={false} /> : <Book play={false} />}</span>
            <b>{p.title}</b>
            <span className="muted small">{p.date ? (p.state === "signe" ? "Signé le " : "Reçu le ") + frDate(p.date) : p.until ? "Valable jusqu'au " + frDate(p.until) : "À signer"}</span>
            {p.state === "a-signer"
              ? <Button onClick={() => { setSigning(p.id); setInk(false); }} icon={<Glyph.sign />}>Lire et signer</Button>
              : <Tag tone={p.state === "expire" ? "dark" : "ok"}>{p.state === "expire" ? "À renouveler" : p.state === "signe" ? "Signé" : "Reçu"}</Tag>}
          </Reveal>
        ))}
      </div>
      <AnimatePresence>
        {doc && (
          <motion.div className="sign-sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="sign-page" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.7, ease }}>
              <div className="paper-top"><Wordmark width={110} /><span className="muted small">{doc.title}</span></div>
              <h2>{doc.title}</h2>
              <div className="clauses">
                <p><b>Entre</b> Socrate Institute et {me.first} {me.last}, {me.role === "trainer" ? "formateur indépendant" : "prestataire freelance"}, SIRET {me.siret}.</p>
                <p><b>Objet.</b> Animation et conception de formations pour les Maisons clientes de Socrate, selon les missions confirmées dans la plateforme.</p>
                <p><b>Rémunération.</b> {eur2(me.rate)} HT par jour. La facture est préparée dans la plateforme après chaque mission validée, réglée à 30 jours.</p>
                <p><b>Confidentialité.</b> Les informations sur les Maisons, leurs équipes et leurs projets restent strictement confidentielles, pendant et après la mission.</p>
                <p><b>Image et méthode.</b> Les supports et la méthode Socrate restent la propriété de l'Institut.</p>
              </div>
              <div className="lbl">Votre signature</div>
              <div className="pad"><Pad onInk={() => setInk(true)} /></div>
              <div className="row end">
                <button type="button" className="link" onClick={() => setSigning(null)}>Plus tard</button>
                <Button disabled={!ink} onClick={sign} icon={<Glyph.check />}>Signer</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* La facture, telle qu'elle s'imprime (window.print() + @media print sur .paper). */
function InvoicePaper({ me, num, date, lines, state }: { me: Freelancer; num: string; date: string; lines: Line[]; state?: Bill["state"] }) {
  const ht = lines.reduce((s, l) => s + l.qty * l.price, 0);
  return (
    <motion.div className="paper small-paper fl-paper" layout>
      <div className="paper-top"><div><b>{me.first} {me.last}</b><span className="muted small">{me.spec} · SIRET {me.siret}</span><span className="muted small">{me.email} · {me.city}</span></div><div className="paper-kind"><b>Facture</b><span>{num}</span></div></div>
      <div className="paper-parties"><div><span className="lbl">À l'attention de</span><b>Socrate Institute</b><span>Paris</span></div><div><span className="lbl">Date</span><b>{frDate(date)}</b><span>Échéance à 30 jours{state ? " · " + STATE_LABEL[state] : ""}</span></div></div>
      <div className="fl-scroll">
        <table className="paper-lines">
          <thead><tr><th>Mission</th><th>Jours</th><th>Total HT</th></tr></thead>
          <tbody>
            <AnimatePresence>{lines.map((l) => <motion.tr key={l.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}><td>{l.label}</td><td>{l.qty}</td><td>{eur2(l.qty * l.price)}</td></motion.tr>)}</AnimatePresence>
          </tbody>
        </table>
      </div>
      <div className="paper-total">
        <div><span>Total HT</span><b>{eur2(ht)}</b></div>
        {me.vat ? <div className="big"><span>Total TTC</span><b>{eur2(ht * 1.2)}</b></div> : <div className="big"><span>Net à payer</span><b>{eur2(ht)}</b></div>}
      </div>
      <p className="paper-legal">{me.vat ? "TVA 20 % incluse." : "TVA non applicable, article 293 B du CGI."} Règlement par virement à 30 jours.</p>
    </motion.div>
  );
}

const lineOf = (m: Mission, rate: number): Line => ({ label: `${m.title} · ${clientName(m.client)} · ${frDate(m.date)}`, qty: m.days, unit: "jour", price: rate });

function Invoices({ me }: { me: Freelancer }) {
  const { notify, log, addBill, updateFreelancer, bills } = useStore();
  const name = `${me.first} ${me.last}`;
  const mine = bills.filter((b) => b.from === name && b.kind === "facture");
  const open = me.missions.filter((m) => !m.invoiced && m.date <= TODAY);
  const [pick, setPick] = useState<string[]>(open.map((m) => m.id));
  const [view, setView] = useState<string | null>(null);
  const chosen = open.filter((m) => pick.includes(m.id));
  const num = `${me.last.slice(0, 3).toUpperCase()}-2026-${String(7 + me.missions.filter((m) => m.invoiced).length + mine.length).padStart(3, "0")}`;
  const shown = mine.find((b) => b.id === view);
  const print = (id: string | null) => { setView(id); setTimeout(() => window.print(), 250); };
  const send = () => {
    const lines = chosen.map((m) => lineOf(m, me.rate));
    const ht = lines.reduce((s, l) => s + l.qty * l.price, 0);
    const id = addBill({ kind: "facture", num, client: "Socrate Institute", title: `${name} · ${chosen.length > 1 ? chosen.length + " missions" : chosen[0].title}`, date: TODAY, due: DUE, lines, state: "a-regler", from: name, review: true });
    updateFreelancer(me.id, { missions: me.missions.map((m) => (pick.includes(m.id) && open.some((o) => o.id === m.id) ? { ...m, invoiced: true } : m)) });
    log("admin", `${name} a envoyé la facture ${num} · ${eur2(me.vat ? ht * 1.2 : ht)}`, "#admin-facturation");
    setPick([]);
    setView(id);
    notify("Facture envoyée. Pauline la valide, le virement suit.");
  };
  return (
    <>
      <PageHead eyebrow="Vos missions validées deviennent une facture" title={<Lettrine>Mes factures</Lettrine>}>
        {(shown || chosen.length > 0) && <Button variant="ghost" onClick={() => print(view)} icon={<Glyph.documents />}>Télécharger en PDF</Button>}
      </PageHead>
      <div className="inv-wrap">
        <Reveal className="card">
          <h2>À facturer</h2>
          {open.length === 0 && <p className="muted">Tout est facturé. Merci.</p>}
          {open.map((m) => (
            <label key={m.id} className={"pick" + (pick.includes(m.id) ? " on" : "")}>
              <input type="checkbox" checked={pick.includes(m.id)} onChange={() => { setView(null); setPick((p) => (p.includes(m.id) ? p.filter((x) => x !== m.id) : [...p, m.id])); }} />
              <span className="pick-box"><Glyph.check /></span>
              <div><b>{m.title}</b><span className="muted">{clientName(m.client)} · {frDate(m.date)} · {m.days} j</span></div>
              <em>{eur2(m.days * me.rate)}</em>
            </label>
          ))}
          {open.length > 0 && view && <button type="button" className="link" onClick={() => setView(null)}>Revenir à la facture en cours</button>}
          {mine.length > 0 && <div className="lbl">Envoyées à Socrate</div>}
          {mine.map((b) => (
            <div key={b.id} className={"pick done fl-sent" + (view === b.id ? " on" : "")}>
              <span className="pick-box"><Glyph.check /></span>
              <button type="button" className="fl-open" onClick={() => setView(b.id)}><b>{b.num}</b><span className="muted">{frDate(b.date)} · {eur2(b.lines.reduce((s, l) => s + l.qty * l.price, 0))} HT</span></button>
              <span className="fl-actions"><Tag tone={STATE_TONE[b.state]}>{STATE_LABEL[b.state]}</Tag><button type="button" className="link" onClick={() => print(b.id)}>PDF</button></span>
            </div>
          ))}
          {me.missions.some((m) => m.invoiced) && <div className="lbl">Missions déjà facturées</div>}
          {me.missions.filter((m) => m.invoiced).map((m) => <div key={m.id} className="pick done"><span className="pick-box"><Glyph.check /></span><div><b>{m.title}</b><span className="muted">{frDate(m.date)}</span></div><Tag tone="ok">Facturée</Tag></div>)}
        </Reveal>
        <div className="fl-side">
          {shown
            ? <InvoicePaper me={me} num={shown.num} date={shown.date} lines={shown.lines} state={shown.state} />
            : <InvoicePaper me={me} num={num} date={TODAY} lines={chosen.map((m) => lineOf(m, me.rate))} />}
          <div className="row end">
            {shown
              ? <><Tag tone="ok">Envoyée à Socrate</Tag><button type="button" className="link" onClick={() => print(shown.id)}>Télécharger en PDF</button></>
              : <><button type="button" className="link" disabled={!chosen.length} onClick={() => print(null)}>Aperçu PDF</button><Button disabled={!chosen.length} onClick={send} icon={<Glyph.arrow />}>Envoyer la facture</Button></>}
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- La Socrate Academy : pour les jeunes talents du luxe (voir Academy.tsx) ---------- */
function Academy() {
  return <AcademySpace embedded />;
}

function Kit() {
  return (
    <>
      <PageHead eyebrow="Tout ce qu'il faut pour animer" title={<Lettrine>Le kit</Lettrine>} />
      <div className="academy">
        {[
          { t: "Déroulé Culture Luxe", d: "Minute par minute, deux journées.", href: "#parcours" },
          { t: "Quiz live à projeter", d: "Code de salle, classement animé.", href: "#live-fondations-luxe" },
          { t: "Émargement", d: "Les participants signent sur leur téléphone.", href: "#emargement" },
          { t: "Les codes de l'élégance", d: "La micro-formation à faire avant.", href: "#digital" },
          { t: "Livret d'accueil formateur", d: "Standards, check-list du jour J, facturation.", doc: "livret-accueil-formateur" },
          { t: "Support projeté · Journée 1", d: "Quatorze diapositives, mode présentation.", doc: "support-culture-luxe-j1" },
          { t: "Livret participant", d: "Dix pages, exercices et quiz d'auto-évaluation.", doc: "livret-culture-luxe" },
          { t: "Feuille d'émargement papier", d: "La version de secours, à imprimer.", doc: "feuille-emargement" },
          { t: "Lettre de mission", d: "Le modèle Socrate, avec un exemple.", doc: "lettre-de-mission" },
          { t: "Kit Qualiopi", d: "Votre rôle, indicateur par indicateur.", doc: "kit-qualiopi" },
        ].map((x: { t: string; d: string; href?: string; doc?: string }, i) => <Reveal key={x.t} delay={i * 0.06} className="card tip"><b>{x.t}</b><span className="muted">{x.d}</span>{x.doc ? <button type="button" className="link" onClick={() => openDoc(x.doc!)}>Ouvrir</button> : <a className="link" href={x.href}>Ouvrir</a>}</Reveal>)}
      </div>
    </>
  );
}
