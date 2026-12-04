import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine, Wordmark } from "../components/Brand";
import { Book, Glyph, Quill } from "../components/Illus";
import { PageHead, Shell } from "../components/Shell";
import { Button, Reveal, Tag, ease } from "../components/UI";
import { FREELANCERS, clientName, eur2, frDate, ics, type Freelancer, type Mission } from "../lib/office";
import { useStore } from "../lib/store";
import { Pad } from "./Extras";

/* L'espace d'un trainer ou d'un stagiaire freelance : missions, documents à signer, factures qui se font seules. */

const TODAY = "2026-12-04";

export default function FreelanceSpace({ role, tab }: { role: "trainer" | "stagiaire"; tab: string }) {
  const me = FREELANCERS.find((f) => f.role === role && (role === "trainer" ? f.id === "pl" : f.id === "jb"))!;
  const space = role === "trainer" ? "formateur" : "stagiaire";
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
    >
      {tab === "" && <Missions me={me} />}
      {tab === "documents" && <Papers me={me} />}
      {tab === "factures" && <Invoices me={me} />}
      {tab === "academy" && <Academy />}
      {tab === "kit" && <Kit />}
    </Shell>
  );
}

const when = (m: Mission) => { const [h1, h2] = m.time.match(/\d+h\d*/g) ?? ["9h00", "17h00"]; const t = (h: string) => h.replace("h", ":").padEnd(5, "0"); return { start: `${m.date}T${t(h1)}:00`, end: `${m.date}T${t(h2)}:00` }; };

function Missions({ me }: { me: Freelancer }) {
  const { notify } = useStore();
  const next = me.missions.filter((m) => m.date > TODAY);
  const past = me.missions.filter((m) => m.date <= TODAY);
  return (
    <>
      <PageHead eyebrow={me.role === "trainer" ? "Vos sessions pour Socrate" : "Vos missions chez Socrate"} title={<Lettrine>{"Bonsoir " + me.first}</Lettrine>}>
        {next.length > 0 && <Button variant="ghost" onClick={() => { ics(next.map((m) => ({ title: `Socrate · ${m.title}`, place: m.place, ...when(m), detail: clientName(m.client) }))); notify("Fichier calendrier téléchargé : ouvre-le pour l'ajouter à Outlook, Google ou Apple."); }} icon={<Glyph.sessions />}>Ajouter à mon calendrier</Button>}
      </PageHead>
      {me.papers.some((p) => p.state === "a-signer") && (
        <Reveal className="banner"><Glyph.sign /><div><b>Avant votre première mission</b><span>Trois documents vous attendent. Deux minutes, tout se signe ici.</span></div><a className="link" href={`#${me.role === "trainer" ? "formateur" : "stagiaire"}-documents`}>Signer</a></Reveal>
      )}
      <div className="lbl">À venir</div>
      <div className="agenda">
        {next.length === 0 && <p className="muted">Pas de mission planifiée pour l'instant.</p>}
        {next.map((m, i) => { const d = new Date(m.date + "T12:00:00"); return (
          <Reveal key={m.id} delay={i * 0.06} className="agenda-row">
            <div className="agenda-date"><b>{d.getDate()}</b><span>{d.toLocaleDateString("fr-FR", { month: "short" })}</span></div>
            <div><b>{m.title}</b><span className="muted">{clientName(m.client)} · {m.place}</span></div>
            <span className="muted">{m.time}</span>
            <Tag tone="latte">{m.days} j</Tag>
          </Reveal>); })}
      </div>
      <div className="lbl">Passées</div>
      <div className="agenda">
        {past.map((m, i) => (
          <Reveal key={m.id} delay={i * 0.06} className="agenda-row past">
            <div className="agenda-date"><b>{new Date(m.date + "T12:00:00").getDate()}</b><span>{new Date(m.date + "T12:00:00").toLocaleDateString("fr-FR", { month: "short" })}</span></div>
            <div><b>{m.title}</b><span className="muted">{clientName(m.client)}</span></div>
            <span className="muted">{m.days} j</span>
            <Tag tone={m.invoiced ? "ok" : "wait"}>{m.invoiced ? "Facturée" : "À facturer"}</Tag>
          </Reveal>
        ))}
      </div>
    </>
  );
}

function Papers({ me }: { me: Freelancer }) {
  const { notify } = useStore();
  const [papers, setPapers] = useState(me.papers);
  const [signing, setSigning] = useState<string | null>(null);
  const [ink, setInk] = useState(false);
  const doc = papers.find((p) => p.id === signing);
  return (
    <>
      <PageHead eyebrow="Signés en ligne, rangés pour vous" title={<Lettrine>Mes documents</Lettrine>} />
      <div className="paper-grid">
        {papers.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.05} className={"card paper-card " + p.state}>
            <span className="paper-ill">{p.kind === "contrat" ? <Quill play={false} /> : <Book play={false} />}</span>
            <b>{p.title}</b>
            <span className="muted small">{p.date ? "Signé le " + frDate(p.date) : p.until ? "Valable jusqu'au " + frDate(p.until) : "À signer"}</span>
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
                <Button disabled={!ink} onClick={() => { setPapers((l) => l.map((x) => (x.id === doc.id ? { ...x, state: "signe", date: TODAY } : x))); setSigning(null); notify(`${doc.title} signé. Une copie part dans votre boîte mail.`); }} icon={<Glyph.check />}>Signer</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Invoices({ me }: { me: Freelancer }) {
  const { notify } = useStore();
  const open = me.missions.filter((m) => !m.invoiced && m.date <= TODAY);
  const [pick, setPick] = useState<string[]>(open.map((m) => m.id));
  const [sent, setSent] = useState(false);
  const lines = open.filter((m) => pick.includes(m.id));
  const ht = lines.reduce((s, m) => s + m.days * me.rate, 0);
  const num = `${me.last.slice(0, 3).toUpperCase()}-2026-${String(7 + me.missions.filter((m) => m.invoiced).length).padStart(3, "0")}`;
  return (
    <>
      <PageHead eyebrow="Vos missions validées deviennent une facture" title={<Lettrine>Mes factures</Lettrine>} />
      <div className="inv-wrap">
        <Reveal className="card">
          <h2>À facturer</h2>
          {open.length === 0 && <p className="muted">Tout est facturé. Bravo.</p>}
          {open.map((m) => (
            <label key={m.id} className={"pick" + (pick.includes(m.id) ? " on" : "")}>
              <input type="checkbox" checked={pick.includes(m.id)} onChange={() => { setSent(false); setPick((p) => (p.includes(m.id) ? p.filter((x) => x !== m.id) : [...p, m.id])); }} />
              <span className="pick-box"><Glyph.check /></span>
              <div><b>{m.title}</b><span className="muted">{clientName(m.client)} · {frDate(m.date)} · {m.days} j</span></div>
              <em>{eur2(m.days * me.rate)}</em>
            </label>
          ))}
          <div className="lbl">Déjà réglées</div>
          {me.missions.filter((m) => m.invoiced).map((m) => <div key={m.id} className="pick done"><span className="pick-box"><Glyph.check /></span><div><b>{m.title}</b><span className="muted">{frDate(m.date)}</span></div><Tag tone="ok">Payée</Tag></div>)}
        </Reveal>
        <motion.div className="paper small-paper" layout>
          <div className="paper-top"><div><b>{me.first} {me.last}</b><span className="muted small">{me.spec} · SIRET {me.siret}</span></div><div className="paper-kind"><b>Facture</b><span>{num}</span></div></div>
          <div className="paper-parties"><div><span className="lbl">À l'attention de</span><b>Socrate Institute</b><span>Paris</span></div><div><span className="lbl">Date</span><b>{frDate(TODAY)}</b><span>Échéance à 30 jours</span></div></div>
          <table className="paper-lines">
            <thead><tr><th>Mission</th><th>Jours</th><th>Total HT</th></tr></thead>
            <tbody>
              <AnimatePresence>{lines.map((m) => <motion.tr key={m.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}><td>{m.title}</td><td>{m.days}</td><td>{eur2(m.days * me.rate)}</td></motion.tr>)}</AnimatePresence>
            </tbody>
          </table>
          <div className="paper-total">
            <div><span>Total HT</span><b>{eur2(ht)}</b></div>
            {me.vat ? <div className="big"><span>Total TTC</span><b>{eur2(ht * 1.2)}</b></div> : <div className="big"><span>Net à payer</span><b>{eur2(ht)}</b></div>}
          </div>
          <p className="paper-legal">{me.vat ? "TVA 20 % incluse." : "TVA non applicable, article 293 B du CGI."} Règlement par virement.</p>
          <div className="row end">
            {sent ? <Tag tone="ok">Envoyée à Socrate</Tag> : <Button disabled={!lines.length} onClick={() => { setSent(true); notify("Facture envoyée. Pauline la valide, le virement suit."); }} icon={<Glyph.arrow />}>Envoyer la facture</Button>}
          </div>
        </motion.div>
      </div>
    </>
  );
}

/* ---------- La Socrate Academy : pour les jeunes talents du luxe ---------- */
const TIPS = [
  { t: "Le CV qui entre chez une Maison", d: "Une page, sobre, un mot sur la Maison qui vous attire et pourquoi. Le luxe lit d'abord la retenue.", tag: "CV" },
  { t: "Préparer un entretien en boutique", d: "Visitez la boutique avant. Notez l'accueil, le geste, le silence. On vous le demandera.", tag: "Entretien" },
  { t: "Dire « Maison », jamais « marque »", d: "Le vocabulaire est le premier signe d'appartenance. Le glossaire Socrate en donne cinquante.", tag: "Codes" },
  { t: "Suivre l'actualité en dix minutes", d: "Chaque lundi, trois faits du luxe résumés par l'équipe, avec la source.", tag: "Veille" },
];
const NEWS = [
  { t: "Les ventes de seconde main certifiée progressent encore", s: "Veille Socrate · semaine 49" },
  { t: "Les Maisons ouvrent leurs ateliers au public pour les fêtes", s: "Veille Socrate · semaine 49" },
  { t: "Le retour du service sur rendez-vous en boutique", s: "Veille Socrate · semaine 48" },
];
function Academy() {
  const { notify } = useStore();
  const [cv, setCv] = useState({ name: "Jade Bonnet", house: "Une Maison de joaillerie", why: "Le geste de l'artisan et la transmission." });
  return (
    <>
      <PageHead eyebrow="Pour les jeunes talents du luxe" title={<Lettrine>Socrate Academy</Lettrine>} />
      <div className="academy">
        {TIPS.map((x, i) => (
          <Reveal key={x.t} delay={i * 0.06} className="card tip"><Tag tone="latte">{x.tag}</Tag><b>{x.t}</b><span className="muted">{x.d}</span></Reveal>
        ))}
      </div>
      <div className="grid-2">
        <Reveal className="card">
          <h2>Mon CV en une page</h2>
          <p className="muted small">Remplissez trois lignes, la mise en page est faite à la charte.</p>
          <label className="mini-field">Nom<input value={cv.name} onChange={(e) => setCv({ ...cv, name: e.target.value })} /></label>
          <label className="mini-field">La Maison qui m'attire<input value={cv.house} onChange={(e) => setCv({ ...cv, house: e.target.value })} /></label>
          <label className="mini-field">Pourquoi, en une phrase<input value={cv.why} onChange={(e) => setCv({ ...cv, why: e.target.value })} /></label>
          <div className="cv-preview"><b>{cv.name}</b><span className="eyebrow">{cv.house}</span><em>« {cv.why} »</em></div>
          <Button variant="ghost" onClick={() => notify("Votre CV est prêt à être téléchargé en PDF.")} icon={<Glyph.arrow />}>Télécharger</Button>
        </Reveal>
        <Reveal className="card" delay={0.1}>
          <h2>L'actualité du luxe</h2>
          <ul className="feed">{NEWS.map((n) => <li key={n.t}><i className="dot ok" /><div><b>{n.t}</b><span>{n.s}</span></div></li>)}</ul>
        </Reveal>
      </div>
    </>
  );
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
        ].map((x, i) => <Reveal key={x.t} delay={i * 0.06} className="card tip"><b>{x.t}</b><span className="muted">{x.d}</span><a className="link" href={x.href}>Ouvrir</a></Reveal>)}
      </div>
    </>
  );
}
