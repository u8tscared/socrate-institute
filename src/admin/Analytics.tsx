import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Lettrine } from "../components/Brand";
import { Glyph } from "../components/Illus";
import { PageHead } from "../components/Shell";
import { Button, Reveal, Tag, ease } from "../components/UI";
import { CATALOGUE } from "../lib/content";
import { CLIENTS, clientName, total } from "../lib/office";
import { useStore } from "../lib/store";
import { TODAY, csv, download } from "../screens/admin-connect";
import { CITIES, fr } from "./data";
import { Page } from "./print";
import { phase, useAdmin, usePeople, useSignedCheck } from "./state";
import { Bar, Money, Seg, fmtEur, showPrint } from "./ui";

/* Analytics : la qualité (NPS, présence, progression) et l'activité (CA, villes), lues dans les données vivantes. */

const npsOf = (a: number[]) => (a.length ? Math.round(((a.filter((x) => x >= 9).length - a.filter((x) => x <= 6).length) / a.length) * 100) : null);
const offerTitle = (id: string) => CATALOGUE.find((o) => o.id === id)?.title.replace(/\s*\(.*\)/, "") ?? id;

export function useAnalytics() {
  const { bills } = useStore();
  const { trainings, clock } = useAdmin();
  const people = usePeople();
  const signed = useSignedCheck();
  return useMemo(() => {
    const done = trainings.filter((t) => phase(t, clock) !== "avenir");
    const byOffer = new Map<string, { nps: number[]; pre: number[]; post: number[]; sessions: number; pres: [number, number] }>();
    done.forEach((t) => {
      const k = offerTitle(t.offerId);
      const e = byOffer.get(k) ?? { nps: [], pre: [], post: [], sessions: 0, pres: [0, 0] };
      e.nps.push(...t.nps); e.sessions++;
      t.quiz.filter((q) => q.post).forEach((q) => { e.pre.push(q.pre); e.post.push(q.post); });
      const ps = people(t);
      const nd = phase(t, clock) === "encours" ? Math.max(1, Math.round((new Date(clock).getTime() - new Date(t.start).getTime()) / 864e5) + 1) : t.days;
      ps.forEach((p) => { for (let d = 0; d < nd; d++) { e.pres[1]++; if (signed(t, p, d)) e.pres[0]++; } });
      byOffer.set(k, e);
    });
    const offers = [...byOffer.entries()].map(([k, e]) => ({ k, ...e, npsV: npsOf(e.nps), preA: e.pre.length ? Math.round(e.pre.reduce((a, b) => a + b, 0) / e.pre.length) : 0, postA: e.post.length ? Math.round(e.post.reduce((a, b) => a + b, 0) / e.post.length) : 0, presV: e.pres[1] ? Math.round((e.pres[0] / e.pres[1]) * 100) : 0 }));
    const presSessions = done.map((t) => { const ps = people(t); let a = 0, b = 0; const nd = phase(t, clock) === "encours" ? Math.round((new Date(clock).getTime() - new Date(t.start).getTime()) / 864e5) + 1 : t.days; ps.forEach((p) => { for (let d = 0; d < nd; d++) { b++; if (signed(t, p, d)) a++; } }); return { t, v: b ? Math.round((a / b) * 100) : 0 }; });
    const billed = bills.filter((b) => b.kind !== "devis" && b.state !== "brouillon" && b.state !== "refuse");
    const byMaison = new Map<string, number>();
    billed.forEach((b) => byMaison.set(b.client, (byMaison.get(b.client) ?? 0) + total(b)));
    const signedQuotes = bills.filter((b) => b.kind === "devis" && b.state === "signe");
    const byOfferCa = new Map<string, number>();
    [...billed, ...signedQuotes.filter((d) => !billed.some((x) => x.from === d.num))].forEach((b) => { const k = b.title.split(" · ")[0].replace(/\s*\(.*\)/, ""); byOfferCa.set(k, (byOfferCa.get(k) ?? 0) + total(b)); });
    const allNps = done.flatMap((t) => t.nps);
    const allQ = done.flatMap((t) => t.quiz.filter((q) => q.post));
    const cities = Object.keys(CITIES).map((c) => {
      const ts = trainings.filter((t) => t.city === c);
      const ca = billed.filter((b) => CLIENTS.find((x) => x.id === b.client)?.city === c).reduce((s, b) => s + total(b), 0);
      return { c, ts, ca, people: ts.reduce((s, t) => s + people(t).length, 0) };
    }).filter((x) => x.ts.length || x.ca);
    return {
      offers, presSessions,
      maisons: [...byMaison.entries()].map(([k, v]) => ({ k: clientName(k), v })).sort((a, b) => b.v - a.v),
      offerCa: [...byOfferCa.entries()].map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v),
      ca: [...byMaison.values()].reduce((a, b) => a + b, 0),
      nps: npsOf(allNps), npsN: allNps.length,
      pres: presSessions.length ? Math.round(presSessions.reduce((s, x) => s + x.v, 0) / presSessions.length) : 0,
      gain: allQ.length ? Math.round(allQ.reduce((s, q) => s + q.post - q.pre, 0) / allQ.length) : 0,
      cities, trained: done.reduce((s, t) => s + people(t).length, 0),
    };
  }, [bills, trainings, clock, people, signed]);
}

/* Carte : projection simple, contours dessinés au trait. */
const LON0 = -10.5, LAT0 = 59, K = 26;
const P = (lon: number, lat: number) => [(lon - LON0) * K * 0.72, (LAT0 - lat) * K] as const;
const path = (pts: number[][]) => "M" + pts.map(([lo, la]) => P(lo, la).map((v) => v.toFixed(1)).join(" ")).join("L") + "Z";
const FR = [[-1.8, 43.4], [-1.4, 46.2], [-2.2, 47.1], [-4.7, 48], [-4.5, 48.6], [-1.6, 48.7], [-1.9, 49.7], [0.2, 49.5], [1.6, 50.9], [2.5, 51.1], [4.2, 49.9], [5.9, 49.5], [8.2, 49], [7.6, 47.6], [6, 46.2], [7, 45.9], [6.6, 45.1], [7.6, 43.8], [6.2, 43.1], [4.6, 43.4], [3.1, 43.1], [3.1, 42.4], [1.7, 42.5], [-0.3, 42.8]];
const ES = [[-1.8, 43.4], [-4.5, 43.4], [-8, 43.7], [-9.3, 43], [-8.8, 41.9], [-8.9, 40.2], [-9.5, 38.7], [-8.8, 37], [-7.4, 37.2], [-6.3, 36.8], [-5.6, 36], [-4.4, 36.7], [-2.1, 36.8], [-0.7, 37.6], [0.2, 38.8], [-0.3, 39.5], [0.9, 41], [3.2, 41.9], [3.1, 42.4], [1.7, 42.5], [-0.3, 42.8]];
const GB = [[-5.7, 50], [-3.4, 50.6], [1.4, 51.2], [1.7, 52.7], [0.3, 53.4], [-0.2, 54.1], [-1.6, 55.6], [-2.1, 56], [-3.4, 57.7], [-5, 58.6], [-6.2, 56.9], [-5.6, 55.4], [-4.8, 54.8], [-3.2, 54.9], [-3, 53.9], [-3.1, 53.3], [-4.6, 53.3], [-4.2, 52.3], [-5.3, 51.8], [-3, 51.6], [-4.3, 51.2]];
const IT = [[7.6, 43.8], [8.8, 44.4], [10.2, 43.9], [11, 42.5], [12.5, 41.6], [14, 40.8], [15.6, 40.1], [15.7, 38.2], [16.6, 38.9], [17.1, 39.4], [18.5, 40.1], [16.9, 41.1], [15.9, 41.9], [14.2, 42.4], [13.6, 43.6], [12.3, 44.5], [12.4, 45.4], [13.7, 45.7], [13.7, 46.5], [10.4, 46.9], [8.4, 46.3], [7, 45.9], [6.6, 45.1]];
const CH = [[6, 46.2], [7, 45.9], [8.4, 46.3], [10.4, 46.9], [9.6, 47.5], [7.6, 47.6]];

function CityMap({ cities, sel, onSel }: { cities: ReturnType<typeof useAnalytics>["cities"]; sel: string; onSel: (c: string) => void }) {
  const [w, h] = P(19, 35.5);
  const max = Math.max(1, ...cities.map((c) => c.ts.length));
  return (
    <svg viewBox={`0 0 ${w.toFixed(0)} ${h.toFixed(0)}`} className="ad-map" role="img" aria-label="Carte des villes de formation">
      {Array.from({ length: 6 }, (_, i) => 36 + i * 4).map((la) => <path key={"la" + la} d={`M0 ${P(0, la)[1]}H${w}`} className="grat" />)}
      {Array.from({ length: 7 }, (_, i) => -10 + i * 4).map((lo) => <path key={"lo" + lo} d={`M${P(lo, 0)[0]} 0V${h}`} className="grat" />)}
      {[GB, FR, ES, IT].map((pts, i) => <motion.path key={i} d={path(pts)} className="land" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.2, delay: i * 0.15, ease }} />)}
      <path d={"M" + CH.map(([lo, la]) => P(lo, la).join(" ")).join("L")} className="land thin" />
      {cities.map((c, i) => {
        const g = CITIES[c.c];
        const [x, y] = P(g.lon, g.lat);
        const r = 6 + (c.ts.length / max) * 14;
        return (
          <g key={c.c} className={"city" + (sel === c.c ? " on" : "")} onClick={() => onSel(c.c)} role="button" tabIndex={0} aria-label={`${c.c} : ${c.ts.length} sessions`} onKeyDown={(e) => e.key === "Enter" && onSel(c.c)}>
            <motion.circle cx={x} cy={y} initial={{ r: 0 }} whileInView={{ r }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.8 + i * 0.1, ease }} className="halo" />
            <circle cx={x} cy={y} r={2.6} className="dot" />
            <text x={x + r + 4} y={y + 4}>{c.c}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Analytics() {
  const a = useAnalytics();
  const { log, notify } = useStore();
  const [sel, setSel] = useState("Paris");
  const [caBy, setCaBy] = useState<"maison" | "offre">("maison");
  const ca = caBy === "maison" ? a.maisons : a.offerCa;
  const caMax = Math.max(1, ...ca.map((x) => x.v));
  const city = a.cities.find((c) => c.c === sel);
  const exportCsv = () => {
    const rows: (string | number)[][] = [["Indicateur", "Clé", "Valeur"]];
    a.offers.forEach((o) => rows.push(["NPS", o.k, o.npsV ?? ""], ["Présence %", o.k, o.presV], ["Quiz avant", o.k, o.preA], ["Quiz après", o.k, o.postA]));
    a.maisons.forEach((m) => rows.push(["CA HT par Maison", m.k, Math.round(m.v)]));
    a.offerCa.forEach((m) => rows.push(["CA HT par offre", m.k, Math.round(m.v)]));
    a.cities.forEach((c) => rows.push(["Sessions par ville", c.c, c.ts.length]));
    download(`socrate-analytics-${TODAY}.csv`, csv(rows));
    log("admin", "Rapport analytics exporté (CSV)", "#admin-analytics");
    notify("Analytics exportées en CSV.");
  };
  const report = () => showPrint("Rapport d'activité", (
    <Page kind="Rapport d'activité">
      <div className="ad-doc-title"><div><div className="eyebrow">Qualité et activité · {fr(TODAY, { day: "numeric", month: "long", year: "numeric" })}</div><h1><Lettrine>Rapport</Lettrine></h1><p>NPS {a.nps ?? "—"} · présence {a.pres} % · progression quiz +{a.gain} points · {a.trained} personnes formées</p></div></div>
      <table className="ad-doc-table"><thead><tr><th>Formation</th><th>Sessions</th><th>NPS</th><th>Présence</th><th>Quiz avant → après</th></tr></thead>
        <tbody>{a.offers.map((o) => <tr key={o.k}><td><b>{o.k}</b></td><td>{o.sessions}</td><td>{o.npsV ?? "—"}</td><td>{o.presV} %</td><td>{o.preA} → {o.postA}</td></tr>)}</tbody></table>
      <h3 style={{ marginTop: 20 }}>Chiffre d'affaires HT par Maison</h3>
      <table className="ad-doc-table"><tbody>{a.maisons.map((m) => <tr key={m.k}><td>{m.k}</td><td className="t">{fmtEur(m.v)}</td></tr>)}</tbody></table>
    </Page>
  ));
  return (
    <>
      <PageHead eyebrow="Qualité et activité, en direct" title={<Lettrine>Analytics</Lettrine>}>
        <Button variant="ghost" onClick={report} icon={<Glyph.documents />}>Rapport PDF</Button>
        <Button onClick={exportCsv} icon={<Glyph.upload />}>Exporter CSV</Button>
      </PageHead>
      <div className="kpis">
        <div className="kpi latte"><span>CA facturé HT</span><b><Money v={a.ca} k /></b></div>
        <div className="kpi"><span>NPS global</span><b>{a.nps === null ? "—" : (a.nps > 0 ? "+" : "") + a.nps}</b></div>
        <div className="kpi"><span>Présence</span><b>{a.pres} %</b></div>
        <div className="kpi"><span>Progression quiz</span><b>+{a.gain} pts</b></div>
      </div>
      <div className="grid-2">
        <Reveal className="card">
          <div className="section-head"><h2>NPS par formation</h2><span className="muted small">{a.npsN} réponses</span></div>
          <div className="ad-hbars">
            {a.offers.filter((o) => o.npsV !== null).map((o, i) => (
              <div key={o.k} className="ad-hbar"><span>{o.k}</span><span className="ad-nps-track"><i className="zero" /><motion.i className="v" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.07, ease }} style={{ left: (o.npsV! < 0 ? 50 + o.npsV! / 2 : 50) + "%", width: Math.abs(o.npsV!) / 2 + "%" }} /></span><b>{o.npsV! > 0 ? "+" : ""}{o.npsV}</b></div>
            ))}
          </div>
          <p className="muted small">De -100 à +100 : promoteurs (9-10) moins détracteurs (0-6).</p>
        </Reveal>
        <Reveal className="card" delay={0.08}>
          <div className="section-head"><h2>Quiz avant / après</h2><span className="muted small">score moyen sur 100</span></div>
          <div className="ad-dumbs">
            {a.offers.filter((o) => o.postA).map((o, i) => (
              <div key={o.k} className="ad-dumb-row"><span>{o.k}</span>
                <span className="ad-dumb-track"><span className="a" style={{ left: o.preA + "%" }} /><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 + i * 0.08, ease }} style={{ left: o.preA + "%", width: o.postA - o.preA + "%" }} /><span className="b" style={{ left: o.postA + "%" }} /></span>
                <b>{o.preA} → {o.postA}</b></div>
            ))}
          </div>
          <div className="ad-legend"><span><i className="a" /> avant</span><span><i className="b" /> après</span></div>
        </Reveal>
      </div>
      <div className="grid-2 section">
        <Reveal className="card">
          <div className="section-head"><h2>Présence par session</h2></div>
          <div className="ad-hbars">
            {a.presSessions.map((s, i) => <div key={s.t.id} className="ad-hbar"><span><a href={"#admin-session-" + s.t.id}>{s.t.title}</a><em className="muted"> · {fr(s.t.start)}</em></span><Bar v={s.v} delay={i * 0.05} /><b>{s.v} %</b></div>)}
          </div>
        </Reveal>
        <Reveal className="card" delay={0.08}>
          <div className="section-head"><h2>Chiffre d'affaires</h2><Seg value={caBy} onChange={setCaBy} items={[{ id: "maison", label: "Par Maison" }, { id: "offre", label: "Par offre" }]} /></div>
          <div className="ad-hbars">
            {ca.map((m, i) => <div key={m.k} className="ad-hbar"><span>{m.k}</span><Bar v={m.v} max={caMax} delay={i * 0.05} /><b><Money v={m.v} k /></b></div>)}
          </div>
          <p className="muted small">Lu dans la facturation : factures, acomptes et avoirs émis{caBy === "offre" ? ", plus les devis signés non encore facturés" : ""}.</p>
        </Reveal>
      </div>
      <Reveal className="card section ad-mapcard">
        <div className="section-head"><h2>Où l'on forme</h2><span className="muted small">touchez une ville</span></div>
        <div className="ad-map-grid">
          <CityMap cities={a.cities} sel={sel} onSel={setSel} />
          <div className="ad-city">
            {city ? (
              <>
                <div className="eyebrow">{city.ts.length} session{city.ts.length > 1 ? "s" : ""} · {city.people} participants</div>
                <h3>{city.c}</h3>
                {city.ca > 0 && <p className="muted">CA facturé : <Money v={city.ca} /></p>}
                <ul>{city.ts.map((t) => <li key={t.id}><a href={"#admin-session-" + t.id}><b>{t.title}</b><span className="muted">{clientName(t.client)} · {fr(t.start)}</span></a></li>)}</ul>
              </>
            ) : <p className="muted">Choisissez une ville.</p>}
            <div className="row">{a.cities.map((c) => <button type="button" key={c.c} className={"chip" + (sel === c.c ? " on" : "")} onClick={() => setSel(c.c)}>{c.c} · {c.ts.length}</button>)}</div>
          </div>
        </div>
      </Reveal>
      <p className="muted small">Toutes les données de cette démo sont fictives. <Tag tone="neutral">Mode présentation</Tag> masque les montants.</p>
    </>
  );
}
