import { Catalogue, Contents, Proposition, Qualiopi } from "./Studio";
import { Billing, Contacts, NewMaison, Team } from "./Office";
import { LayoutGroup, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Lettrine, MaisonMark } from "../components/Brand";
import { Column, Glyph } from "../components/Illus";
import { PageHead, Shell } from "../components/Shell";
import { Avatar, Button, Field, Modal, Reveal, Tag, ease } from "../components/UI";
import { STEPS, TRAINERS } from "../lib/data";
import { clientName, total, type Bill } from "../lib/office";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { ActivityFeed, useBillActions } from "./admin-connect";

/* Espace Socrate : Pauline voit tout, des propositions aux formateurs associés. */

export default function AdminSpace({ tab }: { tab: string }) {
  const { bills } = useStore();
  const toChase = bills.filter((b) => b.state === "en-retard").length;
  return (
    <Shell
      space="admin"
      tab={tab}
      user={{ first: "Pauline", line: "Fondatrice" }}
      nav={[
        { id: "", label: "Vue d'ensemble", icon: "overview" },
        { id: "pipeline", label: "Propositions", icon: "pipeline" },
        { id: "proposition", label: "Composer", icon: "sign" },
        { id: "catalogue", label: "Catalogue", icon: "book" },
        { id: "contenus", label: "Contenus et quiz", icon: "quiz" },
        { id: "facturation", label: "Facturation", icon: "documents", badge: toChase || undefined },
        { id: "maisons", label: "Maisons", icon: "maisons" },
        { id: "contacts", label: "Contacts", icon: "people" },
        { id: "sessions", label: "Sessions", icon: "sessions" },
        { id: "equipe", label: "Trainers et stagiaires", icon: "trainers" },
        { id: "qualiopi", label: "Qualiopi", icon: "seal" },
      ]}
    >
      {tab === "" && <Overview />}
      {tab === "pipeline" && <Pipeline />}
      {tab === "maisons" && <Maisons />}
      {tab === "sessions" && <AllSessions />}
      {tab === "formateurs" && <Trainers />}
      {tab === "facturation" && <Billing />}
      {tab === "contacts" && <Contacts />}
      {tab === "equipe" && <Team />}
      {tab === "proposition" && <Proposition />}
      {tab === "catalogue" && <Catalogue />}
      {tab === "contenus" && <Contents />}
      {tab === "qualiopi" && <Qualiopi />}
    </Shell>
  );
}

function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 1600); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v.toLocaleString("fr-FR")}{suffix}</>;
}

function Spark({ d }: { d: string }) {
  return <svg viewBox="0 0 100 28" preserveAspectRatio="none" strokeWidth={1.2} className="spark" aria-hidden="true"><motion.path d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease, delay: 0.3 }} /></svg>;
}

function Overview() {
  const { maisons } = useStore();
  const people = maisons.reduce((n, m) => n + m.participants.length, 0);
  const toSign = maisons.flatMap((m) => m.docs.filter((d) => d.state === "a-signer").map((d) => ({ m, d })));
  const signed = maisons.flatMap((m) => m.docs.filter((d) => d.state === "signe" && d.kind === "devis").map((d) => ({ m, d })));
  return (
    <>
      <PageHead eyebrow="Vendredi 4 décembre" title={<Lettrine>Bonsoir Pauline</Lettrine>}>
        <Button onClick={() => go("admin", "proposition")} icon={<Glyph.plus />}>Nouvelle proposition</Button>
      </PageHead>
      <div className="kpis">
        <div className="kpi latte"><span>Signé en 2026</span><b><Count to={214} /> k€</b><Spark d="M0 24 L15 20 L30 22 L45 14 L60 16 L75 8 L100 3" /></div>
        <div className="kpi"><span>Sessions à venir</span><b><Count to={17} /></b><Spark d="M0 18 L20 14 L40 20 L60 10 L80 12 L100 6" /></div>
        <div className="kpi"><span>Participants inscrits</span><b><Count to={people + 630} /></b><Spark d="M0 26 L20 22 L40 18 L60 12 L80 9 L100 4" /></div>
        <div className="kpi"><span>Satisfaction</span><b><Count to={96} suffix=" %" /></b><Spark d="M0 10 L20 8 L40 9 L60 6 L80 7 L100 5" /></div>
      </div>
      <div className="grid-2">
        <Reveal className="card">
          <div className="section-head"><h2>À suivre</h2></div>
          <ul className="feed">
            {signed.map(({ m, d }) => <li key={m.id + d.id}><i className="dot ok" /><div><b>{m.name} a signé</b><span>{d.title} · {d.amount}</span></div><Tag tone="ok">Signé</Tag></li>)}
            {toSign.map(({ m, d }) => <li key={m.id + d.id}><i className="dot" /><div><b>{m.name}</b><span>{d.title} · {d.amount} · en attente de signature</span></div><button type="button" className="link" onClick={() => go("maison", "documents")}>Relancer</button></li>)}
            {maisons.map((m) => m.participants.filter((p) => p.id.startsWith("n")).map((p) => <li key={p.id}><i className="dot ok" /><div><b>{p.first} {p.last} inscrit·e</b><span>par {m.name} · {m.programme.title}</span></div><Tag tone="wait">Nouveau</Tag></li>))}
          </ul>
        </Reveal>
        <Reveal className="card" delay={0.1}>
          <div className="section-head"><h2>Programmes en cours</h2></div>
          {maisons.map((m) => (
            <button type="button" key={m.id} className="prog-row" onClick={() => go("admin", "maisons")}>
              <MaisonMark maison={m} size="sm" />
              <div><b>{m.programme.title}</b><span>{STEPS[m.step]} · {m.participants.length}/{m.programme.seats}</span></div>
              <div className="mini-track"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: m.step / 5 }} transition={{ duration: 1.4, ease }} /></div>
            </button>
          ))}
        </Reveal>
      </div>
      <Reveal className="card section actfeed-card" delay={0.15}>
        <div className="section-head"><h2>Fil d'activité</h2><span className="muted small">Maisons, participants, trainers et Socrate, au même endroit</span></div>
        <ActivityFeed limit={14} />
      </Reveal>
    </>
  );
}

type Col = "Prospects" | "Proposition" | "Signé" | "En cours" | "Facturé";
const COLS: Col[] = ["Prospects", "Proposition", "Signé", "En cours", "Facturé"];
const kEur = (n: number) => (n >= 1000 ? (n / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " k€" : Math.round(n) + " €");

/* Le pipeline se lit dans les devis et factures partagés : envoyer une proposition, signer côté Maison
   ou facturer déplace la carte toute seule. */
function Pipeline() {
  const { bills } = useStore();
  const act = useBillActions();
  const stage = (b: Bill): Col | null => {
    if (b.kind === "devis") {
      if (b.state === "brouillon") return "Prospects";
      if (b.state === "envoye") return "Proposition";
      if (b.state === "refuse") return null;
      const after = bills.filter((x) => x.from === b.num);
      if (after.some((x) => x.kind === "facture")) return "Facturé";
      if (after.some((x) => x.kind === "acompte")) return "En cours";
      return "Signé";
    }
    return b.kind === "facture" && !b.from ? "Facturé" : null;
  };
  const cols = COLS.map((col) => {
    const deals = bills.filter((b) => stage(b) === col);
    return { col, deals, sum: deals.reduce((s, b) => s + total(b), 0) };
  });
  const next = (b: Bill, col: Col) =>
    col === "Prospects" ? { label: "Envoyer le devis", run: () => act.send(b) }
    : col === "Proposition" ? { label: "Marquer signé", run: () => act.sign(b) }
    : col === "Signé" || col === "En cours" ? { label: "Créer la facture", run: () => act.invoice(b) }
    : null;
  const openBill = (id: string) => { try { localStorage.setItem("socrate-bill", id); } catch {} go("admin", "facturation"); };
  return (
    <>
      <PageHead eyebrow="Du premier rendez-vous à la facture" title={<Lettrine>Propositions</Lettrine>}>
        <Button variant="ghost" onClick={() => go("admin", "facturation")} icon={<Glyph.documents />}>Facturation</Button>
        <Button onClick={() => go("admin", "proposition")} icon={<Glyph.plus />}>Nouvelle proposition</Button>
      </PageHead>
      <LayoutGroup>
        <div className="kanban">
          {cols.map((c) => (
            <div key={c.col} className="kcol">
              <div className="kcol-head"><span>{c.col}</span><span>{c.deals.length}</span></div>
              {c.sum > 0 && <span className="kcol-sum">{kEur(c.sum)} HT</span>}
              {c.deals.map((b) => {
                const n = next(b, c.col);
                return (
                  <motion.div layout layoutId={"deal-" + b.id} key={b.id} className="deal" transition={{ duration: 0.7, ease }}>
                    <a className="deal-link" href="#admin-facturation" onClick={(e) => { e.preventDefault(); openBill(b.id); }}>
                      <span className="deal-num">{b.num}</span>
                      <b>{clientName(b.client)}</b>
                      <span>{b.title}</span>
                    </a>
                    <div className="deal-foot">
                      <em>{kEur(total(b))}</em>
                      {n && <button type="button" className="icon-btn" aria-label={`${n.label} : ${clientName(b.client)}`} title={n.label} onClick={n.run}><Glyph.arrow /></button>}
                    </div>
                  </motion.div>
                );
              })}
              {c.col === "Prospects" && <button type="button" className="deal-add" onClick={() => go("admin", "proposition")}>Composer une proposition</button>}
            </div>
          ))}
        </div>
      </LayoutGroup>
      <p className="muted small">Chaque carte est un devis de la facturation. La flèche le fait avancer : envoi, signature, facture. Une proposition envoyée depuis « Composer » arrive ici toute seule.</p>
    </>
  );
}

function Maisons() {
  const { maisons } = useStore();
  const [add, setAdd] = useState(false);
  return (
    <>
      <PageHead eyebrow={`${maisons.length} Maisons actives`} title={<Lettrine>Maisons</Lettrine>}>
        <Button onClick={() => setAdd(true)} icon={<Glyph.plus />}>Nouvelle Maison</Button>
      </PageHead>
      <NewMaison open={add} onClose={() => setAdd(false)} />
      <div className="maison-grid">
        {maisons.map((m, i) => (
          <Reveal key={m.id} delay={i * 0.08} className="card maison-card">
            <div className="maison-card-top"><MaisonMark maison={m} size="md" /><Tag tone={m.step >= 2 ? "ok" : "wait"}>{STEPS[m.step]}</Tag></div>
            <h3>{m.programme.title}</h3>
            <p className="muted">{m.programme.subtitle} · {m.contact.name}, {m.contact.role}</p>
            <div className="faces">{m.participants.slice(0, 5).map((p) => <Avatar key={p.id} first={p.first} last={p.last} />)}<span className="muted">{m.participants.length} / {m.programme.seats}</span></div>
            <button type="button" className="link" onClick={() => { try { localStorage.setItem("socrate-maison", m.id); } catch {} go("maison"); }}>Voir comme {m.name}</button>
          </Reveal>
        ))}
      </div>
    </>
  );
}

function AllSessions() {
  const { maisons } = useStore();
  const rows = maisons.flatMap((m) => m.sessions.map((s) => ({ m, s })));
  return (
    <>
      <PageHead eyebrow="Janvier et février 2027" title={<Lettrine>Sessions</Lettrine>} />
      <div className="agenda">
        {rows.map(({ m, s }, i) => (
          <Reveal key={m.id + s.id} delay={i * 0.06} className="agenda-row">
            <div className="agenda-date"><b>{s.day}</b><span>{s.month}</span></div>
            <div><b>{m.programme.title}</b><span className="muted">{s.topic}</span></div>
            <MaisonMark maison={m} size="sm" />
            <span className="muted">{s.time}</span>
            <Tag tone={s.trainer === "Pauline" ? "dark" : "latte"}>{s.trainer}</Tag>
          </Reveal>
        ))}
      </div>
    </>
  );
}

function Trainers() {
  const { notify } = useStore();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", email: "", spec: "Culture Luxe" });
  return (
    <>
      <PageHead eyebrow="Ils animent pour Socrate" title={<Lettrine>Formateurs associés</Lettrine>}>
        <Button onClick={() => setOpen(true)} icon={<Glyph.plus />}>Inviter un formateur</Button>
      </PageHead>
      <div className="trainers">
        {TRAINERS.map((t, i) => (
          <Reveal key={t.init} delay={i * 0.08} className="card trainer">
            <Avatar first={t.init[0]} last={t.init[1]} />
            <div><b>{t.name}</b><span className="muted">{t.city} · {t.spec}</span><span>{t.next}</span></div>
          </Reveal>
        ))}
        <Reveal delay={0.3} className="card trainer kit">
          <div className="kit-ill"><Column play={false} /></div>
          <div><b>Le kit du formateur</b><span className="muted">Supports, déroulé minute par minute, quiz prêts à lancer et codes Socrate. Chaque formateur l'étudie avant sa première session.</span><span className="row"><a className="link kit-link" href="#live-fondations-luxe">Lancer un quiz live</a><a className="link kit-link" href="#admin-contenus">Voir les contenus</a></span></div>
        </Reveal>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} label="Inviter un formateur">
        <form className="modal-form" onSubmit={(e) => { e.preventDefault(); setOpen(false); notify(`Invitation envoyée${f.name ? " à " + f.name : ""}. Le kit lui est ouvert.`); }}>
          <h2><Lettrine>Inviter</Lettrine> un formateur</h2>
          <p className="muted">Il reçoit un accès au kit et aux sessions qu'on lui confie, rien d'autre.</p>
          <Field id="tr-n" label="Nom" value={f.name} onChange={(v) => setF({ ...f, name: v })} autoFocus />
          <Field id="tr-e" label="E-mail" value={f.email} onChange={(v) => setF({ ...f, email: v })} />
          <Field id="tr-s" label="Programme confié" value={f.spec} onChange={(v) => setF({ ...f, spec: v })} />
          <div className="row end"><button type="button" className="link" onClick={() => go("emails", "formateur")}>Voir l'e-mail</button><Button type="submit" icon={<Glyph.arrow />}>Envoyer</Button></div>
        </form>
      </Modal>
    </>
  );
}
