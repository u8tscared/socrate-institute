import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Lettrine, Seal, Wordmark } from "../components/Brand";
import { ArchScene, Glyph } from "../components/Illus";
import { PageHead, Shell } from "../components/Shell";
import { Avatar, Button, Field, Modal, Reveal, Tabs, Tag, ease } from "../components/UI";
import { BILL_LABEL, STATE_LABEL, STATE_TONE, eur, frDate, total, type Bill, type BillState } from "../lib/office";
import { supa } from "../lib/supa";
import { useStore } from "../lib/store";
import { BillPaper, Timeline } from "./Office";

/* L'espace réel de Socrate : les vraies Maisons, les vrais devis et factures, l'équipe.
   Rien de tout cela n'est dans le code : tout vient de la base protégée, après connexion. */

type Row = Record<string, any>;
interface Data { clients: Row[]; groups: Row[]; projects: Row[]; bills: Row[]; freelancers: Row[]; papers: Row[]; contacts: Row[]; notes: Row[]; sessions: Row[]; staff_emails: Row[]; calendar_feeds: Row[]; me: Row | null }
const EMPTY: Data = { clients: [], groups: [], projects: [], bills: [], freelancers: [], papers: [], contacts: [], notes: [], sessions: [], staff_emails: [], calendar_feeds: [], me: null };
const FN = "https://sdeaihcpcqbqxrrbrxmx.supabase.co/functions/v1/";
/* Une heure saisie est une heure de Paris, quel que soit le fuseau de l'ordinateur. */
const parisISO = (day: string, hm: string) => {
  const guess = new Date(`${day}T${hm}:00Z`);
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(guess).map((x) => [x.type, x.value]));
  const asParis = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return new Date(guess.getTime() - (asParis - guess.getTime())).toISOString();
};
const parisTime = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });

const logo = (site?: string) => { try { return site ? `https://www.google.com/s2/favicons?domain=${new URL(site).hostname}&sz=256` : ""; } catch { return ""; } };
const toBill = (r: Row): Bill => ({ id: r.id, kind: r.kind, num: r.num, client: r.client_id, title: r.title ?? "", date: r.issued_on ?? "", due: r.due_on ?? undefined, lines: r.lines ?? [], state: r.state, from: r.from_num ?? undefined, synced: !!r.synced_at, ht: Number(r.total_ht) || 0, discount: Number(r.discount_ht) || 0, review: r.needs_review, order: r.order_ref ?? undefined });

export default function Cabinet({ tab }: { tab: string }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    supa.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supa.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  const load = useCallback(async () => {
    const t = ["clients", "groups", "projects", "bills", "freelancers", "papers", "contacts", "notes", "sessions", "staff_emails", "calendar_feeds"] as const;
    const res = await Promise.all(t.map((n) => supa.from(n).select("*")));
    const me = await supa.from("profiles").select("*").eq("id", session?.user.id ?? "").maybeSingle();
    const d: any = { me: me.data };
    t.forEach((n, i) => (d[n] = res[i].data ?? []));
    setFailed(!!me.error || res.some((r) => r.error));
    setData(d); setLoaded(true);
  }, [session?.user.id]);
  useEffect(() => { if (session?.user.id) load(); }, [session?.user.id, load]);

  if (!ready) return <div className="cab-wait"><Seal size={120} /></div>;
  if (!session) return <Login />;
  if (!loaded) return <div className="cab-wait"><Seal size={120} /><span className="muted small">Ouverture de l'espace…</span></div>;
  const staff = data.me && ["admin", "team"].includes(data.me.role);
  if (data.me && !staff) return <div className="cab-wait"><p className="muted">Votre espace arrive bientôt.</p><button type="button" className="link" onClick={() => supa.auth.signOut()}>Se déconnecter</button></div>;
  if (!data.me) return <div className="cab-wait"><p className="muted">Ce compte n'a pas encore d'accès. Pauline peut vous en donner un.</p><button type="button" className="link" onClick={() => supa.auth.signOut()}>Se déconnecter</button></div>;
  const review = data.bills.filter((b) => b.needs_review).length;
  return (
    <Shell
      space="cabinet"
      tab={tab}
      user={{ first: (session.user.email ?? "").split(/[.@]/)[0].replace(/^./, (c) => c.toUpperCase()), line: data.me.role === "admin" ? "Admin · données réelles" : "Équipe · données réelles" }}
      top={<span className="cab-lock"><Glyph.seal /> Espace protégé</span>}
      nav={[
        { id: "", label: "Vue d'ensemble", icon: "overview" },
        { id: "facturation", label: "Devis et factures", icon: "documents", badge: review || undefined },
        { id: "maisons", label: "Maisons", icon: "maisons" },
        { id: "projets", label: "Projets", icon: "pipeline" },
        { id: "calendrier", label: "Calendrier", icon: "sessions" },
        { id: "equipe", label: "Équipe", icon: "trainers" },
        { id: "acces", label: "Accès", icon: "seal" },
        { id: "compte", label: "Mon compte", icon: "people" },
      ]}
    >
      {failed && <div className="banner cab-fail"><Glyph.seal /><div><b>Une partie des données n'a pas pu être chargée.</b><span>Rechargez la page ; si cela persiste, prévenez Marceau.</span></div></div>}
      {tab === "" && <Overview d={data} />}
      {tab === "facturation" && <RealBilling d={data} reload={load} />}
      {tab === "maisons" && <RealMaisons d={data} reload={load} />}
      {tab === "projets" && <RealProjects d={data} />}
      {tab === "equipe" && <RealTeam d={data} />}
      {tab === "calendrier" && <Calendar d={data} reload={load} />}
      {tab === "acces" && <Access d={data} reload={load} />}
      {tab === "compte" && <Account email={session.user.email ?? ""} />}
    </Shell>
  );
}

/* ---------- Connexion ---------- */
function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="cab-login">
      <motion.div className="cab-art" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease }}><ArchScene /></motion.div>
      <motion.form className="cab-form" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.2 }}
        onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); const { error } = await supa.auth.signInWithPassword({ email, password: pw }); setBusy(false); if (error) setErr("Adresse ou mot de passe incorrect."); }}>
        <Wordmark width={130} />
        <div className="eyebrow">Espace Socrate · accès réservé</div>
        <h1><Lettrine>Connexion</Lettrine></h1>
        <p className="muted">Les vraies données du cabinet. Seules les personnes invitées peuvent entrer.</p>
        <Field id="cab-e" label="E-mail" type="email" value={email} onChange={setEmail} autoFocus />
        <Field id="cab-p" label="Mot de passe" type="password" value={pw} onChange={setPw} />
        <AnimatePresence>{err && <motion.p className="cab-err" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{err}</motion.p>}</AnimatePresence>
        <Button type="submit" disabled={busy || !email || !pw} icon={<Glyph.arrow />}>{busy ? "Connexion…" : "Entrer"}</Button>
        <a className="link small" href="#">Voir la démo publique</a>
      </motion.form>
    </div>
  );
}

/* ---------- Vue d'ensemble ---------- */
function Overview({ d }: { d: Data }) {
  const bills = d.bills.map(toBill);
  const fact = bills.filter((b) => b.kind !== "devis");
  const devis = bills.filter((b) => b.kind === "devis");
  const byClient = useMemo(() => {
    const m = new Map<string, number>();
    fact.forEach((b) => m.set(b.client, (m.get(b.client) ?? 0) + total(b)));
    return [...m.entries()].map(([id, v]) => ({ c: d.clients.find((x) => x.id === id), v })).sort((a, b) => b.v - a.v);
  }, [d]);
  const max = Math.max(1, ...byClient.map((x) => x.v));
  const review = bills.filter((b) => b.review);
  return (
    <>
      <PageHead eyebrow="Données réelles · protégées" title={<Lettrine>Le cabinet</Lettrine>}>
        <Button onClick={() => (location.hash = "#cabinet-facturation")} icon={<Glyph.documents />}>Devis et factures</Button>
      </PageHead>
      <div className="kpis">
        <div className="kpi latte"><span>Facturé</span><b>{eur(fact.reduce((s, b) => s + total(b), 0))}</b></div>
        <div className="kpi"><span>Devis en cours</span><b>{eur(devis.filter((b) => b.state === "envoye").reduce((s, b) => s + total(b), 0))}</b></div>
        <div className="kpi"><span>Maisons</span><b>{d.clients.length}</b></div>
        <div className="kpi"><span>Projets</span><b>{d.projects.length}</b></div>
      </div>
      <div className="grid-2">
        <Reveal className="card">
          <div className="section-head"><h2>Facturé par Maison</h2></div>
          <div className="bars">
            {byClient.map(({ c, v }, i) => (
              <div key={c?.id ?? i} className="bar-row">
                <span className="bar-name">{c?.website && <img src={logo(c.website)} alt="" />}{c?.name ?? "À rattacher"}</span>
                <span className="bar-track"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: v / max }} transition={{ duration: 1.4, ease, delay: 0.2 + i * 0.08 }} /></span>
                <em>{eur(v)}</em>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal className="card" delay={0.1}>
          <div className="section-head"><h2>À vérifier</h2><Tag tone="latte">{review.length}</Tag></div>
          <p className="muted small">Documents importés dont il manque une date, un montant ou un numéro. Un clic pour les compléter.</p>
          <ul className="feed">
            {review.slice(0, 7).map((b) => <li key={b.id}><i className="dot" /><div><b>{BILL_LABEL[b.kind]} {b.num}</b><span>{d.clients.find((c) => c.id === b.client)?.name} · {b.title}</span></div><a className="link" href="#cabinet-facturation">Voir</a></li>)}
          </ul>
        </Reveal>
      </div>
    </>
  );
}

/* ---------- Devis et factures réels ---------- */
const STATES: BillState[] = ["brouillon", "envoye", "signe", "a-regler", "en-retard", "regle", "refuse"];
function RealBilling({ d, reload }: { d: Data; reload: () => void }) {
  const { notify } = useStore();
  const [f, setF] = useState("tout");
  const [open, setOpen] = useState<Bill | null>(null);
  const [q, setQ] = useState("");
  const bills = d.bills.map(toBill).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const name = (id: string) => d.clients.find((c) => c.id === id)?.name ?? "À rattacher";
  const list = bills.filter((b) => (f === "tout" || (f === "devis" ? b.kind === "devis" : f === "facture" ? b.kind !== "devis" : b.review)) && (!q || (b.num + b.title + name(b.client)).toLowerCase().includes(q.toLowerCase())));
  const setState = async (b: Bill, state: BillState) => {
    const { error } = await supa.from("bills").update({ state }).eq("id", b.id);
    if (error) return notify("Cette modification n'a pas pu être enregistrée.");
    setOpen({ ...b, state }); reload(); notify(`${b.num} : ${STATE_LABEL[state]}.`);
  };
  return (
    <>
      <PageHead eyebrow={`${bills.length} documents réels`} title={<Lettrine>Devis et factures</Lettrine>} />
      <div className="cab-tools">
        <Tabs layoutId="cab-f" value={f} onChange={setF} items={[{ id: "tout", label: "Tout" }, { id: "devis", label: "Devis" }, { id: "facture", label: "Factures" }, { id: "verifier", label: "À vérifier" }]} />
        <input className="cab-search" placeholder="Chercher une Maison, un numéro…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <LayoutGroup>
        <motion.div className="ledger" layout>
          <div className="ledger-head"><span>Numéro</span><span>Maison</span><span>Objet</span><span>Date</span><span>Montant HT</span><span>État</span></div>
          <AnimatePresence mode="popLayout">
            {list.map((b) => (
              <motion.button layout key={b.id} type="button" className="ledger-row" onClick={() => setOpen(b)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
                <span className="ledger-num"><i className={"kind-dot " + b.kind} />{b.num}</span>
                <span>{name(b.client)}</span>
                <span className="muted">{b.title}</span>
                <span className="muted">{frDate(b.date)}</span>
                <span className="num">{eur(total(b))}</span>
                <span className="ledger-state">{b.review && <Tag tone="latte">À vérifier</Tag>}<Tag tone={STATE_TONE[b.state]}>{STATE_LABEL[b.state]}</Tag></span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
      <Modal open={!!open} onClose={() => setOpen(null)} label="Document">
        {open && (() => { const c = d.clients.find((x) => x.id === open.client); const g = d.groups.find((x) => x.id === c?.group_id); return (
          <div className="bill-modal">
            <BillPaper b={open} to={{ name: c?.name ?? "À rattacher", group: g?.name, city: c?.city }} />
            <aside className="bill-side">
              <div className="eyebrow">{BILL_LABEL[open.kind]} · {STATE_LABEL[open.state]}</div>
              <h2>{c?.name}</h2>
              <Timeline b={open} />
              <div className="lbl">Changer l'état</div>
              <div className="chips">{STATES.filter((s) => open.kind === "devis" ? ["brouillon", "envoye", "signe", "refuse"].includes(s) : !["signe", "refuse"].includes(s)).map((s) => <button type="button" key={s} className={"chip" + (open.state === s ? " on" : "")} onClick={() => setState(open, s)}>{STATE_LABEL[s]}</button>)}</div>
              {open.review && <button type="button" className="link" onClick={async () => { await supa.from("bills").update({ needs_review: false }).eq("id", open.id); setOpen({ ...open, review: false }); reload(); notify("Marqué comme vérifié."); }}>Marquer comme vérifié</button>}
              <button type="button" className="link" onClick={() => window.print()}>Imprimer ou PDF</button>
            </aside>
          </div>); })()}
      </Modal>
    </>
  );
}

/* ---------- Maisons : logo, équipe, notes ---------- */
function RealMaisons({ d, reload }: { d: Data; reload: () => void }) {
  const [sel, setSel] = useState<Row | null>(null);
  const groups = d.groups.map((g) => ({ g, cs: d.clients.filter((c) => c.group_id === g.id) })).filter((x) => x.cs.length).sort((a, b) => b.cs.length - a.cs.length);
  const cur = sel ? d.clients.find((c) => c.id === sel.id) ?? sel : null;
  return (
    <>
      <PageHead eyebrow={`${d.clients.length} Maisons · ${d.groups.length} groupes`} title={<Lettrine>Maisons</Lettrine>} />
      {groups.map(({ g, cs }, gi) => (
        <Reveal key={g.id} delay={gi * 0.05} className="cab-group">
          <div className="lbl">{g.name}</div>
          <div className="cab-houses">
            {cs.map((c) => {
              const n = d.bills.filter((b) => b.client_id === c.id && b.kind !== "devis").reduce((s, b) => s + Number(b.total_ht), 0);
              return (
                <motion.button key={c.id} type="button" className="cab-house" onClick={() => setSel(c)} whileHover={{ y: -6 }} transition={{ duration: 0.5, ease }}>
                  <span className="site-logo">{c.website ? <img src={logo(c.website)} alt="" /> : <b>{c.name.charAt(0)}</b>}</span>
                  <b>{c.name}</b>
                  <span className="muted small">{d.projects.filter((p) => p.client_id === c.id).length} projets · {eur(n)} facturés</span>
                </motion.button>
              );
            })}
          </div>
        </Reveal>
      ))}
      <Modal open={!!cur} onClose={() => setSel(null)} label="Maison">{cur && <House c={cur} d={d} reload={reload} />}</Modal>
    </>
  );
}

function House({ c, d, reload }: { c: Row; d: Data; reload: () => void }) {
  const { notify } = useStore();
  const [t, setT] = useState("equipe");
  const [p, setP] = useState({ first: "", last: "", email: "", role: "", admin: true });
  const [note, setNote] = useState("");
  const [vis, setVis] = useState<"socrate" | "maison">("socrate");
  const people = d.contacts.filter((x) => x.client_id === c.id);
  const notes = d.notes.filter((x) => x.client_id === c.id).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const dom = (c.domains ?? [])[0];
  const addPerson = async () => {
    const { error } = await supa.from("contacts").insert({ client_id: c.id, first: p.first, last: p.last, email: p.email || null, role: p.role, is_client_admin: p.admin });
    if (error) return notify("L'ajout n'a pas pu être enregistré.");
    setP({ first: "", last: "", email: "", role: "", admin: true }); reload(); notify(`${p.first} ajouté·e à ${c.name}.`);
  };
  const addNote = async () => {
    const { error } = await supa.from("notes").insert({ client_id: c.id, body: note, visibility: vis, author_name: d.me?.email?.split("@")[0] });
    if (error) return notify("La note n'a pas pu être enregistrée.");
    setNote(""); reload();
  };
  return (
    <div className="house">
      <div className="house-hero">
        <span className="site-logo big">{c.website ? <img src={logo(c.website)} alt="" /> : <b>{c.name.charAt(0)}</b>}</span>
        <div><div className="eyebrow">{d.groups.find((g) => g.id === c.group_id)?.name}</div><h2>{c.name}</h2><span className="muted">{dom ? "Adresses @" + (c.domains ?? []).join(", @") : "Pas encore de domaine e-mail"}{c.city ? " · " + c.city : ""}</span></div>
      </div>
      <Tabs layoutId="house-t" value={t} onChange={setT} items={[{ id: "equipe", label: "Organisation" }, { id: "notes", label: "Notes" }, { id: "projets", label: "Projets" }, { id: "docs", label: "Documents" }]} />
      <AnimatePresence mode="wait">
        <motion.div key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }} className="house-body">
          {t === "equipe" && (
            <>
              <p className="muted small">Plusieurs responsables peuvent gérer la Maison : ils signent, inscrivent, suivent les sessions et partagent des notes avec Socrate.</p>
              <ul className="paper-list">
                {people.length === 0 && <li><span /><div><b>Personne pour l'instant</b><span>Ajoutez le premier responsable ci-dessous.</span></div></li>}
                {people.map((x) => <li key={x.id}><Avatar first={x.first ?? "?"} last={x.last ?? ""} /><div><b>{x.first} {x.last}</b><span>{x.role || "—"} · {x.email || "sans e-mail"}</span></div><Tag tone={x.is_client_admin ? "dark" : "neutral"}>{x.is_client_admin ? "Responsable" : "Participant"}</Tag></li>)}
              </ul>
              <div className="add-person">
                <input placeholder="Prénom" value={p.first} onChange={(e) => setP({ ...p, first: e.target.value })} />
                <input placeholder="Nom" value={p.last} onChange={(e) => setP({ ...p, last: e.target.value })} />
                <input placeholder={dom ? "prenom.nom@" + dom : "E-mail"} value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} />
                <input placeholder="Rôle (RH, formation…)" value={p.role} onChange={(e) => setP({ ...p, role: e.target.value })} />
                <label className="mini-check"><input type="checkbox" checked={p.admin} onChange={(e) => setP({ ...p, admin: e.target.checked })} /> Responsable</label>
                <Button disabled={!p.first} onClick={addPerson} icon={<Glyph.plus />}>Ajouter</Button>
              </div>
            </>
          )}
          {t === "notes" && (
            <>
              <div className="note-new">
                <textarea rows={3} placeholder="Une note sur la Maison, un échange, une préférence…" value={note} onChange={(e) => setNote(e.target.value)} />
                <div className="row">
                  <Tabs layoutId="vis" value={vis} onChange={(v) => setVis(v as any)} items={[{ id: "socrate", label: "Interne Socrate" }, { id: "maison", label: "Partagée avec la Maison" }]} />
                  <Button disabled={!note.trim()} onClick={addNote} icon={<Glyph.check />}>Noter</Button>
                </div>
              </div>
              <ul className="notes">
                {notes.map((n) => <motion.li key={n.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><p>{n.body}</p><span>{n.author_name ?? "Socrate"} · {new Date(n.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} · {n.visibility === "maison" ? "partagée" : "interne"}</span></motion.li>)}
                {notes.length === 0 && <li className="muted">Aucune note pour l'instant.</li>}
              </ul>
            </>
          )}
          {t === "projets" && <ul className="paper-list">{d.projects.filter((x) => x.client_id === c.id).map((x) => <li key={x.id}><Glyph.pipeline /><div><b>{x.title}</b><span>{x.kind}</span></div><Tag tone={x.status === "prospect" ? "wait" : "ok"}>{PSTATUS[x.status] ?? x.status}</Tag></li>)}</ul>}
          {t === "docs" && <ul className="paper-list">{d.bills.filter((b) => b.client_id === c.id).map((b) => <li key={b.id}><Glyph.documents /><div><b>{BILL_LABEL[b.kind as keyof typeof BILL_LABEL]} {b.num}</b><span>{b.title}</span></div><em className="num">{eur(Number(b.total_ht))}</em></li>)}</ul>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const PSTATUS: Record<string, string> = { prospect: "Prospect", proposition: "Proposition", signe: "Signé", "en-cours": "En cours", realise: "Réalisé", facture: "Facturé", perdu: "Perdu" };
function RealProjects({ d }: { d: Data }) {
  const [open, setOpen] = useState<Row | null>(null);
  const cols = ["prospect", "en-cours", "realise"];
  return (
    <>
      <PageHead eyebrow="Le book des projets" title={<Lettrine>Projets</Lettrine>} />
      <div className="kanban cab-kanban">
        {cols.map((s) => (
          <div key={s} className="kcol">
            <div className="kcol-head"><span>{PSTATUS[s]}</span><span>{d.projects.filter((p) => p.status === s).length}</span></div>
            {d.projects.filter((p) => p.status === s).map((p, i) => { const c = d.clients.find((x) => x.id === p.client_id); return (
              <motion.button type="button" key={p.id} className="deal" onClick={() => setOpen(p)} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.6, ease }} whileHover={{ y: -4 }}>
                <span className="deal-house">{c?.website && <img src={logo(c.website)} alt="" />}{c?.name}</span>
                <b>{p.title}</b>
                <span>{p.kind === "conseil" ? "Conseil" : "Formation"}</span>
              </motion.button>); })}
          </div>
        ))}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} label="Projet">
        {open && <div className="offer-detail"><div className="eyebrow">{d.clients.find((c) => c.id === open.client_id)?.name} · {PSTATUS[open.status]}</div><h2>{open.title}</h2><p className="pre">{open.notes}</p></div>}
      </Modal>
    </>
  );
}

function RealTeam({ d }: { d: Data }) {
  return (
    <>
      <PageHead eyebrow="Trainers et stagiaires" title={<Lettrine>L'équipe</Lettrine>} />
      <div className="team">
        {d.freelancers.map((f, i) => { const ps = d.papers.filter((p) => p.freelancer_id === f.id); return (
          <Reveal key={f.id} delay={i * 0.06} className="card person">
            <div className="person-top"><Avatar first={f.first} last={f.last} /><div><b>{f.first} {f.last}</b><span className="muted">{f.spec} · {f.city}</span></div><Tag tone={f.role === "trainer" ? "dark" : "latte"}>{f.role === "trainer" ? "Trainer" : "Stagiaire"}</Tag></div>
            <div className="papers-dots">{ps.map((p) => <span key={p.id} className={"pd " + p.state} title={p.title} />)}</div>
            <ul className="paper-list">{ps.map((p) => <li key={p.id}><Glyph.documents /><div><b>{p.title}</b></div><Tag tone="ok">{p.state === "signe" ? "Signé" : "Reçu"}</Tag></li>)}</ul>
          </Reveal>); })}
      </div>
    </>
  );
}

function Account({ email }: { email: string }) {
  const { notify } = useStore();
  const [pw, setPw] = useState("");
  return (
    <>
      <PageHead eyebrow={email} title={<Lettrine>Mon compte</Lettrine>} />
      <Reveal className="card settings">
        <h2>Changer de mot de passe</h2>
        <Field id="npw" label="Nouveau mot de passe (12 caractères au moins)" type="password" value={pw} onChange={setPw} />
        <Button disabled={pw.length < 12} onClick={async () => { const { error } = await supa.auth.updateUser({ password: pw }); notify(error ? "Refusé : " + error.message : "Mot de passe changé."); if (!error) setPw(""); }} icon={<Glyph.check />}>Enregistrer</Button>
        <button type="button" className="link" onClick={() => supa.auth.signOut()}>Se déconnecter</button>
      </Reveal>
    </>
  );
}

/* ---------- Calendrier : toutes les formations, et un abonnement pour Outlook ---------- */
function Calendar({ d, reload }: { d: Data; reload: () => void }) {
  const { notify } = useStore();
  const [f, setF] = useState({ project: "", day: "", from: "09:30", to: "17:30", place: "", topic: "" });
  const feed = d.calendar_feeds[0]?.token;
  const url = feed ? `${FN}calendrier?t=${feed}` : "";
  const now = Date.now();
  const rows = [...d.sessions].sort((a, b) => +new Date(a.starts_at) - +new Date(b.starts_at));
  const next = rows.filter((s) => +new Date(s.ends_at) >= now);
  const past = rows.filter((s) => +new Date(s.ends_at) < now).reverse();
  const proj = (id: string) => d.projects.find((p) => p.id === id);
  const house = (id: string) => d.clients.find((c) => c.id === proj(id)?.client_id);
  const add = async () => {
    const tz = (h: string) => parisISO(f.day, h);
    if (f.to <= f.from) return notify("L'heure de fin doit suivre l'heure de début.");
    const { error } = await supa.from("sessions").insert({ project_id: f.project, starts_at: tz(f.from), ends_at: tz(f.to), place: f.place, topic: f.topic || proj(f.project)?.title });
    if (error) return notify("L'ajout n'a pas pu être enregistré.");
    setF({ ...f, day: "", topic: "" }); reload(); notify("Session ajoutée. Elle apparaît dans Outlook à la prochaine synchronisation.");
  };
  const Row1 = ({ s, i }: { s: Row; i: number }) => { const dt = new Date(s.starts_at); const c = house(s.project_id); return (
    <Reveal delay={Math.min(i, 8) * 0.04} className="agenda-row">
      <div className="agenda-date"><b>{dt.getDate()}</b><span>{dt.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" })}</span></div>
      <div><b>{s.topic}</b><span className="muted">{c?.name} · {s.place}</span></div>
      <span className="muted">{parisTime(s.starts_at)} – {parisTime(s.ends_at)}</span>
      <span className="site-logo tiny">{c?.website ? <img src={logo(c.website)} alt="" /> : <b>{c?.name?.charAt(0)}</b>}</span>
    </Reveal>); };
  return (
    <>
      <PageHead eyebrow={`${next.length} à venir · ${past.length} passées`} title={<Lettrine>Calendrier</Lettrine>} />
      <Reveal className="banner cal-sub">
        <Glyph.sessions />
        <div><b>Toutes les formations dans Outlook</b><span>Dans Outlook : Ajouter un calendrier, puis « S'abonner à partir du web », et collez ce lien. Il se met à jour tout seul.</span></div>
        <button type="button" className="link" onClick={() => { navigator.clipboard?.writeText(url); notify("Lien copié."); }}>Copier le lien</button>
      </Reveal>
      <div className="grid-2 cal-grid">
        <div>
          <div className="lbl">À venir</div>
          <div className="agenda">{next.length ? next.map((s, i) => <Row1 key={s.id} s={s} i={i} />) : <p className="muted">Aucune session planifiée.</p>}</div>
          <div className="lbl">Passées</div>
          <div className="agenda past-list">{past.map((s, i) => <Row1 key={s.id} s={s} i={i} />)}</div>
        </div>
        <Reveal className="card cal-form" delay={0.1}>
          <h2>Ajouter une session</h2>
          <label className="mini-field">Projet<select value={f.project} onChange={(e) => setF({ ...f, project: e.target.value })}><option value="">Choisir…</option>{d.projects.map((p) => <option key={p.id} value={p.id}>{d.clients.find((c) => c.id === p.client_id)?.name} · {p.title}</option>)}</select></label>
          <label className="mini-field">Intitulé<input value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} placeholder="Culture Luxe, jour 1" /></label>
          <div className="row3">
            <label className="mini-field">Jour<input type="date" value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })} /></label>
            <label className="mini-field">Début<input type="time" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></label>
            <label className="mini-field">Fin<input type="time" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
          </div>
          <label className="mini-field">Lieu<input value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} /></label>
          <Button disabled={!f.project || !f.day} onClick={add} icon={<Glyph.plus />}>Ajouter</Button>
        </Reveal>
      </div>
    </>
  );
}

/* ---------- Accès : qui entre, avec quel rôle ---------- */
function Access({ d, reload }: { d: Data; reload: () => void }) {
  const { notify } = useStore();
  const admin = d.me?.role === "admin";
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("team");
  const [made, setMade] = useState<{ email: string; password: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const invite = async () => {
    setBusy(true);
    const { data: s } = await supa.auth.getSession();
    const r = await fetch(FN + "inviter", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + s.session?.access_token, apikey: "sb_publishable_olhdPQocw_8ZQSwydBwEBg_Xihwmb3Q" }, body: JSON.stringify({ email, role }) }).then((x) => x.json()).catch(() => ({ error: "Réseau" }));
    setBusy(false);
    if (r.error) return notify("Invitation impossible : " + r.error);
    setMade(r); setEmail(""); reload(); setTimeout(() => setMade(null), 120000);
  };
  return (
    <>
      <PageHead eyebrow="Chacun son compte, chacun ses droits" title={<Lettrine>Accès</Lettrine>} />
      <div className="grid-2">
        <Reveal className="card">
          <h2>L'équipe Socrate</h2>
          <ul className="paper-list">
            {d.staff_emails.map((x) => <li key={x.email}><Avatar first={x.email.charAt(0).toUpperCase()} last={x.email.split("@")[0].split(".")[1]?.charAt(0)?.toUpperCase() ?? ""} /><div><b>{x.email}</b><span>{x.role === "admin" ? "Tout voir, tout modifier, gérer les accès" : "Voir et modifier, sans supprimer ni gérer les accès"}</span></div><Tag tone={x.role === "admin" ? "dark" : "latte"}>{x.role === "admin" ? "Admin" : "Équipe"}</Tag></li>)}
          </ul>
          <p className="muted small">Les Maisons, trainers et stagiaires entrent avec l'adresse enregistrée dans leur fiche, et ne voient que ce qui les concerne.</p>
        </Reveal>
        <Reveal className="card" delay={0.1}>
          <h2>Donner un accès</h2>
          {!admin && <p className="muted">Seule l'admin peut donner un accès.</p>}
          {admin && (
            <>
              <p className="muted small">Un compte personnel par personne, plutôt que l'adresse contact partagée : on sait qui a fait quoi, et on retire un accès sans changer le mot de passe de tout le monde.</p>
              <label className="mini-field">E-mail<input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom@socrate-institute.com" /></label>
              <Tabs layoutId="acc-r" value={role} onChange={setRole} items={[{ id: "team", label: "Équipe" }, { id: "admin", label: "Admin" }]} />
              <div className="row end"><Button disabled={busy || !email.includes("@")} onClick={invite} icon={<Glyph.plus />}>{busy ? "Création…" : "Créer le compte"}</Button></div>
              <AnimatePresence>{made && <motion.div className="site-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Glyph.check /><div><b>{made.email}</b><span className="muted">Mot de passe provisoire : <code>{made.password}</code></span><span className="muted small">À transmettre de vive voix ; il se change dans « Mon compte ». Il disparaît de l'écran dans deux minutes.</span><button type="button" className="link" onClick={() => setMade(null)}>Masquer</button></div></motion.div>}</AnimatePresence>
            </>
          )}
        </Reveal>
      </div>
    </>
  );
}
