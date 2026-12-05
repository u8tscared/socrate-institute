import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Glyph } from "../components/Illus";
import { Avatar, Button, Modal, Tag, ease } from "../components/UI";
import { Anneau, Compteur, Jauge, Picto } from "../design";
import { eur } from "../lib/office";
import { useStore } from "../lib/store";
import { BLOCS } from "./curriculum";
import { PARCOURS, PROMOS, frLong, frShort, parcoursById, promoById, statutLabel } from "./school";
import { CAND_LABEL, CAND_TONE, blocPct, pctOf, priceOf, promoFill, resetSchool, useSchool, type CandState, type Candidature } from "./school-store";
import { download } from "./state";
import "../styles/academy.css";

/* ==========================================================================
   Côté Socrate : le tableau de bord de l'Academy.
   import { AcademyAdminPanel } from "../academy/admin";   <AcademyAdminPanel />
   Candidatures, promotions, progression des apprenants, financements, chiffre d'affaires.
   Lit le même état que la vitrine et l'espace apprenant (src/academy/school-store.ts).
   ========================================================================== */

type Tab = "candidatures" | "promotions" | "progression" | "financements" | "ca";
const TABS: { id: Tab; t: string }[] = [
  { id: "candidatures", t: "Candidatures" }, { id: "promotions", t: "Promotions" }, { id: "progression", t: "Progression" }, { id: "financements", t: "Financements" }, { id: "ca", t: "Chiffre d'affaires" },
];
const STATES: CandState[] = ["recue", "entretien", "admis", "liste", "refuse", "inscrit"];

export function AcademyAdminPanel() {
  const [tab, setTab] = useState<Tab>("candidatures");
  const [s] = useSchool();
  const open = s.candidatures.filter((c) => c.state === "recue" || c.state === "entretien").length;
  const ca = useCa();
  return (
    <div className="sa-admin acad">
      <header className="sa-admin-h">
        <div><span className="eyebrow">Socrate Academy · école en ligne</span><h2><span className="L">A</span>cademy</h2></div>
        <div className="sa-admin-kpis">
          <div><b><Compteur to={s.candidatures.length} /></b><span className="muted small">candidatures</span></div>
          <div><b><Compteur to={open} /></b><span className="muted small">à traiter</span></div>
          <div><b><Compteur to={ca.total} suffix=" €" /></b><span className="muted small">CA engagé</span></div>
          <a className="link" href="#academy" target="_blank" rel="noreferrer">Ouvrir la vitrine</a>
        </div>
      </header>
      <nav className="sa-admin-tabs" role="tablist">{TABS.map((t) => <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>{tab === t.id && <motion.span layoutId="sa-admin-pill" className="sa-admin-pill" transition={{ duration: 0.5, ease }} />}<span>{t.t}{t.id === "candidatures" && open ? ` · ${open}` : ""}</span></button>)}</nav>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }}>
          {tab === "candidatures" && <Cands />}
          {tab === "promotions" && <Promos />}
          {tab === "progression" && <Prog />}
          {tab === "financements" && <Fins />}
          {tab === "ca" && <Ca />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
export default AcademyAdminPanel;

/* ---------- Candidatures ---------- */

function csvCell(v: unknown) { const t = String(v ?? ""); return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }

function Cands() {
  const [s, set] = useSchool();
  const { log, notify } = useStore();
  const [f, setF] = useState<CandState | "toutes">("toutes");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Candidature | null>(null);
  const list = s.candidatures.filter((c) => (f === "toutes" || c.state === f) && (!q || `${c.first} ${c.last} ${c.email} ${c.city}`.toLowerCase().includes(q.toLowerCase())));
  const setState = (c: Candidature, st: CandState) => {
    set((x) => ({ ...x, candidatures: x.candidatures.map((y) => (y.id === c.id ? { ...y, state: st } : y)), learners: x.learners.moi && x.learners.moi.candId === c.id ? { ...x.learners, moi: { ...x.learners.moi, line: `${c.voie === "talents" ? "Voie Talents" : "Voie Reconversion"} · ${CAND_LABEL[st].toLowerCase()}` } } : x.learners }));
    log("admin", `Socrate Academy · candidature de ${c.first} ${c.last} : ${CAND_LABEL[st]}`, "#academy");
    notify(`${c.first} ${c.last} · ${CAND_LABEL[st]}`);
    setOpen((o) => (o && o.id === c.id ? { ...o, state: st } : o));
  };
  const exportCsv = () => {
    const head = ["Date", "Prénom", "Nom", "E-mail", "Téléphone", "Ville", "Situation", "Voie", "Parcours", "Promotion", "État", "Entretien", "CPF", "Employeur", "France Travail", "Reste à charge", "Échéances", "CV"];
    const rows = s.candidatures.map((c) => [new Date(c.at).toLocaleDateString("fr-FR"), c.first, c.last, c.email, c.phone, c.city, statutLabel(c.statut), c.voie, parcoursById(c.parcours).title, promoById(c.promo)?.name, CAND_LABEL[c.state], c.entretien ? `${c.entretien.date} ${c.entretien.time} ${c.entretien.mode}` : "", c.fin?.cpf ?? 0, c.fin?.employeur ?? 0, c.fin?.ft ?? 0, c.fin?.perso ?? 0, c.fin?.echeances ?? "", c.cv?.name ?? ""]);
    download("candidatures-socrate-academy.csv", "﻿" + [head, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n"), "text/csv;charset=utf-8");
    notify("Export CSV téléchargé.");
  };
  return (
    <>
      <div className="sa-admin-bar">
        <div className="chips">{(["toutes", ...STATES] as const).map((k) => <button key={k} type="button" className={"chip" + (f === k ? " on" : "")} onClick={() => setF(k)}>{k === "toutes" ? "Toutes" : CAND_LABEL[k]} · {k === "toutes" ? s.candidatures.length : s.candidatures.filter((c) => c.state === k).length}</button>)}</div>
        <div className="row"><input className="acad-search" type="search" placeholder="Rechercher" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher une candidature" /><Button variant="ghost" onClick={exportCsv}>Exporter en CSV</Button></div>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead><tr><th>Candidat·e</th><th>Parcours</th><th>Promotion</th><th>Entretien</th><th>Financement</th><th>État</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id} className={c.seed ? "" : "fresh"}>
                <td><button type="button" className="sa-who" onClick={() => setOpen(c)}><Avatar first={c.first} last={c.last} /><span><b>{c.first} {c.last}</b><span className="muted small">{statutLabel(c.statut)} · {c.city || "—"} · {frShort(new Date(c.at).toISOString().slice(0, 10))}</span></span></button></td>
                <td>{parcoursById(c.parcours).title}{parcoursById(c.parcours).cpf && <span className="sa-cpf">CPF</span>}</td>
                <td>{promoById(c.promo)?.name}</td>
                <td className="small">{c.entretien ? `${frShort(c.entretien.date)} · ${c.entretien.time} · ${c.entretien.mode === "visio" ? "visio" : "Paris"}` : "—"}</td>
                <td className="small">{c.fin ? [c.fin.cpf && "CPF", c.fin.employeur && "Employeur", c.fin.ft && "France Travail", c.fin.perso && `Perso${c.fin.echeances > 1 ? ` ×${c.fin.echeances}` : ""}`].filter(Boolean).join(" + ") : "—"}</td>
                <td><select className="sa-state" value={c.state} onChange={(e) => setState(c, e.target.value as CandState)} aria-label={`État de la candidature de ${c.first} ${c.last}`}>{STATES.map((k) => <option key={k} value={k}>{CAND_LABEL[k]}</option>)}</select></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={6} className="muted">Aucune candidature.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="muted small sa-mt">Les candidatures envoyées depuis la vitrine (#academy-candidature) arrivent ici en tête de liste. <button type="button" className="link" onClick={() => { if (confirm("Réinitialiser les données de l'Academy (candidatures, progression, promotion) ?")) { resetSchool(); notify("Academy réinitialisée."); } }}>Réinitialiser l'Academy</button></p>
      <Modal open={!!open} onClose={() => setOpen(null)} label={open ? `Candidature de ${open.first} ${open.last}` : "Candidature"}>
        {open && (
          <div className="sa-dossier">
            <div className="row"><Avatar first={open.first} last={open.last} dark /><div><h3>{open.first} {open.last}</h3><span className="muted small">{open.email} · {open.phone} · {open.city}</span></div><Tag tone={CAND_TONE[open.state]}>{CAND_LABEL[open.state]}</Tag></div>
            <dl className="sa-recap">
              <div><dt>Parcours</dt><dd>{parcoursById(open.parcours).title} · {promoById(open.promo)?.name} (rentrée le {frLong(promoById(open.promo)?.start ?? "2027-01-01")})</dd></div>
              <div><dt>Situation</dt><dd>{statutLabel(open.statut)} · {[open.school, open.diploma, open.experience].filter(Boolean).join(" · ")}</dd></div>
              <div><dt>Projet</dt><dd>{open.metier}{open.maisons ? ` · attiré·e par ${open.maisons}` : ""}</dd></div>
              <div><dt>Motivation</dt><dd>{open.motivation}</dd></div>
              <div><dt>CV</dt><dd>{open.cv ? `${open.cv.name} · ${Math.round(open.cv.size / 1024)} Ko` : "Non fourni"}{open.cv?.excerpt && <blockquote className="sa-quote">{open.cv.excerpt}</blockquote>}</dd></div>
              <div><dt>Financement</dt><dd>{open.fin ? `CPF ${eur(open.fin.cpf)} · employeur/OPCO ${eur(open.fin.employeur)} · France Travail ${eur(open.fin.ft)} · reste à charge ${eur(open.fin.perso)} en ${open.fin.echeances} fois` : "—"}</dd></div>
              <div><dt>Entretien</dt><dd>{open.entretien ? `${frLong(open.entretien.date)} à ${open.entretien.time} · ${open.entretien.mode === "visio" ? "visio" : "Paris"}` : "—"}</dd></div>
            </dl>
            <div className="row end">
              {open.state !== "admis" && open.state !== "inscrit" && <Button onClick={() => setState(open, "admis")} icon={<Glyph.check />}>Admettre</Button>}
              {open.state === "admis" && <Button onClick={() => setState(open, "inscrit")} icon={<Glyph.seal />}>Confirmer l'inscription</Button>}
              {open.state !== "liste" && open.state !== "inscrit" && <Button variant="ghost" onClick={() => setState(open, "liste")}>Liste d'attente</Button>}
              {open.state !== "refuse" && open.state !== "inscrit" && <button type="button" className="link" onClick={() => setState(open, "refuse")}>Ne pas retenir</button>}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

/* ---------- Promotions ---------- */

function Promos() {
  const [s] = useSchool();
  return (
    <div className="sa-admin-promos">
      {PROMOS.map((p, i) => { const pc = parcoursById(p.parcours); const fill = promoFill(s, p.id); const pending = s.candidatures.filter((c) => c.promo === p.id && (c.state === "recue" || c.state === "entretien")).length; return (
        <motion.article key={p.id} className="card sa-ap" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.04, ease }}>
          <Anneau value={Math.round((fill / p.seats) * 100)} size={74} tone={fill >= p.seats ? "latte" : "ink"}>{fill}<small>/{p.seats}</small></Anneau>
          <div><b>{p.name}</b><span className="muted small">{pc.title} · {frShort(p.start)} → {frShort(p.end)}</span><span className="small">{p.state === "en-cours" ? "En cours" : p.state === "ouverte" ? "Candidatures ouvertes" : "Bientôt"}{pending ? ` · ${pending} candidature${pending > 1 ? "s" : ""} à traiter` : ""}</span></div>
          <span className="sa-ap-ca"><b>{eur(fill * pc.price)}</b><span className="muted small">CA de la promotion</span></span>
        </motion.article>); })}
    </div>
  );
}

/* ---------- Progression ---------- */

function pseudo(name: string, k: number) { let h = 7; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 9973; return (h * (k + 3)) % 100; }

function Prog() {
  const [s] = useSchool();
  const real = (["ines", "karim", "moi"] as const).map((id) => s.learners[id] ? { l: s.learners[id]!, pr: s.progress[id] } : null).filter(Boolean) as { l: NonNullable<(typeof s.learners)["ines"]>; pr: (typeof s.progress)["ines"] }[];
  const others = [["Sarah L.", "montaigne"], ["Léna P.", "montaigne"], ["Hugo M.", "montaigne"], ["Mehdi T.", "saint-honore"], ["Nathalie G.", "saint-honore"], ["Sophie D.", "saint-honore"]] as const;
  return (
    <>
      <div className="sa-table-wrap">
        <table className="sa-table sa-prog-t">
          <thead><tr><th>Apprenant·e</th><th>Parcours</th><th>Avancement</th>{BLOCS.map((b) => <th key={b.id} title={b.title}>{b.n}</th>)}<th>Jury blanc</th><th>Certificat</th></tr></thead>
          <tbody>
            {real.map(({ l, pr }) => { const p = parcoursById(l.parcours); const pct = pctOf(pr, p.id); return (
              <tr key={l.id} className="fresh">
                <td><span className="sa-who"><Avatar first={l.first} last={l.last} dark /><span><b>{l.first} {l.last}</b><span className="muted small">{promoById(l.promo)?.name} · démo</span></span></span></td>
                <td>{p.title}</td>
                <td className="sa-fill"><Jauge value={pct} tone="latte" /><span className="small">{pct} %</span></td>
                {BLOCS.map((b) => { const inP = p.blocs.includes(b.id); const ev = pr.evals[b.id]; return <td key={b.id} className="sa-cellb">{!inP ? <span className="muted">·</span> : ev && ev.score >= 70 ? <Tag tone="ok">{ev.score}</Tag> : <span className="small">{blocPct(pr, b.id)} %</span>}</td>; })}
                <td className="small">{pr.jury.length ? `${pr.jury[0].avg || "réservé"}${pr.jury[0].avg ? "/4" : ""}` : "—"}</td>
                <td className="small">{pr.cert ? pr.cert.no : "—"}</td>
              </tr>); })}
            {others.map(([n, promo], i) => { const p = parcoursById(promoById(promo)!.parcours); const pct = 20 + pseudo(n, 1) * 0.7; return (
              <tr key={n}>
                <td><span className="sa-who"><Avatar first={n.split(" ")[0]} last={n.split(" ")[1]} /><span><b>{n}</b><span className="muted small">{promoById(promo)?.name}</span></span></span></td>
                <td>{p.title}</td>
                <td className="sa-fill"><Jauge value={pct} /><span className="small">{Math.round(pct)} %</span></td>
                {BLOCS.map((b, k) => <td key={b.id} className="sa-cellb">{!p.blocs.includes(b.id) ? <span className="muted">·</span> : k < Math.floor(pct / 22) ? <Tag tone="ok">{70 + pseudo(n, k) % 30}</Tag> : <span className="small">{k === Math.floor(pct / 22) ? Math.round(pct % 22 * 4) : 0} %</span>}</td>)}
                <td className="small">{i % 3 === 0 ? "3,2/4" : "—"}</td><td className="small">—</td>
              </tr>); })}
          </tbody>
        </table>
      </div>
      <p className="muted small sa-mt">Inès, Karim et le compte créé depuis la vitrine sont les apprenants interactifs de la démo : leur progression se met à jour en direct depuis l'espace apprenant (#academy-campus).</p>
    </>
  );
}

/* ---------- Financements et chiffre d'affaires ---------- */

function useCa() {
  const [s] = useSchool();
  return useMemo(() => {
    const byPromo = PROMOS.map((p) => ({ p, v: promoFill(s, p.id) * parcoursById(p.parcours).price }));
    const fresh = s.candidatures.filter((c) => !c.seed && (c.state === "inscrit" || c.state === "admis"));
    const total = byPromo.reduce((a, x) => a + x.v, 0);
    const byParcours = PARCOURS.map((pc) => ({ pc, v: byPromo.filter((x) => x.p.parcours === pc.id).reduce((a, x) => a + x.v, 0) }));
    const pipeline = s.candidatures.filter((c) => c.state === "recue" || c.state === "entretien").reduce((a, c) => a + priceOf(c.parcours), 0);
    return { total, byPromo, byParcours, pipeline, fresh: fresh.length };
  }, [s]);
}

function Fins() {
  const [s] = useSchool();
  const cs = s.candidatures.filter((c) => c.fin && c.state !== "refuse");
  const sum = (k: "cpf" | "employeur" | "ft" | "perso") => cs.reduce((a, c) => a + (c.fin?.[k] ?? 0), 0);
  const parts = [{ k: "CPF", v: sum("cpf"), cls: "s-cpf", picto: "bourse" as const }, { k: "Employeur · OPCO", v: sum("employeur"), cls: "s-emp", picto: "maison" as const }, { k: "France Travail", v: sum("ft"), cls: "s-ft", picto: "boussole" as const }, { k: "Paiement personnel", v: sum("perso"), cls: "s-perso", picto: "sablier" as const }];
  const tot = parts.reduce((a, x) => a + x.v, 0) || 1;
  const multi = cs.filter((c) => (c.fin?.echeances ?? 1) > 1).length;
  return (
    <div className="sa-admin-fin">
      <div className="card">
        <h3>Origine des financements</h3>
        <p className="muted small">{cs.length} candidatures avec un plan de financement (hors candidatures non retenues).</p>
        <div className="sa-fin-bar big">{parts.filter((x) => x.v).map((x) => <motion.span key={x.k} className={x.cls} initial={{ flexGrow: 0 }} animate={{ flexGrow: x.v }} transition={{ duration: 0.9, ease }} />)}</div>
        <ul className="sa-fin-legend">{parts.map((x) => <li key={x.k}><i className={x.cls} /><Picto name={x.picto} size={20} /><span>{x.k}</span><b>{eur(x.v)}</b><span className="muted small">{Math.round((x.v / tot) * 100)} %</span></li>)}</ul>
      </div>
      <div className="card">
        <h3>À suivre</h3>
        <ul className="sa-hist">
          <li><span>Dossiers CPF à finaliser sur Mon Compte Formation</span><b>{cs.filter((c) => c.fin!.cpf > 0 && c.state === "admis").length}</b></li>
          <li><span>Demandes employeur ou OPCO en cours</span><b>{cs.filter((c) => c.fin!.employeur > 0 && c.state !== "inscrit").length}</b></li>
          <li><span>Aides France Travail à confirmer</span><b>{cs.filter((c) => c.fin!.ft > 0 && c.state !== "inscrit").length}</b></li>
          <li><span>Échéanciers de paiement</span><b>{multi}</b></li>
        </ul>
        <p className="muted small">Rappel : l'achat CPF se fait par l'apprenant sur la plateforme officielle ; Socrate n'y accède jamais à sa place.</p>
      </div>
    </div>
  );
}

function Ca() {
  const ca = useCa();
  const max = Math.max(...ca.byPromo.map((x) => x.v), 1);
  return (
    <div className="sa-admin-ca">
      <div className="sa-kpis">
        <div className="sa-kpi"><Picto name="graphe" size={26} /><b><Compteur to={ca.total} suffix=" €" /></b><span className="muted small">CA engagé (inscrits)</span></div>
        <div className="sa-kpi"><Picto name="sablier" size={26} /><b><Compteur to={ca.pipeline} suffix=" €" /></b><span className="muted small">en cours d'admission</span></div>
        <div className="sa-kpi"><Picto name="participant" size={26} /><b><Compteur to={ca.fresh} /></b><span className="muted small">admissions depuis la vitrine</span></div>
      </div>
      <div className="grid-2">
        <div className="card">
          <h3>Par promotion</h3>
          <div className="sa-bars">{ca.byPromo.map((x) => <div key={x.p.id} className="sa-bar"><span className="small">{x.p.name.replace("Promotion ", "")}</span><i><motion.em initial={{ scaleX: 0 }} animate={{ scaleX: x.v / max }} transition={{ duration: 1, ease }} /></i><b className="small">{eur(x.v)}</b></div>)}</div>
        </div>
        <div className="card">
          <h3>Par parcours</h3>
          <ul className="sa-hist">{ca.byParcours.map((x) => <li key={x.pc.id}><span>{x.pc.title}<span className="muted small"> · {x.pc.voie === "talents" ? "Talents" : "Reconversion"}</span></span><b>{eur(x.v)}</b></li>)}</ul>
          <p className="muted small">Tarifs et effectifs de démonstration.</p>
        </div>
      </div>
    </div>
  );
}
