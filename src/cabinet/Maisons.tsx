import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Avatar, Button, Modal, Reveal, Tabs, Tag, ease } from "../components/UI";
import { Monogramme } from "../design";
import { BILL_LABEL, STATE_LABEL, STATE_TONE, eur, frDate, type BillState } from "../lib/office";
import { useStore } from "../lib/store";
import { ins, upd } from "../lib/supa";
import { KIND_LABEL, PSTATUS, isLate, logo, longDate, sales, type Ctx, type Row } from "./core";
import { ProjectSheet } from "./Projects";

/* Les Maisons réelles, par groupe ; une fiche complète par Maison. */
export function Maisons({ ctx }: { ctx: Ctx }) {
  const { d } = ctx;
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const match = (c: Row) => !q || c.name.toLowerCase().includes(q.toLowerCase());
  const groups = [...d.groups.map((g) => ({ g, cs: d.clients.filter((c) => c.group_id === g.id && match(c)) })), { g: { id: "_", name: "Indépendantes" }, cs: d.clients.filter((c) => !c.group_id && match(c)) }]
    .filter((x) => x.cs.length).sort((a, b) => b.cs.length - a.cs.length);
  const cur = sel ? d.clients.find((c) => c.id === sel) : null;
  return (
    <>
      <PageHead eyebrow={`${d.clients.length} Maisons · ${d.groups.length} groupes`} title={<Lettrine>Maisons</Lettrine>} />
      <div className="cab-tools"><span /><input className="cab-search" placeholder="Chercher une Maison…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {groups.map(({ g, cs }, gi) => (
        <Reveal key={g.id} delay={gi * 0.05} className="cab-group">
          <div className="lbl">{g.name}</div>
          <div className="cab-houses">
            {cs.map((c) => {
              const ca = d.bills.filter((b) => b.client_id === c.id).reduce((s, b) => s + sales(b), 0);
              const late = d.bills.filter((b) => b.client_id === c.id && isLate(b)).length;
              return (
                <motion.button key={c.id} type="button" className="cab-house" onClick={() => setSel(c.id)} whileHover={{ y: -6 }} transition={{ duration: 0.5, ease }}>
                  <span className="site-logo">{c.website ? <img src={logo(c.website)} alt="" /> : <Monogramme name={c.name} size={44} animate={false} />}</span>
                  <b>{c.name}</b>
                  <span className="muted small">{d.projects.filter((p) => p.client_id === c.id).length} projets · {eur(ca)} facturés</span>
                  {late > 0 && <Tag tone="dark">{late} à relancer</Tag>}
                </motion.button>
              );
            })}
          </div>
        </Reveal>
      ))}
      <Modal open={!!cur} onClose={() => setSel(null)} label="Maison">{cur && <House key={cur.id} c={cur} ctx={ctx} />}</Modal>
    </>
  );
}

function House({ c, ctx }: { c: Row; ctx: Ctx }) {
  const { notify } = useStore();
  const { d, reload, patch } = ctx;
  const [t, setT] = useState("synthese");
  const [p, setP] = useState({ first: "", last: "", email: "", role: "", admin: true });
  const [note, setNote] = useState("");
  const [vis, setVis] = useState<"socrate" | "maison">("socrate");
  const [proj, setProj] = useState<string | null>(null);
  const [fiche, setFiche] = useState({ website: c.website ?? "", city: c.city ?? "", domains: (c.domains ?? []).join(", "), drive_url: c.drive_url ?? "", notes: c.notes ?? "" });
  const people = d.contacts.filter((x) => x.client_id === c.id);
  const notes = d.notes.filter((x) => x.client_id === c.id).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const projects = d.projects.filter((x) => x.client_id === c.id);
  const bills = d.bills.filter((b) => b.client_id === c.id).sort((a, b) => (b.issued_on ?? "").localeCompare(a.issued_on ?? ""));
  const sess = d.sessions.filter((s) => projects.some((x) => x.id === s.project_id)).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const nextS = sess.find((s) => +new Date(s.ends_at) >= Date.now());
  const ca = bills.reduce((s, b) => s + sales(b), 0);
  const due = bills.filter((b) => b.kind !== "devis" && ["a-regler", "en-retard"].includes(b.state)).reduce((s, b) => s + sales(b), 0);
  const quotes = bills.filter((b) => b.kind === "devis" && b.state === "envoye").reduce((s, b) => s + Number(b.total_ht || 0), 0);
  const dom = (c.domains ?? [])[0];
  const addPerson = async () => {
    const r = await ins("contacts", { client_id: c.id, first: p.first, last: p.last, email: p.email || null, role: p.role, is_client_admin: p.admin });
    if (!r) return notify("L'ajout n'a pas pu être enregistré.");
    setP({ first: "", last: "", email: "", role: "", admin: true }); await reload(); notify(`${p.first} ajouté·e à ${c.name}.`);
  };
  const addNote = async () => {
    const r = await ins("notes", { client_id: c.id, body: note, visibility: vis, author_name: d.me?.email?.split("@")[0] });
    if (!r) return notify("La note n'a pas pu être enregistrée.");
    setNote(""); await reload();
  };
  const pin = async (n: Row) => { patch("notes", n.id, { pinned: !n.pinned }); await upd("notes", { id: n.id }, { pinned: !n.pinned }); };
  const saveFiche = async () => {
    const ok = await upd("clients", { id: c.id }, { website: fiche.website || null, city: fiche.city || null, drive_url: fiche.drive_url || null, notes: fiche.notes || null, domains: fiche.domains.split(/[,\s]+/).map((x) => x.replace(/^@/, "").trim()).filter(Boolean) });
    if (!ok) return notify("Modification refusée.");
    await reload(); notify("Fiche enregistrée.");
  };
  const move = async (id: string, status: string) => { patch("projects", id, { status }); if (!(await upd("projects", { id }, { status }))) { notify("Refusé."); reload(); } };
  const cur = proj ? d.projects.find((x) => x.id === proj) : null;
  if (cur) return <div className="cx-back-wrap"><button type="button" className="link small" onClick={() => setProj(null)}>← {c.name}</button><ProjectSheet ctx={ctx} p={cur} move={move} /></div>;
  return (
    <div className="house">
      <div className="house-hero">
        <span className="site-logo big">{c.website ? <img src={logo(c.website)} alt="" /> : <Monogramme name={c.name} size={60} />}</span>
        <div><div className="eyebrow">{d.groups.find((g) => g.id === c.group_id)?.name ?? "Maison indépendante"}</div><h2>{c.name}</h2><span className="muted">{dom ? "Adresses @" + (c.domains ?? []).join(", @") : "Pas encore de domaine e-mail"}{c.city ? " · " + c.city : ""}</span></div>
      </div>
      <div className="cx-tabs-wrap"><Tabs layoutId="house-t" value={t} onChange={setT} items={[{ id: "synthese", label: "Synthèse" }, { id: "projets", label: `Projets ${projects.length}` }, { id: "pieces", label: `Devis et factures ${bills.length}` }, { id: "equipe", label: `Contacts ${people.length}` }, { id: "notes", label: `Notes ${notes.length}` }, { id: "fiche", label: "Fiche" }]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }} className="house-body">
          {t === "synthese" && (
            <>
              <div className="kpis cx-kpis3">
                <div className="kpi latte"><span>Facturé</span><b>{eur(ca)}</b></div>
                <div className="kpi"><span>À encaisser</span><b>{eur(due)}</b></div>
                <div className="kpi"><span>Devis en attente</span><b>{eur(quotes)}</b></div>
              </div>
              <div className="cx-house-facts">
                <div><span className="lbl">Prochaine session</span><b>{nextS ? `${nextS.topic} · ${longDate(nextS.starts_at)}` : "Aucune planifiée"}</b></div>
                <div><span className="lbl">Projets</span><b>{Object.entries(projects.reduce<Record<string, number>>((m, x) => ({ ...m, [PSTATUS[x.status]]: (m[PSTATUS[x.status]] ?? 0) + 1 }), {})).map(([k, v]) => `${v} ${k.toLowerCase()}`).join(" · ") || "Aucun"}</b></div>
                <div><span className="lbl">Responsables</span><b>{people.filter((x) => x.is_client_admin).map((x) => x.first).join(", ") || "À renseigner"}</b></div>
                {notes.find((n) => n.pinned) && <div><span className="lbl">Note épinglée</span><b>{notes.find((n) => n.pinned)?.body}</b></div>}
              </div>
            </>
          )}
          {t === "projets" && (
            <ul className="paper-list">
              {projects.map((x) => <li key={x.id}><Glyph.pipeline /><div><b>{x.title}</b><span>{KIND_LABEL[x.kind] ?? x.kind} · {d.sessions.filter((s) => s.project_id === x.id).length} sessions</span></div><Tag tone={x.status === "prospect" ? "wait" : "ok"}>{PSTATUS[x.status] ?? x.status}</Tag><button type="button" className="link small" onClick={() => setProj(x.id)}>Ouvrir</button></li>)}
              {projects.length === 0 && <li><span /><div><b>Aucun projet</b><span>Créez-en un depuis l'onglet Projets.</span></div></li>}
            </ul>
          )}
          {t === "pieces" && (
            <ul className="paper-list">
              {bills.map((b) => <li key={b.id}><Glyph.documents /><div><b>{BILL_LABEL[b.kind as keyof typeof BILL_LABEL]} {b.num}</b><span>{b.title} · {frDate(b.issued_on)}{isLate(b) ? " · à relancer" : ""}</span></div><em className="num">{eur(Number(b.total_ht))}</em><Tag tone={STATE_TONE[b.state as BillState]}>{STATE_LABEL[b.state as BillState]}</Tag></li>)}
              {bills.length === 0 && <li><span /><div><b>Aucune pièce</b><span>Rien n'a encore été émis pour cette Maison.</span></div></li>}
            </ul>
          )}
          {t === "equipe" && (
            <>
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
                  <Tabs layoutId="vis" value={vis} onChange={(v) => setVis(v as "socrate" | "maison")} items={[{ id: "socrate", label: "Interne Socrate" }, { id: "maison", label: "Partagée avec la Maison" }]} />
                  <Button disabled={!note.trim()} onClick={addNote} icon={<Glyph.check />}>Noter</Button>
                </div>
              </div>
              <ul className="notes">
                {[...notes].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned)).map((n) => <motion.li key={n.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={n.pinned ? "pinned" : ""}><p>{n.body}</p><span>{n.author_name ?? "Socrate"} · {new Date(n.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} · {n.visibility === "maison" ? "partagée" : "interne"} · <button type="button" className="link small" onClick={() => pin(n)}>{n.pinned ? "Désépingler" : "Épingler"}</button></span></motion.li>)}
                {notes.length === 0 && <li className="muted">Aucune note pour l'instant.</li>}
              </ul>
            </>
          )}
          {t === "fiche" && (
            <>
              <div className="row3 two">
                <label className="mini-field">Site<input value={fiche.website} onChange={(e) => setFiche({ ...fiche, website: e.target.value })} placeholder="https://…" /></label>
                <label className="mini-field">Ville<input value={fiche.city} onChange={(e) => setFiche({ ...fiche, city: e.target.value })} /></label>
              </div>
              <label className="mini-field">Domaines e-mail<input value={fiche.domains} onChange={(e) => setFiche({ ...fiche, domains: e.target.value })} placeholder="maison.com, groupe.com" /></label>
              <label className="mini-field">Dossier partagé<input value={fiche.drive_url} onChange={(e) => setFiche({ ...fiche, drive_url: e.target.value })} placeholder="Lien OneDrive ou Drive" /></label>
              <label className="mini-field">Repères<textarea rows={4} value={fiche.notes} onChange={(e) => setFiche({ ...fiche, notes: e.target.value })} /></label>
              <div className="row end">{c.drive_url && <a className="link small" href={c.drive_url} target="_blank" rel="noreferrer">Ouvrir le dossier</a>}<Button onClick={saveFiche} icon={<Glyph.check />}>Enregistrer</Button></div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
