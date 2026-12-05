import { motion } from "motion/react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { Maison } from "../lib/data";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { Wordmark } from "../components/Brand";
import { Anneau, ArchReveal, Cachet, Cartouche, Compteur, Couronne, Filet, Jauge, Monogramme, Picto, Rideau, Toile, monogramOf, type PictoName } from "../design";
import { satisfaction } from "../screens/maison-lib";
import { boutiquesOf, collabsOf, eur, quizCurve, skillsOf, useMS } from "./state";

/* Mode présentation pour le comité de direction : plein écran, flèches du clavier, notes de l'oratrice. */

export function Presentation({ m }: { m: Maison }) {
  const { log, notify } = useStore();
  const s = useMS(m);
  const [i, setI] = useState(0);
  const [notes, setNotes] = useState(false);
  const B = boutiquesOf(m, m.participants);
  const C = collabsOf(m, m.participants, B);
  const conf = m.participants.filter((p) => p.status === "confirme");
  const pres = m.participants.length ? (conf.length / m.participants.length) * 100 : 0;
  const sat = conf.length ? conf.reduce((a, p) => a + satisfaction(p.id), 0) / conf.length : 4.7;
  const curve = quizCurve(m);
  const invest = s.pos.reduce((a, p) => a + p.amount, 0);
  const gain = (conf.length + 46) * s.roi.ventes * 12 * s.roi.panier * (s.roi.hausse / 100) * 0.15;
  const teams = B.map((b) => { const k = skillsOf(m, b.name); return { n: b.name, a: Math.round(k.reduce((z, x) => z + x.before, 0) / k.length), c: Math.round(k.reduce((z, x) => z + x.after, 0) / k.length) }; });

  const slides: { t: string; p: PictoName; note: string; body: ReactNode }[] = [
    { t: "", p: "couronne", note: "Remercier le comité. Rappeler l'ambition : une même culture dans toutes les boutiques.", body: (
      <div className="m3-p-title"><Couronne size={260}><Monogramme name={m.name} size={120} animate={false} /></Couronne><Cartouche tone="latte">Comité de direction</Cartouche><h1>La formation chez {m.name}</h1><p>Bilan et perspectives · avec Socrate Institute</p></div>) },
    { t: "L'année en chiffres", p: "graphe", note: "Insister sur le nombre de collaborateurs formés et la progression aux quiz.", body: (
      <div className="m3-p-nums"><div><b><Compteur to={conf.length + 46} /></b><span>collaborateurs formés</span></div><div><b><Compteur to={B.length} /></b><span>boutiques</span></div><div><b><Compteur to={curve[curve.length - 1].value - curve[0].value} prefix="+" /></b><span>points aux quiz</span></div><div><b><Compteur to={C.filter((c) => c.level === 3).length} /></b><span>ambassadeurs</span></div></div>) },
    { t: "Présence et satisfaction", p: "etoile", note: "La présence confirmée et la note moyenne parlent d'elles-mêmes.", body: (
      <div className="m3-p-rings"><div><Anneau value={pres} size={220} label="Présence" /><span>Présence</span></div><div><Anneau value={(sat / 5) * 100} size={220} label="Satisfaction" tone="latte"><Compteur to={sat} decimals={1} suffix=" / 5" /></Anneau><span>Satisfaction</span></div></div>) },
    { t: "La progression aux quiz", p: "quiz", note: "Du diagnostic au rappel à trente jours : la connaissance reste.", body: (
      <div className="m3-p-bars">{curve.map((c, k) => <div key={c.label}><motion.i initial={{ height: 0 }} animate={{ height: c.value * 2.6 }} transition={{ delay: 0.3 + k * 0.12, duration: 1 }} /><b>{c.value}</b><span>{c.label}</span></div>)}</div>) },
    { t: "Les compétences, équipe par équipe", p: "boussole", note: "Montrer l'écart avant / après sur chaque équipe.", body: (
      <div className="m3-p-teams">{teams.map((t) => <div key={t.n}><span>{t.n}</span><Jauge value={t.c} /><b>{t.a} → {t.c}</b></div>)}</div>) },
    { t: "Le retour sur investissement", p: "diamant", note: "Hypothèse prudente : 15 % de la hausse attribuée à la formation.", body: (
      <div className="m3-p-nums"><div><b>{eur(invest)}</b><span>investis</span></div><div><b>{eur(gain)}</b><span>de chiffre d'affaires additionnel estimé</span></div><div><b>{invest ? (gain / invest).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) : "—"} ×</b><span>chaque euro investi</span></div></div>) },
    { t: "La suite", p: "plume", note: "Demander la validation du projet en attente.", body: (
      <ul className="m3-p-next">{s.projects.map((p) => <li key={p.id}><Picto name="plume" size={30} /><span><b>{p.title}</b>{p.brief.periode} · {p.brief.effectif} participants · {eur(p.total)} HT · {p.status === "transmis" ? "validé" : p.status === "refuse" ? "à revoir" : "en validation"}</span></li>)}{s.bookings.filter((b) => b.status === "confirme").slice(0, 3).map((b) => <li key={b.id}><Picto name="agenda" size={30} /><span><b>{new Date(b.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</b>{b.theme}</span></li>)}</ul>) },
    { t: "", p: "sceau", note: "Remercier. Laisser la parole.", body: (
      <div className="m3-p-title"><Cachet initials={monogramOf(m.name)} text={`${m.name.toUpperCase()} · SOCRATE INSTITUTE · MERCI · `} size={240} tone="latte" spin /><h1>Merci</h1><Wordmark width={160} /></div>) },
  ];
  const n = slides.length;
  const next = useCallback(() => setI((x) => Math.min(n - 1, x + 1)), [n]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);
  const quit = () => { if (document.fullscreenElement) document.exitFullscreen?.(); go("maison", "rapport"); };
  useEffect(() => {
    log("admin", `${m.name} présente son bilan formation en comité de direction`, "#admin-maisons");
    const k = (e: KeyboardEvent) => {
      if (["ArrowRight", " ", "PageDown"].includes(e.key)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "PageUp"].includes(e.key)) prev();
      else if (e.key.toLowerCase() === "n") setNotes((v) => !v);
      else if (e.key.toLowerCase() === "f") document.documentElement.requestFullscreen?.().catch(() => {});
      else if (e.key === "Escape" && !document.fullscreenElement) go("maison", "rapport");
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);
  const S = slides[i];
  return (
    <div className="m3-pres-mode" onClick={(e) => { if ((e.target as HTMLElement).closest("button")) return; next(); }}>
      <Toile opacity={0.05} />
      <Rideau k={String(i)} />
      <header className="m3-p-top">
        <Monogramme name={m.name} size={36} animate={false} />
        <span>{m.name} · comité de direction</span>
        <span className="m3-p-ctl">
          <button onClick={() => setNotes(!notes)}>Notes (N)</button>
          <button onClick={() => { document.documentElement.requestFullscreen?.().catch(() => {}); notify("Plein écran : flèches pour avancer, Échap pour sortir"); }}>Plein écran (F)</button>
          <button onClick={quit}>Quitter</button>
        </span>
      </header>
      <ArchReveal k={String(i)} className="m3-p-slide">
        {S.t && <div className="m3-p-h"><Picto name={S.p} size={44} draw /><h2>{S.t}</h2><Filet kind="losange" width={240} /></div>}
        {S.body}
      </ArchReveal>
      <footer className="m3-p-foot">
        <button onClick={prev} disabled={i === 0} aria-label="Précédente"><Picto name="fleche" size={22} className="flip" /></button>
        <div className="m3-p-dots">{slides.map((_, k) => <button key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Diapositive ${k + 1}`} />)}</div>
        <span>{i + 1} / {n}</span>
        <button onClick={next} disabled={i === n - 1} aria-label="Suivante"><Picto name="fleche" size={22} /></button>
      </footer>
      {notes && <aside className="m3-p-notes"><b>Notes</b><p>{S.note}</p></aside>}
    </div>
  );
}
