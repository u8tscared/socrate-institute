import { motion } from "motion/react";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { Anneau, Compteur, Jauge, Picto } from "../design";
import { download, satisfaction, toCsv } from "../screens/maison-lib";
import { MHead, Panel, Btn } from "./ui";
import { editMS, eur, quizCurve, useMS } from "./state";

/* Tableau de bord du programme : avancement, présence, satisfaction, progression des quiz, ROI pédagogique. */

export function Tableau({ m }: { m: Maison }) {
  const { notify, log } = useStore();
  const s = useMS(m);
  const P = m.participants;
  const conf = P.filter((p) => p.status === "confirme");
  const pres = P.length ? (conf.length / P.length) * 100 : 0;
  const sats = conf.map((p) => satisfaction(p.id));
  const sat = sats.length ? sats.reduce((a, b) => a + b, 0) / sats.length : 4.6;
  const avance = (m.step / 5) * 100;
  const curve = quizCurve(m);
  const invest = s.pos.reduce((a, p) => a + p.amount, 0);
  const formes = conf.length + 46;
  const gain = formes * s.roi.ventes * 12 * s.roi.panier * (s.roi.hausse / 100) * 0.15; // 15 % : part attribuée à la formation
  const ratio = invest ? gain / invest : 0;
  const setRoi = (k: keyof typeof s.roi, v: number) => editMS(m, (x) => ({ ...x, roi: { ...x.roi, [k]: v } }));
  const exportCsv = () => {
    download(`tableau-de-bord-${m.id}.csv`, toCsv([
      ["Indicateur", "Valeur"], ["Avancement du programme", Math.round(avance) + " %"], ["Présence", Math.round(pres) + " %"], ["Satisfaction", sat.toFixed(1) + " / 5"],
      ...curve.map((c) => ["Quiz · " + c.label, c.value + " %"]), ["Investissement", eur(invest)], ["Gain estimé", eur(gain)], ["Retour", ratio.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " ×"],
    ]));
    log("admin", `${m.name} a exporté son tableau de bord`, "#admin-maisons");
    notify("Tableau de bord exporté en CSV");
  };
  // Courbe des quiz
  const W = 560, H = 220, px = (i: number) => 30 + (i * (W - 60)) / (curve.length - 1), py = (v: number) => H - 30 - (v / 100) * (H - 60);
  const line = curve.map((c, i) => `${i ? "L" : "M"}${px(i)} ${py(c.value)}`).join("");
  const area = line + `L${px(curve.length - 1)} ${H - 30}L${px(0)} ${H - 30}Z`;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: sats.filter((x) => Math.round(x) === n).length }));
  return (
    <>
      <MHead eyebrow={`${m.programme.title} · tableau de bord`} title="Tableau de bord" picto="graphe">
        <Btn tone="ghost" picto="telecharger" onClick={exportCsv}>Exporter en CSV</Btn>
      </MHead>
      <div className="m3-rings">
        <div><Anneau value={avance} size={128} label="Avancement" /><b>Avancement</b><small>{m.step} étapes sur 5</small></div>
        <div><Anneau value={pres} size={128} label="Présence" /><b>Présence</b><small>{conf.length} confirmés sur {P.length}</small></div>
        <div><Anneau value={(sat / 5) * 100} size={128} label="Satisfaction" tone="latte"><Compteur to={sat} decimals={1} suffix="/5" /></Anneau><b>Satisfaction</b><small>{sats.length} avis</small></div>
        <div><Anneau value={curve[curve.length - 1].value} size={128} label="Quiz" /><b>Score aux quiz</b><small>+{curve[curve.length - 1].value - curve[0].value} pts depuis le diagnostic</small></div>
      </div>

      <div className="m3-grid-2">
        <Panel title="Progression des quiz" picto="quiz">
          <svg viewBox={`0 0 ${W} ${H}`} className="m3-chart" role="img" aria-label="Progression des quiz">
            {[25, 50, 75, 100].map((g) => <g key={g}><line x1={30} x2={W - 30} y1={py(g)} y2={py(g)} className="m3-grid" /><text x={4} y={py(g) + 4} className="m3-ax">{g}</text></g>)}
            <motion.path d={area} className="m3-area" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1, duration: 1 }} />
            <motion.path d={line} className="m3-line" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1] }} />
            {curve.map((c, i) => (
              <g key={c.label}>
                <path d={`M${px(i)} ${py(c.value) - 6}l6 6-6 6-6-6z`} className="m3-pt" />
                <text x={px(i)} y={py(c.value) - 12} textAnchor="middle" className="m3-val">{c.value}</text>
                <text x={px(i)} y={H - 10} textAnchor="middle" className="m3-ax">{c.label}</text>
              </g>
            ))}
          </svg>
        </Panel>
        <Panel title="Satisfaction des participants" picto="etoile">
          <div className="m3-dist">
            {dist.map((d) => (
              <div key={d.n} className="m3-dist-r"><span>{d.n} ★</span><Jauge value={d.c} max={Math.max(1, sats.length)} tone={d.n >= 4 ? "ink" : "latte"} /><b>{d.c}</b></div>
            ))}
          </div>
          <blockquote className="m3-quote">« Des exemples très concrets, directement utiles en boutique dès le lendemain. »</blockquote>
        </Panel>
      </div>

      <Panel title="Présence par participant" picto="emargement">
        <div className="m3-pres">
          {P.map((p, i) => (
            <motion.div key={p.id} className={"m3-pres-c " + p.status} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}>
              <span className="m3-pres-a">{p.first[0]}{p.last[0]}</span>
              <small>{p.first}</small>
              <i>{p.status === "confirme" ? "Présent·e" : p.status === "absent" ? "Absent·e" : "Invité·e"}</i>
            </motion.div>
          ))}
          {P.length === 0 && <p className="muted">Aucun participant inscrit pour l'instant.</p>}
        </div>
      </Panel>

      <Panel title="Retour sur investissement pédagogique" picto="bourse" className="m3-roi">
        <div className="m3-roi-in">
          <div className="m3-roi-form">
            <label>Panier moyen en boutique · <b>{eur(s.roi.panier)}</b><input type="range" min={300} max={6000} step={50} value={s.roi.panier} onChange={(e) => setRoi("panier", +e.target.value)} /></label>
            <label>Hausse du taux de transformation · <b>{s.roi.hausse} %</b><input type="range" min={1} max={15} step={0.5} value={s.roi.hausse} onChange={(e) => setRoi("hausse", +e.target.value)} /></label>
            <label>Ventes par conseiller et par mois · <b>{s.roi.ventes}</b><input type="range" min={5} max={120} step={1} value={s.roi.ventes} onChange={(e) => setRoi("ventes", +e.target.value)} /></label>
            <p className="muted small">Hypothèse prudente : 15 % de la hausse est attribuée à la formation. Les curseurs sont enregistrés pour votre comité.</p>
          </div>
          <div className="m3-roi-out">
            <div><small>Investi cette année</small><b><Compteur key={invest} to={invest} suffix=" €" /></b></div>
            <div><small>Chiffre d'affaires additionnel estimé</small><b><Compteur key={Math.round(gain)} to={Math.round(gain)} suffix=" €" /></b></div>
            <div className="m3-roi-x"><Picto name="diamant" size={34} /><b>{ratio.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ×</b><small>chaque euro investi</small></div>
          </div>
        </div>
      </Panel>
    </>
  );
}
