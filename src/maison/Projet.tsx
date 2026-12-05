import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Maison } from "../lib/data";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { Arche, Cachet, Cartouche, Filet, Monogramme, Picto, monogramOf, type PictoName } from "../design";
import { MHead, Btn, printHtml } from "./ui";
import { AMBITIONS, OBJECTIFS, quoteHtml, quoteOf } from "./devis";
import { actorOf, editMS, eur, uid, useMS, type Brief } from "./state";

/* Demande de nouveau projet : un brief en six temps, puis Socrate compose une proposition visuelle et un devis indicatif. */

const PUBLICS = ["Conseillers de vente", "Managers de boutique", "Équipes d'atelier", "Siège et marketing", "Nouveaux arrivants"];
const FORMATS: { id: string; p: PictoName }[] = [
  { id: "Présentiel en boutique", p: "maison" }, { id: "Salon privé Socrate", p: "colonne" }, { id: "Live à distance", p: "live" }, { id: "Academy en ligne", p: "academy" }, { id: "Parcours hybride", p: "boussole" },
];
const LANGUES = ["Français", "Anglais", "Espagnol", "Italien", "Mandarin"];
const PERIODES = ["Hiver 2027", "Printemps 2027", "Été 2027", "Rentrée 2027", "Fin d'année 2027"];
const STEPS = ["Intention", "Public", "Format", "Calendrier", "Ambition", "Précisions"];

export function Projet({ m }: { m: Maison }) {
  const { notify, log } = useStore();
  const s = useMS(m);
  const me = actorOf(s);
  const [i, setI] = useState(0);
  const [b, setB] = useState<Brief>({ objectif: OBJECTIFS[0].id, public: PUBLICS[0], format: FORMATS[0].id, langue: "Français", effectif: 18, sessions: 1, periode: PERIODES[1], ambition: "signature", notes: "" });
  const [phase, setPhase] = useState<"brief" | "compose" | "proposition">("brief");
  const [title, setTitle] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const set = <K extends keyof Brief>(k: K, v: Brief[K]) => setB({ ...b, [k]: v });
  const q = quoteOf(b);
  const o = OBJECTIFS.find((x) => x.id === b.objectif)!;
  const ref = "DP-2027-" + String(40 + s.projects.length).padStart(3, "0");
  const compose = () => {
    setPhase("compose");
    setTitle(`${o.id} · ${b.periode.toLowerCase()}`);
    setTimeout(() => setPhase("proposition"), 2600);
  };
  const submit = () => {
    const id = uid("p");
    editMS(m, (x) => ({ ...x, projects: [{ id, at: Date.now(), ref, title, brief: b, total: q.ht, status: "attente-n1", approvals: [], author: me.name }, ...x.projects] }));
    log("admin", `${m.name} soumet un nouveau projet « ${title} » (${eur(q.ht)} HT indicatif) à sa validation interne`, "#admin-maisons");
    notify("Demande enregistrée. Elle attend la validation de niveau 1.");
    setSent(id);
  };
  if (phase === "compose") {
    return (
      <div className="m3-compose">
        <Picto name="sablier" size={120} draw />
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Socrate compose votre proposition…</motion.h2>
        <div className="m3-compose-l">{["Lecture du brief", "Choix des modules", "Calendrier", "Chiffrage"].map((t, k) => <motion.span key={t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + k * 0.5 }}><Picto name="coche" size={16} flat /> {t}</motion.span>)}</div>
      </div>
    );
  }
  if (phase === "proposition") {
    return (
      <>
        <MHead eyebrow={`Proposition indicative · ${ref}`} title="Votre proposition" picto="plume">
          <Btn tone="ghost" onClick={() => setPhase("brief")}>Modifier le brief</Btn>
          <Btn tone="ghost" picto="telecharger" onClick={() => { printHtml(title, quoteHtml(m, title, ref, b)); notify("Proposition ouverte pour impression ou PDF"); }}>Imprimer le devis</Btn>
        </MHead>
        <div className="m3-prop">
          <Arche fill="ink" className="m3-prop-cover">
            <span className="m3-prop-x">Socrate Institute × {m.name}</span>
            <Picto name={o.p} size={88} draw />
            <textarea className="m3-prop-title" rows={2} value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Titre du projet" />
            <span>{b.public} · {b.effectif} participants · {b.format}</span>
            <div className="m3-prop-seal"><Monogramme name={m.name} size={58} tone="latte" animate={false} /></div>
          </Arche>
          <div className="m3-prop-body">
            <Cartouche>Le programme</Cartouche>
            <ol className="m3-modules">
              {o.modules.map((x, k) => <motion.li key={x} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + k * 0.12 }}><span>{String(k + 1).padStart(2, "0")}</span>{x}</motion.li>)}
            </ol>
            <Filet kind="perles" />
            <Cartouche>Le devis indicatif</Cartouche>
            <div className="m3-quote-t">
              {q.lines.map((l, k) => <div key={k}><span>{l.label}</span><b>{eur(l.qty * l.price)}</b></div>)}
              <div className="tot"><span>Total HT</span><b>{eur(q.ht)}</b></div>
              <div className="muted"><span>TTC</span><span>{eur(q.ht * 1.2)}</span></div>
            </div>
            <p className="muted small">{AMBITIONS[b.ambition].label} : {AMBITIONS[b.ambition].d} Devis non contractuel ; Socrate confirme sous 48 heures.</p>
            {sent ? (
              <div className="m3-sent">
                <Cachet initials={monogramOf(m.name)} text="DEMANDE ENREGISTRÉE · VALIDATION EN COURS · " size={96} tone="latte" />
                <div><b>Demande enregistrée</b><p className="muted small">Elle passe par la validation de niveau 1 (responsable formation) puis de niveau 2 (direction ou achats). Elle partira chez Socrate une fois validée.</p>
                  <Btn picto="sceau" onClick={() => go("maison", "validations")}>Suivre la validation</Btn></div>
              </div>
            ) : <Btn picto="fleche" onClick={submit}>Soumettre à la validation interne</Btn>}
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      <MHead eyebrow="Nouveau projet · brief guidé" title="Un nouveau projet" picto="plume" />
      <div className="m3-wiz-steps">
        {STEPS.map((x, k) => <button key={x} className={k === i ? "on" : k < i ? "done" : ""} onClick={() => setI(k)}><span>{k + 1}</span>{x}</button>)}
      </div>
      <div className="m3-wiz">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.5 }}>
            {i === 0 && <Choices title="Quelle est l'intention ?" items={OBJECTIFS.map((x) => ({ id: x.id, p: x.p }))} value={b.objectif} onPick={(v) => set("objectif", v)} />}
            {i === 1 && <>
              <Choices title="Qui suivra la formation ?" items={PUBLICS.map((x, k) => ({ id: x, p: (["participant", "couronne", "ciseaux", "comite", "cle"] as PictoName[])[k] }))} value={b.public} onPick={(v) => set("public", v)} />
              <label className="m3-range">Effectif · <b>{b.effectif} personnes</b> · {Math.ceil(b.effectif / 12)} groupe{b.effectif > 12 ? "s" : ""} de 12 au plus<input type="range" min={4} max={120} value={b.effectif} onChange={(e) => set("effectif", +e.target.value)} /></label>
            </>}
            {i === 2 && <>
              <Choices title="Sous quelle forme ?" items={FORMATS} value={b.format} onPick={(v) => set("format", v)} />
              <div className="m3-chips">{LANGUES.map((l) => <button key={l} className={"lg-chip" + (b.langue === l ? " on" : "")} onClick={() => set("langue", l)}>{l}</button>)}</div>
            </>}
            {i === 3 && <>
              <h3 className="m3-q">Quand ?</h3>
              <div className="m3-chips">{PERIODES.map((l) => <button key={l} className={"lg-chip" + (b.periode === l ? " on" : "")} onClick={() => set("periode", l)}>{l}</button>)}</div>
              <label className="m3-range">Journées par groupe · <b>{b.sessions}</b><input type="range" min={1} max={5} value={b.sessions} onChange={(e) => set("sessions", +e.target.value)} /></label>
              <button className="link" onClick={() => go("maison", "agenda")}>Voir les disponibilités de Socrate</button>
            </>}
            {i === 4 && <>
              <h3 className="m3-q">Quelle ambition ?</h3>
              <div className="m3-amb">
                {(Object.keys(AMBITIONS) as Brief["ambition"][]).map((k) => (
                  <button key={k} className={"m3-amb-c" + (b.ambition === k ? " on" : "")} onClick={() => set("ambition", k)}>
                    <Picto name={k === "essentiel" ? "fil" : k === "signature" ? "plume" : "couronne"} size={42} />
                    <b>{AMBITIONS[k].label}</b><small>{AMBITIONS[k].d}</small><i>{eur(AMBITIONS[k].day)} la journée</i>
                  </button>
                ))}
              </div>
            </>}
            {i === 5 && <>
              <h3 className="m3-q">Un mot pour Socrate ?</h3>
              <textarea className="m3-ta" rows={5} placeholder="Un lancement, une boutique qui ouvre, une attente particulière…" value={b.notes} onChange={(e) => set("notes", e.target.value)} />
            </>}
          </motion.div>
        </AnimatePresence>
        <aside className="m3-wiz-side">
          <Cartouche tone="latte">Estimation en direct</Cartouche>
          <b className="m3-wiz-total">{eur(q.ht)} <small>HT</small></b>
          <ul>
            <li><Picto name={o.p} size={18} />{b.objectif}</li>
            <li><Picto name="participant" size={18} />{b.public} · {b.effectif}</li>
            <li><Picto name="maison" size={18} />{b.format} · {b.langue}</li>
            <li><Picto name="agenda" size={18} />{b.periode} · {b.sessions} j.</li>
            <li><Picto name="diamant" size={18} />{AMBITIONS[b.ambition].label}</li>
          </ul>
        </aside>
      </div>
      <div className="row end m3-wiz-nav">
        {i > 0 && <Btn tone="ghost" onClick={() => setI(i - 1)}>Précédent</Btn>}
        {i < STEPS.length - 1 ? <Btn picto="fleche" onClick={() => setI(i + 1)}>Suivant</Btn> : <Btn picto="plume" onClick={compose}>Composer la proposition</Btn>}
      </div>
    </>
  );
}

function Choices({ title, items, value, onPick }: { title: string; items: { id: string; p: PictoName }[]; value: string; onPick: (v: string) => void }) {
  return (
    <>
      <h3 className="m3-q">{title}</h3>
      <div className="m3-choices">
        {items.map((x) => (
          <button key={x.id} className={"m3-choice" + (value === x.id ? " on" : "")} onClick={() => onPick(x.id)}>
            <Picto name={x.p} size={36} /><span>{x.id}</span>
          </button>
        ))}
      </div>
    </>
  );
}
