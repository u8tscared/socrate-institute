import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Field, Modal, Reveal, Tag, ease } from "../components/UI";
import { Picto } from "../design/pictos";
import { CATALOGUE } from "../lib/content";
import { clientName } from "../lib/office";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { addD, diffD, fr, trainerName, type Lang, type Trainer, type Training } from "./data";
import { conflicts, endOf, patchTraining, phase, setAdmin, useAdmin } from "./state";
import { Money } from "./ui";

/* Formateurs : trouver la bonne personne pour un besoin, et voir qui fait quoi. */

export type Need = { family: string; lang: Lang; city: string; start: string; days: number; except?: string };
export function rankTrainers(list: Trainer[], trainings: Training[], n: Need) {
  return list.map((t) => {
    const why: string[] = [];
    let score = 0;
    if (t.skills.includes(n.family)) { score += 40; why.push(n.family); } else why.push("hors spécialité");
    if (t.langs.includes(n.lang)) { score += 25; why.push("parle " + n.lang); } else why.push("ne parle pas " + n.lang);
    if (t.city === n.city) { score += 15; why.push("sur place"); } else { score += 6; why.push("déplacement depuis " + t.city); }
    const off = Array.from({ length: n.days }, (_, i) => addD(n.start, i)).some((d) => t.off.includes(d));
    const busy = conflicts(trainings, t.id, n.start, n.days, n.except);
    const conflict = off ? "absent" : busy.length ? busy[0].title : "";
    if (!conflict) { score += 20; why.push("disponible"); } else why.push(off ? "indisponible ces dates" : "déjà sur « " + busy[0].title + " »");
    return { t, score, why, conflict };
  }).sort((a, b) => (a.conflict ? 1 : 0) - (b.conflict ? 1 : 0) || b.score - a.score);
}

export function Trainers() {
  const { log, notify } = useStore();
  const { trainers, trainings, clock } = useAdmin();
  const fams = Array.from(new Set(CATALOGUE.map((o) => o.family)));
  const [need, setNeed] = useState<Need>({ family: "Culture luxe", lang: "ES", city: "Madrid", start: "2027-02-08", days: 2 });
  const ranked = useMemo(() => rankTrainers(trainers, trainings, need), [trainers, trainings, need]);
  const open = trainings.filter((t) => !t.trainerId && phase(t, clock) !== "passee");
  const [inv, setInv] = useState(false);
  const [f, setF] = useState({ first: "", last: "", city: "Paris", langs: "FR EN", skills: "Culture luxe" });
  const weeks = 12;
  const from = (() => { const d = new Date(clock + "T12:00:00"); const k = (d.getDay() + 6) % 7; return addD(clock, -k - 7); })();
  const span = weeks * 7;
  const confier = (t: Training, tid: string) => {
    patchTraining(t.id, (x) => ({ ...x, trainerId: tid }));
    log("admin", `${trainerName(tid, trainers)} anime ${t.title} (${fr(t.start)})`, "#admin-session-" + t.id);
    notify(`${t.title} confiée à ${trainerName(tid, trainers)}.`);
  };
  return (
    <>
      <PageHead eyebrow={`${trainers.length} formateurs · ${open.length} session${open.length > 1 ? "s" : ""} à confier`} title={<Lettrine>Formateurs</Lettrine>}>
        <Button variant="ghost" onClick={() => go("admin", "equipe")} icon={<Glyph.documents />}>Contrats et factures</Button>
        <Button onClick={() => setInv(true)} icon={<Glyph.plus />}>Inviter un formateur</Button>
      </PageHead>

      {open.length > 0 && (
        <Reveal className="card ad-open">
          <div className="section-head"><h2>À confier</h2><span className="muted small">la meilleure suggestion en un geste</span></div>
          {open.map((t) => {
            const o = CATALOGUE.find((x) => x.id === t.offerId);
            const best = rankTrainers(trainers, trainings, { family: o?.family ?? "", lang: t.lang, city: t.city, start: t.start, days: t.days, except: t.id })[0];
            return (
              <div key={t.id} className="ad-open-row">
                <div><b>{t.title}</b><span className="muted">{clientName(t.client)} · {fr(t.start)} · {t.city} · {t.lang}</span></div>
                <span className="muted small">Suggestion : <b>{trainerName(best.t.id, trainers)}</b> ({best.score} %)</span>
                <Button variant="latte" onClick={() => confier(t, best.t.id)} icon={<Glyph.check />}>Confier</Button>
              </div>
            );
          })}
        </Reveal>
      )}

      <div className="grid-2 section">
        <Reveal className="card">
          <div className="section-head"><h2>Besoin</h2><Picto name="boussole" size={30} draw /></div>
          <div className="ad-form">
            <label className="ad-l">Famille de programme<select value={need.family} onChange={(e) => setNeed({ ...need, family: e.target.value })}>{fams.map((x) => <option key={x}>{x}</option>)}</select></label>
            <div className="ad-2">
              <label className="ad-l">Langue<select value={need.lang} onChange={(e) => setNeed({ ...need, lang: e.target.value as Lang })}>{["FR", "EN", "ES", "IT", "DE"].map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="ad-l">Ville<select value={need.city} onChange={(e) => setNeed({ ...need, city: e.target.value })}>{["Paris", "Lyon", "Madrid", "Londres", "Genève", "Milan"].map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="ad-l">Début<input type="date" value={need.start} onChange={(e) => setNeed({ ...need, start: e.target.value })} /></label>
              <label className="ad-l">Jours<input type="number" min={1} max={5} value={need.days} onChange={(e) => setNeed({ ...need, days: Math.max(1, +e.target.value || 1) })} /></label>
            </div>
          </div>
        </Reveal>
        <Reveal className="card" delay={0.08}>
          <div className="section-head"><h2>Correspondances</h2></div>
          <ul className="ad-match">
            {ranked.map((r, i) => (
              <motion.li key={r.t.id} layout transition={{ duration: 0.5, ease }} className={r.conflict ? "off" : ""}>
                <div className="ad-score"><b>{r.score}</b><span>%</span></div>
                <div><b>{trainerName(r.t.id, trainers)}{i === 0 && !r.conflict && <Tag tone="latte">Idéal</Tag>}</b><span className="muted">{r.why.join(" · ")}</span></div>
                <span className="muted small">{r.t.internal ? "interne" : <><Money v={r.t.rate} /> / j</>}</span>
              </motion.li>
            ))}
          </ul>
        </Reveal>
      </div>

      <Reveal className="card section">
        <div className="section-head"><h2>Planning des formateurs</h2><span className="muted small">{weeks} semaines à partir du {fr(from)}</span></div>
        <div className="ad-gantt-wrap">
          <div className="ad-gantt" style={{ ["--w" as any]: weeks }}>
            <div className="ad-gantt-row head"><span />
              <div className="ad-gantt-track">{Array.from({ length: weeks }, (_, w) => <em key={w} style={{ left: (w * 7 / span) * 100 + "%" }}>{fr(addD(from, w * 7))}</em>)}<i className="now" style={{ left: (diffD(clock, from) / span) * 100 + "%" }} /></div>
            </div>
            {trainers.map((tr) => (
              <div key={tr.id} className="ad-gantt-row">
                <span><b>{trainerName(tr.id, trainers)}</b><em>{tr.city} · {tr.langs.join(" ")}</em></span>
                <div className="ad-gantt-track">
                  {tr.off.filter((d) => diffD(d, from) >= 0 && diffD(d, from) < span).map((d) => <i key={d} className="off" style={{ left: (diffD(d, from) / span) * 100 + "%", width: (1 / span) * 100 + "%" }} title={"Indisponible le " + fr(d)} />)}
                  {trainings.filter((t) => t.trainerId === tr.id && diffD(endOf(t), from) >= 0 && diffD(t.start, from) < span).map((t) => (
                    <a key={t.id} href={"#admin-session-" + t.id} className="ad-gbar" style={{ left: (Math.max(0, diffD(t.start, from)) / span) * 100 + "%", width: (t.days / span) * 100 + "%" }} title={`${t.title} · ${fr(t.start)}`}><span>{t.title}</span></a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Modal open={inv} onClose={() => setInv(false)} label="Inviter un formateur">
        <form className="modal-form" onSubmit={(e) => {
          e.preventDefault();
          if (!f.first) return;
          const id = "x" + Date.now().toString(36);
          const langs = f.langs.toUpperCase().split(/[\s,·]+/).filter((x) => ["FR", "EN", "ES", "IT", "DE"].includes(x)) as Lang[];
          setAdmin((s) => ({ ...s, trainers: [...s.trainers, { id, first: f.first, last: f.last, city: f.city, langs: langs.length ? langs : ["FR"], skills: f.skills.split(/,\s*/), rate: 1000, off: [], bio: "Nouveau formateur associé, kit en cours de lecture." }] }));
          log("admin", `Invitation envoyée à ${f.first} ${f.last} (formateur associé)`, "#admin-formateurs");
          notify(`${f.first} rejoint le vivier : le kit lui est ouvert.`);
          setInv(false); setF({ first: "", last: "", city: "Paris", langs: "FR EN", skills: "Culture luxe" });
        }}>
          <h2><Lettrine>Inviter</Lettrine> un formateur</h2>
          <p className="muted">Il reçoit le kit et apparaît dans les suggestions de matching.</p>
          <div className="ad-2"><Field id="iv-f" label="Prénom" value={f.first} onChange={(v) => setF({ ...f, first: v })} autoFocus /><Field id="iv-l" label="Nom" value={f.last} onChange={(v) => setF({ ...f, last: v })} /></div>
          <Field id="iv-c" label="Ville" value={f.city} onChange={(v) => setF({ ...f, city: v })} />
          <Field id="iv-g" label="Langues (FR EN ES…)" value={f.langs} onChange={(v) => setF({ ...f, langs: v })} />
          <Field id="iv-s" label="Compétences (familles, séparées par des virgules)" value={f.skills} onChange={(v) => setF({ ...f, skills: v })} />
          <div className="row end"><button type="button" className="link" onClick={() => setInv(false)}>Annuler</button><Button type="submit" icon={<Glyph.arrow />}>Inviter</Button></div>
        </form>
      </Modal>
    </>
  );
}
