import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Lettrine, MaisonMark, Wordmark } from "../components/Brand";
import { Bag, Balance, Book, CalendarArch, Chandelier, Column, Glyph, Key, Laurel, Quill } from "../components/Illus";
import { TYPE_LABEL } from "../components/QuizKit";
import { Button, Modal, Reveal, Tabs, Tag, ease } from "../components/UI";
import { PageHead } from "../components/Shell";
import { CATALOGUE, CULTURE_LUXE, QUIZZES, type Offer } from "../lib/content";
import { go } from "../lib/router";
import { type Line } from "../lib/office";
import { useStore } from "../lib/store";
import { TODAY, csv, download, nextNum, relTime } from "./admin-connect";

/* Les outils de l'Institut : catalogue, propositions, contenus pédagogiques, conformité Qualiopi. */

const FAMILY_ILL: Record<string, (p: any) => any> = {
  "Culture luxe": Book, "Savoir-être": Key, Management: Column, Vente: Bag, "Sur-mesure": Quill, Expérience: Chandelier,
};
const FAMILIES = ["Tout", ...Object.keys(FAMILY_ILL)];
const days = (o: Offer) => { const m = o.duration.match(/(\d+)\s*(jour|journée)/i); return m ? +m[1] : /journée/i.test(o.duration) ? 1 : 1; };

/* ---------- Catalogue ---------- */
export function Catalogue() {
  const [fam, setFam] = useState("Tout");
  const [open, setOpen] = useState<Offer | null>(null);
  const list = CATALOGUE.filter((o) => fam === "Tout" || o.family === fam);
  return (
    <>
      <PageHead eyebrow={`Offre 2025-2026 · ${CATALOGUE.length} programmes`} title={<Lettrine>Le catalogue</Lettrine>}>
        <Button onClick={() => go("admin", "proposition")} icon={<Glyph.plus />}>Composer une proposition</Button>
      </PageHead>
      <div className="fam-tabs"><Tabs layoutId="fam" value={fam} onChange={setFam} items={FAMILIES.map((f) => ({ id: f, label: f }))} /></div>
      <motion.div className="offers" layout>
        <AnimatePresence mode="popLayout">
          {list.map((o) => {
            const Ill = FAMILY_ILL[o.family] ?? Book;
            return (
              <motion.button layout key={o.id} type="button" className="offer" onClick={() => setOpen(o)} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.5, ease }} whileHover={{ y: -6 }}>
                <span className="offer-arch"><Ill play={false} /></span>
                <span className="offer-fam">{o.family}</span>
                <b>{o.title}</b>
                <span className="muted">{o.pitch}</span>
                <span className="offer-foot"><span>{o.duration}</span><Glyph.arrow /></span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </motion.div>
      <Modal open={!!open} onClose={() => setOpen(null)} label="Programme">
        {open && (
          <div className="offer-detail">
            <div className="eyebrow">{open.family} · {open.duration} · {open.format}</div>
            <h2>{open.title}</h2>
            <p className="lead">{open.pitch}</p>
            <div className="two-lists">
              <div><div className="lbl">Objectifs</div><ul>{open.objectives.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div><div className="lbl">Modules</div><ol>{open.modules.map((x) => <li key={x}>{x}</li>)}</ol></div>
            </div>
            <p className="muted small">Public : {open.audience}</p>
            <div className="row end">
              <button type="button" className="link" onClick={() => setOpen(null)}>Fermer</button>
              <button type="button" className="link" onClick={() => { try { localStorage.setItem("socrate-admin-prog", "prog-" + open.id); } catch {} go("admin", "programmes"); }}>Programme minute par minute</button>
              <Button onClick={() => { try { localStorage.setItem("socrate-offer", open.id); } catch {} go("admin", "proposition"); }} icon={<Glyph.arrow />}>Proposer ce programme</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

/* ---------- Proposition : composer, chiffrer, envoyer ---------- */
const OPTIONS = [
  { id: "kit", label: "Kit e-learning d'avant-session", price: 1900 },
  { id: "pres", label: "Présentations préparées par les participants", price: 0 },
  { id: "visite", label: "Visite ou expérience sur site", price: 2400 },
  { id: "fiche", label: "Fiches mémo aux couleurs de la Maison", price: 900 },
  { id: "en", label: "Animation en anglais", price: 0, pct: 0.1 },
];
const DAY_RATE = 4600, EXTRA_SEAT = 240;
const eur = (n: number) => Math.round(n).toLocaleString("fr-FR") + " €";

export function Proposition() {
  const st = useStore();
  const [mid, setMid] = useState(st.maisons[1]?.id ?? st.maisons[0].id);
  const [oid, setOid] = useState(() => { try { return localStorage.getItem("socrate-offer") || "culture-luxe"; } catch { return "culture-luxe"; } });
  const offer = CATALOGUE.find((o) => o.id === oid) ?? CATALOGUE[0];
  const [d, setD] = useState(days(offer));
  const [seats, setSeats] = useState(12);
  const [opts, setOpts] = useState<string[]>(["pres", "fiche"]);
  const [sent, setSent] = useState<string | null>(null);
  useEffect(() => setD(days(offer)), [offer]);
  const m = st.maison(mid);
  const lines = useMemo(() => {
    const l = [{ t: `${offer.title} · ${d} jour${d > 1 ? "s" : ""} d'animation`, v: d * DAY_RATE }];
    if (seats > 12) l.push({ t: `${seats - 12} participants au-delà de 12`, v: (seats - 12) * EXTRA_SEAT * d });
    l.push({ t: "Ingénierie pédagogique et adaptation à la Maison", v: 1200 });
    OPTIONS.filter((o) => opts.includes(o.id) && o.price).forEach((o) => l.push({ t: o.label, v: o.price }));
    const sub = l.reduce((a, b) => a + b.v, 0);
    if (opts.includes("en")) l.push({ t: "Animation en anglais (+10 %)", v: sub * 0.1 });
    return l;
  }, [offer, d, seats, opts]);
  const ht = lines.reduce((a, b) => a + b.v, 0);
  const ref = sent ?? nextNum(st.bills, "D");
  const send = () => {
    const num = nextNum(st.bills, "D");
    const bl: Line[] = [{ label: `${offer.title}, ${d} jour${d > 1 ? "s" : ""} d'animation`, qty: d, unit: "jour", price: DAY_RATE }];
    if (seats > 12) bl.push({ label: "Participants au-delà de 12", qty: (seats - 12) * d, unit: "pers. × jour", price: EXTRA_SEAT });
    bl.push({ label: "Ingénierie pédagogique et adaptation à la Maison", qty: 1, unit: "forfait", price: 1200 });
    OPTIONS.filter((o) => opts.includes(o.id) && o.price).forEach((o) => bl.push({ label: o.label, qty: 1, unit: "forfait", price: o.price }));
    if (opts.includes("en")) bl.push({ label: "Animation en anglais (+10 %)", qty: 1, unit: "forfait", price: Math.round(lines.slice(0, -1).reduce((a, b) => a + b.v, 0) * 0.1) });
    st.addBill({ kind: "devis", num, client: m.id, title: offer.title, date: TODAY, state: "envoye", lines: bl });
    st.addDoc(m.id, { kind: "devis", title: `Proposition ${offer.title}`, ref: `Devis n° ${num}`, date: "Envoyée à l'instant", amount: eur(ht) + " HT", state: "a-signer" },
      { title: offer.title, days: d, seats });
    st.log("maison", `Proposition ${offer.title} (${num}, ${eur(ht)} HT) envoyée à ${m.name}`, "#admin-pipeline");
    st.notify(`Proposition envoyée à ${m.name}. Le devis ${num} est en facturation.`);
    setSent(num);
  };
  return (
    <>
      <PageHead eyebrow="Composer, chiffrer, envoyer" title={<Lettrine>Nouvelle proposition</Lettrine>} />
      <div className="builder">
        <div className="builder-form card">
          <label className="b-field"><span className="lbl">Pour la Maison</span>
            <select value={mid} onChange={(e) => { setMid(e.target.value); setSent(null); }}>{st.maisons.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label className="b-field"><span className="lbl">Programme</span>
            <select value={oid} onChange={(e) => { setOid(e.target.value); setSent(null); }}>{CATALOGUE.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
          <div className="b-field"><span className="lbl">Journées</span>
            <div className="stepper"><button type="button" onClick={() => setD(Math.max(1, d - 1))}>−</button><motion.b key={d} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{d}</motion.b><button type="button" onClick={() => setD(Math.min(6, d + 1))}>+</button></div></div>
          <div className="b-field"><span className="lbl">Participants · {seats}</span>
            <input type="range" min={4} max={24} value={seats} onChange={(e) => setSeats(+e.target.value)} className="range" aria-label="Nombre de participants" /></div>
          <div className="b-field"><span className="lbl">Options</span>
            <div className="opts">{OPTIONS.map((o) => {
              const on = opts.includes(o.id);
              return <button key={o.id} type="button" className={"opt" + (on ? " on" : "")} aria-pressed={on} onClick={() => setOpts((x) => (on ? x.filter((y) => y !== o.id) : [...x, o.id]))}>
                <span className="opt-box">{on && <Glyph.check />}</span><span>{o.label}</span><em>{o.price ? "+" + eur(o.price) : o.pct ? "+10 %" : "inclus"}</em></button>;
            })}</div></div>
          <p className="muted small">Tarifs fictifs pour la démonstration.</p>
        </div>

        <motion.div className="proposal" layout>
          <div className="prop-head">
            <Wordmark width={96} />
            <span className="prop-ref">{ref}</span>
          </div>
          <div className="prop-for"><span className="cover-x">pour</span><MaisonMark maison={m} size="md" /></div>
          <AnimatePresence mode="wait">
            <motion.div key={offer.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
              <div className="eyebrow">{offer.family} · {d} jour{d > 1 ? "s" : ""} · {seats} participants</div>
              <h2 className="prop-title"><Lettrine>{offer.title}</Lettrine></h2>
              <p className="muted">{offer.pitch}</p>
              <div className="prop-cols">
                <div><div className="lbl">Ce que vos équipes emporteront</div><ul>{offer.objectives.slice(0, 4).map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div><div className="lbl">Le déroulé</div><ol>{offer.modules.slice(0, 5).map((x) => <li key={x}>{x}</li>)}</ol></div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="prop-table">
            <AnimatePresence initial={false}>
              {lines.map((l) => (
                <motion.div key={l.t} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease }}>
                  <span>{l.t}</span><b>{eur(l.v)}</b>
                </motion.div>
              ))}
            </AnimatePresence>
            <div className="prop-total"><span>Total HT</span><motion.b key={ht} initial={{ scale: 1.08 }} animate={{ scale: 1 }}>{eur(ht)}</motion.b></div>
            <div className="prop-ttc"><span>TVA 20 %</span><span>{eur(ht * 0.2)}</span><span>Total TTC</span><span>{eur(ht * 1.2)}</span></div>
          </div>
          <div className="prop-actions">
            {!sent ? (
              <Button onClick={send} icon={<Glyph.arrow />}>Envoyer à {m.name}</Button>
            ) : (
              <motion.div className="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <span className="sent-seal"><Glyph.check /></span>
                <div><b>Envoyée.</b> {m.contact.name} la retrouve dans son espace, prête à signer.</div>
                <a className="link" href="#maison-documents" onClick={() => { try { localStorage.setItem("socrate-maison", m.id); } catch {} }}>Voir comme {m.name}</a>
                <a className="link" href="#admin-facturation">Voir le devis {sent}</a>
                <a className="link" href="#emails-proposition">Voir l'e-mail</a>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
}

/* ---------- Contenus : programmes et quiz ---------- */
export function Contents() {
  const [day, setDay] = useState("0");
  const d = CULTURE_LUXE.days[+day];
  return (
    <>
      <PageHead eyebrow="Ingénierie pédagogique" title={<Lettrine>Contenus</Lettrine>}>
        <Button variant="ghost" onClick={() => go("digital")} icon={<Glyph.arrow />}>Module e-learning</Button>
        <Button variant="ghost" onClick={() => go("live", QUIZZES[0].id)} icon={<Glyph.arrow />}>Projeter un quiz</Button>
        <Button onClick={() => go("pilote")} icon={<Glyph.arrow />}>Piloter en direct</Button>
      </PageHead>
      <Reveal className="section-head"><h2>La bibliothèque de quiz</h2><a className="link" href="#quiz">Vue participant</a></Reveal>
      <div className="qlib">
        {QUIZZES.map((q, i) => {
          const count: Record<string, number> = {};
          q.questions.forEach((x) => (count[x.type] = (count[x.type] || 0) + 1));
          return (
            <Reveal key={q.id} delay={i * 0.08} className="card qlib-card">
              <div className="eyebrow">{q.theme}</div>
              <h3>{q.title}</h3>
              <div className="qlib-bars">{Object.entries(count).map(([t, n]) => <div key={t}><span>{TYPE_LABEL[t as keyof typeof TYPE_LABEL]}</span><i style={{ width: n * 22 }} /><b>{n}</b></div>)}</div>
              <div className="row"><a className="link" href={"#quiz-" + q.id}>Jouer</a><a className="link" href={"#live-" + q.id}>Projeter</a></div>
            </Reveal>
          );
        })}
      </div>
      <div className="section">
        <div className="section-head"><h2>Programme Culture Luxe</h2><a className="link" href="#admin-programmes">Éditer</a><Tabs layoutId="cl-day" value={day} onChange={setDay} items={CULTURE_LUXE.days.map((x, k) => ({ id: String(k), label: "Jour " + (k + 1) }))} /></div>
        <p className="muted" style={{ marginBottom: 18 }}>{CULTURE_LUXE.pitch}</p>
        <AnimatePresence mode="wait">
          <motion.ol key={day} className="timeline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {d.slots.map((s, k) => (
              <motion.li key={k} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.04, duration: 0.5, ease }}>
                <time>{s.time}</time><i /><div><b>{s.title}</b><span className="muted">{s.detail}</span></div>
              </motion.li>
            ))}
          </motion.ol>
        </AnimatePresence>
      </div>
      <div className="section">
        <div className="section-head"><h2>Chiffres clés du programme</h2></div>
        <div className="figures">
          {CULTURE_LUXE.keyFigures.map((f, k) => (
            <Reveal key={k} delay={(k % 4) * 0.06} className="figure"><b>{f.value}</b><span>{f.label}</span><em>{f.source}</em></Reveal>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------- Qualiopi : émargement, satisfaction, preuves ---------- */
const SESS = [
  { m: "verlaine", t: "Culture Luxe · jour 1", d: "21 janv.", sign: [12, 11], sat: 4.8, hot: true, cold: false },
  { m: "verlaine", t: "Culture Luxe · jour 2", d: "22 janv.", sign: [0, 0], sat: 0, hot: false, cold: false },
  { m: "celeste", t: "Fitting Ceremony", d: "11 févr.", sign: [0, 0], sat: 0, hot: false, cold: false },
];
const CRIT = ["Programme remis", "Convocations envoyées", "Feuilles d'émargement", "Évaluation à chaud", "Évaluation à froid", "Certificats"];
export function Qualiopi() {
  const { maison, maisons, signatures, notify, log } = useStore();
  const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  const exportProofs = () => {
    const stamp = (at: number) => new Date(at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
    const used = new Set<string>();
    const rows: (string | number)[][] = [["Session", "Date", "Maison", "Nom", "Rôle", "E-mail", "Émargement", "Horodatage"]];
    for (const m of maisons) {
      const s0 = m.sessions[0];
      for (const p of m.participants) {
        const full = `${p.first} ${p.last}`;
        const sig = signatures.find((g) => norm(g.name) === norm(full));
        if (sig) used.add(sig.id);
        rows.push([sig?.session ?? `${m.programme.title}`, s0 ? `${s0.day} ${s0.month}` : "", m.name, full, p.role || "Participant", p.email, sig ? "Signé" : "Non signé", sig ? stamp(sig.at) : ""]);
      }
    }
    for (const g of signatures.filter((x) => !used.has(x.id)))
      rows.push([g.session, new Date(g.at).toLocaleDateString("fr-FR"), g.maison ?? "", g.name, g.role === "formateur" ? "Formateur" : "Participant", "", "Signé", stamp(g.at)]);
    download(`socrate-qualiopi-emargements-${TODAY}.csv`, csv(rows));
    log("admin", `Dossier de preuves Qualiopi exporté : ${signatures.length} signature${signatures.length > 1 ? "s" : ""}, ${rows.length - 1} lignes`, "#admin-qualiopi");
    notify("Feuilles d'émargement exportées en CSV.");
  };
  return (
    <>
      <PageHead eyebrow="Indicateurs et preuves, collectés tout seuls" title={<Lettrine>Qualiopi</Lettrine>}>
        <Button variant="ghost" onClick={() => go("emargement")} icon={<Glyph.sign />}>Émargement participant</Button>
        <Button onClick={exportProofs} icon={<Glyph.upload />}>Exporter les preuves</Button>
      </PageHead>
      <div className="kpis">
        <div className="kpi latte"><span>Satisfaction à chaud</span><b>4,8 / 5</b></div>
        <div className="kpi"><span>Taux d'assiduité</span><b>96 %</b></div>
        <div className="kpi"><span>Recommandation</span><b>100 %</b></div>
        <div className="kpi"><span>Preuves complètes</span><b>2 / 3</b></div>
      </div>
      <div className="q-table">
        <div className="q-row q-headrow"><span>Session</span>{CRIT.map((c) => <span key={c}>{c}</span>)}</div>
        {SESS.map((s, i) => {
          const m = maison(s.m);
          const ok = [true, true, s.sign[0] > 0, s.hot, s.cold, false];
          return (
            <Reveal key={i} delay={i * 0.08} className="q-row">
              <div><b>{s.t}</b><span className="muted">{s.d} · </span><MaisonMark maison={m} size="sm" /></div>
              {ok.map((v, k) => (
                <span key={k} className={"q-cell" + (v ? " ok" : "")}>
                  {v ? <Glyph.check /> : <i />}
                  {k === 2 && s.sign[0] > 0 && <em>{s.sign[0]}/12 · {s.sign[1]}/12</em>}
                  {k === 2 && i === 0 && signatures.length > 0 && <em>+{signatures.filter((g) => g.session.startsWith(s.t)).length} en ligne</em>}
                </span>
              ))}
            </Reveal>
          );
        })}
      </div>
      <Reveal className="card section">
        <div className="section-head"><h2>Émargements signés en ligne</h2><span className="muted small">{signatures.length} signature{signatures.length > 1 ? "s" : ""}</span></div>
        {signatures.length === 0 ? (
          <p className="muted">Aucune signature pour l'instant. Ouvrez <a className="link" href="#emargement">l'émargement participant</a>, signez : la ligne apparaît ici et dans l'export.</p>
        ) : (
          <ul className="sig-list">
            {signatures.slice(0, 12).map((g) => (
              <li key={g.id}><Glyph.sign /><div><b>{g.name}</b><span>{g.session}{g.maison ? " · " + g.maison : ""} · {g.role === "formateur" ? "formateur" : "participant"}</span></div><time dateTime={new Date(g.at).toISOString()}>{relTime(g.at)}</time></li>
            ))}
          </ul>
        )}
      </Reveal>
      <div className="grid-2 section">
        <Reveal className="card">
          <div className="section-head"><h2>Évaluation à chaud</h2><span className="muted small">Culture Luxe · 21 janv.</span></div>
          {[["Clarté des contenus", 4.9], ["Animation de Pauline", 5], ["Utilité pour mon poste", 4.6], ["Supports et quiz", 4.8]].map(([l, v], k) => (
            <div key={l as string} className="sat-row"><span>{l}</span><div className="sat-bar"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: (v as number) / 5 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: k * 0.1, ease }} /></div><b>{String(v).replace(".", ",")}</b></div>
          ))}
          <blockquote className="verbatim">« J'ai enfin les mots pour raconter les Maisons à mes clientes. » <span>Camille, conseillère de vente</span></blockquote>
        </Reveal>
        <Reveal className="card qual-ill" delay={0.1}>
          <div className="qual-art"><Balance play={false} /></div>
          <h3>Rien à ressaisir</h3>
          <p className="muted">Chaque signature, chaque réponse au questionnaire et chaque certificat est horodaté et rangé par indicateur. L'audit devient un export.</p>
          <a className="link" href="#emargement">Voir l'émargement côté participant</a>
        </Reveal>
      </div>
    </>
  );
}

export const CalendarIll = CalendarArch;
export const LaurelIll = Laurel;
export const TagX = Tag;
