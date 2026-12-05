import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Lettrine } from "../components/Brand";
import { PageHead } from "../components/Shell";
import { Button, Reveal, Tag, Tabs, ease } from "../components/UI";
import { Monogramme, Picto, type PictoName } from "../design";
import { openDoc } from "../docs";
import { CATALOGUE } from "../lib/content";
import { CLIENTS } from "../lib/office";
import { useStore } from "../lib/store";
import { MAIL_TEMPLATES, PROCESS_STEPS, QUALIOPI, SESSIONS, fullName, type Member } from "./data";
import { Block } from "./kit";
import { download, esc, frShort, todayIso, uid, wordDoc } from "./state";

/* La boîte à outils : e-mails types remplis pour vous, compte rendu de réunion, supports,
   liens vers la bibliothèque de documents et base de connaissances de Socrate. */

type View = "modeles" | "documents" | "savoir";

export default function Outils({ me }: { me: Member }) {
  const [view, setView] = useState<View>("modeles");
  return (
    <>
      <PageHead eyebrow="Tout ce qu'il faut sous la main" title={<Lettrine>Boîte à outils</Lettrine>}>
        <a className="btn ghost" href="#documents"><span>Toute la bibliothèque</span><Picto name="fleche" size={18} /></a>
      </PageHead>
      <div className="st-tabs"><Tabs value={view} onChange={(v) => setView(v as View)} layoutId="st-tools" items={[{ id: "modeles", label: "Modèles" }, { id: "documents", label: "Documents Socrate" }, { id: "savoir", label: "Base de connaissances" }]} /></div>
      {view === "modeles" && <><Mails me={me} /><CompteRendu me={me} /></>}
      {view === "documents" && <DocLinks />}
      {view === "savoir" && <Savoir />}
    </>
  );
}

function Mails({ me }: { me: Member }) {
  const { notify, log } = useStore();
  const [id, setId] = useState(MAIL_TEMPLATES[0].id);
  const [v, setV] = useState({ prenom: "Claire", maison: CLIENTS[1].name, programme: CATALOGUE[0]?.title ?? "Culture Luxe", date: "9 décembre 2026", lieu: "l'Atelier, Paris 1er", nombre: "8" });
  const t = MAIL_TEMPLATES.find((x) => x.id === id)!;
  const sig = `${fullName(me)}\n${me.role}\nSocrate Institute`;
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, k) => (k === "signature" ? sig : (v as Record<string, string>)[k] ?? `{${k}}`));
  const subject = fill(t.subject), body = fill(t.body);
  const copy = () => { navigator.clipboard?.writeText(`Objet : ${subject}\n\n${body}`); notify("E-mail copié : collez-le dans votre messagerie."); };
  const mail = () => { location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; log("stagiaire", `${fullName(me)} a préparé l'e-mail « ${t.title} » pour ${v.maison}`, "#stagiaire-outils"); };
  return (
    <Block title="E-mails types, à la manière de Socrate">
      <div className="chips st-gap">{MAIL_TEMPLATES.map((x) => <button key={x.id} type="button" className={"chip" + (id === x.id ? " on" : "")} onClick={() => setId(x.id)}>{x.title}</button>)}</div>
      <div className="st-mail">
        <div className="st-form">
          <label className="st-f">Prénom du destinataire<input value={v.prenom} onChange={(e) => setV({ ...v, prenom: e.target.value })} /></label>
          <label className="st-f">Maison<select value={v.maison} onChange={(e) => setV({ ...v, maison: e.target.value })}>{CLIENTS.map((c) => <option key={c.id}>{c.name}</option>)}</select></label>
          <label className="st-f">Programme<select value={v.programme} onChange={(e) => setV({ ...v, programme: e.target.value })}>{CATALOGUE.map((c) => <option key={c.id}>{c.title}</option>)}</select></label>
          <div className="st-f2">
            <label className="st-f">Date<input value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} /></label>
            <label className="st-f">Personnes<input value={v.nombre} onChange={(e) => setV({ ...v, nombre: e.target.value })} /></label>
          </div>
          <label className="st-f">Lieu<input value={v.lieu} onChange={(e) => setV({ ...v, lieu: e.target.value })} /></label>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={id} className="st-mail-prev" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
            <div className="st-mail-subj"><span className="lbl">Objet</span><b>{subject}</b></div>
            <pre>{body}</pre>
            <div className="row end">
              <button type="button" className="link small" onClick={() => { download(`E-mail - ${t.title}.txt`, `Objet : ${subject}\n\n${body}\n`); notify("Modèle téléchargé."); }}>Télécharger</button>
              <button type="button" className="link small" onClick={copy}>Copier</button>
              <Button onClick={mail} icon={<Picto name="enveloppe" size={18} />}>Ouvrir dans ma messagerie</Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Block>
  );
}

function CompteRendu({ me }: { me: Member }) {
  const { notify, log } = useStore();
  const [cr, setCr] = useState({ title: "Point hebdomadaire", date: todayIso(), who: `Pauline, ${me.first}`, notes: "", decisions: "", actions: [{ id: uid(), what: "", who: me.first, when: "" }] });
  const ok = cr.title.trim() && (cr.notes.trim() || cr.decisions.trim());
  const gen = () => {
    const li = (s: string) => s.split("\n").filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join("");
    const html = `<p style="letter-spacing:3pt;font-size:9pt">SOCRATE INSTITUTE · COMPTE RENDU</p><h1>${esc(cr.title)}</h1><p><b>Date :</b> ${frShort(cr.date)} · <b>Présents :</b> ${esc(cr.who)} · <b>Rédigé par :</b> ${esc(fullName(me))}</p>
<h2>Ce qui a été dit</h2><ul>${li(cr.notes)}</ul><h2>Décisions</h2><ul>${li(cr.decisions)}</ul>
<h2>Actions</h2><table><tr><th>Action</th><th>Qui</th><th>Pour quand</th></tr>${cr.actions.filter((a) => a.what).map((a) => `<tr><td>${esc(a.what)}</td><td>${esc(a.who)}</td><td>${esc(a.when)}</td></tr>`).join("")}</table>`;
    download(`Compte rendu - ${cr.title} - ${cr.date}.doc`, wordDoc(cr.title, html), "application/msword");
    log("stagiaire", `${fullName(me)} a rédigé le compte rendu « ${cr.title} »`, "#stagiaire-outils");
    notify("Compte rendu généré : il s'ouvre dans Word.");
  };
  return (
    <div className="st-two">
      <Block title="Compte rendu de réunion">
        <div className="st-form">
          <div className="st-f2">
            <label className="st-f">Réunion<input value={cr.title} onChange={(e) => setCr({ ...cr, title: e.target.value })} /></label>
            <label className="st-f">Date<input type="date" value={cr.date} onChange={(e) => setCr({ ...cr, date: e.target.value })} /></label>
          </div>
          <label className="st-f">Présents<input value={cr.who} onChange={(e) => setCr({ ...cr, who: e.target.value })} /></label>
          <label className="st-f">Ce qui a été dit (une idée par ligne)<textarea rows={3} value={cr.notes} onChange={(e) => setCr({ ...cr, notes: e.target.value })} /></label>
          <label className="st-f">Décisions (une par ligne)<textarea rows={2} value={cr.decisions} onChange={(e) => setCr({ ...cr, decisions: e.target.value })} /></label>
          <div className="lbl">Actions</div>
          {cr.actions.map((a, k) => (
            <div key={a.id} className="st-action">
              <input aria-label="Action" placeholder="Action" value={a.what} onChange={(e) => setCr({ ...cr, actions: cr.actions.map((x, j) => (j === k ? { ...x, what: e.target.value } : x)) })} />
              <input aria-label="Qui" placeholder="Qui" value={a.who} onChange={(e) => setCr({ ...cr, actions: cr.actions.map((x, j) => (j === k ? { ...x, who: e.target.value } : x)) })} />
              <input aria-label="Pour quand" placeholder="Quand" value={a.when} onChange={(e) => setCr({ ...cr, actions: cr.actions.map((x, j) => (j === k ? { ...x, when: e.target.value } : x)) })} />
            </div>
          ))}
          <div className="row end"><button type="button" className="link small" onClick={() => setCr({ ...cr, actions: [...cr.actions, { id: uid(), what: "", who: "", when: "" }] })}>Ajouter une action</button><Button disabled={!ok} onClick={gen} icon={<Picto name="telecharger" size={18} />}>Générer (.doc)</Button></div>
        </div>
      </Block>
      <Block title="Supports et présentations">
        <div className="st-tools">
          <a className="st-tool" href="#stagiaire-charte"><Picto name="colonne" size={30} /><div><b>Atelier de diapositives</b><span className="muted small">Composer à la charte, exporter en SVG ou PDF.</span></div></a>
          <button type="button" className="st-tool" onClick={() => openDoc("support-culture-luxe-j1")}><Picto name="formation" size={30} /><div><b>Exemple de support projeté</b><span className="muted small">Quatorze diapositives, mode présentation.</span></div></button>
          <button type="button" className="st-tool" onClick={() => openDoc("compte-rendu-session")}><Picto name="plume" size={30} /><div><b>Compte rendu de session</b><span className="muted small">Le modèle envoyé aux Maisons.</span></div></button>
          <a className="st-tool" href="#stagiaire-bible"><Picto name="cle" size={30} /><div><b>Macro « changer la police »</b><span className="muted small">Dans la Bible, module PowerPoint.</span></div></a>
        </div>
      </Block>
    </div>
  );
}

const DOC_LINKS: { id: string; t: string; d: string; p: PictoName }[] = [
  { id: "convocation", t: "Convocation", d: "À envoyer à J-10.", p: "enveloppe" },
  { id: "convention-formation", t: "Convention de formation", d: "Signée par la Maison avant la session.", p: "plume" },
  { id: "programme-culture-luxe", t: "Programme Culture Luxe", d: "Le modèle de programme détaillé.", p: "formation" },
  { id: "feuille-emargement", t: "Feuille d'émargement", d: "La version papier de secours.", p: "emargement" },
  { id: "questionnaire-positionnement", t: "Questionnaire de positionnement", d: "Avant chaque session.", p: "quiz" },
  { id: "evaluation-a-chaud", t: "Évaluation à chaud", d: "En fin de session.", p: "etoile" },
  { id: "attestation", t: "Attestation de formation", d: "Remise à chaque participant.", p: "certificat" },
  { id: "compte-rendu-session", t: "Compte rendu de session", d: "Pour la Maison, sous huit jours.", p: "plume" },
  { id: "lettre-de-mission", t: "Lettre de mission", d: "Pour les formateurs.", p: "sceau" },
  { id: "kit-qualiopi", t: "Kit Qualiopi", d: "Indicateur par indicateur.", p: "laurier" },
  { id: "reglement-interieur", t: "Règlement intérieur", d: "Le texte complet.", p: "colonne" },
  { id: "livret-accueil-formateur", t: "Livret d'accueil formateur", d: "Standards et check-list du jour J.", p: "malle" },
];
function DocLinks() {
  return (
    <div className="st-doclinks">
      {DOC_LINKS.map((x, i) => (
        <Reveal key={x.id} delay={i * 0.04} className="st-doclink">
          <button type="button" onClick={() => openDoc(x.id)}>
            <Picto name={x.p} size={30} draw />
            <b>{x.t}</b><span className="muted small">{x.d}</span>
            <span className="link small">Ouvrir</span>
          </button>
        </Reveal>
      ))}
      <a className="st-doclink more" href="#documents"><b>Toute la bibliothèque</b><span className="muted small">Fiches mémo, livrets, supports, documents administratifs.</span><Picto name="fleche" size={22} /></a>
    </div>
  );
}

function Savoir() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const hit = (...s: string[]) => !q || norm(s.join(" ")).includes(norm(q));
  const offers = CATALOGUE.filter((o) => hit(o.title, o.family, o.pitch, o.audience, ...o.objectives, ...o.modules));
  const maisons = CLIENTS.filter((c) => hit(c.name, c.group, c.city));
  const qual = QUALIOPI.filter((x) => hit(x.t, x.d));
  return (
    <>
      <input className="st-search wide" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une offre, une Maison, un critère Qualiopi…" aria-label="Chercher dans la base de connaissances" />
      <Block title={<>Les offres <span className="muted">· {offers.length}</span></>}>
        <div className="st-offers">
          {offers.map((o) => (
            <div key={o.id} className={"st-offer" + (open === o.id ? " open" : "")}>
              <button type="button" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                <span className="eyebrow">{o.family}</span><b>{o.title}</b><span className="muted small">{o.pitch}</span>
                <span className="st-offer-m"><Tag>{o.duration}</Tag><span className="muted small">{o.audience}</span></span>
              </button>
              <AnimatePresence initial={false}>
                {open === o.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }} className="st-offer-b">
                    <span className="lbl">Objectifs</span><ul>{o.objectives.map((x) => <li key={x}>{x}</li>)}</ul>
                    <span className="lbl">Modules</span><ul>{o.modules.map((x) => <li key={x}>{x}</li>)}</ul>
                    <span className="muted small">{o.format}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </Block>
      <Block title={<>Les Maisons clientes <span className="muted">· fictives</span></>}>
        <div className="st-maisons">
          {maisons.map((c) => {
            const n = SESSIONS.filter((s) => s.client === c.id);
            return (
              <div key={c.id} className="st-maison">
                <Monogramme name={c.name} size={64} tone="latte" animate={false} />
                <div><b>{c.name}</b><span className="muted small">{c.group} · {c.city} · cliente depuis {c.since}</span><span className="small">{n.length ? `Prochaine session : ${n[0].title}, le ${frShort(n[0].date)}` : "Pas de session programmée"}</span></div>
                <a className="link small" href="#admin-maisons">Fiche</a>
              </div>
            );
          })}
        </div>
      </Block>
      <Block title="Qualiopi, ce que l'équipe alimente">
        <div className="st-qual">
          {qual.map((x) => <div key={x.n} className="st-qual-i"><span className="st-qual-n">{x.n}</span><div><b>{x.t}</b><span className="muted small">{x.d}</span></div></div>)}
        </div>
        <span className="lbl">Le chemin d'une session</span>
        <ol className="st-process">{PROCESS_STEPS.map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}</ol>
        <div className="row"><button type="button" className="link small" onClick={() => openDoc("kit-qualiopi")}>Ouvrir le kit Qualiopi</button><a className="link small" href="#admin-qualiopi">Le tableau Qualiopi de Socrate</a></div>
      </Block>
    </>
  );
}
