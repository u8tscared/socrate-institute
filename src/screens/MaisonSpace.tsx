import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Lettrine, MaisonMark, Seal, Wordmark } from "../components/Brand";
import { CalendarArch, Facade, Glyph, Quill } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Avatar, Button, DocCover, Field, Modal, Reveal, Tag, ease } from "../components/UI";
import { STEPS, type Doc, type Maison } from "../lib/data";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { Bilan } from "./maison-bilan";
import { DocViewer, PayModal } from "./maison-docs";
import { ImportModal } from "./maison-import";
import { billFor, stateOf, useM2 } from "./maison-lib";
import { Organisation } from "./maison-organisation";
import { ArchReveal, Monogramme, Picto, Rideau, type PictoName } from "../design";
import { Salon } from "../maison/Salon";
import { Tableau } from "../maison/Tableau";
import { Carte } from "../maison/Carte";
import { Malle } from "../maison/Malle";
import { Projet } from "../maison/Projet";
import { Validations } from "../maison/Validations";
import { Agenda } from "../maison/Agenda";
import { Competences, Trombi } from "../maison/Equipes";
import { Budget } from "../maison/Budget";
import { Echanges } from "../maison/Echanges";
import { Rapport } from "../maison/Rapport";
import { Presentation } from "../maison/Presentation";
import { actorOf, ROLES, useMS } from "../maison/state";
import "../styles/maison2.css";

/* Espace Maison « salon privé » : la Maison cliente retrouve tout son programme avec Socrate,
   dans le langage visuel Socrate (src/design). Les écrans neufs vivent dans src/maison/. */

const NAV: { g: string; items: { id: string; label: string; p: PictoName }[] }[] = [
  { g: "Le salon", items: [{ id: "", label: "Salon privé", p: "maison" }, { id: "echanges", label: "Échanges", p: "bulle" }] },
  { g: "Le programme", items: [
    { id: "tableau", label: "Tableau de bord", p: "graphe" }, { id: "programme", label: "Programme", p: "boussole" }, { id: "sessions", label: "Sessions", p: "colonne" },
    { id: "agenda", label: "Réserver des dates", p: "agenda" }, { id: "projet", label: "Nouveau projet", p: "plume" },
  ] },
  { g: "Les équipes", items: [
    { id: "participants", label: "Participants", p: "participant" }, { id: "trombinoscope", label: "Trombinoscope", p: "comite" },
    { id: "competences", label: "Compétences", p: "oeil" }, { id: "carte", label: "La carte", p: "epingle" },
  ] },
  { g: "Les livrables", items: [{ id: "malle", label: "La Malle", p: "malle" }, { id: "documents", label: "Documents", p: "facture" }, { id: "bilan", label: "Bilan de session", p: "certificat" }] },
  { g: "Le pilotage", items: [
    { id: "budget", label: "Budget", p: "bourse" }, { id: "validations", label: "Validations", p: "sceau" }, { id: "organisation", label: "Organisation", p: "cle" },
    { id: "rapport", label: "Bilan de l'année", p: "laurier" }, { id: "presentation", label: "Mode comité", p: "couronne" }, { id: "reglages", label: "Votre Maison", p: "flacon" },
  ] },
];

export default function MaisonSpace({ tab }: { tab: string }) {
  const st = useStore();
  const [mid, setMid] = useState(() => { try { return localStorage.getItem("socrate-maison") || "verlaine"; } catch { return "verlaine"; } });
  useEffect(() => { try { localStorage.setItem("socrate-maison", mid); } catch {} }, [mid]);
  const m = st.maison(mid);
  const ms = useMS(m);
  const me = actorOf(ms);
  const toSign = m.docs.filter((d) => d.state === "a-signer").length;
  const waiting = ms.projects.filter((p) => p.status.startsWith("attente")).length;
  const badge: Record<string, number | undefined> = { documents: toSign || undefined, validations: waiting || undefined, participants: m.participants.length || undefined };
  if (tab === "presentation") return <Presentation key={m.id} m={m} />;
  return (
    <div className="m3-shell">
      <aside className="m3-side">
        <a href="#" className="m3-side-brand" aria-label="Retour au sommaire de la démo"><Wordmark width={108} /></a>
        <a href="#maison" className="m3-side-house" aria-label={"Salon de " + m.name}>
          <Monogramme key={m.id} name={m.name} size={46} animate={false} />
          <span><b>{m.name}</b><small>{m.group}</small></span>
        </a>
        <div className="maison-switch">
          <label htmlFor="msw">Maison (démo)</label>
          <select id="msw" value={mid} onChange={(e) => setMid(e.target.value)}>
            {st.maisons.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </div>
        <nav className="m3-nav" aria-label="Navigation de l'espace Maison">
          {NAV.map((g) => (
            <div key={g.g} className="m3-nav-g">
              <span className="m3-nav-t">{g.g}</span>
              {g.items.map((n) => {
                const on = tab === n.id;
                return (
                  <a key={n.id} href={"#maison" + (n.id ? "-" + n.id : "")} className={"m3-link" + (on ? " on" : "")} aria-current={on ? "page" : undefined}>
                    {on && <motion.span layoutId="m3-pill" className="m3-pill" transition={{ duration: 0.6, ease }} />}
                    <Picto name={n.p} size={18} flat={!on} />
                    <span>{n.label}</span>
                    {badge[n.id] ? <span className="side-badge">{badge[n.id]}</span> : null}
                  </a>
                );
              })}
            </div>
          ))}
        </nav>
        <a href="#maison-validations" className="side-user">
          <Avatar first={me.name.split(" ")[0]} last={me.name.split(" ").slice(1).join(" ")} />
          <div><b>{me.name}</b><span>{ROLES[me.role].label}</span></div>
        </a>
      </aside>
      <main className="main m3-main">
        <Rideau k={tab} />
        <ArchReveal k={tab + m.id}>
          {tab === "" && <Salon m={m} />}
          {tab === "tableau" && <Tableau m={m} />}
          {tab === "programme" && <Overview m={m} />}
          {tab === "participants" && <People m={m} />}
          {tab === "sessions" && <Sessions m={m} />}
          {tab === "agenda" && <Agenda m={m} />}
          {tab === "projet" && <Projet key={m.id} m={m} />}
          {tab === "trombinoscope" && <Trombi m={m} />}
          {tab === "competences" && <Competences m={m} />}
          {tab === "carte" && <Carte m={m} />}
          {tab === "malle" && <Malle m={m} />}
          {tab === "documents" && <Documents m={m} />}
          {tab === "bilan" && <Bilan m={m} />}
          {tab === "budget" && <Budget m={m} />}
          {tab === "validations" && <Validations m={m} />}
          {tab === "organisation" && <Organisation m={m} />}
          {tab === "echanges" && <Echanges m={m} />}
          {tab === "rapport" && <Rapport m={m} />}
          {tab === "reglages" && <Settings m={m} />}
          {!NAV.some((g) => g.items.some((n) => n.id === tab)) && <Salon m={m} />}
        </ArchReveal>
      </main>
    </div>
  );
}

function Overview({ m }: { m: Maison }) {
  const confirmed = m.participants.filter((p) => p.status === "confirme").length;
  const devis = m.docs.find((d) => d.kind === "devis");
  const [sign, setSign] = useState<Doc | null>(null);
  const next =
    devis?.state === "a-signer"
      ? { t: "Signer la proposition", d: `${devis.ref} · ${devis.amount}`, a: () => setSign(devis) }
      : m.participants.length < m.programme.seats
        ? { t: "Inscrire vos participants", d: `${m.programme.seats - m.participants.length} places encore libres`, a: () => go("maison", "participants") }
        : { t: "Tout est en place", d: "Les convocations sont parties", a: () => go("maison", "sessions") };
  return (
    <>
      <PageHead eyebrow={`${m.name} · ${m.programme.subtitle}`} title={<Lettrine>{m.programme.title}</Lettrine>}>
        <MaisonMark maison={m} size="md" />
      </PageHead>
      <Journey step={m.step} />
      <div className="grid-3">
        <Reveal className="card next">
          <div className="eyebrow">Prochaine étape</div>
          <h3>{next.t}</h3>
          <p className="muted">{next.d}</p>
          <Button onClick={next.a} icon={<Glyph.arrow />}>{next.t.split(" ")[0]}</Button>
          <div className="next-ill"><Quill play={false} /></div>
        </Reveal>
        <Reveal className="card" delay={0.1}>
          <div className="eyebrow">Participants</div>
          <Gauge value={m.participants.length} max={m.programme.seats} />
          <p className="muted center">{confirmed} confirmé{confirmed > 1 ? "s" : ""} · {m.participants.length} inscrit{m.participants.length > 1 ? "s" : ""} sur {m.programme.seats} places</p>
        </Reveal>
        <Reveal className="card" delay={0.2}>
          <div className="eyebrow">Prochaine session</div>
          {m.sessions[0] ? (
            <div className="bigdate">
              <b>{m.sessions[0].day}</b>
              <div><span>{m.sessions[0].month} 2027</span><span>{m.sessions[0].time}</span><span className="muted">{m.sessions[0].place}</span></div>
            </div>
          ) : (
            <div className="empty-mini"><CalendarArch play={false} /><span className="muted">Les dates se fixent après la signature.</span></div>
          )}
        </Reveal>
      </div>
      <Reveal className="section">
        <div className="section-head"><h2>Documents</h2><a href="#maison-documents" className="link">Tout voir</a></div>
        <div className="covers">
          {m.docs.slice(0, 4).map((d) => <DocCover key={d.id} doc={d} maison={m} onClick={() => go("maison", "documents")} small />)}
        </div>
      </Reveal>
      <SignModal doc={sign} m={m} onClose={() => setSign(null)} />
    </>
  );
}

/* Le parcours en six temps, de la proposition au bilan. */
function Journey({ step }: { step: number }) {
  return (
    <div className="journey" aria-label={`Étape en cours : ${STEPS[step]}`}>
      <div className="journey-track"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: step / (STEPS.length - 1) }} transition={{ duration: 2, ease, delay: 0.3 }} /></div>
      {STEPS.map((s, i) => (
        <div key={s} className={"jstep" + (i < step ? " done" : i === step ? " now" : "")}>
          <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.15, duration: 0.6, ease }}>{i < step && <Glyph.check />}</motion.i>
          <span>{s}</span>
        </div>
      ))}
    </div>
  );
}

function Gauge({ value, max }: { value: number; max: number }) {
  const r = 54, c = Math.PI * r; // demi-cercle, comme une arche
  return (
    <div className="gauge">
      <svg viewBox="0 0 140 80" aria-hidden="true">
        <path d="M16 74 A54 54 0 0 1 124 74" className="g-bg" />
        <motion.path d="M16 74 A54 54 0 0 1 124 74" className="g-fg" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(1, value / max)) }} transition={{ duration: 1.8, ease }} />
      </svg>
      <div className="gauge-n"><b>{value}</b><span>/ {max}</span></div>
    </div>
  );
}

function People({ m }: { m: Maison }) {
  const { addParticipant, removeParticipant, notify, log } = useStore();
  const [open, setOpen] = useState(false);
  const [imp, setImp] = useState(false);
  const [q, setQ] = useState("");
  const [f, setF] = useState({ first: "", last: "", email: "", role: "Conseillère de vente", boutique: "" });
  const list = m.participants.filter((p) => (p.first + " " + p.last + " " + p.boutique).toLowerCase().includes(q.toLowerCase()));
  const full = m.participants.length >= m.programme.seats;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.first.trim() || !f.last.trim()) return;
    const email = f.email.trim() || `${f.first}.${f.last}@maison.com`.toLowerCase().replace(/\s/g, "");
    addParticipant(m.id, { ...f, email, boutique: f.boutique || "Boutique" });
    log("admin", `${m.name} a inscrit ${f.first} ${f.last} à ${m.programme.title}`, "#admin-maisons");
    notify(`Invitation envoyée à ${f.first} ${f.last}`);
    setF({ first: "", last: "", email: "", role: "Conseillère de vente", boutique: "" });
    setOpen(false);
  };
  return (
    <>
      <PageHead eyebrow={`${m.programme.title} · ${m.participants.length} sur ${m.programme.seats} places`} title={<Lettrine>Participants</Lettrine>}>
        <Button variant="ghost" onClick={() => setImp(true)} icon={<Glyph.upload />}>Importer une liste</Button>
        <Button onClick={() => setOpen(true)} disabled={full} icon={<Glyph.plus />}>Ajouter</Button>
      </PageHead>
      <div className="search"><input aria-label="Rechercher un participant" placeholder="Rechercher par nom ou boutique" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {m.participants.length === 0 ? (
        <div className="empty"><Facade play={false} /><h3>Personne encore</h3><p className="muted">Ajoutez les collaborateurs qui suivront {m.programme.title}. Chacun reçoit une invitation à son nom.</p><div className="row center"><Button variant="ghost" onClick={() => setImp(true)} icon={<Glyph.upload />}>Importer une liste</Button><Button onClick={() => setOpen(true)} icon={<Glyph.plus />}>Ajouter le premier</Button></div></div>
      ) : (
        <ul className="people">
          <AnimatePresence initial={false}>
            {list.map((p) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, y: -16, backgroundColor: "rgba(220,191,170,.45)" }} animate={{ opacity: 1, y: 0, backgroundColor: "rgba(220,191,170,0)" }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.8, ease }}>
                <Avatar first={p.first} last={p.last} />
                <div className="person"><b>{p.first} {p.last}</b><span>{p.role} · {p.boutique}</span></div>
                <span className="person-mail">{p.email}</span>
                {p.status === "confirme" ? <Tag tone="ok">Présence confirmée</Tag> : p.status === "absent" ? <Tag tone="neutral">Absent·e signalé·e</Tag> : <Tag tone="wait">Invitation envoyée</Tag>}
                <button type="button" className="icon-btn" aria-label={`Retirer ${p.first} ${p.last}`} onClick={() => { removeParticipant(m.id, p.id); log("admin", `${m.name} a retiré ${p.first} ${p.last} de ${m.programme.title}`, "#admin-maisons"); notify(`${p.first} ${p.last} a été retiré·e`); }}><Glyph.close /></button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      <ImportModal m={m} open={imp} onClose={() => setImp(false)} />
      <Modal open={open} onClose={() => setOpen(false)} label="Ajouter un participant">
        <form onSubmit={submit} className="modal-form">
          <h2><Lettrine>Inviter</Lettrine> un collaborateur</h2>
          <p className="muted">Il recevra une invitation au nom de {m.name}, puis créera son accès.</p>
          <div className="two">
            <Field id="np-f" label="Prénom" value={f.first} onChange={(v) => setF({ ...f, first: v })} autoFocus />
            <Field id="np-l" label="Nom" value={f.last} onChange={(v) => setF({ ...f, last: v })} />
          </div>
          <Field id="np-e" label="E-mail professionnel" value={f.email} onChange={(v) => setF({ ...f, email: v })} />
          <div className="two">
            <Field id="np-r" label="Fonction" value={f.role} onChange={(v) => setF({ ...f, role: v })} />
            <Field id="np-b" label="Boutique" value={f.boutique} onChange={(v) => setF({ ...f, boutique: v })} />
          </div>
          <div className="row end"><button type="button" className="link" onClick={() => setOpen(false)}>Annuler</button><Button type="submit" icon={<Glyph.arrow />}>Envoyer l'invitation</Button></div>
        </form>
      </Modal>
    </>
  );
}

function Sessions({ m }: { m: Maison }) {
  if (!m.sessions.length)
    return (
      <>
        <PageHead eyebrow={m.programme.title} title={<Lettrine>Sessions</Lettrine>} />
        <div className="empty"><CalendarArch play={false} /><h3>Les dates arrivent</h3><p className="muted">Socrate vous propose des dates dès la proposition signée.</p></div>
      </>
    );
  const confirmed = m.participants.filter((p) => p.status === "confirme");
  return (
    <>
      <PageHead eyebrow={`${m.programme.title} · ${m.programme.days} journée${m.programme.days > 1 ? "s" : ""}`} title={<Lettrine>Sessions</Lettrine>} />
      <div className="sessions">
        {m.sessions.map((s, i) => (
          <Reveal key={s.id} className="session" delay={i * 0.12}>
            <div className="session-arch"><span>{s.weekday}</span><b>{s.day}</b><span>{s.month}</span></div>
            <div className="session-body">
              <h3>{s.topic}</h3>
              <p className="muted">{s.time} · {s.place} · avec {s.trainer}</p>
              <div className="faces">{confirmed.slice(0, 6).map((p) => <Avatar key={p.id} first={p.first} last={p.last} />)}<span className="muted">{confirmed.length} présences confirmées</span></div>
            </div>
          </Reveal>
        ))}
      </div>
    </>
  );
}

function Documents({ m }: { m: Maison }) {
  const { bills } = useStore();
  const st2 = useM2();
  const [open, setOpen] = useState<Doc | null>(null);
  const [sign, setSign] = useState<Doc | null>(null);
  const [view, setView] = useState<Doc | null>(null);
  const [pay, setPay] = useState<Doc | null>(null);
  const state = (d: Doc) => stateOf(st2, bills, m, d);
  const due = m.docs.filter((d) => state(d) === "a-regler").length;
  return (
    <>
      <PageHead eyebrow={`${m.name} · ${m.docs.length} documents${due ? ` · ${due} à régler` : ""}`} title={<Lettrine>Documents</Lettrine>} />
      <div className="covers large">
        {m.docs.map((d, i) => {
          const s = state(d);
          return (
            <Reveal key={d.id} delay={i * 0.08} className="cover-cell">
              <DocCover doc={d} maison={m} onClick={() => setOpen(d)} />
              <div className="cover-meta">
                <span>{d.date}{d.amount ? " · " + d.amount : ""}</span>
                {s === "a-signer" ? <Tag tone="dark">À signer</Tag> : s === "signe" ? <Tag tone="ok">Signé</Tag> : s === "a-regler" ? <Tag tone="wait">À régler</Tag> : s === "regle" ? <Tag tone="ok">Réglée</Tag> : <Tag tone="latte">Disponible</Tag>}
              </div>
            </Reveal>
          );
        })}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} label="Aperçu du document">
        {open && (
          <div className="preview">
            <DocCover doc={open} maison={m} onClick={() => { setView(open); setOpen(null); }} />
            <div className="preview-side">
              <div className="eyebrow">{open.ref}</div>
              <h2>{open.title}</h2>
              <p className="muted">{open.date}{open.amount ? " · " + open.amount : ""}</p>
              {state(open) === "regle" && <Tag tone="ok">Réglée{st2.paid[m.id + ":" + open.id] ? ` le ${st2.paid[m.id + ":" + open.id].date}` : ""}</Tag>}
              <div className="stack">
                {state(open) === "a-signer" && <Button onClick={() => { setSign(open); setOpen(null); }} icon={<Glyph.sign />}>Signer en ligne</Button>}
                {state(open) === "a-regler" && <Button onClick={() => { setPay(open); setOpen(null); }} icon={<Glyph.arrow />}>Régler</Button>}
                <Button variant="ghost" onClick={() => { setView(open); setOpen(null); }} icon={<Glyph.eye />}>Ouvrir le PDF</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
      <DocViewer m={m} doc={view} onClose={() => setView(null)} onSign={(d) => setSign(d)} onPay={(d) => setPay(d)} />
      <PayModal m={m} doc={pay} onClose={() => setPay(null)} />
      <SignModal doc={sign} m={m} onClose={() => setSign(null)} />
    </>
  );
}

/* Signature : on trace à la main, puis le sceau Socrate vient tamponner le document. */
function SignModal({ doc, m, onClose }: { doc: Doc | null; m: Maison; onClose: () => void }) {
  const { signDoc, notify, log, bills, updateBill } = useStore();
  const ref = useRef<HTMLCanvasElement>(null);
  const [inked, setInked] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => { if (doc) { setInked(false); setDone(false); } }, [doc]);
  useEffect(() => {
    const c = ref.current;
    if (!c || !doc) return;
    const r = c.getBoundingClientRect();
    c.width = r.width * 2; c.height = r.height * 2;
    const x = c.getContext("2d")!;
    x.scale(2, 2); x.lineWidth = 1.8; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#252525";
    let down = false;
    const pt = (e: PointerEvent) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const d = (e: PointerEvent) => { down = true; c.setPointerCapture(e.pointerId); const [a, b] = pt(e); x.beginPath(); x.moveTo(a, b); };
    const mv = (e: PointerEvent) => { if (!down) return; const [a, b] = pt(e); x.lineTo(a, b); x.stroke(); setInked(true); };
    const u = () => { down = false; };
    c.addEventListener("pointerdown", d); c.addEventListener("pointermove", mv); c.addEventListener("pointerup", u);
    return () => { c.removeEventListener("pointerdown", d); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerup", u); };
  }, [doc, done]);
  const confirm = () => {
    setDone(true);
    setTimeout(() => {
      if (!doc) return;
      signDoc(m.id, doc.id);
      const b = billFor(bills, m, doc);
      if (b && b.kind === "devis") updateBill(b.id, { state: "signe" });
      log("admin", `${m.name} a signé « ${doc.title} » (${doc.ref}${doc.amount ? ", " + doc.amount : ""})`, "#admin-facturation");
      notify("Proposition signée. Socrate est prévenue.");
    }, 1400);
  };
  return (
    <Modal open={!!doc} onClose={onClose} label="Signer la proposition">
      {doc && (
        <div className="sign">
          <div className="eyebrow">{doc.ref} · {doc.amount}</div>
          <h2><Lettrine>Signer</Lettrine> la proposition</h2>
          <p className="muted">{doc.title} pour {m.name}. En signant, vous acceptez la proposition et les conditions jointes.</p>
          <div className="sign-pad">
            <canvas ref={ref} aria-label="Zone de signature : tracez votre signature" />
            {!inked && !done && <span className="sign-hint">Tracez votre signature ici</span>}
            <AnimatePresence>
              {done && (
                <motion.div className="stamp" initial={{ scale: 2.4, opacity: 0, rotate: -25 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}>
                  <Seal size={120} text="SIGNÉ · SOCRATE INSTITUTE · BON POUR ACCORD · " spin={false} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="row end">
            {done ? <Button onClick={onClose} icon={<Glyph.check />}>Fermer</Button> : <><button type="button" className="link" onClick={onClose}>Plus tard</button><Button onClick={confirm} disabled={!inked} icon={<Glyph.sign />}>Signer</Button></>}
          </div>
        </div>
      )}
    </Modal>
  );
}

function Settings({ m }: { m: Maison }) {
  const { setLogo, logos, notify } = useStore();
  const onFile = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { setLogo(m.id, String(r.result)); notify("Logo importé : il habille maintenant vos documents"); };
    r.readAsDataURL(f);
  };
  const sample = m.docs[0] ?? { id: "x", kind: "programme", title: m.programme.title, ref: "Programme", date: "", state: "disponible" } as Doc;
  return (
    <>
      <PageHead eyebrow="Réglages" title={<Lettrine>Votre Maison</Lettrine>} />
      <div className="settings">
        <div className="card">
          <h3>Logo de la Maison</h3>
          <p className="muted">Il signe vos documents, vos invitations et l'espace de vos participants. PNG ou SVG sur fond transparent.</p>
          <label className="drop">
            <input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" onChange={(e) => onFile(e.target.files?.[0])} />
            <Glyph.upload />
            <span>{logos[m.id] ? "Remplacer le logo" : "Déposer le logo ici"}</span>
          </label>
          {logos[m.id] && <button type="button" className="link" onClick={() => setLogo(m.id, null)}>Revenir au nom composé</button>}
          <div className="identity"><span className="muted">Aperçu en pied de page</span><MaisonMark maison={m} size="lg" /></div>
        </div>
        <div className="settings-preview">
          <DocCover doc={sample} maison={m} />
          <div className="muted center">Chaque document porte la signature de la Maison</div>
        </div>
      </div>
      <div className="card contact-card">
        <Wordmark width={92} />
        <p>Votre interlocutrice chez Socrate : <b>Pauline</b>, fondatrice. Une question sur le programme ? Elle vous répond dans la journée.</p>
      </div>
    </>
  );
}
