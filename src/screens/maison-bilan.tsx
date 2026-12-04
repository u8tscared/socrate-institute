import { motion } from "motion/react";
import { useState } from "react";
import { Lettrine, MaisonMark, Wordmark } from "../components/Brand";
import { Glyph, Laurel } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Avatar, Button, Reveal, Tag, ease } from "../components/UI";
import type { Maison, Participant } from "../lib/data";
import { useStore } from "../lib/store";
import { Viewer } from "./maison-docs";
import { download, satisfaction, toCsv } from "./maison-lib";

/* Rapport de session : présence, scores de quiz, satisfaction. Lisible ici, téléchargeable en CSV, imprimable en PDF. */

const VERBATIMS = [
  "Des exemples très concrets, directement utiles en boutique dès le lendemain.",
  "La partie sur les pièces icônes m'a donné de vraies histoires à raconter aux clients.",
  "Rythme agréable, le quiz final a fait monter l'énergie du groupe.",
];

function lines(m: Maison, signed: Set<string>) {
  const ranked = [...m.participants].filter((p) => p.status === "confirme" && (p.score ?? 0) > 0).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  return m.participants.map((p) => {
    const here = p.status === "confirme";
    return {
      p,
      presence: p.status === "absent" ? "Absent·e" : here ? (signed.has((p.first + " " + p.last).toLowerCase()) ? "Présent·e · émargé" : "Présent·e") : "Non confirmé·e",
      days: here ? `${m.programme.days} / ${m.programme.days}` : `0 / ${m.programme.days}`,
      score: here ? p.score ?? 0 : null,
      rank: here ? ranked.indexOf(p) + 1 || null : null,
      sat: here ? satisfaction(p.id) : null,
    };
  });
}

export function Bilan({ m }: { m: Maison }) {
  const { signatures, log, notify } = useStore();
  const [print, setPrint] = useState(false);
  const signed = new Set(signatures.filter((s) => !s.maison || s.maison === m.id || s.maison === m.name).map((s) => s.name.toLowerCase()));
  const L = lines(m, signed);
  const present = L.filter((l) => l.score !== null);
  const rate = m.participants.length ? Math.round((present.length / m.participants.length) * 100) : 0;
  const scored = present.filter((l) => (l.score ?? 0) > 0);
  const avg = scored.length ? Math.round(scored.reduce((s, l) => s + (l.score ?? 0), 0) / scored.length) : 0;
  const sat = present.length ? (present.reduce((s, l) => s + (l.sat ?? 0), 0) / present.length) : 0;
  const best = Math.max(1, ...scored.map((l) => l.score ?? 0));
  const period = m.sessions.length ? `${m.sessions[0].day} ${m.sessions[0].month}${m.sessions.length > 1 ? ` – ${m.sessions[m.sessions.length - 1].day} ${m.sessions[m.sessions.length - 1].month}` : ""} 2027` : "";

  if (!m.participants.length || !m.sessions.length)
    return (
      <>
        <PageHead eyebrow={m.programme.title} title={<Lettrine>Bilan</Lettrine>} />
        <div className="empty"><Laurel play={false} /><h3>Le bilan arrive après la session</h3><p className="muted">Présences, résultats des quiz et satisfaction s'affichent ici dès les premières journées.</p></div>
      </>
    );

  const csv = () => {
    const rows: (string | number)[][] = [
      [`Rapport de session · ${m.name} · ${m.programme.title} · ${period}`],
      [],
      ["Prénom", "Nom", "Fonction", "Boutique", "Présence", "Journées", "Score quiz", "Rang", "Satisfaction /5"],
      ...L.map((l) => [l.p.first, l.p.last, l.p.role, l.p.boutique, l.presence, l.days, l.score ?? "", l.rank ?? "", l.sat !== null ? String(l.sat).replace(".", ",") : ""]),
      [],
      ["Taux de présence", rate + " %"],
      ["Score moyen", avg],
      ["Satisfaction moyenne", sat.toFixed(1).replace(".", ",") + " / 5"],
    ];
    download(`rapport-${m.id}-${m.programme.title.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-")}.csv`, toCsv(rows));
    log("admin", `${m.name} a téléchargé le rapport de session ${m.programme.title}`, "#admin-maisons");
    notify("Rapport téléchargé (CSV, s'ouvre dans Excel)");
  };

  return (
    <>
      <PageHead eyebrow={`${m.programme.title} · ${period}`} title={<Lettrine>Bilan</Lettrine>}>
        <Button variant="ghost" onClick={csv} icon={<Glyph.upload />}>Télécharger (CSV)</Button>
        <Button onClick={() => setPrint(true)} icon={<Glyph.eye />}>Rapport PDF</Button>
      </PageHead>

      <div className="kpis">
        <Reveal className="kpi"><span>Présence</span><b>{rate} %</b><em className="m2-kpi-sub">{present.length} sur {m.participants.length} inscrits</em></Reveal>
        <Reveal className="kpi" delay={0.08}><span>Score moyen</span><b>{avg}</b><em className="m2-kpi-sub">points au quiz final</em></Reveal>
        <Reveal className="kpi latte" delay={0.16}><span>Satisfaction</span><b>{sat.toFixed(1).replace(".", ",")}</b><em className="m2-kpi-sub">sur 5 · {present.length} réponses</em></Reveal>
        <Reveal className="kpi" delay={0.24}><span>Certificats</span><b>{present.length}</b><em className="m2-kpi-sub">prêts à l'envoi</em></Reveal>
      </div>

      <Reveal className="card m2-report">
        <div className="section-head"><h2>Par participant</h2><span className="muted small">Scores du quiz final, satisfaction déclarée</span></div>
        <div className="m2-table-wrap">
          <table className="m2-table m2-report-table">
            <thead><tr><th>Participant</th><th>Présence</th><th>Quiz</th><th>Satisfaction</th></tr></thead>
            <tbody>
              {L.map((l, i) => (
                <motion.tr key={l.p.id} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.6, ease }}>
                  <td><div className="m2-who"><Avatar first={l.p.first} last={l.p.last} /><div><b>{l.p.first} {l.p.last}</b><span>{l.p.boutique}</span></div></div></td>
                  <td><Tag tone={l.score !== null ? "ok" : l.p.status === "absent" ? "neutral" : "wait"}>{l.presence}</Tag></td>
                  <td>{l.score !== null ? <div className="m2-bar"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: (l.score ?? 0) / best }} viewport={{ once: true }} transition={{ duration: 1.2, ease, delay: 0.2 + i * 0.05 }} /><span>{l.score}{l.rank === 1 ? " · 1er" : ""}</span></div> : <span className="muted">—</span>}</td>
                  <td>{l.sat !== null ? <span className="m2-stars" aria-label={`${l.sat} sur 5`}>{l.sat.toFixed(1).replace(".", ",")}<em>/ 5</em></span> : <span className="muted">—</span>}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>

      <Reveal className="m2-verbatims" delay={0.1}>
        {VERBATIMS.map((v, i) => <blockquote key={i} className="card">« {v} »</blockquote>)}
      </Reveal>

      <Viewer open={print} title={`Rapport de session · ${m.programme.title}`} onClose={() => setPrint(false)}>
        <div className="paper m2-sheet">
          <div className="paper-top"><Wordmark width={120} /><div className="paper-kind"><b>Rapport de session</b><span>{period}</span></div></div>
          <div className="paper-parties">
            <div><span className="lbl">Programme</span><b>{m.programme.title}</b><span>{m.programme.subtitle}</span><span>{m.programme.days} journée{m.programme.days > 1 ? "s" : ""} · {m.programme.city}</span></div>
            <div><span className="lbl">Maison</span><b>{m.name}</b><span>{m.contact.name}</span><span>{m.contact.role}</span></div>
          </div>
          <div className="m2-print-kpis">
            <div><span>Présence</span><b>{rate} %</b></div>
            <div><span>Score moyen</span><b>{avg}</b></div>
            <div><span>Satisfaction</span><b>{sat.toFixed(1).replace(".", ",")} / 5</b></div>
          </div>
          <table className="paper-lines">
            <thead><tr><th>Participant</th><th>Présence</th><th>Quiz</th><th>Satisf.</th></tr></thead>
            <tbody>{L.map((l) => <tr key={l.p.id}><td>{l.p.first} {l.p.last}<br /><small>{l.p.role} · {l.p.boutique}</small></td><td>{l.presence}</td><td>{l.score ?? "—"}</td><td>{l.sat !== null ? l.sat.toFixed(1).replace(".", ",") : "—"}</td></tr>)}</tbody>
          </table>
          <div className="m2-print-quotes">{VERBATIMS.map((v, i) => <p key={i}>« {v} »</p>)}</div>
          <p className="paper-legal">Présences relevées par émargement électronique ; scores issus du quiz final ; satisfaction déclarée à chaud. Données de démonstration, fictives.</p>
          <div className="m2-sheet-foot"><span>pour</span><MaisonMark maison={m} size="sm" /></div>
        </div>
      </Viewer>
    </>
  );
}
