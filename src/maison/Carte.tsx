import { motion } from "motion/react";
import { useState } from "react";
import type { Maison } from "../lib/data";
import { useStore } from "../lib/store";
import { Jauge, Monogramme, Picto, Toile, Compteur } from "../design";
import { MHead, Panel, Btn } from "./ui";
import { boutiquesOf, editMS, uid, type Boutique } from "./state";

/* La carte des boutiques et des équipes formées : un plan de Paris gravé, puis une rose des vents pour le monde. */

export function Carte({ m }: { m: Maison }) {
  const { notify, log } = useStore();
  const B = boutiquesOf(m, m.participants);
  const [mode, setMode] = useState<"paris" | "monde">("paris");
  const [sel, setSel] = useState<string>(B[0]?.name ?? "");
  const b = B.find((x) => x.name === sel) ?? B[0];
  const tot = B.reduce((a, x) => a + x.staff, 0), tr = B.reduce((a, x) => a + Math.min(x.staff, x.trained), 0);
  const team = m.participants.filter((p) => p.boutique === b?.name);
  const ask = () => {
    if (!b) return;
    editMS(m, (s) => ({ ...s, msgs: [...s.msgs, { id: uid("g"), at: Date.now(), from: "maison", author: m.contact.name, text: `Nous souhaitons organiser une session pour l'équipe de ${b.name} (${b.staff - Math.min(b.staff, b.trained)} personnes restent à former).` }] }));
    log("admin", `${m.name} demande une session pour la boutique ${b.name}`, "#admin-maisons");
    notify(`Demande envoyée à Socrate pour ${b.name}`);
  };
  return (
    <>
      <MHead eyebrow={`${B.length} boutiques · ${tr} collaborateurs formés sur ${tot}`} title="La carte" picto="epingle">
        <div className="m3-seg">
          <button className={mode === "paris" ? "on" : ""} onClick={() => setMode("paris")}>Paris</button>
          <button className={mode === "monde" ? "on" : ""} onClick={() => setMode("monde")}>Le monde</button>
        </div>
      </MHead>
      <div className="m3-map-wrap">
        <div className="m3-map">
          <Toile opacity={0.05} />
          {mode === "paris" ? <Paris B={B.filter((x) => x.paris)} sel={sel} onSel={setSel} /> : <Monde m={m} B={B.filter((x) => !x.paris)} sel={sel} onSel={setSel} />}
        </div>
        {b && (
          <Panel className="m3-map-side" title={b.name} picto={b.paris ? "maison" : "boussole"}>
            <div className="m3-cover">
              <b><Compteur key={b.name} to={Math.round((Math.min(b.staff, b.trained) / b.staff) * 100)} suffix=" %" /></b>
              <span>de l'équipe formée</span>
            </div>
            <Jauge key={b.name} value={Math.min(b.staff, b.trained)} max={b.staff} />
            <p className="muted small">{Math.min(b.staff, b.trained)} formés · {b.staff} collaborateurs{b.km ? ` · à ${b.km.toLocaleString("fr-FR")} km de Paris` : ""}</p>
            {team.length > 0 && <ul className="m3-mini-team">{team.map((p) => <li key={p.id}><span className="m3-pres-a">{p.first[0]}{p.last[0]}</span>{p.first} {p.last}<small>{p.role}</small></li>)}</ul>}
            <Btn picto="agenda" onClick={ask}>Demander une session ici</Btn>
          </Panel>
        )}
      </div>
      <div className="m3-btq-list">
        {B.map((x) => (
          <button key={x.name} className={"m3-btq" + (x.name === sel ? " on" : "")} onClick={() => { setSel(x.name); setMode(x.paris ? "paris" : "monde"); }}>
            <b>{x.name}</b><Jauge value={Math.min(x.staff, x.trained)} max={x.staff} tone={x.paris ? "ink" : "latte"} /><small>{Math.min(x.staff, x.trained)}/{x.staff}</small>
          </button>
        ))}
      </div>
    </>
  );
}

function Pin({ b, on, onSel, x, y }: { b: Boutique; on: boolean; onSel: () => void; x: number; y: number }) {
  const r = 9 + b.staff * 0.5, c = 2 * Math.PI * r, k = Math.min(1, b.trained / b.staff);
  return (
    <g className={"m3-pin" + (on ? " on" : "")} onClick={onSel} role="button" tabIndex={0} aria-label={b.name} onKeyDown={(e) => e.key === "Enter" && onSel()}>
      <circle cx={x} cy={y} r={r} className="m3-pin-bg" />
      <motion.circle cx={x} cy={y} r={r} className="m3-pin-arc" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - k) }} transition={{ duration: 1.4, delay: 0.4 }} transform={`rotate(-90 ${x} ${y})`} />
      <path d={`M${x} ${y - 4}l4 4-4 4-4-4z`} className="m3-pin-d" />
      <text x={x} y={y + r + 14} textAnchor="middle" className="m3-pin-t">{b.name}</text>
    </g>
  );
}

function Paris({ B, sel, onSel }: { B: Boutique[]; sel: string; onSel: (n: string) => void }) {
  const draw = (d: number) => ({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 2.2, delay: d, ease: [0.65, 0, 0.35, 1] as const } });
  return (
    <svg viewBox="0 0 640 400" className="m3-map-svg" role="img" aria-label="Plan de Paris des boutiques">
      <motion.ellipse cx="330" cy="205" rx="290" ry="172" className="m3-periph" {...draw(0)} />
      <motion.ellipse cx="330" cy="205" rx="282" ry="165" className="m3-periph thin" {...draw(0.2)} />
      <motion.path d="M30 238C110 205 170 170 240 205S350 262 410 232S520 168 620 200" className="m3-seine" {...draw(0.3)} />
      <motion.path d="M30 250C110 217 170 182 240 217S350 274 410 244S520 180 620 212" className="m3-seine" {...draw(0.4)} />
      <ellipse cx="392" cy="240" rx="18" ry="5" className="m3-ile" transform="rotate(-18 392 240)" />
      <ellipse cx="420" cy="232" rx="10" ry="4" className="m3-ile" transform="rotate(-18 420 232)" />
      {["M232 150L300 176", "M232 150L188 96", "M232 150L260 96", "M232 150L150 160", "M232 150L200 210", "M300 176L330 168L372 178L430 210", "M330 168L352 132L390 90", "M300 176L340 250L360 330", "M430 210L500 150", "M430 210L520 270"].map((d, i) => (
        <motion.path key={i} d={d} className="m3-street" {...draw(0.6 + i * 0.05)} />
      ))}
      <circle cx="232" cy="150" r="7" className="m3-etoile" />
      <text x="222" y="132" className="m3-place" textAnchor="end">Étoile</text>
      <text x="300" y="196" className="m3-place">Concorde</text>
      <text x="560" y="190" className="m3-place">Seine</text>
      <g transform="translate(570 340)" className="m3-rose">
        <circle r="22" /><path d="M0-30L5 0 0 30-5 0z" /><path d="M-30 0L0 5 30 0 0-5z" opacity="0.5" /><text y="-36" textAnchor="middle">N</text>
      </g>
      <g transform="translate(40 370)" className="m3-scale"><path d="M0 0h80M0-4v8M40-3v6M80-4v8" /><text x="0" y="-8">0</text><text x="76" y="-8">1 km</text></g>
      {B.map((b) => <Pin key={b.name} b={b} x={b.x} y={b.y} on={b.name === sel} onSel={() => onSel(b.name)} />)}
    </svg>
  );
}

function Monde({ m, B, sel, onSel }: { m: Maison; B: Boutique[]; sel: string; onSel: (n: string) => void }) {
  const cx = 320, cy = 200, rad = (km: number) => 50 + (Math.log10(km) - 2.4) * 95;
  return (
    <svg viewBox="0 0 640 400" className="m3-map-svg" role="img" aria-label="Rose des vents des boutiques dans le monde">
      {[500, 2000, 10000].map((k, i) => (
        <g key={k}>
          <motion.circle cx={cx} cy={cy} r={rad(k)} className="m3-periph thin" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, delay: i * 0.2 }} />
          <text x={cx + 4} y={cy - rad(k) - 4} className="m3-place">{k.toLocaleString("fr-FR")} km</text>
        </g>
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i * 22.5 * Math.PI) / 180, r1 = i % 4 ? 186 : 196;
        return <line key={i} x1={cx + 34 * Math.sin(a)} y1={cy - 34 * Math.cos(a)} x2={cx + r1 * Math.sin(a)} y2={cy - r1 * Math.cos(a)} className="m3-street" />;
      })}
      {["N", "E", "S", "O"].map((l, i) => <text key={l} x={cx + 206 * Math.sin((i * Math.PI) / 2)} y={cy - 206 * Math.cos((i * Math.PI) / 2) + 4} textAnchor="middle" className="m3-cardinal">{l}</text>)}
      <foreignObject x={cx - 26} y={cy - 30} width="52" height="61"><Monogramme name={m.name} size={52} animate={false} /></foreignObject>
      {B.map((b) => {
        const a = ((b.bearing ?? 0) * Math.PI) / 180, r = rad(b.km ?? 1000);
        const x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
        return (
          <g key={b.name}>
            <motion.line x1={cx} y1={cy} x2={x} y2={y} className="m3-route" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, delay: 0.5 }} />
            <Pin b={b} x={x} y={y} on={b.name === sel} onSel={() => onSel(b.name)} />
          </g>
        );
      })}
      <g className="m3-legend" transform="translate(16 380)"><text>Distance en échelle logarithmique · cap depuis Paris</text></g>
    </svg>
  );
}
