import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { Cartouche, Jauge, Picto, type PictoName } from "../design";
import { download, toCsv } from "../screens/maison-lib";
import { MHead, Panel, Btn } from "./ui";
import { BADGES, boutiquesOf, collabsOf, LEVELS, skillsOf, type Collab } from "./state";

/* Trombinoscope (niveaux, distinctions) et comparaison avant / après des compétences par équipe. */

const PORTRAIT_TONES = ["clatte", "latte", "warm", "ink"] as const;
/* Portrait gravé : silhouette au trait, initiales, couleur stable. */
export function Portrait({ c, size = 84 }: { c: { id: string; first: string; last: string }; size?: number }) {
  const t = PORTRAIT_TONES[(c.first.charCodeAt(0) + c.last.charCodeAt(0)) % 4];
  return (
    <svg viewBox="0 0 80 96" width={size} height={(size * 96) / 80} className={"m3-portrait t-" + t} aria-hidden="true">
      <path d="M4 94V40a36 36 0 0 1 72 0v54z" className="bg" />
      <path d="M40 54a13 13 0 1 0 0-26 13 13 0 0 0 0 26zM16 94c2-16 12-24 24-24s22 8 24 24" className="ln" />
      <text x="40" y="46" textAnchor="middle" className="ini">{c.first[0]}{c.last[0]}</text>
      <path d="M4 94V40a36 36 0 0 1 72 0v54" className="fr" />
    </svg>
  );
}

export function Trombi({ m }: { m: Maison }) {
  const { notify, log } = useStore();
  const B = boutiquesOf(m, m.participants);
  const C = collabsOf(m, m.participants, B);
  const [lvl, setLvl] = useState<number | null>(null);
  const [btq, setBtq] = useState("toutes");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Collab | null>(null);
  const list = C.filter((c) => (lvl === null || c.level === lvl) && (btq === "toutes" || c.boutique === btq) && (c.first + " " + c.last + c.role).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.score - a.score);
  const btqs = [...new Set(C.map((c) => c.boutique))];
  const cheer = (c: Collab) => { log("participant", `${m.name} félicite ${c.first} ${c.last} pour son niveau ${LEVELS[c.level]}`, "#participant"); notify(`Félicitations envoyées à ${c.first}`); };
  return (
    <>
      <MHead eyebrow={`${C.length} collaborateurs · ${C.filter((c) => c.level >= 2).length} experts et ambassadeurs`} title="Trombinoscope" picto="participant">
        <Btn tone="ghost" picto="telecharger" onClick={() => { download(`trombinoscope-${m.id}.csv`, toCsv([["Prénom", "Nom", "Fonction", "Boutique", "Niveau", "Score", "Distinctions"], ...C.map((c) => [c.first, c.last, c.role, c.boutique, LEVELS[c.level], c.score, c.badges.map((b) => BADGES.find((x) => x.id === b)?.label).join(", ")])])); notify("Trombinoscope exporté"); }}>Exporter</Btn>
      </MHead>
      <div className="m3-levels">
        {LEVELS.map((l, i) => {
          const n = C.filter((c) => c.level === i).length;
          return (
            <button key={l} className={"m3-level l" + i + (lvl === i ? " on" : "")} onClick={() => setLvl(lvl === i ? null : i)}>
              <span className="m3-level-steps">{[0, 1, 2, 3].map((k) => <i key={k} className={k <= i ? "f" : ""} />)}</span>
              <b>{l}</b><small>{n} collaborateur{n > 1 ? "s" : ""}</small>
            </button>
          );
        })}
      </div>
      <div className="m3-malle-bar">
        <select className="m3-input" value={btq} onChange={(e) => setBtq(e.target.value)} aria-label="Boutique"><option value="toutes">Toutes les boutiques</option>{btqs.map((b) => <option key={b}>{b}</option>)}</select>
        <input className="m3-search" placeholder="Chercher un collaborateur…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Chercher un collaborateur" />
      </div>
      <div className="m3-trombi">
        <AnimatePresence>
          {list.map((c, i) => (
            <motion.button layout key={c.id} className="m3-face" onClick={() => setOpen(c)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: Math.min(i * 0.03, 0.5), duration: 0.6 }}>
              <Portrait c={c} />
              <b>{c.first} {c.last}</b>
              <small>{c.role}</small>
              <span className={"m3-lv l" + c.level}>{LEVELS[c.level]}</span>
              <span className="m3-badges">{c.badges.slice(0, 4).map((b) => <Picto key={b} name={BADGES.find((x) => x.id === b)!.picto as PictoName} size={16} />)}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="m3-sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.aside className="m3-sheet" role="dialog" aria-label={open.first + " " + open.last} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 60, opacity: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} onClick={(e) => e.stopPropagation()}>
              <button className="m3-x" onClick={() => setOpen(null)} aria-label="Fermer">×</button>
              <Portrait c={open} size={120} />
              <Cartouche tone="latte">{LEVELS[open.level]}</Cartouche>
              <h2>{open.first} {open.last}</h2>
              <p className="muted">{open.role} · {open.boutique} · dans la Maison depuis {open.since}</p>
              <div className="m3-sheet-score"><b>{open.score.toLocaleString("fr-FR")}</b><small>points de quiz</small></div>
              <Jauge value={open.progress} />
              <small className="muted">{open.progress} % du parcours · {open.level < 3 ? `${[1000, 1400, 1700][open.level] - open.score} points avant ${LEVELS[open.level + 1]}` : "Niveau le plus haut atteint"}</small>
              <h3>Distinctions</h3>
              <div className="m3-sheet-badges">
                {BADGES.map((b) => <div key={b.id} className={open.badges.includes(b.id) ? "on" : ""}><Picto name={b.picto as PictoName} size={30} flat={!open.badges.includes(b.id)} /><small>{b.label}</small></div>)}
              </div>
              <Btn picto="etoile" onClick={() => cheer(open)}>Envoyer des félicitations</Btn>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Competences({ m }: { m: Maison }) {
  const { notify } = useStore();
  const B = boutiquesOf(m, m.participants);
  const [team, setTeam] = useState(B[0]?.name ?? "");
  const S = skillsOf(m, team);
  const avg = (k: "before" | "after") => Math.round(S.reduce((a, x) => a + x[k], 0) / S.length);
  // radar
  const R = 120, cx = 160, cy = 150, n = S.length;
  const pt = (i: number, v: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + (R * v / 100) * Math.cos(a), cy + (R * v / 100) * Math.sin(a)]; };
  const poly = (k: "before" | "after") => S.map((x, i) => pt(i, x[k]).map((z) => z.toFixed(1)).join(",")).join(" ");
  return (
    <>
      <MHead eyebrow={`Équipe ${team} · moyenne ${avg("before")} → ${avg("after")}`} title="Compétences" picto="boussole">
        <Btn tone="ghost" picto="telecharger" onClick={() => { download(`competences-${m.id}.csv`, toCsv([["Équipe", "Compétence", "Avant", "Après", "Gain"], ...B.flatMap((b) => skillsOf(m, b.name).map((x) => [b.name, x.skill, x.before, x.after, x.after - x.before]))])); notify("Compétences exportées pour toutes les équipes"); }}>Exporter toutes les équipes</Btn>
      </MHead>
      <div className="m3-seg m3-teams">{B.map((b) => <button key={b.name} className={team === b.name ? "on" : ""} onClick={() => setTeam(b.name)}>{b.name}</button>)}</div>
      <div className="m3-grid-2">
        <Panel title="Le radar de l'équipe" picto="oeil">
          <svg viewBox="0 0 320 300" className="m3-radar" role="img" aria-label="Radar des compétences avant et après">
            {[25, 50, 75, 100].map((g) => <polygon key={g} points={S.map((_, i) => pt(i, g).join(",")).join(" ")} className="m3-grid" />)}
            {S.map((x, i) => { const [a, b] = pt(i, 100); const [lx, ly] = pt(i, 122); return <g key={x.skill}><line x1={cx} y1={cy} x2={a} y2={b} className="m3-grid" /><text x={lx} y={ly} textAnchor="middle" className="m3-ax">{x.skill.split(" ")[0]}</text></g>; })}
            <motion.polygon key={team + "b"} points={poly("before")} className="m3-rad-b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
            <motion.polygon key={team + "a"} points={poly("after")} className="m3-rad-a" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} style={{ transformOrigin: `${cx}px ${cy}px` }} />
          </svg>
          <div className="m3-legend-r"><span><i className="b" />Avant la formation</span><span><i className="a" />Après</span></div>
        </Panel>
        <Panel title="Avant / après, compétence par compétence" picto="graphe">
          <div className="m3-dumb">
            {S.map((x, i) => (
              <div key={x.skill + team} className="m3-dumb-r">
                <span>{x.skill}</span>
                <div className="m3-dumb-t">
                  <motion.i className="bar" initial={{ left: x.before + "%", width: 0 }} animate={{ left: x.before + "%", width: x.after - x.before + "%" }} transition={{ delay: 0.2 + i * 0.1, duration: 1 }} />
                  <i className="b" style={{ left: x.before + "%" }} />
                  <motion.i className="a" initial={{ left: x.before + "%" }} animate={{ left: x.after + "%" }} transition={{ delay: 0.2 + i * 0.1, duration: 1 }} />
                </div>
                <b>+{x.after - x.before}</b>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel title="Toutes les équipes" picto="comite">
        <div className="m3-teams-t">
          {B.map((b) => { const s = skillsOf(m, b.name); const a = Math.round(s.reduce((z, x) => z + x.before, 0) / s.length), c = Math.round(s.reduce((z, x) => z + x.after, 0) / s.length); return (
            <button key={b.name} className={team === b.name ? "on" : ""} onClick={() => setTeam(b.name)}><b>{b.name}</b><span>{a}</span><Jauge value={c} /><span>{c}</span><i>+{c - a}</i></button>
          ); })}
        </div>
      </Panel>
    </>
  );
}
