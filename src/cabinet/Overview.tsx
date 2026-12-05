import { motion } from "motion/react";
import { useMemo } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Reveal, Tag, ease } from "../components/UI";
import { Compteur, Filet, Picto } from "../design";
import { eur } from "../lib/office";
import { PSTATUS, isLate, logo, sales, shortDate, taskDone, type Ctx, type Row } from "./core";

/* Vue d'ensemble : le chiffre d'affaires réel, les Maisons, les sessions qui arrivent, et ce qui demande un geste. */
const go = (h: string) => (location.hash = h);

export function Overview({ ctx }: { ctx: Ctx }) {
  const { d } = ctx;
  const fact = d.bills.filter((b) => b.kind !== "devis");
  const years = useMemo(() => {
    const m = new Map<string, { billed: number; paid: number; n: number }>();
    fact.forEach((b) => {
      const y = (b.issued_on ?? "").slice(0, 4) || "?";
      const r = m.get(y) ?? { billed: 0, paid: 0, n: 0 };
      r.billed += sales(b); r.n++; if (b.state === "regle") r.paid += sales(b);
      m.set(y, r);
    });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [d.bills]);
  const thisYear = String(new Date().getFullYear());
  const ca = years.find(([y]) => y === thisYear)?.[1].billed ?? 0;
  const maxY = Math.max(1, ...years.map(([, r]) => r.billed));
  const pipe = d.bills.filter((b) => b.kind === "devis" && b.state === "envoye").reduce((s, b) => s + Number(b.total_ht || 0), 0);
  const signed = d.bills.filter((b) => b.kind === "devis" && b.state === "signe").reduce((s, b) => s + Number(b.total_ht || 0), 0);
  const due = fact.filter((b) => ["a-regler", "en-retard"].includes(b.state)).reduce((s, b) => s + sales(b), 0);

  const byHouse = d.clients.map((c) => {
    const ps = d.projects.filter((p) => p.client_id === c.id);
    return { c, ps, ca: d.bills.filter((b) => b.client_id === c.id).reduce((s, b) => s + sales(b), 0) };
  }).filter((x) => x.ps.length || x.ca).sort((a, b) => b.ca - a.ca || b.ps.length - a.ps.length);
  const maxH = Math.max(1, ...byHouse.map((x) => x.ca));

  const now = Date.now();
  const next = [...d.sessions].filter((s) => +new Date(s.ends_at) >= now).sort((a, b) => +new Date(a.starts_at) - +new Date(b.starts_at)).slice(0, 5);
  const proj = (id: string) => d.projects.find((p) => p.id === id);
  const house = (id: string) => d.clients.find((c) => c.id === proj(id)?.client_id);

  const alerts: { tone: "dark" | "latte" | "neutral"; text: string; sub: string; href: string }[] = [];
  const late = fact.filter(isLate);
  if (late.length) alerts.push({ tone: "dark", text: `${late.length} facture${late.length > 1 ? "s" : ""} à relancer`, sub: `${eur(late.reduce((s, b) => s + sales(b), 0))} au-delà de deux semaines`, href: "#cabinet-facturation" });
  const review = d.bills.filter((b) => b.needs_review).length;
  if (review) alerts.push({ tone: "latte", text: `${review} document${review > 1 ? "s" : ""} à vérifier`, sub: "Une date, un montant ou un numéro manque", href: "#cabinet-facturation" });
  const toSign = d.papers.filter((p) => p.state === "a-signer" && p.member_id);
  if (toSign.length) alerts.push({ tone: "latte", text: `${toSign.length} document${toSign.length > 1 ? "s" : ""} d'équipe à signer`, sub: [...new Set(toSign.map((p) => d.team_members.find((m) => m.id === p.member_id)?.first).filter(Boolean))].join(", "), href: "#cabinet-equipe" });
  const drafts = d.freelancer_invoices.filter((f) => f.state === "brouillon");
  if (drafts.length) alerts.push({ tone: "neutral", text: `${drafts.length} facture${drafts.length > 1 ? "s" : ""} d'équipe en brouillon`, sub: drafts.map((f) => f.period).join(", "), href: "#cabinet-equipe" });
  const q = d.qualiopi_items.filter((x) => ["a-faire", "a-mettre-a-jour"].includes(x.state));
  if (q.length) alerts.push({ tone: "neutral", text: `${q.length} preuves Qualiopi à reprendre`, sub: "À faire ou à mettre à jour", href: "#cabinet-qualiopi" });
  const soon = next.filter((s) => +new Date(s.starts_at) - now < 14 * 864e5);
  if (soon.length) alerts.push({ tone: "latte", text: `${soon.length} session${soon.length > 1 ? "s" : ""} dans les quinze jours`, sub: "Convocations et émargement à préparer", href: "#cabinet-calendrier" });

  const rec = d.team_tasks.filter((t) => t.cadence !== "ponctuel");
  const team = d.team_members.filter((m) => m.status === "active");

  return (
    <>
      <PageHead eyebrow="Données réelles · protégées" title={<Lettrine>Le cabinet</Lettrine>}>
        <Button variant="ghost" onClick={() => go("#cabinet-moi")} icon={<Glyph.arrow />}>Mon espace</Button>
        <Button onClick={() => go("#cabinet-facturation")} icon={<Glyph.documents />}>Devis et factures</Button>
      </PageHead>
      <div className="kpis">
        <div className="kpi latte"><span>Facturé {thisYear}</span><b><Compteur to={ca} suffix=" €" /></b></div>
        <div className="kpi"><span>À encaisser</span><b><Compteur to={due} suffix=" €" /></b></div>
        <div className="kpi"><span>Devis envoyés</span><b><Compteur to={pipe} suffix=" €" /></b></div>
        <div className="kpi"><span>Devis signés</span><b><Compteur to={signed} suffix=" €" /></b></div>
      </div>

      <div className="grid-2">
        <Reveal className="card">
          <div className="section-head"><h2>Chiffre d'affaires par année</h2><span className="muted small">HT, factures et avoirs</span></div>
          <div className="cx-years">
            {years.map(([y, r], i) => (
              <div key={y} className="cx-year">
                <div className="cx-year-col"><motion.i style={{ originY: 1 }} initial={{ scaleY: 0 }} animate={{ scaleY: r.billed / maxY }} transition={{ duration: 1.4, ease, delay: 0.2 + i * 0.1 }} />
                  {r.paid > 0 && <motion.u style={{ originY: 1 }} initial={{ scaleY: 0 }} animate={{ scaleY: r.paid / maxY }} transition={{ duration: 1.4, ease, delay: 0.5 + i * 0.1 }} />}</div>
                <b>{eur(r.billed)}</b><span>{y} · {r.n} pièce{r.n > 1 ? "s" : ""}</span>
              </div>
            ))}
            {years.length === 0 && <p className="muted">Aucune facture pour l'instant.</p>}
          </div>
          <p className="muted small cx-legend"><i className="a" /> facturé <i className="b" /> réglé</p>
        </Reveal>
        <Reveal className="card" delay={0.08}>
          <div className="section-head"><h2>Ce qui demande un geste</h2><Tag tone={alerts.length ? "latte" : "ok"}>{alerts.length || "Rien"}</Tag></div>
          <ul className="cx-alerts">
            {alerts.map((a, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.6, ease }}>
                <a href={a.href}><i className={"cx-dot " + a.tone} /><div><b>{a.text}</b><span>{a.sub}</span></div><Glyph.arrow /></a>
              </motion.li>
            ))}
            {alerts.length === 0 && <li className="muted">Tout est à jour.</li>}
          </ul>
        </Reveal>
      </div>

      <Filet kind="losange" className="cx-filet" />

      <div className="grid-2">
        <Reveal className="card">
          <div className="section-head"><h2>Projets par Maison</h2><a className="link small" href="#cabinet-maisons">Toutes les Maisons</a></div>
          <div className="cx-houses-bars">
            {byHouse.map(({ c, ps, ca }, i) => (
              <div key={c.id} className="cx-hb">
                <span className="cx-hb-name">{c.website ? <img src={logo(c.website)} alt="" /> : <Picto name="maison" size={18} />}{c.name}</span>
                <span className="cx-hb-dots">{ps.map((p: Row) => <i key={p.id} className={"s-" + p.status} title={`${p.title} · ${PSTATUS[p.status]}`} />)}</span>
                <span className="cx-hb-track"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: ca / maxH }} transition={{ duration: 1.3, ease, delay: 0.2 + i * 0.06 }} /></span>
                <em>{eur(ca)}</em>
              </div>
            ))}
          </div>
          <p className="muted small cx-legend"><i className="s-prospect" /> prospect <i className="s-en-cours" /> en cours <i className="s-realise" /> réalisé</p>
        </Reveal>
        <Reveal className="card" delay={0.08}>
          <div className="section-head"><h2>Prochaines sessions</h2><a className="link small" href="#cabinet-calendrier">Calendrier</a></div>
          <div className="agenda">
            {next.map((s) => { const dt = new Date(s.starts_at); const c = house(s.project_id); return (
              <div key={s.id} className="agenda-row cx-mini-row">
                <div className="agenda-date"><b>{dt.getDate()}</b><span>{dt.toLocaleDateString("fr-FR", { month: "short" })}</span></div>
                <div><b>{s.topic}</b><span className="muted">{c?.name}{s.place ? " · " + s.place : ""}</span></div>
              </div>); })}
            {next.length === 0 && <p className="muted">Aucune session planifiée.</p>}
          </div>
        </Reveal>
      </div>

      <Reveal className="card cx-gap">
        <div className="section-head"><h2>L'équipe aujourd'hui</h2><a className="link small" href="#cabinet-equipe">Espaces de l'équipe</a></div>
        <div className="cx-today">
          {team.map((m) => { const t = rec.filter((x) => x.member_id === m.id); const done = t.filter((x) => taskDone(x)).length; return (
            <a key={m.id} href={"#cabinet-equipe-" + m.slug} className="cx-today-one">
              <b>{m.first}</b><span className="muted small">{m.role_label}</span>
              <span className="cx-bar"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: t.length ? done / t.length : 0 }} transition={{ duration: 1, ease }} /></span>
              <span className="muted small">{done}/{t.length} rituels · prochain : {d.team_planning.filter((p) => p.member_id === m.id && (p.ends_on ?? p.starts_on) >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.starts_on.localeCompare(b.starts_on))[0]?.label ?? "rien de planifié"}</span>
            </a>); })}
        </div>
        <p className="muted small">Dernière session passée : {(() => { const p = [...d.sessions].filter((s) => +new Date(s.ends_at) < now).sort((a, b) => +new Date(b.starts_at) - +new Date(a.starts_at))[0]; return p ? `${p.topic}, le ${shortDate(p.starts_at)}` : "aucune"; })()}</p>
      </Reveal>
    </>
  );
}
