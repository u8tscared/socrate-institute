import { AcademyAdminPanel } from "../academy/admin";
import { Catalogue, Contents, Proposition, Qualiopi } from "./Studio";
import { Billing, Contacts, NewMaison, Team } from "./Office";
import { LayoutGroup, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Lettrine, MaisonMark } from "../components/Brand";
import { Column, Glyph } from "../components/Illus";
import { PageHead, Shell } from "../components/Shell";
import { Avatar, Button, Reveal, Tag, ease } from "../components/UI";
import { STEPS } from "../lib/data";
import { Picto } from "../design/pictos";
import { Analytics } from "../admin/Analytics";
import { Assistant } from "../admin/Assistant";
import { Automations } from "../admin/Automations";
import { Programmes } from "../admin/Programmes";
import { Trainers as TrainersX } from "../admin/Trainers";
import { DateBlock, Planning, SessionSheet, Trainings } from "../admin/Trainings";
import { addD, diffD, fr, trainerName } from "../admin/data";
import { phase, setAdmin, useAdmin, usePeople, useSignedCheck } from "../admin/state";
import { AdminBar, LIVE_HREF, Money, NotifCenter, Palette, PrintHost, openLive, useNotifs, usePresentClass } from "../admin/ui";
import "../admin/admin.css";
import { LiveLaunchCard } from "../live/LiveLaunchCard";
import { clientName, total, type Bill } from "../lib/office";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { ActivityFeed, useBillActions } from "./admin-connect";

/* Espace Socrate : Pauline voit tout, des propositions aux formateurs associés. */

export default function AdminSpace({ tab }: { tab: string }) {
  const { bills } = useStore();
  const { trainings, clock, read } = useAdmin();
  const toChase = bills.filter((b) => b.state === "en-retard").length;
  const [pal, setPal] = useState(false);
  const [notifs, setNotifs] = useState(false);
  const list = useNotifs();
  const unread = list.filter((n) => !read.includes(n.id)).length;
  const live = trainings.filter((t) => phase(t, clock) === "encours").length;
  usePresentClass();
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPal((o) => !o); }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);
  const session = tab.startsWith("session-") ? tab.slice(8) : "";
  return (
    <Shell
      space="admin"
      tab={session ? "sessions" : tab}
      user={{ first: "Pauline", line: "Fondatrice" }}
      nav={[
        { id: "", label: "Vue d'ensemble", icon: "overview" },
        { id: "assistant", label: "Assistant", icon: "today" },
        { id: "sessions", label: "Trainings", icon: "sessions", badge: live || undefined },
        { id: "planning", label: "Planning", icon: "programme" },
        { id: "pipeline", label: "Propositions", icon: "pipeline" },
        { id: "proposition", label: "Composer", icon: "sign" },
        { id: "catalogue", label: "Catalogue", icon: "book" },
        { id: "programmes", label: "Programmes", icon: "laurel" },
        { id: "contenus", label: "Contenus et quiz", icon: "quiz" },
        { id: "facturation", label: "Facturation", icon: "documents", badge: toChase || undefined },
        { id: "maisons", label: "Maisons", icon: "maisons" },
        { id: "contacts", label: "Contacts", icon: "people" },
        { id: "formateurs", label: "Formateurs", icon: "trainers" },
        { id: "equipe", label: "Équipe et stagiaires", icon: "people" },
        { id: "automatisations", label: "Automatisations", icon: "mail" },
        { id: "analytics", label: "Analyses", icon: "overview" },
        { id: "academy", label: "Socrate Academy", icon: "overview" },
        { id: "qualiopi", label: "Qualiopi", icon: "seal" },
      ]}
    >
      <AdminBar onPalette={() => setPal(true)} onNotifs={() => setNotifs(true)} unread={unread} />
      {tab === "" && <Overview />}
      {tab === "assistant" && <Assistant />}
      {tab === "sessions" && <Trainings />}
      {session && <SessionSheet key={session} id={session} />}
      {tab === "planning" && <Planning />}
      {tab === "pipeline" && <Pipeline />}
      {tab === "maisons" && <Maisons />}
      {tab === "formateurs" && <><TrainersX /><KitCard /></>}
      {tab === "facturation" && <Billing />}
      {tab === "contacts" && <Contacts />}
      {tab === "equipe" && <Team />}
      {tab === "proposition" && <Proposition />}
      {tab === "catalogue" && <Catalogue />}
      {tab === "programmes" && <Programmes />}
      {tab === "contenus" && <Contents />}
      {tab === "automatisations" && <Automations />}
      {tab === "analytics" && <Analytics />}
      {tab === "academy" && <AcademyAdminPanel />}
      {tab === "qualiopi" && <Qualiopi />}
      <Palette open={pal} onClose={() => setPal(false)} />
      <NotifCenter open={notifs} onClose={() => setNotifs(false)} list={list} />
      <PrintHost />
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
  const { maisons, log } = useStore();
  const { trainings, clock, trainers, rules, present } = useAdmin();
  const peopleOf = usePeople();
  const signed = useSignedCheck();
  const [ask, setAsk] = useState("");
  const people = maisons.reduce((n, m) => n + m.participants.length, 0);
  const toSign = maisons.flatMap((m) => m.docs.filter((d) => d.state === "a-signer").map((d) => ({ m, d })));
  const signedDocs = maisons.flatMap((m) => m.docs.filter((d) => d.state === "signe" && d.kind === "devis").map((d) => ({ m, d })));
  const now = trainings.filter((t) => phase(t, clock) === "encours");
  const next = trainings.filter((t) => phase(t, clock) === "avenir").sort((a, b) => diffD(a.start, b.start)).slice(0, 4);
  const upcomingAuto = trainings.filter((t) => phase(t, clock) === "avenir").flatMap((t) => [
    { t, d: addD(t.start, -7), what: "Convocations", key: "convocation" },
    { t, d: addD(t.start, -3), what: "Brief formateur", key: "brief" },
  ]).filter((x) => !x.t.done[x.key] && rules.find((r) => r.key === x.key)?.on && diffD(x.d, clock) >= 0).sort((a, b) => diffD(a.d, b.d)).slice(0, 4);
  const submit = () => { if (!ask.trim()) return; setAdmin((s) => ({ ...s, prompt: ask.trim() })); go("admin", "assistant"); };
  return (
    <>
      <PageHead eyebrow={fr(clock, { weekday: "long", day: "numeric", month: "long" })} title={<Lettrine>{(new Date().getHours() < 18 ? "Bonjour" : "Bonsoir") + " Pauline"}</Lettrine>}>
        <Button variant="ghost" onClick={() => go("admin", "sessions")} icon={<Glyph.sessions />}>Trainings</Button>
        <Button onClick={() => go("admin", "proposition")} icon={<Glyph.plus />}>Nouvelle proposition</Button>
      </PageHead>
      <form className="ad-ask" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <Picto name="bulle" size={24} />
        <input value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Demandez à Socrate : « qui n'a pas émargé ? », « prépare un devis… »" aria-label="Demander à l'assistant" />
        <Button type="submit" variant="latte" icon={<Glyph.arrow />}>Demander</Button>
      </form>
      <div className="kpis">
        <div className="kpi latte"><span>Signé en 2026</span><b>{present ? "•• k€" : <><Count to={214} /> k€</>}</b><Spark d="M0 24 L15 20 L30 22 L45 14 L60 16 L75 8 L100 3" /></div>
        <div className="kpi"><span>Sessions à venir</span><b><Count to={trainings.filter((t) => phase(t, clock) === "avenir").length} /></b><Spark d="M0 18 L20 14 L40 20 L60 10 L80 12 L100 6" /></div>
        <div className="kpi"><span>Participants inscrits</span><b><Count to={people + 630} /></b><Spark d="M0 26 L20 22 L40 18 L60 12 L80 9 L100 4" /></div>
        <div className="kpi"><span>Satisfaction</span><b><Count to={96} suffix=" %" /></b><Spark d="M0 10 L20 8 L40 9 L60 6 L80 7 L100 5" /></div>
      </div>
      <div className="ad-today">
        <Reveal className="card ad-now">
          <div className="section-head"><h2>En ce moment</h2>{now.length > 0 && <Tag tone="ok">En salle</Tag>}</div>
          {now.length === 0 && <p className="muted">Aucune session aujourd'hui. La prochaine : {next[0] ? `${next[0].title}, le ${fr(next[0].start)}` : "rien de prévu"}.</p>}
          {now.map((t) => {
            const ps = peopleOf(t); const d = Math.max(0, diffD(clock, t.start)); const ok = ps.filter((p) => signed(t, p, d)).length;
            return (
              <div key={t.id} className="ad-now-row">
                <DateBlock iso={clock} />
                <div><b>{t.title}</b><span className="muted">{clientName(t.client)} · {t.place} · jour {d + 1}/{t.days} · {trainerName(t.trainerId, trainers)}</span>
                  <div className="ad-now-pres"><span>{ok}/{ps.length} émargés</span><span className="ad-bar-track"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: ps.length ? ok / ps.length : 0 }} transition={{ duration: 1.2, ease }} /></span></div>
                </div>
                <div className="ad-now-act"><a className="link" href={"#admin-session-" + t.id}>Fiche</a><Button onClick={() => { log("admin", `Session ouverte en direct : ${t.title}`, "#admin-session-" + t.id); openLive(); }} icon={<Glyph.arrow />}>Ouvrir en direct</Button></div>
              </div>
            );
          })}
        </Reveal>
        <div className="ad-livewrap"><LiveLaunchCard /></div>
      </div>
      <div className="grid-2 section">
        <Reveal className="card">
          <div className="section-head"><h2>À suivre</h2></div>
          <ul className="feed">
            {signedDocs.map(({ m, d }) => <li key={m.id + d.id}><i className="dot ok" /><div><b>{m.name} a signé</b><span>{d.title} · {present ? "montant masqué" : d.amount}</span></div><Tag tone="ok">Signé</Tag></li>)}
            {toSign.map(({ m, d }) => <li key={m.id + d.id}><i className="dot" /><div><b>{m.name}</b><span>{d.title} · {present ? "montant masqué" : d.amount} · en attente de signature</span></div><button type="button" className="link" onClick={() => go("maison", "documents")}>Relancer</button></li>)}
            {maisons.map((m) => m.participants.filter((p) => p.id.startsWith("n")).map((p) => <li key={p.id}><i className="dot ok" /><div><b>{p.first} {p.last} inscrit·e</b><span>par {m.name} · {m.programme.title}</span></div><Tag tone="wait">Nouveau</Tag></li>))}
          </ul>
        </Reveal>
        <Reveal className="card" delay={0.1}>
          <div className="section-head"><h2>Prochaines sessions</h2><a className="link" href="#admin-planning">Planning</a></div>
          {next.map((t) => (
            <a key={t.id} className="prog-row" href={"#admin-session-" + t.id}>
              <DateBlock iso={t.start} days={t.days} />
              <div><b>{t.title}</b><span>{clientName(t.client)} · {t.city} · {trainerName(t.trainerId, trainers)}</span></div>
              {!t.trainerId ? <Tag tone="dark">À confier</Tag> : <Tag tone="neutral">{peopleOf(t).length}/{t.seats}</Tag>}
            </a>
          ))}
          {upcomingAuto.length > 0 && <><div className="lbl" style={{ marginTop: 18 }}>Ce que les automatisations feront</div>
            <ul className="ad-mini-auto">{upcomingAuto.map((x) => <li key={x.t.id + x.key}><time>{fr(x.d)}</time><span>{x.what} · {x.t.title}</span></li>)}</ul></>}
        </Reveal>
      </div>
      <div className="grid-2 section">
        <Reveal className="card">
          <div className="section-head"><h2>Programmes en cours</h2></div>
          {maisons.map((m) => (
            <button type="button" key={m.id} className="prog-row" onClick={() => go("admin", "maisons")}>
              <MaisonMark maison={m} size="sm" />
              <div><b>{m.programme.title}</b><span>{STEPS[m.step]} · {m.participants.length}/{m.programme.seats}</span></div>
              <div className="mini-track"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: m.step / 5 }} transition={{ duration: 1.4, ease }} /></div>
            </button>
          ))}
        </Reveal>
        <Reveal className="card actfeed-card" delay={0.1}>
          <div className="section-head"><h2>Fil d'activité</h2><span className="muted small">tous les espaces</span></div>
          <ActivityFeed limit={10} />
        </Reveal>
      </div>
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
              {c.sum > 0 && <span className="kcol-sum"><Money v={c.sum} k /> HT</span>}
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
                      <em><Money v={total(b)} k /></em>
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

/* Le kit du formateur (gardé de la première version). */
function KitCard() {
  return (
    <Reveal delay={0.1} className="card trainer kit section">
      <div className="kit-ill"><Column play={false} /></div>
      <div><b>Le kit du formateur</b><span className="muted">Supports, déroulé minute par minute, quiz prêts à lancer et codes Socrate. Chaque formateur l'étudie avant sa première session.</span><span className="row"><a className="link kit-link" href={LIVE_HREF}>Lancer un quiz en direct</a><a className="link kit-link" href="#admin-contenus">Voir les contenus</a><a className="link kit-link" href="#admin-programmes">Programmes</a></span></div>
    </Reveal>
  );
}
