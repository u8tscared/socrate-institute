import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine, Wordmark } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Avatar, Button, Field, Modal, Reveal, Tabs, Tag, ease } from "../components/UI";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { editOrg, orgOf, stamp, useM2, type Access } from "./maison-lib";

/* Organisation : qui pilote le programme côté Maison, et le carnet de notes (internes ou partagées avec Socrate). */

const ACCESS: Record<Access, { label: string; line: string }> = {
  responsable: { label: "Responsable", line: "Inscrit, signe, règle, voit tout" },
  lecture: { label: "Lecture", line: "Consulte le programme et les documents" },
};

export function Organisation({ m }: { m: Maison }) {
  const { log, notify } = useStore();
  const s = useM2();
  const org = orgOf(s, m);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", email: "", role: "responsable" as Access });
  const [note, setNote] = useState("");
  const [shared, setShared] = useState<"interne" | "partagee">("partagee");
  const [view, setView] = useState<"toutes" | "interne" | "partagee">("toutes");
  const me = m.contact.name;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const name = f.name.trim();
    if (!name || !/@/.test(f.email)) return;
    editOrg(m, (o) => ({ ...o, managers: [...o.managers, { id: "m" + Date.now(), name, email: f.email.trim().toLowerCase(), role: f.role, since: Date.now() }] }));
    log("admin", `${m.name} a ajouté ${name} (${ACCESS[f.role].label.toLowerCase()}) à l'organisation du programme`, "#admin-maisons");
    notify(`${name} a reçu son accès ${ACCESS[f.role].label.toLowerCase()}`);
    setF({ name: "", email: "", role: "responsable" }); setOpen(false);
  };
  const setRole = (id: string, role: Access) => {
    const who = org.managers.find((x) => x.id === id);
    editOrg(m, (o) => ({ ...o, managers: o.managers.map((x) => (x.id === id ? { ...x, role } : x)) }));
    if (who) notify(`${who.name} passe en ${ACCESS[role].label.toLowerCase()}`);
  };
  const remove = (id: string) => {
    const who = org.managers.find((x) => x.id === id);
    editOrg(m, (o) => ({ ...o, managers: o.managers.filter((x) => x.id !== id) }));
    if (who) { log("admin", `${m.name} a retiré l'accès de ${who.name}`, "#admin-maisons"); notify(`Accès de ${who.name} retiré`); }
  };
  const post = (e: React.FormEvent) => {
    e.preventDefault();
    const text = note.trim();
    if (!text) return;
    const isShared = shared === "partagee";
    editOrg(m, (o) => ({ ...o, notes: [{ id: "n" + Date.now(), at: Date.now(), author: me, text, shared: isShared }, ...o.notes] }));
    if (isShared) log("admin", `Note de ${m.name} : « ${text.length > 90 ? text.slice(0, 88) + "…" : text} »`, "#admin-maisons");
    notify(isShared ? "Note partagée avec Socrate" : "Note interne enregistrée");
    setNote("");
  };
  const delNote = (id: string) => { editOrg(m, (o) => ({ ...o, notes: o.notes.filter((n) => n.id !== id) })); notify("Note supprimée"); };
  const notes = org.notes.filter((n) => view === "toutes" || (view === "partagee") === n.shared);
  const leads = org.managers.filter((x) => x.role === "responsable").length;

  return (
    <>
      <PageHead eyebrow={`${m.name} · ${org.managers.length} accès · ${leads} responsable${leads > 1 ? "s" : ""}`} title={<Lettrine>Organisation</Lettrine>}>
        <Button onClick={() => setOpen(true)} icon={<Glyph.plus />}>Ajouter un responsable</Button>
      </PageHead>

      <div className="m2-org">
        <Reveal className="card m2-team">
          <div className="section-head"><h2>L'équipe du programme</h2></div>
          <ul className="m2-managers">
            <AnimatePresence initial={false}>
              {org.managers.map((x) => (
                <motion.li key={x.id} layout initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.6, ease }}>
                  <Avatar first={x.name.split(" ")[0]} last={x.name.split(" ").slice(1).join(" ")} dark={x.owner} />
                  <div className="person"><b>{x.name}{x.owner ? " · vous" : ""}</b><span>{x.email}</span></div>
                  {x.owner ? (
                    <Tag tone="dark">Responsable principale</Tag>
                  ) : (
                    <div className="m2-access" role="group" aria-label={`Droits de ${x.name}`}>
                      {(Object.keys(ACCESS) as Access[]).map((r) => (
                        <button key={r} type="button" className={x.role === r ? "on" : ""} aria-pressed={x.role === r} onClick={() => setRole(x.id, r)}>{ACCESS[r].label}</button>
                      ))}
                    </div>
                  )}
                  {x.owner ? <span className="m2-gap" /> : <button type="button" className="icon-btn" aria-label={`Retirer ${x.name}`} onClick={() => remove(x.id)}><Glyph.close /></button>}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="m2-legend">
            {(Object.keys(ACCESS) as Access[]).map((r) => <span key={r}><b>{ACCESS[r].label}</b> {ACCESS[r].line}</span>)}
          </div>
        </Reveal>

        <Reveal className="card m2-notes" delay={0.1}>
          <div className="section-head"><h2>Notes</h2><Tabs layoutId="m2-notes" value={view} onChange={(v) => setView(v as typeof view)} items={[{ id: "toutes", label: "Toutes" }, { id: "partagee", label: "Avec Socrate" }, { id: "interne", label: "Internes" }]} /></div>
          <form className="m2-note-new" onSubmit={post}>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Une consigne pour la formatrice, un rappel pour l'équipe…" aria-label="Nouvelle note" />
            <div className="m2-note-bar">
              <div className="m2-access" role="radiogroup" aria-label="Visibilité de la note">
                <button type="button" className={shared === "partagee" ? "on" : ""} aria-pressed={shared === "partagee"} onClick={() => setShared("partagee")}>Partagée avec Socrate</button>
                <button type="button" className={shared === "interne" ? "on" : ""} aria-pressed={shared === "interne"} onClick={() => setShared("interne")}>Interne</button>
              </div>
              <Button type="submit" disabled={!note.trim()} icon={<Glyph.arrow />}>Enregistrer</Button>
            </div>
          </form>
          <ul className="m2-note-list">
            <AnimatePresence initial={false}>
              {notes.map((n) => (
                <motion.li key={n.id} layout className={n.shared ? "shared" : ""} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.6, ease }}>
                  <div className="m2-note-meta">
                    <span>{n.author} · {stamp(n.at)}</span>
                    {n.shared ? <Tag tone="latte">Partagée avec Socrate</Tag> : <Tag tone="neutral">Interne</Tag>}
                  </div>
                  <p>{n.text}</p>
                  <button type="button" className="link small" onClick={() => delNote(n.id)}>Supprimer</button>
                </motion.li>
              ))}
            </AnimatePresence>
            {!notes.length && <li className="m2-empty-note muted">Aucune note pour l'instant.</li>}
          </ul>
        </Reveal>
      </div>

      <div className="card contact-card">
        <Wordmark width={92} />
        <p>Les notes partagées arrivent directement chez <b>Pauline</b>, votre interlocutrice chez Socrate. Les notes internes restent dans votre Maison.</p>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} label="Ajouter un responsable">
        <form className="modal-form" onSubmit={add}>
          <h2><Lettrine>Ajouter</Lettrine> un responsable</h2>
          <p className="muted">Il reçoit un accès à l'espace {m.name}, avec les droits que vous choisissez.</p>
          <Field id="mg-n" label="Prénom et nom" value={f.name} onChange={(v) => setF({ ...f, name: v })} autoFocus />
          <Field id="mg-e" label="E-mail professionnel" type="email" value={f.email} onChange={(v) => setF({ ...f, email: v })} />
          <div className="m2-roles">
            {(Object.keys(ACCESS) as Access[]).map((r) => (
              <button key={r} type="button" className={"m2-role" + (f.role === r ? " on" : "")} aria-pressed={f.role === r} onClick={() => setF({ ...f, role: r })}>
                <b>{ACCESS[r].label}</b><span>{ACCESS[r].line}</span>
              </button>
            ))}
          </div>
          <div className="row end"><button type="button" className="link" onClick={() => setOpen(false)}>Annuler</button><Button type="submit" disabled={!f.name.trim() || !/@/.test(f.email)} icon={<Glyph.arrow />}>Donner l'accès</Button></div>
        </form>
      </Modal>
    </>
  );
}
