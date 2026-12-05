import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Modal, Reveal, Tabs, Tag, ease } from "../components/UI";
import { eur, eur2 } from "../lib/office";
import { useStore } from "../lib/store";
import { del, ins, supa, upd } from "../lib/supa";
import { CADENCE, PAPER_STATE, PLAN_KIND, csv, download, longDate, monthLabel, shortDate, taskDone, today, type Ctx, type Row } from "./core";
import { Monogram } from "./Ornaments";

/* L'équipe : chaque personne a son espace (missions, documents, factures, rétroplanning, notes). */

const KIND_LABEL: Record<string, string> = { fondatrice: "Fondatrice", salariee: "Salariée", freelance: "Freelance", stagiaire: "Stagiaire", plateforme: "Plateforme" };
const go = (h: string) => (location.hash = h);

export function TeamPage({ ctx, sub }: { ctx: Ctx; sub: string }) {
  const { d } = ctx;
  const m = sub ? d.team_members.find((x) => x.slug === sub) : null;
  if (m) return <MemberSpace ctx={ctx} m={m} back />;
  const members = [...d.team_members].sort((a, b) => a.sort - b.sort);
  const active = members.filter((x) => x.status === "active");
  const others = members.filter((x) => x.status !== "active");
  const plan = [...d.team_planning].sort((a, b) => a.starts_on.localeCompare(b.starts_on));
  return (
    <>
      <PageHead eyebrow={`${active.length} personnes en activité · données réelles`} title={<Lettrine>L'équipe</Lettrine>}>
        <Button variant="ghost" onClick={() => go("#cabinet-moi")} icon={<Glyph.arrow />}>Mon espace</Button>
      </PageHead>
      <div className="cx-team">
        {active.map((x, i) => <MemberCard key={x.id} ctx={ctx} m={x} i={i} />)}
      </div>
      {others.length > 0 && <div className="lbl cx-gap">Parties et à venir</div>}
      <div className="cx-team quiet">
        {others.map((x, i) => <MemberCard key={x.id} ctx={ctx} m={x} i={i} />)}
      </div>
      <Reveal className="card cx-gap">
        <div className="section-head"><h2>Rétroplanning de l'équipe</h2><span className="muted small">{plan.length} repères</span></div>
        <Frise items={plan} members={d.team_members} />
      </Reveal>
    </>
  );
}

function MemberCard({ ctx, m, i }: { ctx: Ctx; m: Row; i: number }) {
  const { d } = ctx;
  const tasks = d.team_tasks.filter((t) => t.member_id === m.id && t.cadence !== "ponctuel");
  const done = tasks.filter((t) => taskDone(t)).length;
  const toSign = d.papers.filter((p) => p.member_id === m.id && p.state === "a-signer").length;
  const inv = d.freelancer_invoices.filter((f) => f.member_id === m.id).sort((a, b) => (b.issued_on ?? "").localeCompare(a.issued_on ?? ""))[0];
  return (
    <motion.button type="button" className={"cx-member " + m.status} onClick={() => go("#cabinet-equipe-" + m.slug)}
      initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: i * 0.07 }} whileHover={{ y: -6 }}>
      <Monogram first={m.first} last={m.last} />
      <div className="cx-member-id">
        <b>{m.first} {m.last}</b>
        <span>{m.role_label}</span>
      </div>
      {m.status === "bientot" ? <Tag tone="neutral">Bientôt</Tag> : m.status === "partie" ? <Tag tone="neutral">Partie</Tag> : <Tag tone={m.kind === "fondatrice" ? "dark" : "latte"}>{KIND_LABEL[m.kind]}</Tag>}
      {m.status === "active" && (
        <div className="cx-member-foot">
          <span><Ring v={tasks.length ? done / tasks.length : 0} /> {done}/{tasks.length} du moment</span>
          {toSign > 0 && <span>{toSign} à signer</span>}
          {inv && <span>Facture {inv.period}</span>}
        </div>
      )}
      {m.status === "partie" && <div className="cx-member-foot"><span>{m.end_on ? "Partie le " + longDate(m.end_on) : "Partie"}</span></div>}
    </motion.button>
  );
}

const Ring = ({ v }: { v: number }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" className="cx-ring" aria-hidden="true">
    <circle cx="10" cy="10" r="8" />
    <motion.circle cx="10" cy="10" r="8" className="on" initial={{ pathLength: 0 }} animate={{ pathLength: v }} transition={{ duration: 1.2, ease }} />
  </svg>
);

/* ---------- Mon espace : la personne connectée ---------- */
export function MySpace({ ctx, email }: { ctx: Ctx; email: string }) {
  const { d } = ctx;
  const [pick, setPick] = useState(() => localStorage.getItem("cab-me") ?? "");
  const mine = d.team_members.find((x) => (x.email ?? "").toLowerCase() === email.toLowerCase()) ?? d.team_members.find((x) => x.slug === pick);
  if (mine) return <MemberSpace ctx={ctx} m={mine} mine onSwitch={!d.team_members.some((x) => (x.email ?? "").toLowerCase() === email.toLowerCase()) ? () => { localStorage.removeItem("cab-me"); setPick(""); } : undefined} />;
  return (
    <>
      <PageHead eyebrow={email} title={<Lettrine>Mon espace</Lettrine>} />
      <Reveal className="card cx-pick">
        <h2>Qui êtes-vous ?</h2>
        <p className="muted">Ce compte est partagé. Choisissez votre espace ; ce choix reste sur cet ordinateur.</p>
        <div className="cx-pick-list">
          {d.team_members.filter((x) => x.status === "active").map((x) => (
            <button key={x.id} type="button" className="cx-pick-one" onClick={() => { localStorage.setItem("cab-me", x.slug); setPick(x.slug); }}>
              <Monogram first={x.first} last={x.last} small /><b>{x.first}</b><span className="muted small">{x.role_label}</span>
            </button>
          ))}
        </div>
      </Reveal>
    </>
  );
}

/* ---------- L'espace d'une personne ---------- */
function MemberSpace({ ctx, m, back, mine, onSwitch }: { ctx: Ctx; m: Row; back?: boolean; mine?: boolean; onSwitch?: () => void }) {
  const { d } = ctx;
  const billable = !!m.freelancer_id && ["freelance", "stagiaire"].includes(m.kind);
  const tabs = [
    { id: "missions", label: "Missions" },
    { id: "documents", label: "Documents" },
    ...(billable ? [{ id: "factures", label: "Factures" }] : []),
    { id: "planning", label: "Rétroplanning" },
    { id: "notes", label: "Notes" },
    { id: "profil", label: "Profil" },
  ];
  const [t, setT] = useState(m.status === "partie" && billable ? "factures" : "missions");
  const tasks = d.team_tasks.filter((x) => x.member_id === m.id);
  const rec = tasks.filter((x) => x.cadence !== "ponctuel");
  const papers = d.papers.filter((p) => p.member_id === m.id);
  return (
    <>
      <div className="cx-space-top">
        {back && <button type="button" className="link small" onClick={() => go("#cabinet-equipe")}>← Toute l'équipe</button>}
        {onSwitch && <button type="button" className="link small" onClick={onSwitch}>Changer d'espace</button>}
      </div>
      <motion.header className={"cx-hero " + m.status} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
        <Monogram first={m.first} last={m.last} big />
        <div className="cx-hero-id">
          <div className="eyebrow">{mine ? "Mon espace" : "Espace personnel"} · {KIND_LABEL[m.kind]}</div>
          <h1><Lettrine>{`${m.first}${m.last ? " " + m.last : ""}`}</Lettrine></h1>
          <p>{m.role_label}</p>
          <div className="cx-hero-facts">
            <span><i>Contrat</i>{m.contract}</span>
            {(m.start_on || m.end_on) && <span><i>Dates</i>{m.start_on ? longDate(m.start_on) : "?"}{m.end_on ? " → " + longDate(m.end_on) : ""}</span>}
            {m.city && <span><i>Ville</i>{m.city}</span>}
          </div>
        </div>
        {m.status === "active" && (
          <div className="cx-hero-stats">
            <div><b>{rec.filter((x) => taskDone(x)).length}/{rec.length}</b><span>rituels du moment</span></div>
            <div><b>{papers.filter((p) => p.state === "a-signer").length}</b><span>documents à signer</span></div>
          </div>
        )}
      </motion.header>
      {m.status === "bientot" ? (
        <Reveal className="cx-soon">
          <svg viewBox="0 0 120 150" width="120" height="150" aria-hidden="true" className="cx-soon-arch"><path d="M10 145V60a50 50 0 0 1 100 0v85M2 145h116M35 145V75a25 25 0 0 1 50 0v70" /></svg>
          <h2>Cet espace ouvrira bientôt</h2>
          <p className="muted">Rien n'y est encore rangé : missions, documents et notes arriveront quand le rôle sera défini.</p>
        </Reveal>
      ) : (
        <>
          {m.status === "partie" && <div className="banner cx-archived"><Glyph.book /><div><b>Espace archivé</b><span>{m.first} a quitté Socrate{m.end_on ? " le " + longDate(m.end_on) : ""}. Ses documents, jours et factures restent consultables.</span></div><span /></div>}
          <div className="cx-tabs-wrap"><Tabs layoutId={"cx-t-" + m.slug} value={t} onChange={setT} items={tabs} /></div>
          <AnimatePresence mode="wait">
            <motion.div key={t} className="cx-pane" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.45, ease }}>
              {t === "missions" && <Missions ctx={ctx} m={m} />}
              {t === "documents" && <Documents ctx={ctx} m={m} />}
              {t === "factures" && <Invoices ctx={ctx} m={m} />}
              {t === "planning" && <Planning ctx={ctx} m={m} />}
              {t === "notes" && <Notes ctx={ctx} m={m} />}
              {t === "profil" && <Profile ctx={ctx} m={m} />}
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </>
  );
}

/* ---------- Missions du quotidien : checklist enregistrée en base ---------- */
function Missions({ ctx, m }: { ctx: Ctx; m: Row }) {
  const { notify } = useStore();
  const { d, patch, reload } = ctx;
  const [n, setN] = useState({ title: "", cadence: "quotidien", category: "" });
  const tasks = d.team_tasks.filter((x) => x.member_id === m.id).sort((a, b) => a.sort - b.sort);
  const toggle = async (x: Row) => {
    const on = !taskDone(x);
    const v = { done: on, done_at: on ? new Date().toISOString() : null };
    patch("team_tasks", x.id, v);
    if (!(await upd("team_tasks", { id: x.id }, v))) { notify("La case n'a pas pu être enregistrée."); reload(); }
  };
  const add = async () => {
    const r = await ins("team_tasks", { member_id: m.id, title: n.title, cadence: n.cadence, category: n.category || null, sort: tasks.length + 1, source: "Ajout" });
    if (!r) return notify("La mission n'a pas pu être ajoutée.");
    setN({ ...n, title: "" }); await reload(); notify("Mission ajoutée.");
  };
  const remove = async (x: Row) => { if (await del("team_tasks", { id: x.id })) { await reload(); notify("Mission retirée."); } else notify("Suppression refusée."); };
  const groups = ["quotidien", "hebdo", "mensuel", "ponctuel"].map((c) => ({ c, list: tasks.filter((x) => x.cadence === c) })).filter((g) => g.list.length);
  return (
    <div className="cx-missions">
      {groups.length === 0 && <p className="muted">Aucune mission pour l'instant.</p>}
      {groups.map((g, gi) => {
        const done = g.list.filter((x) => taskDone(x)).length;
        return (
          <Reveal key={g.c} delay={gi * 0.05} className="cx-mgroup">
            <div className="cx-mgroup-head"><h3>{CADENCE[g.c]}</h3><span className="muted small">{done}/{g.list.length}</span><span className="cx-bar"><motion.i animate={{ scaleX: g.list.length ? done / g.list.length : 0 }} transition={{ duration: 0.8, ease }} /></span></div>
            <ul className="cx-checks">
              {g.list.map((x) => { const on = taskDone(x); return (
                <li key={x.id} className={on ? "on" : ""}>
                  <button type="button" className="cx-box" aria-pressed={on} onClick={() => toggle(x)} aria-label={(on ? "Décocher " : "Cocher ") + x.title}>
                    <svg viewBox="0 0 20 20" aria-hidden="true"><motion.path d="M5 10.5l3.2 3.2L15 6.5" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.4, ease }} /></svg>
                  </button>
                  <div><b>{x.title}</b><span>{[x.category, x.source && "d'après « " + x.source + " »"].filter(Boolean).join(" · ")}{on && x.done_at ? " · fait le " + shortDate(x.done_at) : ""}</span></div>
                  <button type="button" className="cx-x" onClick={() => remove(x)} aria-label="Retirer"><Glyph.close /></button>
                </li>); })}
            </ul>
          </Reveal>
        );
      })}
      <div className="cx-add">
        <input placeholder="Nouvelle mission" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} />
        <select value={n.cadence} onChange={(e) => setN({ ...n, cadence: e.target.value })}>{Object.entries(CADENCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input placeholder="Catégorie" value={n.category} onChange={(e) => setN({ ...n, category: e.target.value })} />
        <Button disabled={!n.title.trim()} onClick={add} icon={<Glyph.plus />}>Ajouter</Button>
      </div>
      <p className="muted small">Les rituels quotidiens, hebdomadaires et mensuels se décochent d'eux-mêmes à la période suivante.</p>
    </div>
  );
}

/* ---------- Documents : convention, clause de confidentialité… ---------- */
const PAPER_KINDS: Record<string, string> = { convention: "Convention", nda: "Confidentialité", contrat: "Contrat", charte: "Charte", urssaf: "URSSAF", rcpro: "RC Pro", kbis: "Kbis", autre: "Autre" };
function Documents({ ctx, m }: { ctx: Ctx; m: Row }) {
  const { notify } = useStore();
  const { d, reload, patch } = ctx;
  const [n, setN] = useState({ title: "", kind: "autre" });
  const papers = d.papers.filter((p) => p.member_id === m.id);
  const sign = async (p: Row, state: string) => {
    const v = { state, signed_on: state === "signe" ? today() : p.signed_on };
    patch("papers", p.id, v);
    if (!(await upd("papers", { id: p.id }, v))) { notify("Modification refusée."); reload(); } else notify(`${p.title} : ${PAPER_STATE[state].label.toLowerCase()}.`);
  };
  const add = async (title: string, kind: string) => {
    const r = await ins("papers", { member_id: m.id, freelancer_id: m.freelancer_id ?? null, title, kind, state: "a-signer" });
    if (!r) return notify("Le document n'a pas pu être ajouté.");
    setN({ title: "", kind: "autre" }); await reload(); notify(`${title} ajouté, à signer.`);
  };
  const missing = [
    ...(m.kind === "stagiaire" && !papers.some((p) => p.kind === "convention") ? [["Convention de stage", "convention"]] : []),
    ...(!papers.some((p) => p.kind === "nda") ? [["Clause de confidentialité", "nda"]] : []),
  ];
  const signed = papers.filter((p) => ["signe", "recu"].includes(p.state)).length;
  return (
    <div className="cx-docs">
      <div className="cx-docs-head"><Ring v={papers.length ? signed / papers.length : 0} /><span>{signed} sur {papers.length} signés ou reçus</span></div>
      <ul className="cx-paper-grid">
        {papers.map((p, i) => (
          <motion.li key={p.id} className={"cx-paper " + p.state} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.6, ease }}>
            <div className="cx-paper-sheet"><span className="eyebrow">{PAPER_KINDS[p.kind] ?? "Document"}</span><b>{p.title}</b>{p.note && <em>{p.note}</em>}</div>
            <div className="cx-paper-foot">
              <Tag tone={PAPER_STATE[p.state]?.tone ?? "neutral"}>{PAPER_STATE[p.state]?.label ?? p.state}</Tag>
              {p.signed_on && <span className="muted small">{shortDate(p.signed_on)}</span>}
              {p.state === "a-signer" ? <button type="button" className="link small" onClick={() => sign(p, "signe")}>Marquer signé</button>
                : <button type="button" className="link small" onClick={() => sign(p, "a-signer")}>Repasser à signer</button>}
            </div>
          </motion.li>
        ))}
      </ul>
      {missing.length > 0 && <div className="cx-suggest">{missing.map(([t, k]) => <button key={k} type="button" className="chip" onClick={() => add(t, k)}><Glyph.plus /> {t}</button>)}</div>}
      <div className="cx-add">
        <input placeholder="Titre du document" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} />
        <select value={n.kind} onChange={(e) => setN({ ...n, kind: e.target.value })}>{Object.entries(PAPER_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <Button disabled={!n.title.trim()} onClick={() => add(n.title, n.kind)} icon={<Glyph.plus />}>Ajouter</Button>
      </div>
      <p className="muted small">Les pièces d'identité, adresses et coordonnées bancaires restent hors de la plateforme.</p>
    </div>
  );
}

/* ---------- Factures : génération mensuelle, jours travaillés ---------- */
const INV_STATE: Record<string, { label: string; tone: "ok" | "wait" | "neutral" | "latte" | "dark" }> = { brouillon: { label: "Brouillon", tone: "neutral" }, envoyee: { label: "Envoyée", tone: "wait" }, validee: { label: "Validée", tone: "latte" }, payee: { label: "Payée", tone: "ok" } };
const ym = (iso: string) => iso.slice(0, 7);
const prevMonth = () => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() - 1); return x.toISOString().slice(0, 7); };

function Invoices({ ctx, m }: { ctx: Ctx; m: Row }) {
  const { notify } = useStore();
  const { d, reload, patch } = ctx;
  const meta = m.meta ?? {};
  const hourly = meta.rate_h != null;
  const invs = d.freelancer_invoices.filter((f) => f.member_id === m.id).sort((a, b) => (b.issued_on ?? "").localeCompare(a.issued_on ?? ""));
  const days = d.missions.filter((x) => m.freelancer_id && x.freelancer_id === m.freelancer_id).sort((a, b) => a.on_date.localeCompare(b.on_date));
  const [open, setOpen] = useState<Row | null>(null);
  const [month, setMonth] = useState(prevMonth());
  const [hours, setHours] = useState("");
  const [day, setDay] = useState({ on: today(), days: "1", mode: "presentiel", title: "" });
  const byMonth = useMemo(() => {
    const g = new Map<string, Row[]>();
    days.forEach((x) => g.set(ym(x.on_date), [...(g.get(ym(x.on_date)) ?? []), x]));
    return [...g.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [days]);
  const total = invs.reduce((s, f) => s + Number(f.total_ht || 0), 0);
  const nextNum = () => {
    const n = Number(meta.next_num ?? invs.length + 1);
    return { n, num: hourly ? String(n) : `SOC-${month.slice(0, 4)}-${String(n).padStart(3, "0")}` };
  };
  const bumpNum = async (n: number) => { const v = { meta: { ...meta, next_num: n + 1 } }; patch("team_members", m.id, v); await upd("team_members", { id: m.id }, v); };

  /* Forfait horaire : heures × taux, puis l'impôt absorbé (total = base / (1 − 10 %)), comme sur le modèle. */
  const hourlyLines = (h: number) => {
    const rate = Number(meta.rate_h), mk = Number(meta.markup ?? 0), base = h * rate;
    const tot = Math.round((mk ? base / (1 - mk / 100) : base) * 100) / 100;
    return { lines: [{ label: "Forfait " + monthLabel(month).toLowerCase(), qty: h, unit: "heure", price: rate }, ...(mk ? [{ label: `Absorption des impôts, ${mk} %`, qty: 1, unit: "forfait", price: Math.round((tot - base) * 100) / 100 }] : [])], tot };
  };
  const monthHours = days.filter((x) => ym(x.on_date) === month).reduce((s, x) => s + Number(x.days) * 7, 0);
  const genHourly = async () => {
    const h = Number(hours || monthHours);
    if (!h) return notify("Indiquez le nombre d'heures du mois.");
    const { lines, tot } = hourlyLines(h);
    const period = monthLabel(month);
    const existing = invs.find((f) => f.period === period);
    if (existing && existing.state !== "brouillon") return notify(`La facture de ${period.toLowerCase()} existe déjà (n° ${existing.num}).`);
    const values = { lines, total_ht: tot, note: "TVA non applicable, art. 293 B du CGI. Règlement à réception." };
    if (existing) {
      if (!(await upd("freelancer_invoices", { id: existing.id }, values))) return notify("Mise à jour refusée.");
    } else {
      const { n, num } = nextNum();
      const r = await ins("freelancer_invoices", { ...values, member_id: m.id, freelancer_id: m.freelancer_id, num, period, issued_on: today(), state: "brouillon" });
      if (!r) return notify("La facture n'a pas pu être créée.");
      await bumpNum(n);
    }
    setHours(""); await reload(); notify(`Facture de ${period.toLowerCase()} prête : ${eur2(tot)}.`);
  };
  /* Au jour : présentiel et distance à leur tarif, d'après le suivi des jours non facturés du mois. */
  const genDaily = async (mo: string, list: Row[]) => {
    const free = list.filter((x) => !x.invoice_id);
    if (!free.length) return;
    const on = free.filter((x) => x.mode !== "distance"), off = free.filter((x) => x.mode === "distance");
    const sum = (l: Row[]) => l.reduce((s, x) => s + Number(x.days), 0);
    const dates = (l: Row[]) => l.map((x) => new Date(x.on_date + "T12:00:00").getDate()).join(", ");
    const ml = monthLabel(mo).split(" ")[0].toLowerCase();
    const lines = [
      ...(on.length ? [{ label: `Conseil en présentiel : ${dates(on)} ${ml}`, qty: sum(on), unit: "jour", price: Number(meta.day_onsite ?? 0) }] : []),
      ...(off.length ? [{ label: `Conseil à distance : ${dates(off)} ${ml}`, qty: sum(off), unit: "jour", price: Number(meta.day_remote ?? 0) }] : []),
    ];
    const tot = lines.reduce((s, l) => s + l.qty * l.price, 0);
    const n = Number(meta.next_num ?? invs.length + 1);
    const num = `SOC-${mo.slice(0, 4)}-${String(n).padStart(3, "0")}`;
    const r = await ins("freelancer_invoices", { member_id: m.id, freelancer_id: m.freelancer_id, num, period: monthLabel(mo), issued_on: today(), lines, total_ht: tot, state: "brouillon", note: "TVA non applicable, art. 293 B du CGI. Règlement sous 15 jours." });
    if (!r?.[0]) return notify("La facture n'a pas pu être créée.");
    await supa.from("missions").update({ invoice_id: r[0].id }).in("id", free.map((x) => x.id));
    await bumpNum(n); await reload(); notify(`Facture ${num} générée : ${eur(tot)}.`);
  };
  const setMode = async (x: Row) => {
    const v = { mode: x.mode === "distance" ? "presentiel" : "distance" };
    patch("missions", x.id, v);
    if (!(await upd("missions", { id: x.id }, v))) { notify("Modification refusée."); reload(); }
  };
  const addDay = async () => {
    const r = await ins("missions", { freelancer_id: m.freelancer_id, on_date: day.on, days: Number(day.days) || 1, mode: day.mode, title: day.title || "Journée de travail", validated: true });
    if (!r) return notify("Le jour n'a pas pu être ajouté.");
    setDay({ ...day, title: "" }); await reload(); notify("Jour ajouté au suivi.");
  };
  const setState = async (f: Row, state: string) => {
    patch("freelancer_invoices", f.id, { state }); setOpen({ ...f, state });
    if (!(await upd("freelancer_invoices", { id: f.id }, { state }))) { notify("Modification refusée."); reload(); } else notify(`Facture ${f.num} : ${INV_STATE[state].label.toLowerCase()}.`);
  };
  const exportDays = () => download(`jours-${m.slug}.csv`, csv([["Date", "Jours", "Mode", "Intitulé", "Facturé"], ...days.map((x) => [x.on_date, x.days, x.mode ?? "à préciser", x.title, x.invoice_id ? invs.find((f) => f.id === x.invoice_id)?.num ?? "oui" : "non"])]));

  return (
    <div className="cx-inv">
      <div className="kpis cx-kpis3">
        <div className="kpi latte"><span>Facturé au total</span><b>{eur(total)}</b></div>
        <div className="kpi"><span>Factures</span><b>{invs.length}</b></div>
        <div className="kpi"><span>{hourly ? "Taux horaire" : "Jours suivis"}</span><b>{hourly ? eur(Number(meta.rate_h)) : days.reduce((s, x) => s + Number(x.days), 0).toLocaleString("fr-FR")}</b></div>
      </div>
      <div className={m.status === "active" ? "grid-2" : ""}>
        <Reveal className="card">
          <div className="section-head"><h2>Factures</h2></div>
          <ul className="cx-inv-list">
            {invs.map((f) => (
              <li key={f.id}>
                <button type="button" onClick={() => setOpen(f)}>
                  <span className="cx-inv-num">N° {f.num}</span>
                  <b>{f.period}</b>
                  <em>{Number(f.total_ht) ? eur2(Number(f.total_ht)) : "montant à reprendre"}</em>
                  <Tag tone={INV_STATE[f.state]?.tone}>{INV_STATE[f.state]?.label}</Tag>
                </button>
              </li>
            ))}
            {invs.length === 0 && <li className="muted">Aucune facture.</li>}
          </ul>
        </Reveal>
        {m.status === "active" && (hourly ? (
          <Reveal className="card cx-gen" delay={0.08}>
            <h2>Facture du mois</h2>
            <p className="muted small">Forfait horaire à {eur(Number(meta.rate_h))} de l'heure{meta.markup ? `, impôts absorbés (${meta.markup} %)` : ""}. Un brouillon du même mois est complété plutôt que doublé.</p>
            <label className="mini-field">Mois<input type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></label>
            <label className="mini-field">Heures{monthHours ? ` (suivi : ${monthHours} h)` : ""}<input type="number" min="0" step="0.5" value={hours} placeholder={monthHours ? String(monthHours) : "53"} onChange={(e) => setHours(e.target.value)} /></label>
            {(Number(hours) || monthHours) > 0 && <div className="cx-calc"><span>{Number(hours) || monthHours} h × {eur(Number(meta.rate_h))}</span><b>{eur2(hourlyLines(Number(hours) || monthHours).tot)}</b></div>}
            <Button onClick={genHourly} icon={<Glyph.documents />}>Générer la facture</Button>
          </Reveal>
        ) : (
          <Reveal className="card cx-gen" delay={0.08}>
            <h2>Ajouter un jour travaillé</h2>
            <div className="row3">
              <label className="mini-field">Jour<input type="date" value={day.on} onChange={(e) => setDay({ ...day, on: e.target.value })} /></label>
              <label className="mini-field">Jours<input type="number" min="0.1" step="0.1" value={day.days} onChange={(e) => setDay({ ...day, days: e.target.value })} /></label>
              <label className="mini-field">Mode<select value={day.mode} onChange={(e) => setDay({ ...day, mode: e.target.value })}><option value="presentiel">Présentiel</option><option value="distance">Distance</option></select></label>
            </div>
            <label className="mini-field">Intitulé<input value={day.title} onChange={(e) => setDay({ ...day, title: e.target.value })} placeholder="Journée de prestation" /></label>
            <Button onClick={addDay} icon={<Glyph.plus />}>Ajouter</Button>
          </Reveal>
        ))}
      </div>
      {byMonth.length > 0 && (
        <Reveal className="card cx-gap">
          <div className="section-head"><h2>Suivi des jours</h2><button type="button" className="link small" onClick={exportDays}>Exporter (.csv)</button></div>
          <div className="cx-months">
            {byMonth.map(([mo, list]) => {
              const free = list.filter((x) => !x.invoice_id);
              const inv = invs.find((f) => list.some((x) => x.invoice_id === f.id));
              return (
                <div key={mo} className="cx-month">
                  <div className="cx-month-head"><b>{monthLabel(mo)}</b><span className="muted small">{list.reduce((s, x) => s + Number(x.days), 0).toLocaleString("fr-FR")} j</span>
                    {inv ? <Tag tone="ok">Facture {inv.num}</Tag> : free.length > 0 && !hourly && <button type="button" className="link small" onClick={() => genDaily(mo, list)}>Générer la facture</button>}
                  </div>
                  <div className="cx-days">
                    {list.map((x) => (
                      <button key={x.id} type="button" className={"cx-day " + (x.mode ?? "nc") + (x.invoice_id ? " billed" : "")} onClick={() => !x.invoice_id && setMode(x)} title={x.invoice_id ? "Facturé" : "Changer présentiel / distance"}>
                        <b>{new Date(x.on_date + "T12:00:00").getDate()}</b><span>{x.mode === "distance" ? "dist." : x.mode === "presentiel" ? "prés." : "?"}{Number(x.days) !== 1 ? " · " + Number(x.days).toLocaleString("fr-FR") : ""}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {!hourly && <p className="muted small">Un clic sur un jour non facturé bascule présentiel et distance ; un « ? » est compté en présentiel.</p>}
        </Reveal>
      )}
      <Modal open={!!open} onClose={() => setOpen(null)} label="Facture">
        {open && <InvoiceView ctx={ctx} m={m} f={open} setState={setState} />}
      </Modal>
    </div>
  );
}

function InvoiceView({ ctx, m, f, setState }: { ctx: Ctx; m: Row; f: Row; setState: (f: Row, s: string) => void }) {
  const co = ctx.d.cabinet_settings.find((x) => x.key === "company")?.value ?? {};
  const lines: Row[] = f.lines ?? [];
  const html = () => `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Facture ${f.num}</title><style>body{font:14px/1.5 Arial;color:#252525;max-width:720px;margin:40px auto;padding:0 24px}h1{font:200 34px 'DM Sans',Arial;margin:0}table{width:100%;border-collapse:collapse;margin:24px 0}td,th{padding:10px 6px;border-bottom:1px solid #ddd;text-align:left}td:last-child,th:last-child{text-align:right}.top{display:flex;justify-content:space-between;gap:24px;margin:28px 0}.tot{text-align:right;font-size:18px}small{color:#777}</style>
<h1>Facture n° ${f.num}</h1><small>${longDate(f.issued_on)} · ${f.period ?? ""}</small>
<div class="top"><div><b>${m.first} ${m.last ?? ""}</b><br><small>Émettrice · coordonnées à compléter</small></div><div><b>${co.name ?? ""}</b><br>${co.address ?? ""}<br>${co.city ?? ""}</div></div>
<table><tr><th>Désignation</th><th>Qté</th><th>Prix unitaire</th><th>Total</th></tr>${lines.map((l) => `<tr><td>${l.label}</td><td>${l.qty} ${l.unit}</td><td>${eur2(Number(l.price))}</td><td>${eur2(l.qty * l.price)}</td></tr>`).join("")}</table>
<p class="tot">Total : <b>${eur2(Number(f.total_ht))}</b></p><p><small>${f.note ?? ""}</small></p></html>`;
  return (
    <div className="cx-invoice">
      <div className="cx-invoice-paper print-area">
        <div className="cx-invoice-head"><div><div className="eyebrow">Facture · {f.period}</div><h2>N° {f.num}</h2><span className="muted small">{longDate(f.issued_on)}</span></div><Monogram first={m.first} last={m.last} small /></div>
        <div className="cx-invoice-parties"><div><span className="lbl">De</span><b>{m.first} {m.last}</b></div><div><span className="lbl">À</span><b>{co.name}</b><span>{co.address}</span><span>{co.city}</span></div></div>
        <table className="cx-table">
          <thead><tr><th>Désignation</th><th>Qté</th><th>Prix</th><th>Total</th></tr></thead>
          <tbody>{lines.map((l, i) => <tr key={i}><td>{l.label}</td><td>{Number(l.qty).toLocaleString("fr-FR")} {l.unit}</td><td>{eur2(Number(l.price))}</td><td>{eur2(l.qty * l.price)}</td></tr>)}
            {lines.length === 0 && <tr><td colSpan={4} className="muted">Lignes à reprendre de la facture d'origine : générez le mois depuis « Facture du mois ».</td></tr>}</tbody>
        </table>
        <div className="cx-invoice-total"><span>Total</span><b>{eur2(Number(f.total_ht))}</b></div>
        {f.note && <p className="muted small">{f.note}</p>}
      </div>
      <aside className="cx-invoice-side">
        <div className="lbl">État</div>
        <div className="chips">{Object.entries(INV_STATE).map(([k, v]) => <button key={k} type="button" className={"chip" + (f.state === k ? " on" : "")} onClick={() => setState(f, k)}>{v.label}</button>)}</div>
        <Button variant="ghost" onClick={() => window.print()} icon={<Glyph.documents />}>Imprimer ou PDF</Button>
        <button type="button" className="link small" onClick={() => download(`Facture-${f.num}-${(f.period ?? "").replace(/\s/g, "-")}.html`, html(), "text/html;charset=utf-8")}>Télécharger le fichier</button>
      </aside>
    </div>
  );
}

/* ---------- Rétroplanning ---------- */
function Frise({ items, members }: { items: Row[]; members?: Row[] }) {
  const now = today();
  const nextIdx = items.findIndex((x) => (x.ends_on ?? x.starts_on) >= now);
  return (
    <ol className="cx-frise">
      {items.map((x, i) => {
        const who = members?.find((y) => y.id === x.member_id);
        const past = (x.ends_on ?? x.starts_on) < now;
        return (
          <motion.li key={x.id} className={(past ? "past " : "") + (i === nextIdx ? "next " : "") + x.kind} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 12) * 0.04, duration: 0.6, ease }}>
            <span className="cx-frise-date">{shortDate(x.starts_on)}{x.ends_on && x.ends_on !== x.starts_on ? " → " + shortDate(x.ends_on) : ""}<small>{x.starts_on.slice(0, 4)}</small></span>
            <i />
            <div><b>{x.label}</b><span>{PLAN_KIND[x.kind] ?? x.kind}{who ? " · " + who.first : ""}{x.source ? " · " + x.source : ""}</span></div>
          </motion.li>
        );
      })}
      {items.length === 0 && <li className="muted">Rien de planifié.</li>}
    </ol>
  );
}

function Planning({ ctx, m }: { ctx: Ctx; m: Row }) {
  const { notify } = useStore();
  const { d, reload } = ctx;
  const [n, setN] = useState({ starts_on: today(), ends_on: "", label: "", kind: "tache" });
  const items = d.team_planning.filter((x) => x.member_id === m.id).sort((a, b) => a.starts_on.localeCompare(b.starts_on));
  const add = async () => {
    const r = await ins("team_planning", { member_id: m.id, starts_on: n.starts_on, ends_on: n.ends_on || null, label: n.label, kind: n.kind, source: "Ajout" });
    if (!r) return notify("Le repère n'a pas pu être ajouté.");
    setN({ ...n, label: "", ends_on: "" }); await reload(); notify("Repère ajouté au rétroplanning.");
  };
  return (
    <div className="cx-planning">
      <Frise items={items} />
      <div className="cx-add">
        <input type="date" value={n.starts_on} onChange={(e) => setN({ ...n, starts_on: e.target.value })} aria-label="Début" />
        <input type="date" value={n.ends_on} onChange={(e) => setN({ ...n, ends_on: e.target.value })} aria-label="Fin (facultatif)" />
        <input placeholder="Repère" value={n.label} onChange={(e) => setN({ ...n, label: e.target.value })} />
        <select value={n.kind} onChange={(e) => setN({ ...n, kind: e.target.value })}>{Object.entries(PLAN_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <Button disabled={!n.label.trim()} onClick={add} icon={<Glyph.plus />}>Ajouter</Button>
      </div>
    </div>
  );
}

/* ---------- Notes ---------- */
function Notes({ ctx, m }: { ctx: Ctx; m: Row }) {
  const { notify } = useStore();
  const { d, reload } = ctx;
  const [body, setBody] = useState("");
  const [priv, setPriv] = useState(false);
  const notes = d.team_notes.filter((x) => x.member_id === m.id).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const add = async () => {
    const r = await ins("team_notes", { member_id: m.id, body, private: priv, author_name: (d.me?.email ?? "").split(/[.@]/)[0].replace(/^./, (c: string) => c.toUpperCase()) });
    if (!r) return notify("La note n'a pas pu être enregistrée.");
    setBody(""); await reload(); notify("Note enregistrée.");
  };
  return (
    <div className="cx-notes">
      <div className="note-new">
        <textarea rows={3} placeholder={`Une note pour l'espace de ${m.first} : point d'étape, retour, idée…`} value={body} onChange={(e) => setBody(e.target.value)} />
        <div className="row">
          <label className="mini-check"><input type="checkbox" checked={priv} onChange={(e) => setPriv(e.target.checked)} /> Privée (vous et l'admin)</label>
          <Button disabled={!body.trim()} onClick={add} icon={<Glyph.check />}>Noter</Button>
        </div>
      </div>
      <ul className="notes">
        {notes.map((x) => <motion.li key={x.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><p>{x.body}</p><span>{x.author_name ?? "Socrate"} · {longDate(x.created_at)}{x.private ? " · privée" : ""} · <button type="button" className="link small" onClick={async () => { if (await del("team_notes", { id: x.id })) { reload(); notify("Note retirée."); } else notify("Seule l'autrice ou l'admin peut retirer cette note."); }}>Retirer</button></span></motion.li>)}
        {notes.length === 0 && <li className="muted">Aucune note pour l'instant.</li>}
      </ul>
    </div>
  );
}

/* ---------- Profil ---------- */
function Profile({ ctx, m }: { ctx: Ctx; m: Row }) {
  const { notify } = useStore();
  const { reload } = ctx;
  const [f, setF] = useState({ role_label: m.role_label ?? "", contract: m.contract ?? "", city: m.city ?? "", dates_note: m.dates_note ?? "", bio: m.bio ?? "", start_on: m.start_on ?? "", end_on: m.end_on ?? "" });
  const [resp, setResp] = useState<string[]>(m.responsibilities ?? []);
  const [r1, setR1] = useState("");
  const save = async () => {
    const ok = await upd("team_members", { id: m.id }, { ...f, start_on: f.start_on || null, end_on: f.end_on || null, responsibilities: resp });
    if (!ok) return notify("Modification refusée.");
    await reload(); notify("Profil enregistré.");
  };
  return (
    <div className="grid-2">
      <Reveal className="card">
        <h2>Responsabilités</h2>
        <ol className="cx-resp">
          {resp.map((r, i) => <li key={i}><span>{String(i + 1).padStart(2, "0")}</span><p>{r}</p><button type="button" className="cx-x" onClick={() => setResp(resp.filter((_, j) => j !== i))} aria-label="Retirer"><Glyph.close /></button></li>)}
          {resp.length === 0 && <li className="muted">À définir.</li>}
        </ol>
        <div className="cx-add"><input placeholder="Nouvelle responsabilité" value={r1} onChange={(e) => setR1(e.target.value)} /><Button variant="ghost" disabled={!r1.trim()} onClick={() => { setResp([...resp, r1.trim()]); setR1(""); }} icon={<Glyph.plus />}>Ajouter</Button></div>
      </Reveal>
      <Reveal className="card" delay={0.08}>
        <h2>Fiche</h2>
        <label className="mini-field">Rôle<input value={f.role_label} onChange={(e) => setF({ ...f, role_label: e.target.value })} /></label>
        <label className="mini-field">Contrat<input value={f.contract} onChange={(e) => setF({ ...f, contract: e.target.value })} /></label>
        <div className="row3 two">
          <label className="mini-field">Arrivée<input type="date" value={f.start_on} onChange={(e) => setF({ ...f, start_on: e.target.value })} /></label>
          <label className="mini-field">Départ<input type="date" value={f.end_on} onChange={(e) => setF({ ...f, end_on: e.target.value })} /></label>
        </div>
        <label className="mini-field">Ville<input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></label>
        <label className="mini-field">Repères<textarea rows={3} value={f.dates_note} onChange={(e) => setF({ ...f, dates_note: e.target.value })} /></label>
        <label className="mini-field">Présentation<textarea rows={3} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></label>
        {m.email && <p className="muted small">Adresse de connexion : {m.email}</p>}
        <Button onClick={save} icon={<Glyph.check />}>Enregistrer</Button>
      </Reveal>
    </div>
  );
}

